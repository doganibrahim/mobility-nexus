import { requireAuthenticatedUser } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import { OrganisationsDb } from '@/lib/organisations-db';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAuthenticatedUser();
  if (authCheck.response) return authCheck.response;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await OrganisationsDb.updateOrganisation(id, {
      name: body.name,
      oid: body.oid,
      city: body.city,
      countryCode: body.countryCode,
      accreditationStatus: body.accreditationStatus,
      erasmusPlan: body.erasmusPlan,
      institutionNeed: body.institutionNeed,
      sectors: Array.isArray(body.sectors) ? body.sectors : undefined,
      capabilities: Array.isArray(body.capabilities) ? body.capabilities : undefined,
      sectorAccreditations:
        body.sectorAccreditations && typeof body.sectorAccreditations === 'object'
          ? body.sectorAccreditations
          : undefined,
      userId: body.userId,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Kurum bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    console.error('Error updating organisation:', error);
    return NextResponse.json(
      { success: false, message: 'Kurum güncellenemedi', error: error.message },
      { status: 500 }
    );
  }
}
