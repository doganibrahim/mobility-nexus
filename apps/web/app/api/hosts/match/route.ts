import { NextRequest, NextResponse } from 'next/server';
import { OrganisationsDb } from '@/lib/organisations-db';
import {
  matchHostsClientSide,
  mapStoredHostToClientRecord,
} from '@/lib/matching-engine';
import { MatchHostsRequestDto } from '@mobility-nexus/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const query: MatchHostsRequestDto = await request.json();

    // 1. Fetch real host organisations from storage/database
    const registeredRawHosts = await OrganisationsDb.getAllHosts();

    // 2. Map stored host records to client matching format
    const registeredClientHosts = registeredRawHosts
      .filter((h) => h && h.name && h.isActive !== false)
      .map(mapStoredHostToClientRecord);

    // 3. Run full 10-hard-filter & two-tier scoring matching engine on real hosts only
    const result = matchHostsClientSide(query, registeredClientHosts);

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('Error running host matching engine:', error);
    return NextResponse.json(
      { success: false, message: 'Eşleştirme motoru çalıştırılamadı', error: error.message },
      { status: 500 }
    );
  }
}
