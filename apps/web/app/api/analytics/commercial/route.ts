import { NextRequest, NextResponse } from 'next/server';
import { QaDb } from '@/lib/qa-db';
import { requireAdminApiAccess } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const denied = await requireAdminApiAccess(request);
  if (denied) return denied;

  try {
    const snapshot = await QaDb.getCommercialSnapshot();

    return NextResponse.json({
      success: true,
      data: snapshot,
    });
  } catch (error: any) {
    console.error('Error fetching commercial analytics snapshot:', error);
    return NextResponse.json(
      { success: false, error: 'Platform hacim ve ticari metrikler alınırken hata oluştu.' },
      { status: 500 }
    );
  }
}
