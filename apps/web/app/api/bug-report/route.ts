import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { sanitizeInput, isValidEmail } from '@/lib/sanitize';
import { recordAuditEvent } from '@/lib/audit-logger';
import { sendBugReportEmail, type BugSeverity } from '@/lib/email-service';
import { getSharedPgPool } from '@/lib/pg-pool';

export const dynamic = 'force-dynamic';

const VALID_SEVERITIES: readonly BugSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

function getBugReportsPath(): string {
  const directPath = path.join(process.cwd(), 'data', 'bug_reports.json');
  const webPath = path.join(process.cwd(), 'apps', 'web', 'data', 'bug_reports.json');
  try {
    if (fsSync.existsSync(webPath)) return webPath;
    if (fsSync.existsSync(directPath)) return directPath;
    if (fsSync.existsSync(path.join(process.cwd(), 'apps', 'web'))) return webPath;
  } catch {}
  return directPath;
}

const BUG_REPORTS_FILE = getBugReportsPath();

async function persistBugReport(report: Record<string, any>) {
  const pool = await getSharedPgPool();
  if (pool) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS bug_reports (
          id TEXT PRIMARY KEY,
          tracking_id TEXT NOT NULL,
          title TEXT NOT NULL,
          severity TEXT NOT NULL DEFAULT 'MEDIUM',
          description TEXT NOT NULL,
          steps TEXT,
          page_url TEXT,
          reporter_email TEXT,
          reporter_name TEXT,
          viewport TEXT,
          user_agent TEXT,
          client_ip TEXT,
          status TEXT NOT NULL DEFAULT 'OPEN',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(
        `INSERT INTO bug_reports (
          id, tracking_id, title, severity, description, steps, page_url,
          reporter_email, reporter_name, viewport, user_agent, client_ip, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (id) DO NOTHING`,
        [
          report.id,
          report.id,
          report.title,
          report.severity,
          report.description,
          report.steps || null,
          report.pageUrl || null,
          report.reporterEmail || null,
          report.reporterName || null,
          report.viewport || null,
          report.userAgent || null,
          report.clientIp || null,
          'OPEN',
        ],
      );
      return;
    } catch (err) {
      console.error('[BugReport] PostgreSQL persist error:', err);
    }
  }

  try {
    let existing: any[] = [];
    try {
      const raw = await fs.readFile(BUG_REPORTS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      await fs.mkdir(path.dirname(BUG_REPORTS_FILE), { recursive: true });
    }
    existing.unshift(report);
    await fs.writeFile(BUG_REPORTS_FILE, JSON.stringify(existing.slice(0, 100), null, 2), 'utf-8');
  } catch (err) {
    console.warn('[BugReport] Local JSON persist warning:', err);
  }
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const userAgent = request.headers.get('user-agent') || 'Unknown';

  // 1. Rate Limit: max 5 reports per IP every 10 minutes
  const rateCheck = checkRateLimit(`bug-report:${clientIp}`, 5, 10 * 60 * 1000);
  if (!rateCheck.allowed) {
    recordAuditEvent('RATE_LIMIT_EXCEEDED', {
      clientIp,
      userAgent,
      status: 'WARNING',
      details: { endpoint: '/api/bug-report' },
    });
    return NextResponse.json(
      {
        success: false,
        error: 'Kısa sürede çok fazla hata bildirimi gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin.',
      },
      { status: 429 },
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Geçersiz istek verisi.' },
        { status: 400 },
      );
    }

    // 2. Honeypot bot check (silently accept without sending email)
    if (body.website && String(body.website).trim().length > 0) {
      return NextResponse.json({
        success: true,
        trackingId: `BUG-${Date.now().toString(36).toUpperCase()}`,
      });
    }

    const title = sanitizeInput(String(body.title || '')).slice(0, 160);
    const description = sanitizeInput(String(body.description || '')).slice(0, 4000);
    const steps = body.steps ? sanitizeInput(String(body.steps)).slice(0, 2000) : null;
    const pageUrl = body.pageUrl ? sanitizeInput(String(body.pageUrl)).slice(0, 500) : null;
    const viewport = body.viewport ? sanitizeInput(String(body.viewport)).slice(0, 80) : null;
    const reporterName = body.reporterName ? sanitizeInput(String(body.reporterName)).slice(0, 120) : null;
    const reporterEmail = body.reporterEmail ? String(body.reporterEmail).trim().toLowerCase().slice(0, 160) : null;

    const rawSeverity = String(body.severity || 'MEDIUM').toUpperCase() as BugSeverity;
    const severity: BugSeverity = VALID_SEVERITIES.includes(rawSeverity) ? rawSeverity : 'MEDIUM';

    if (title.length < 4) {
      return NextResponse.json(
        { success: false, error: 'Lütfen en az 4 karakterlik kısa bir hata başlığı yazın.' },
        { status: 400 },
      );
    }

    if (description.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Lütfen hatayı en az 10 karakter ile kısaca açıklayın.' },
        { status: 400 },
      );
    }

    if (reporterEmail && !isValidEmail(reporterEmail)) {
      return NextResponse.json(
        { success: false, error: 'Lütfen geçerli bir e-posta adresi girin veya alanı boş bırakın.' },
        { status: 400 },
      );
    }

    const trackingId = `BUG-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    await persistBugReport({
      id: trackingId,
      title,
      severity,
      description,
      steps,
      pageUrl,
      reporterEmail,
      reporterName,
      viewport,
      userAgent,
      clientIp,
      submittedAt,
    });

    recordAuditEvent('BUG_REPORT_SUBMISSION', {
      actorEmail: reporterEmail,
      clientIp,
      userAgent,
      status: 'SUCCESS',
      details: { trackingId, severity, title, pageUrl },
    });

    const emailRes = await sendBugReportEmail({
      trackingId,
      title,
      severity,
      description,
      steps,
      pageUrl,
      reporterEmail,
      reporterName,
      viewport,
      userAgent,
      clientIp,
      submittedAt,
    });

    if (!emailRes.success) {
      console.warn('[BugReport] Email dispatch warning:', emailRes.error);
    }

    return NextResponse.json(
      {
        success: true,
        trackingId,
        emailSent: emailRes.success,
      },
      { status: 201 },
    );
  } catch (err: any) {
    console.error('[BugReport] Unexpected error:', err);
    return NextResponse.json(
      { success: false, error: 'Hata bildirimi gönderilirken beklenmeyen bir sorun oluştu.' },
      { status: 500 },
    );
  }
}
