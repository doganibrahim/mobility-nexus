import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildPartnerSearchCorsHeaders,
  PartnerSearchDb,
  validateListingUpdateInput,
} from '../../../../lib/partner-search-db';
import { checkRateLimit, getClientIp } from '../../../../lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildPartnerSearchCorsHeaders(request.headers.get('origin')),
  });
}

/**
 * GET /api/partner-search/[id]
 * Retrieves a single Partner Search listing by ID.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:id:get:${ip}`, 120, 60_000);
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

    return NextResponse.json({ success: true, data: listing }, { headers: corsHeaders });
  } catch (error: any) {
    console.error('Error fetching partner search listing:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'İlan detayı getirilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * PATCH /api/partner-search/[id]
 * Updates an existing Partner Search listing with sanitization and validation.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:id:patch:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Çok fazla güncelleme isteği gönderildi. Lütfen bekleyin.' },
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
    const existing = await PartnerSearchDb.getById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Proje ortağı ilanı bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    const body = await request.json();
    const validation = validateListingUpdateInput(existing, body || {});
    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        { success: false, message: validation.error || 'Geçersiz güncelleme verisi.' },
        { status: validation.statusCode || 400, headers: corsHeaders },
      );
    }

    const updated = await PartnerSearchDb.updateListing(id, validation.data);
    return NextResponse.json(
      {
        success: true,
        message: 'Proje ortağı ilanı güncellendi.',
        data: updated,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error updating partner search listing:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'İlan güncellenirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
