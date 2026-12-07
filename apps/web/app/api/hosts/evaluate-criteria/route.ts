import { NextRequest, NextResponse } from 'next/server';
import type {
  EligibilityDecisionInput,
  MatchHostsRequestDto,
} from '@mobility-nexus/types';
import { OrganisationsDb } from '@/lib/organisations-db';
import {
  mapStoredHostToClientRecord,
  matchHostsClientSide,
} from '@/lib/matching-engine';
import {
  deriveEligibilityInputFromCriteria,
  evaluateEligibility,
} from '@/lib/eligibility-decision-engine';

export const dynamic = 'force-dynamic';

function buildCorsHeaders(request: NextRequest): HeadersInit {
  const origin = request.headers.get('origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Correlation-Id',
    Vary: 'Origin',
  };
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(request),
  });
}

export async function POST(request: NextRequest) {
  const headers = buildCorsHeaders(request);
  try {
    const body = (await request.json()) as {
      criteria?: MatchHostsRequestDto;
      hostId?: string;
      eligibilityInput?: EligibilityDecisionInput;
    };

    if (!body?.eligibilityInput && !body?.criteria) {
      return NextResponse.json(
        {
          success: false,
          message: 'En az bir uygunluk girdisi (eligibilityInput) veya eşleştirme kriteri (criteria) gereklidir.',
        },
        { status: 400, headers },
      );
    }

    const resolvedInput: EligibilityDecisionInput = body.criteria
      ? deriveEligibilityInputFromCriteria(body.criteria, body.eligibilityInput)
      : (body.eligibilityInput as EligibilityDecisionInput);

    const eligibilityDecision = evaluateEligibility(resolvedInput);

    if (!body.criteria) {
      return NextResponse.json(
        {
          totalEvaluated: 0,
          results: [],
          eligibilityDecision,
        },
        { status: 200, headers },
      );
    }

    const registeredRawHosts = await OrganisationsDb.getAllHosts();
    const realHosts = registeredRawHosts
      .filter((h) => h && h.name && h.isActive !== false)
      .filter((h) => !body.hostId || h.id === body.hostId)
      .map(mapStoredHostToClientRecord);

    const matchOutcome = matchHostsClientSide(body.criteria, realHosts);
    const evaluatedCandidates = [...matchOutcome.matches, ...matchOutcome.disqualified];

    return NextResponse.json(
      {
        totalEvaluated: matchOutcome.totalEvaluated,
        queryCriteria: body.criteria,
        results: evaluatedCandidates,
        eligibilityDecision,
      },
      { status: 200, headers },
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Bilinmeyen hata';
    return NextResponse.json(
      {
        success: false,
        message: 'Uygunluk ve kriter karar motoru çalıştırılamadı.',
        error: message,
      },
      { status: 500, headers },
    );
  }
}
