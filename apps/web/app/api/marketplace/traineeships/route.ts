import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import {
  buildKa131CorsHeaders,
  Ka131TraineeshipsDb,
  validateKa131OfferCreateInput,
} from '../../../../lib/ka131-traineeships-db';
import { checkRateLimit, getClientIp } from '../../../../lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildKa131CorsHeaders(request.headers.get('origin')),
  });
}

/**
 * GET /api/marketplace/traineeships
 * Lists KA131-HED university traineeship offers filtered by ISCED-F, duration, country, OLA, and study cycle.
 */
export async function GET(request: NextRequest) {
  const corsHeaders = buildKa131CorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`ka131-traineeships:get:${ip}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Çok fazla istek gönderildi.' },
      { status: 429, headers: corsHeaders },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const offers = await Ka131TraineeshipsDb.list({
      iscedFCode: searchParams.get('iscedFCode') || undefined,
      countryCode: searchParams.get('countryCode') || undefined,
      studyCycle: (searchParams.get('studyCycle') || undefined) as any,
      traineeshipMode: (searchParams.get('traineeshipMode') || undefined) as any,
      durationMonths: searchParams.get('durationMonths')
        ? Number(searchParams.get('durationMonths'))
        : undefined,
      olaOnly: searchParams.get('olaOnly') === 'true',
      stipendOnly: searchParams.get('stipendOnly') === 'true',
      search: searchParams.get('search') || undefined,
      hostId: searchParams.get('hostId') || undefined,
    });

    return NextResponse.json(
      { success: true, count: offers.length, data: offers },
      { headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error listing KA131 traineeship offers:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'KA131-HED üniversite staj ilanları getirilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

/**
 * POST /api/marketplace/traineeships
 * Publishes a host enterprise's KA131-HED university traineeship offer.
 */
export async function POST(request: NextRequest) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  const corsHeaders = buildKa131CorsHeaders(request.headers.get('origin'));
  const ip = getClientIp(request);
  const rate = checkRateLimit(`ka131-traineeships:post:${ip}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Çok fazla ilan oluşturma isteği gönderildi.' },
      { status: 429, headers: corsHeaders },
    );
  }

  try {
    const body = await request.json();
    const validation = validateKa131OfferCreateInput(body || {});
    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        { success: false, message: validation.error || 'Geçersiz KA131 staj ilanı verisi.' },
        { status: 400, headers: corsHeaders },
      );
    }

    const created = await Ka131TraineeshipsDb.create(validation.data);
    return NextResponse.json(
      {
        success: true,
        message: 'KA131-HED üniversite stajyeri kabul ilanı başarıyla yayınlandı.',
        data: created,
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error: any) {
    console.error('Error creating KA131 traineeship offer:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'KA131-HED staj ilanı kaydedilirken hata oluştu.',
        error: error?.message || 'Unknown error',
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
