/**
 * ErasmusMobility Resend Email Dispatcher
 *
 * Utilizes Resend's official REST API (zero extra package overhead).
 * Delivers an ultra-clean, minimal, and premium institutional email design.
 */

export interface ContactEmailPayload {
  trackingId: string;
  fullName: string;
  orgName: string;
  oid?: string | null;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  clientIp?: string;
  submittedAt?: string;
}

const RESEND_API_URL = 'https://api.resend.com/emails';
const DEFAULT_FROM = 'ErasmusMobility <info@erasmusmobility.com>';

export function escapeHtml(raw: string | null | undefined): string {
  if (!raw) return '';
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Hedef bildirim e-postası:
 * Ortam değişkeni CONTACT_NOTIFICATION_EMAIL tanımlıysa oraya gönderir,
 * yoksa varsayılan olarak info@erasmusmobility.com adresine gönderir.
 */
function getNotificationRecipient(): string {
  return process.env.CONTACT_NOTIFICATION_EMAIL || 'info@erasmusmobility.com';
}

/**
 * Dispatches an email via Resend REST API
 */
async function sendViaResend(params: {
  from?: string;
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<{ success: boolean; data?: any; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.warn(
      '[Resend Email] RESEND_API_KEY environment variable is not defined. Email dispatch skipped in this environment.',
    );
    return {
      success: false,
      error: 'RESEND_API_KEY is not defined in environment variables.',
    };
  }

  try {
    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: params.from || DEFAULT_FROM,
        to: Array.isArray(params.to) ? params.to : [params.to],
        reply_to: params.replyTo,
        subject: params.subject,
        html: params.html,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error('[Resend Email Error]', data);
      return {
        success: false,
        error: data.message || `Resend responded with HTTP ${res.status}`,
      };
    }

    return { success: true, data };
  } catch (err: any) {
    console.error('[Resend Network Error]', err);
    return { success: false, error: err?.message || 'Network request failed' };
  }
}

/**
 * Bildirim E-postası:
 * Web sitesi formundan gelen tüm mesajı sadece yetkiliye (CONTACT_NOTIFICATION_EMAIL veya info@erasmusmobility.com) iletir.
 * Kesinlikle formu dolduran üçüncü şahsa e-posta göndermez.
 */
export async function sendContactNotificationEmail(payload: ContactEmailPayload) {
  const targetRecipient = getNotificationRecipient();
  const dateStr = payload.submittedAt
    ? new Date(payload.submittedAt).toLocaleString('tr-TR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });

  const safeTrackingId = escapeHtml(payload.trackingId);
  const safeFullName = escapeHtml(payload.fullName);
  const safeOrgName = escapeHtml(payload.orgName);
  const safeOid = escapeHtml(payload.oid);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = escapeHtml(payload.phone);
  const safeSubject = escapeHtml(payload.subject || 'Genel Başvuru & Danışmanlık');
  const safeMessage = escapeHtml(payload.message);
  const safeClientIp = escapeHtml(payload.clientIp || 'Güvenli İstemci');

  const subject = `[İletişim Talebi] ${payload.orgName} - ${payload.subject || 'Genel Başvuru'} (Ref: #${payload.trackingId})`;
  const safeTitle = escapeHtml(subject);

  const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #0f172a;">
  <div style="max-width: 600px; margin: 36px auto; padding: 0 16px;">
    
    <!-- Top Brand Wordmark -->
    <div style="margin-bottom: 16px; padding: 0 4px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
            <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #003399;">
              🇪🇺 ERASMUS MOBILITY
            </span>
          </td>
          <td align="right">
            <span style="font-size: 11px; font-weight: 600; color: #64748b; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">
              #${safeTrackingId}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <!-- Main Card -->
    <div style="background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 2px 10px -2px rgba(15, 23, 42, 0.04);">
      
      <!-- Card Header -->
      <div style="padding: 28px 32px 20px 32px; border-bottom: 1px solid #f1f5f9;">
        <h1 style="margin: 0 0 6px; font-size: 20px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em;">
          Yeni İletişim &amp; Danışmanlık Talebi
        </h1>
        <p style="margin: 0; font-size: 13.5px; color: #64748b; line-height: 1.5;">
          Web sitesi iletişim formu üzerinden yeni bir kurum başvurusu alındı.
        </p>
      </div>

      <!-- Card Body -->
      <div style="padding: 28px 32px;">
        
        <!-- Key Metadata Grid -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #fafbfc;">
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; width: 34%; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              Gönderen
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 13.5px; font-weight: 600; color: #0f172a;">
              ${safeFullName}
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              Kurum / Okul
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 13.5px; font-weight: 600; color: #0f172a;">
              ${safeOrgName}
            </td>
          </tr>
          ${
            safeOid
              ? `
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              Erasmus OID
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 13px; font-weight: 700; color: #1d4ed8; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">
              ${safeOid}
            </td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              E-posta
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 13.5px;">
              <a href="mailto:${encodeURIComponent(payload.email)}" style="color: #2563eb; font-weight: 600; text-decoration: none;">
                ${safeEmail}
              </a>
            </td>
          </tr>
          ${
            safePhone
              ? `
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              Telefon
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 13.5px; color: #0f172a; font-weight: 500;">
              <a href="tel:${encodeURIComponent(payload.phone || '')}" style="color: #0f172a; text-decoration: none;">
                ${safePhone}
              </a>
            </td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              Talep Konusu
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #edf2f7; font-size: 13.5px; font-weight: 600; color: #0f172a;">
              ${safeSubject}
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 16px; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b;">
              Kayıt Tarihi
            </td>
            <td style="padding: 12px 16px; font-size: 12.5px; color: #64748b;">
              ${escapeHtml(dateStr)}
            </td>
          </tr>
        </table>

        <!-- Message Box -->
        <div style="margin-bottom: 28px;">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 8px;">
            Mesaj
          </div>
          <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-left: 3px solid #0f172a; border-radius: 6px; padding: 18px 20px; font-size: 14px; line-height: 1.65; color: #1e293b; white-space: pre-wrap;">${safeMessage}</div>
        </div>

        <!-- Call to Action -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="center">
              <a href="mailto:${encodeURIComponent(payload.email)}?subject=Re: ${encodeURIComponent(payload.subject || 'Erasmus İletişim Talebi')} (${encodeURIComponent('#' + payload.trackingId)})" 
                 style="display: inline-block; background-color: #0f172a; color: #ffffff; font-weight: 600; font-size: 13px; text-decoration: none; padding: 12px 28px; border-radius: 8px; letter-spacing: 0.01em;">
                Göndericiyi Yanıtla (${safeEmail})
              </a>
              <div style="margin-top: 10px; font-size: 12px; color: #94a3b8;">
                Doğrudan bu e-postaya "Yanıtla" (Reply) diyerek de göndericiye ulaşabilirsiniz.
              </div>
            </td>
          </tr>
        </table>

      </div>

      <!-- Card Footer -->
      <div style="background-color: #f8fafc; border-top: 1px solid #f1f5f9; padding: 16px 32px; font-size: 11.5px; color: #64748b; line-height: 1.5; text-align: center;">
        ErasmusMobility İletişim Masası • IP: ${safeClientIp} • Alan Adı: <span style="color: #0f172a; font-weight: 600;">erasmusmobility.com</span>
      </div>

    </div>

    <!-- Outer Subtitle -->
    <div style="text-align: center; margin-top: 20px; font-size: 11px; color: #94a3b8;">
      © ${new Date().getFullYear()} ErasmusMobility. Tüm hakları saklıdır.
    </div>

  </div>
</body>
</html>
  `;

  return sendViaResend({
    from: DEFAULT_FROM,
    to: targetRecipient,
    replyTo: payload.email,
    subject,
    html,
  });
}

export type BugSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface BugReportEmailPayload {
  trackingId: string;
  title: string;
  severity: BugSeverity;
  description: string;
  steps?: string | null;
  pageUrl?: string | null;
  reporterEmail?: string | null;
  reporterName?: string | null;
  viewport?: string | null;
  userAgent?: string | null;
  clientIp?: string | null;
  submittedAt?: string;
}

const SEVERITY_BADGE_MAP: Record<
  BugSeverity,
  { label: string; bg: string; color: string }
> = {
  LOW: { label: 'DÜŞÜK', bg: '#f1f5f9', color: '#475569' },
  MEDIUM: { label: 'ORTA', bg: '#fef3c7', color: '#92400e' },
  HIGH: { label: 'YÜKSEK', bg: '#ffedd5', color: '#9a3412' },
  CRITICAL: { label: 'KRİTİK', bg: '#fee2e2', color: '#991b1b' },
};

/**
 * Hata Bildirimi (Bug Report) E-postası:
 * BUG_REPORT_EMAIL -> CONTACT_NOTIFICATION_EMAIL -> info@erasmusmobility.com önceliğiyle iletir.
 */
export async function sendBugReportEmail(payload: BugReportEmailPayload) {
  const targetRecipient =
    process.env.BUG_REPORT_EMAIL || getNotificationRecipient();
  const dateStr = payload.submittedAt
    ? new Date(payload.submittedAt).toLocaleString('tr-TR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('tr-TR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });

  const badge = SEVERITY_BADGE_MAP[payload.severity] || SEVERITY_BADGE_MAP.MEDIUM;
  const safeTrackingId = escapeHtml(payload.trackingId);
  const safeTitleText = escapeHtml(payload.title);
  const safeDescription = escapeHtml(payload.description);
  const safeSteps = escapeHtml(payload.steps);
  const safePageUrl = escapeHtml(payload.pageUrl || 'Belirtilmedi');
  const safeEmail = escapeHtml(payload.reporterEmail);
  const safeName = escapeHtml(payload.reporterName);
  const safeViewport = escapeHtml(payload.viewport || '-');
  const safeUserAgent = escapeHtml(payload.userAgent || '-');
  const safeClientIp = escapeHtml(payload.clientIp || 'Güvenli İstemci');

  const subject = `[Hata Bildirimi • ${badge.label}] ${payload.title} (Ref: #${payload.trackingId})`;

  const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #0f172a;">
  <div style="max-width: 620px; margin: 32px auto; padding: 0 16px;">
    <div style="margin-bottom: 14px; padding: 0 4px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
            <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #003399;">
              ERASMUS MOBILITY • BUG REPORT
            </span>
          </td>
          <td align="right">
            <span style="font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background-color: ${badge.bg}; color: ${badge.color};">
              ${badge.label}
            </span>
            <span style="margin-left: 8px; font-size: 11px; font-weight: 600; color: #64748b; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">
              #${safeTrackingId}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <div style="background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
      <div style="padding: 24px 28px 18px 28px; border-bottom: 1px solid #f1f5f9;">
        <h1 style="margin: 0 0 6px; font-size: 19px; font-weight: 700; color: #0f172a;">
          ${safeTitleText}
        </h1>
        <p style="margin: 0; font-size: 13px; color: #64748b;">
          Platform üzerinden yeni bir hata bildirimi gönderildi.
        </p>
      </div>

      <div style="padding: 24px 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #fafbfc;">
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #edf2f7; width: 32%; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b;">Sayfa URL</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #edf2f7; font-size: 12.5px; color: #1d4ed8; word-break: break-all;">${safePageUrl}</td>
          </tr>
          ${
            safeName || safeEmail
              ? `<tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b;">Bildiren</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #edf2f7; font-size: 13px; color: #0f172a;">${safeName ? `${safeName} ` : ''}${safeEmail ? `(&lt;${safeEmail}&gt;)` : ''}</td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #edf2f7; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b;">Ekran / Tarayıcı</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #edf2f7; font-size: 12px; color: #475569; word-break: break-word;">${safeViewport} • ${safeUserAgent}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b;">Tarih</td>
            <td style="padding: 10px 14px; font-size: 12px; color: #64748b;">${escapeHtml(dateStr)}</td>
          </tr>
        </table>

        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin-bottom: 6px;">Hata Açıklaması</div>
          <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-left: 3px solid #dc2626; border-radius: 6px; padding: 14px 16px; font-size: 13.5px; line-height: 1.6; color: #1e293b; white-space: pre-wrap;">${safeDescription}</div>
        </div>

        ${
          safeSteps
            ? `<div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin-bottom: 6px;">Tekrarlama Adımları</div>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px 16px; font-size: 13px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${safeSteps}</div>
        </div>`
            : ''
        }
      </div>

      <div style="background-color: #f8fafc; border-top: 1px solid #f1f5f9; padding: 14px 28px; font-size: 11px; color: #64748b; text-align: center;">
        ErasmusMobility Hata Bildirim Sistemi • IP: ${safeClientIp} • erasmusmobility.com
      </div>
    </div>
  </div>
</body>
</html>
  `;

  return sendViaResend({
    from: DEFAULT_FROM,
    to: targetRecipient,
    replyTo: payload.reporterEmail || undefined,
    subject,
    html,
  });
}
