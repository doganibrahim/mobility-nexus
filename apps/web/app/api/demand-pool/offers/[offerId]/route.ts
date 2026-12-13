import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import type { DemandPoolOfferStatus } from '@mobility-nexus/types';
import {
  buildDemandPoolCorsHeaders,
  buildMobilityInquiryFromAcceptedOffer,
  DemandPoolDb,
  VALID_DEMAND_POOL_OFFER_DECISIONS,
} from '../../../../../lib/demand-pool-db';
import { InquiriesDb } from '../../../../../lib/inquiries-db';
import { checkRateLimit, getClientIp } from '../../../../../lib/rate-limiter';
import { sanitizeInput } from '../../../../../lib/sanitize';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildDemandPoolCorsHeaders(request.headers.get('origin')),
  });
}

/**
 * PATCH /api/demand-pool/offers/[offerId]
 * Updates an offer decision (ACCEPTED / REJECTED / WITHDRAWN).
 * When ACCEPTED: transitions the parent demand request to MATCHED and starts a standard MobilityInquiry.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ offerId: string }> },
) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildDemandPoolCorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`demand-pool:offers:patch:${ip}`, 30, 60_000);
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
    const { offerId } = await context.params;
    const body = await request.json();
    const status = sanitizeInput(body?.status).toUpperCase() as Exclude<
      DemandPoolOfferStatus,
      'SENT'
    >;

    if (!VALID_DEMAND_POOL_OFFER_DECISIONS.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Geçersiz teklif karar durumu (ACCEPTED, REJECTED veya WITHDRAWN olmalıdır).',
        },
        { status: 400, headers: corsHeaders },
      );
    }

    const result = await DemandPoolDb.decideOffer(offerId, status, body?.decisionNote);
    if (!result) {
      return NextResponse.json(
        { success: false, message: 'Talep havuzu teklifi bulunamadı.' },
        { status: 404, headers: corsHeaders },
      );
    }

    let createdInquiry = null;
    if (status === 'ACCEPTED' && result.request) {
      const inquiryDraft = buildMobilityInquiryFromAcceptedOffer(result.request, result.offer);
      createdInquiry = await InquiriesDb.create(inquiryDraft);
    }

    return NextResponse.json(
      {
        success: true,
        message:
          status === 'ACCEPTED'
            ? 'Teklif kabul edildi, talep MATCHED durumuna geçirildi ve standart hareketlilik talebi (MobilityInquiry) başlatıldı.'
            : 'Teklif kararı güncellendi.',
        data: result.offer,
        request: result.request,
        inquiry: createdInquiry,
      },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error updating demand pool offer decision:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Teklif kararı işlenirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
