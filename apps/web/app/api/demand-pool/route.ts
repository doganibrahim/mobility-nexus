import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildDemandPoolCorsHeaders,
  DemandPoolDb,
  DemandPoolExtendedFilterQuery,
  validateDemandPoolCreateInput,
} from '../../../lib/demand-pool-db';
import { checkRateLimit, getClientIp } from '../../../lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildDemandPoolCorsHeaders(request.headers.get('origin')),
  });
}

/**
 * GET /api/demand-pool
 * Returns open/matched mobility demand pool requests (zero dummy data).
 */
export async function GET(request: NextRequest) {
  const corsHeaders = buildDemandPoolCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`demand-pool:get:${ip}`, 120, 60_000);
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
    const query: DemandPoolExtendedFilterQuery = {
      sectorCode: (searchParams.get('sectorCode') || undefined) as any,
      actionCode: searchParams.get('actionCode') || undefined,
      sendingCountry: searchParams.get('sendingCountry') || undefined,
      targetCountry: searchParams.get('targetCountry') || undefined,
      status: (searchParams.get('status') || undefined) as any,
      sourceContext: (searchParams.get('sourceContext') || undefined) as any,
      requesterOrgId: searchParams.get('requesterOrgId') || undefined,
      trackingCode: searchParams.get('trackingCode') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const requests = await DemandPoolDb.list(query);
    return NextResponse.json(
      {
        success: true,
        count: requests.length,
        data: requests,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error listing demand pool requests:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Talep havuzu kayıtları getirilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * POST /api/demand-pool
 * Creates an OPEN demand pool request preserving the full filter_snapshot and returning a tracking code.
 */
export async function POST(request: NextRequest) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildDemandPoolCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`demand-pool:post:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: 'Çok fazla talep oluşturma isteği gönderildi. Lütfen kısa bir süre bekleyin.',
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
    const validation = validateDemandPoolCreateInput(body || {});
    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error || 'Geçersiz talep havuzu verisi.',
        },
        { status: validation.statusCode || 400, headers: corsHeaders },
      );
    }

    const created = await DemandPoolDb.createRequest(validation.data);
    return NextResponse.json(
      {
        success: true,
        message: 'Talebiniz OPEN durumunda Talep Havuzunda yayınlandı.',
        trackingCode: created.trackingCode,
        data: created,
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error creating demand pool request:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Talep havuzu kaydı oluşturulurken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
