import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildDemandPoolCorsHeaders,
  DemandPoolDb,
  validateDemandPoolOfferInput,
} from '../../../../../lib/demand-pool-db';
import { checkRateLimit, getClientIp } from '../../../../../lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildDemandPoolCorsHeaders(request.headers.get('origin')),
  });
}

/**
 * GET /api/demand-pool/[id]/offers
 * Lists all offers submitted to a specific Demand Pool request.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const corsHeaders = buildDemandPoolCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`demand-pool:offers:get:${ip}`, 120, 60_000);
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
    const demandRequest = await DemandPoolDb.getById(id);
    if (!demandRequest) {
      return NextResponse.json(
        { success: false, message: 'Talep havuzu kaydı bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    const offers = await DemandPoolDb.listOffers(id);
    return NextResponse.json(
      {
        success: true,
        count: offers.length,
        data: offers,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error listing demand pool offers:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Teklifler getirilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * POST /api/demand-pool/[id]/offers
 * Submits a verified Host or Partner offer to an OPEN Demand Pool request.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildDemandPoolCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`demand-pool:offers:post:${ip}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Çok fazla teklif isteği gönderildi. Lütfen bekleyin.' },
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
    const demandRequest = await DemandPoolDb.getById(id);
    if (!demandRequest) {
      return NextResponse.json(
        { success: false, message: 'Talep havuzu kaydı bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    const body = await request.json();
    const existingOffers = await DemandPoolDb.listOffers(id);
    const validation = validateDemandPoolOfferInput(demandRequest, body || {}, existingOffers);
    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error || 'Teklif doğrulama hatası.',
        },
        { status: validation.statusCode || 400, headers: corsHeaders },
      );
    }

    const created = await DemandPoolDb.createOffer(id, validation.data);
    return NextResponse.json(
      {
        success: true,
        message: 'Teklif ve iş birliği davetiniz talep sahibine başarıyla iletildi.',
        data: created,
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error creating demand pool offer:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Teklif gönderilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
