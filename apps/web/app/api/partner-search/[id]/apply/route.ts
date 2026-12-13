import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import type { PartnerSearchApplicationStatus } from '@mobility-nexus/types';
import {
  buildPartnerSearchCorsHeaders,
  PartnerSearchDb,
  validatePartnerSearchApplicationInput,
} from '../../../../../lib/partner-search-db';
import { checkRateLimit, getClientIp } from '../../../../../lib/rate-limiter';
import { sanitizeInput } from '../../../../../lib/sanitize';

export const dynamic = 'force-dynamic';

const VALID_DECISION_STATUSES: readonly Exclude<PartnerSearchApplicationStatus, 'PENDING'>[] = [
  'ACCEPTED',
  'DECLINED',
  'WITHDRAWN',
] as const;

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildPartnerSearchCorsHeaders(request.headers.get('origin')),
  });
}

/**
 * GET /api/partner-search/[id]/apply
 * Lists institutional partnership applications submitted to a Partner Search listing.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:apply:get:${ip}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Çok fazla istek gönderildi. Lütfen bekleyin.' },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          'Retry-After': String(Math.max(1, Math.ceil((rate.resetTime - Date.now()) / 1000))),
        },
      },
    );
  }

  try {
    const { id } = await context.params;
    const listing = await PartnerSearchDb.getById(id);
    if (!listing) {
      return NextResponse.json(
        { success: false, message: 'Proje ortağı ilanı bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    const applications = await PartnerSearchDb.listApplications(id);
    return NextResponse.json(
      {
        success: true,
        count: applications.length,
        data: applications,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error listing partner search applications:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Ortaklık başvuruları getirilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * POST /api/partner-search/[id]/apply
 * Validates applicant OID, country, and active roles before recording the partnership application.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:apply:post:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: 'Çok fazla ortaklık başvurusu gönderildi. Lütfen kısa bir süre sonra tekrar deneyin.',
      },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          'Retry-After': String(Math.max(1, Math.ceil((rate.resetTime - Date.now()) / 1000))),
        },
      },
    );
  }

  try {
    const { id } = await context.params;
    const listing = await PartnerSearchDb.getById(id);
    if (!listing) {
      return NextResponse.json(
        { success: false, message: 'Proje ortağı ilanı bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    const body = await request.json();
    const existingApplications = await PartnerSearchDb.listApplications(id);
    const validation = validatePartnerSearchApplicationInput(
      listing,
      body || {},
      existingApplications,
    );

    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error || 'Ortaklık başvurusu doğrulama hatası.',
        },
        { status: validation.statusCode || 400, headers: corsHeaders },
      );
    }

    const saved = await PartnerSearchDb.createApplication(id, validation.data);
    return NextResponse.json(
      {
        success: true,
        message: 'Ortaklık niyet başvurusu başarıyla kaydedildi.',
        data: saved,
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error submitting partner search application:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Ortaklık başvurusu kaydedilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * PATCH /api/partner-search/[id]/apply
 * Updates an application decision (ACCEPTED / DECLINED / WITHDRAWN) for a listing.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:apply:patch:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Çok fazla karar güncelleme isteği gönderildi.' },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          'Retry-After': String(Math.max(1, Math.ceil((rate.resetTime - Date.now()) / 1000))),
        },
      },
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const applicationId = sanitizeInput(body?.applicationId);
    const status = sanitizeInput(body?.status).toUpperCase() as Exclude<
      PartnerSearchApplicationStatus,
      'PENDING'
    >;

    if (!applicationId) {
      return NextResponse.json(
        { success: false, message: 'Başvuru kimliği (applicationId) zorunludur.' },
        { status: 400, headers: corsHeaders },
      );
    }

    if (!VALID_DECISION_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Geçersiz başvuru karar durumu.' },
        { status: 400, headers: corsHeaders },
      );
    }

    const updated = await PartnerSearchDb.updateApplicationStatus(
      id,
      applicationId,
      status,
      body?.decisionNote,
    );
    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Ortaklık başvurusu bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Ortaklık başvurusu durumu güncellendi.',
        data: updated,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error updating partner search application status:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Başvuru durumu güncellenirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
