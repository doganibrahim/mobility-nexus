import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildPartnerSearchCorsHeaders,
  PartnerSearchDb,
  PartnerSearchExtendedFilterQuery,
  validateListingCreateInput,
} from '../../../lib/partner-search-db';
import { checkRateLimit, getClientIp } from '../../../lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildPartnerSearchCorsHeaders(request.headers.get('origin')),
  });
}

/**
 * GET /api/partner-search
 * Multi-facet filterable Partner Search listings endpoint (zero dummy data).
 */
export async function GET(request: NextRequest) {
  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:get:${ip}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: 'Çok fazla istek gönderildi. Lütfen kısa bir süre sonra tekrar deneyin.',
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
    const { searchParams } = new URL(request.url);
    const query: PartnerSearchExtendedFilterQuery = {
      sectorCode: (searchParams.get('sectorCode') || undefined) as any,
      actionCode: searchParams.get('actionCode') || undefined,
      targetCountry: searchParams.get('targetCountry') || undefined,
      posterRole: (searchParams.get('posterRole') || undefined) as any,
      callRound: searchParams.get('callRound') || undefined,
      workingLanguage: searchParams.get('workingLanguage') || undefined,
      status: (searchParams.get('status') || undefined) as any,
      organisationId: searchParams.get('organisationId') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const listings = await PartnerSearchDb.list(query);

    return NextResponse.json(
      {
        success: true,
        count: listings.length,
        data: listings,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error listing partner search records:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Proje ortağı ilanları getirilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * POST /api/partner-search
 * Creates a sanitized and validated Erasmus+ Partner Search listing.
 */
export async function POST(request: NextRequest) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildPartnerSearchCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`partner-search:post:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: 'Çok fazla ilan oluşturma isteği gönderildi. Lütfen bekleyin.',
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
    const body = await request.json();
    const validation = validateListingCreateInput(body || {});
    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error || 'Geçersiz ilan verisi.',
        },
        { status: validation.statusCode || 400, headers: corsHeaders },
      );
    }

    const created = await PartnerSearchDb.createListing(validation.data);

    return NextResponse.json(
      {
        success: true,
        message: 'Proje ortağı arama ilanı başarıyla yayınlandı.',
        data: created,
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error creating partner search listing:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Proje ortağı ilanı kaydedilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
