import test from 'node:test';
import assert from 'node:assert/strict';

import type { ActionCode, EligibilityDecisionInput } from '@mobility-nexus/types';
import { evaluateEligibility } from '../eligibility-decision-engine';
import {
  calculateMultiSectorGrantBudget,
  type MultiSectorGrantBudgetInput,
} from '../calculations';
import {
  INFORMATIONAL_PROGRAMME_SLUGS,
  INFORMATIONAL_PROGRAMMES,
} from '../informational-programmes-data';

const ALL_11_ACTION_CODES: readonly ActionCode[] = [
  'KA121-VET',
  'KA122-VET',
  'KA121-SCH',
  'KA122-SCH',
  'KA121-ADU',
  'KA122-ADU',
  'KA131-HED',
  'KA151-YOU',
  'KA152-YOU',
  'KA153-YOU',
  'KA154-YOU',
] as const;

const CROSS_BORDER_10_ACTION_CODES: readonly ActionCode[] = ALL_11_ACTION_CODES.filter(
  (code) => code !== 'KA154-YOU',
);

function createValidBaseline(actionCode: ActionCode): EligibilityDecisionInput {
  switch (actionCode) {
    case 'KA121-VET':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'DE',
        accreditationStatus: 'YES',
        activityType: 'VET_SHORT_TERM',
        durationDays: 14,
        participantCount: 15,
      };
    case 'KA122-VET':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'DE',
        pastKa122GrantsIn5Years: 1,
        activityType: 'VET_SHORT_TERM',
        durationDays: 14,
        participantCount: 15,
      };
    case 'KA121-SCH':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'ES',
        accreditationStatus: 'YES',
        activityType: 'SHORT_TERM_PUPIL_MOBILITY',
        durationDays: 14,
        participantCount: 12,
        minParticipantAge: 18,
      };
    case 'KA122-SCH':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'ES',
        pastKa122GrantsIn5Years: 1,
        activityType: 'SHORT_TERM_PUPIL_MOBILITY',
        durationDays: 14,
        participantCount: 12,
        minParticipantAge: 18,
      };
    case 'KA121-ADU':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'NL',
        accreditationStatus: 'YES',
        activityType: 'ADULT_GROUP_MOBILITY',
        durationDays: 7,
        participantCount: 6,
      };
    case 'KA122-ADU':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'NL',
        pastKa122GrantsIn5Years: 0,
        activityType: 'ADULT_GROUP_MOBILITY',
        durationDays: 7,
        participantCount: 6,
      };
    case 'KA131-HED':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'DE',
        hasEche: true,
        ka131TraineeshipMode: 'LONG_TERM_SMP',
        durationMonths: 3,
        participantCount: 4,
      };
    case 'KA151-YOU':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'DE',
        accreditationStatus: 'YES',
        participantCount: 20,
        minParticipantAge: 16,
        maxParticipantAge: 26,
      };
    case 'KA152-YOU':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'ES',
        partnerCountryCodes: ['TR', 'ES'],
        durationDays: 10,
        participantCount: 24,
        minParticipantAge: 15,
        maxParticipantAge: 25,
        groupLeaderAge: 22,
      };
    case 'KA153-YOU':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'IT',
        partnerCountryCodes: ['TR', 'IT'],
        durationDays: 7,
        participantCount: 20,
        minParticipantAge: 22,
        maxParticipantAge: 45,
      };
    case 'KA154-YOU':
      return {
        actionCode,
        sendingCountryCode: 'TR',
        receivingCountryCode: 'TR',
        ka154Scope: 'NATIONAL',
        durationMonths: 12,
        participantCount: 24,
        ka154HasPhysicalMobility: false,
        ka154CoachingDays: 6,
      };
  }
}

test('PKG-EXP-32 Matrix 1: Accreditation, ECHE and 3-in-5 KA122 boundaries across all 11 actions', () => {
  // Valid baselines pass across all 11 actions and return official required documents
  assert.equal(ALL_11_ACTION_CODES.length, 11);
  for (const actionCode of ALL_11_ACTION_CODES) {
    const res = evaluateEligibility(createValidBaseline(actionCode));
    assert.equal(res.isEligible, true, `${actionCode} valid baseline must be eligible`);
    assert.equal(res.blockingErrors.length, 0, `${actionCode} must have zero blocking errors`);
    assert.ok(
      res.requiredDocuments.length >= 2,
      `${actionCode} must expose at least 2 official documents`,
    );
  }

  // KA121-VET/SCH/ADU accreditation required + one-click KA122 fallback
  const ka121Pairs: Array<{ ka121: ActionCode; fallback: ActionCode }> = [
    { ka121: 'KA121-VET', fallback: 'KA122-VET' },
    { ka121: 'KA121-SCH', fallback: 'KA122-SCH' },
    { ka121: 'KA121-ADU', fallback: 'KA122-ADU' },
  ];
  for (const { ka121, fallback } of ka121Pairs) {
    const blocked = evaluateEligibility({
      ...createValidBaseline(ka121),
      accreditationStatus: 'NO',
      accreditationCode: null,
    });
    assert.equal(blocked.isEligible, false);
    assert.equal(blocked.status, 'BLOCKED');
    assert.ok(blocked.blockingErrors.some((e) => e.code === 'KA121_ACCREDITATION_REQUIRED'));
    assert.ok(blocked.recommendedActions.some((r) => r.actionCode === fallback));
  }

  // KA151-YOU accreditation gate
  const ka151Blocked = evaluateEligibility({
    ...createValidBaseline('KA151-YOU'),
    accreditationStatus: 'NO',
    accreditationCode: null,
  });
  assert.equal(ka151Blocked.isEligible, false);
  assert.ok(ka151Blocked.blockingErrors.some((e) => e.code === 'KA151_ACCREDITATION_REQUIRED'));
  assert.ok(ka151Blocked.recommendedActions.some((r) => r.actionCode === 'KA152-YOU'));
  assert.ok(ka151Blocked.recommendedActions.some((r) => r.actionCode === 'KA153-YOU'));

  // KA131-HED ECHE gate
  const ka131Blocked = evaluateEligibility({
    ...createValidBaseline('KA131-HED'),
    hasEche: false,
    echeCode: null,
  });
  assert.equal(ka131Blocked.isEligible, false);
  assert.ok(ka131Blocked.blockingErrors.some((e) => e.code === 'KA131_ECHE_REQUIRED'));

  // KA122-VET/SCH/ADU 3-in-5 years cap (2 eligible vs 3 blocked -> recommends KA121-*)
  const ka122Pairs: Array<{ ka122: ActionCode; upgrade: ActionCode }> = [
    { ka122: 'KA122-VET', upgrade: 'KA121-VET' },
    { ka122: 'KA122-SCH', upgrade: 'KA121-SCH' },
    { ka122: 'KA122-ADU', upgrade: 'KA121-ADU' },
  ];
  for (const { ka122, upgrade } of ka122Pairs) {
    const atTwo = evaluateEligibility({
      ...createValidBaseline(ka122),
      pastKa122GrantsIn5Years: 2,
    });
    assert.equal(atTwo.isEligible, true, `${ka122} with 2 past grants must remain eligible`);

    const atThree = evaluateEligibility({
      ...createValidBaseline(ka122),
      pastKa122GrantsIn5Years: 3,
    });
    assert.equal(atThree.isEligible, false, `${ka122} with 3 past grants must be blocked`);
    assert.ok(atThree.blockingErrors.some((e) => e.code === 'KA122_FIVE_YEAR_LIMIT_EXCEEDED'));
    assert.ok(atThree.recommendedActions.some((r) => r.actionCode === upgrade));
  }
});

test('PKG-EXP-32 Matrix 2: Bidirectional country pairs (TR->DE, DE->TR, DE->ES, TR->TR, TR->CH)', () => {
  // TR -> DE (TR_TO_EU), DE -> TR (EU_TO_TR), DE -> ES (EU_TO_EU)
  const routeChecks: Array<{
    sending: string;
    receiving: string;
    expectedDirection: 'TR_TO_EU' | 'EU_TO_TR' | 'EU_TO_EU';
  }> = [
    { sending: 'TR', receiving: 'DE', expectedDirection: 'TR_TO_EU' },
    { sending: 'DE', receiving: 'TR', expectedDirection: 'EU_TO_TR' },
    { sending: 'DE', receiving: 'ES', expectedDirection: 'EU_TO_EU' },
  ];

  for (const route of routeChecks) {
    const res = evaluateEligibility({
      ...createValidBaseline('KA122-VET'),
      sendingCountryCode: route.sending,
      receivingCountryCode: route.receiving,
    });
    assert.equal(res.isEligible, true);
    assert.equal(res.mobilityDirection, route.expectedDirection);
  }

  // Same-country TR -> TR blocked on all 10 cross-border actions, allowed on KA154-YOU National
  for (const actionCode of CROSS_BORDER_10_ACTION_CODES) {
    const sameCountry = evaluateEligibility({
      ...createValidBaseline(actionCode),
      sendingCountryCode: 'TR',
      receivingCountryCode: 'TR',
      partnerCountryCodes: ['TR'],
    });
    assert.equal(sameCountry.isEligible, false, `${actionCode} must block TR -> TR`);
    assert.ok(
      sameCountry.blockingErrors.some((e) => e.code === 'SAME_COUNTRY_NOT_ALLOWED'),
      `${actionCode} must report SAME_COUNTRY_NOT_ALLOWED`,
    );
  }

  const ka154National = evaluateEligibility(createValidBaseline('KA154-YOU'));
  assert.equal(ka154National.isEligible, true);
  assert.equal(ka154National.mobilityDirection, 'NATIONAL');

  // Bilateral partner region country TR -> CH emits warning
  const switzerland = evaluateEligibility({
    ...createValidBaseline('KA122-VET'),
    sendingCountryCode: 'TR',
    receivingCountryCode: 'CH',
  });
  assert.equal(switzerland.isEligible, true);
  assert.equal(switzerland.status, 'ELIGIBLE_WITH_WARNINGS');
  assert.ok(switzerland.warnings.some((w) => w.code === 'PARTNER_REGION_BILATERAL_RULES'));
});

test('PKG-EXP-32 Matrix 3: Exact duration, participant and age boundaries (VET, SCH, ADU, HED)', () => {
  // KA122-VET: VET_SHORT_TERM 9/10/89/90 days + 30/31 participants
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-VET'), durationDays: 9 }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-VET'), durationDays: 10 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-VET'), durationDays: 89 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-VET'), durationDays: 90 }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-VET'), participantCount: 30 }).isEligible,
    true,
  );
  const vetCap = evaluateEligibility({ ...createValidBaseline('KA122-VET'), participantCount: 31 });
  assert.equal(vetCap.isEligible, false);
  assert.ok(vetCap.blockingErrors.some((e) => e.code === 'KA122_VET_PARTICIPANT_CAP'));

  // KA122-SCH: SHORT_TERM_PUPIL_MOBILITY 9/10/29/30 days + 30/31 participants
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-SCH'), durationDays: 9 }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-SCH'), durationDays: 10 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-SCH'), durationDays: 29 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-SCH'), durationDays: 30 }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-SCH'), participantCount: 30 }).isEligible,
    true,
  );
  const schCap = evaluateEligibility({ ...createValidBaseline('KA122-SCH'), participantCount: 31 });
  assert.equal(schCap.isEligible, false);
  assert.ok(schCap.blockingErrors.some((e) => e.code === 'KA122_SCH_PARTICIPANT_CAP'));

  // KA122-ADU: ADULT_GROUP_MOBILITY 1/2/30/31 days + 1/2 learners
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-ADU'), durationDays: 1 }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-ADU'), durationDays: 2 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-ADU'), durationDays: 30 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-ADU'), durationDays: 31 }).isEligible,
    false,
  );
  const aduMin = evaluateEligibility({ ...createValidBaseline('KA122-ADU'), participantCount: 1 });
  assert.equal(aduMin.isEligible, false);
  assert.ok(aduMin.blockingErrors.some((e) => e.code === 'ADU_GROUP_MIN_LEARNERS'));
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA122-ADU'), participantCount: 2 }).isEligible,
    true,
  );

  // KA131-HED: LONG_TERM_SMP 1/2/12/13 months + SHORT_TERM_DOCTORAL & BLENDED_BIP 4/5/30/31 days + virtual component
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA131-HED'), durationMonths: 1 }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA131-HED'), durationMonths: 2 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA131-HED'), durationMonths: 12 }).isEligible,
    true,
  );
  assert.equal(
    evaluateEligibility({ ...createValidBaseline('KA131-HED'), durationMonths: 13 }).isEligible,
    false,
  );

  const docBase: EligibilityDecisionInput = {
    ...createValidBaseline('KA131-HED'),
    ka131TraineeshipMode: 'SHORT_TERM_DOCTORAL',
    durationMonths: undefined,
  };
  assert.equal(evaluateEligibility({ ...docBase, durationDays: 4 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...docBase, durationDays: 5 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...docBase, durationDays: 30 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...docBase, durationDays: 31 }).isEligible, false);

  const bipBase: EligibilityDecisionInput = {
    ...createValidBaseline('KA131-HED'),
    ka131TraineeshipMode: 'BLENDED_BIP',
    durationMonths: undefined,
    durationDays: 10,
  };
  const bipNoVirtual = evaluateEligibility({ ...bipBase, ka131HasVirtualComponent: false });
  assert.equal(bipNoVirtual.isEligible, false);
  assert.ok(bipNoVirtual.blockingErrors.some((e) => e.code === 'KA131_BIP_VIRTUAL_COMPONENT_REQUIRED'));
  assert.equal(
    evaluateEligibility({ ...bipBase, ka131HasVirtualComponent: true }).isEligible,
    true,
  );
});

test('PKG-EXP-32 Matrix 4: Exact duration, participant and age boundaries (KA152-YOU, KA153-YOU, KA154-YOU)', () => {
  // KA152-YOU: days 4/5/21/22, pax 15/16/60/61, age 12/13/30/31, leader 17/18
  const ka152 = createValidBaseline('KA152-YOU');
  assert.equal(evaluateEligibility({ ...ka152, durationDays: 4 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka152, durationDays: 5 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka152, durationDays: 21 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka152, durationDays: 22 }).isEligible, false);

  assert.equal(evaluateEligibility({ ...ka152, participantCount: 15 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka152, participantCount: 16 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka152, participantCount: 60 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka152, participantCount: 61 }).isEligible, false);

  assert.equal(evaluateEligibility({ ...ka152, minParticipantAge: 12 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka152, minParticipantAge: 13 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka152, maxParticipantAge: 30 }).isEligible, true);
  const ka152Over30 = evaluateEligibility({ ...ka152, maxParticipantAge: 31 });
  assert.equal(ka152Over30.isEligible, false);
  assert.ok(ka152Over30.recommendedActions.some((r) => r.actionCode === 'KA153-YOU'));

  assert.equal(evaluateEligibility({ ...ka152, groupLeaderAge: 17 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka152, groupLeaderAge: 18 }).isEligible, true);

  // KA153-YOU: days 1/2/60/61, pax 0/1/50/51, age 65 allowed (no upper age limit)
  const ka153 = createValidBaseline('KA153-YOU');
  assert.equal(evaluateEligibility({ ...ka153, durationDays: 1 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka153, durationDays: 2 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka153, durationDays: 60 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka153, durationDays: 61 }).isEligible, false);

  assert.equal(evaluateEligibility({ ...ka153, participantCount: 0 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka153, participantCount: 1 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka153, participantCount: 50 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka153, participantCount: 51 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka153, maxParticipantAge: 65 }).isEligible, true);

  // KA154-YOU: months 2/3/24/25, pax 3/4, physical event pax 3/4, coaching 12/13 warning
  const ka154 = createValidBaseline('KA154-YOU');
  assert.equal(evaluateEligibility({ ...ka154, durationMonths: 2 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka154, durationMonths: 3 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka154, durationMonths: 24 }).isEligible, true);
  assert.equal(evaluateEligibility({ ...ka154, durationMonths: 25 }).isEligible, false);

  assert.equal(evaluateEligibility({ ...ka154, participantCount: 3 }).isEligible, false);
  assert.equal(evaluateEligibility({ ...ka154, participantCount: 4 }).isEligible, true);

  assert.equal(
    evaluateEligibility({
      ...ka154,
      ka154HasPhysicalMobility: true,
      ka154PhysicalEventParticipants: 3,
    }).isEligible,
    false,
  );
  assert.equal(
    evaluateEligibility({
      ...ka154,
      ka154HasPhysicalMobility: true,
      ka154PhysicalEventParticipants: 4,
    }).isEligible,
    true,
  );

  const coaching12 = evaluateEligibility({ ...ka154, ka154CoachingDays: 12 });
  assert.equal(coaching12.isEligible, true);
  assert.equal(
    coaching12.warnings.some((w) => w.code === 'KA154_COACHING_CAP_EXCEEDED'),
    false,
  );

  const coaching13 = evaluateEligibility({ ...ka154, ka154CoachingDays: 13 });
  assert.equal(coaching13.isEligible, true);
  assert.equal(coaching13.status, 'ELIGIBLE_WITH_WARNINGS');
  assert.ok(coaching13.warnings.some((w) => w.code === 'KA154_COACHING_CAP_EXCEEDED'));
});

test('PKG-EXP-32 Matrix 5: Multi-sector grant calculator across all 11 actions & 5 informational programmes integrity', () => {
  const budgetInputs: MultiSectorGrantBudgetInput[] = [
    { actionCode: 'KA121-VET', sendingCountryCode: 'TR', receivingCountryCode: 'DE', participantCount: 10, durationDays: 14 },
    { actionCode: 'KA122-VET', sendingCountryCode: 'DE', receivingCountryCode: 'TR', participantCount: 8, durationDays: 14 },
    { actionCode: 'KA121-SCH', sendingCountryCode: 'TR', receivingCountryCode: 'ES', participantCount: 10, durationDays: 7, isGroupMobility: true },
    { actionCode: 'KA122-SCH', sendingCountryCode: 'DE', receivingCountryCode: 'ES', participantCount: 4, durationDays: 5, isStaffCourse: true, participantRole: 'STAFF' },
    { actionCode: 'KA121-ADU', sendingCountryCode: 'TR', receivingCountryCode: 'NL', participantCount: 6, durationDays: 7 },
    { actionCode: 'KA122-ADU', sendingCountryCode: 'TR', receivingCountryCode: 'IT', participantCount: 4, durationDays: 5, participantRole: 'STAFF' },
    { actionCode: 'KA131-HED', sendingCountryCode: 'TR', receivingCountryCode: 'DE', participantCount: 3, ka131TraineeshipMode: 'LONG_TERM_SMP', durationMonths: 3 },
    { actionCode: 'KA151-YOU', sendingCountryCode: 'TR', receivingCountryCode: 'DE', participantCount: 20, durationDays: 7, apvEnabled: true },
    { actionCode: 'KA152-YOU', sendingCountryCode: 'TR', receivingCountryCode: 'ES', participantCount: 24, durationDays: 8 },
    { actionCode: 'KA153-YOU', sendingCountryCode: 'DE', receivingCountryCode: 'TR', participantCount: 16, durationDays: 5 },
    { actionCode: 'KA154-YOU', sendingCountryCode: 'TR', receivingCountryCode: 'TR', ka154Scope: 'NATIONAL', participantCount: 25, durationMonths: 12, ka154CoachingDays: 6 },
  ];

  assert.equal(budgetInputs.length, 11);
  for (const input of budgetInputs) {
    const res = calculateMultiSectorGrantBudget(input);
    assert.equal(res.actionCode, input.actionCode);
    assert.ok(Number.isFinite(res.grandTotalEur) && res.grandTotalEur > 0, `${input.actionCode} budget must be positive`);
    if (input.actionCode === 'KA154-YOU') {
      assert.equal(res.breakdown.travelSupportEur, 0, 'National KA154-YOU without physical travel must have 0 travel grant');
    }
  }

  // Out-of-scope 5 informational programmes cross-check
  assert.equal(INFORMATIONAL_PROGRAMME_SLUGS.length, 5);
  assert.equal(INFORMATIONAL_PROGRAMMES.length, 5);
  for (const slug of INFORMATIONAL_PROGRAMME_SLUGS) {
    const guide = INFORMATIONAL_PROGRAMMES.find((g) => g.slug === slug);
    assert.ok(guide, `Informational programme ${slug} must exist`);
    assert.ok(guide.overviewTr.length > 20 && guide.overviewEn.length > 20);
    assert.ok(guide.eligibilityTr.length > 20 && guide.eligibilityEn.length > 20);
    assert.ok(guide.keyRulesAndDurations.length >= 3);
    assert.ok(guide.exclusionReasonTr.length > 20 && guide.exclusionReasonEn.length > 20);
    assert.ok(guide.officialLinks.length >= 2);
    for (const link of guide.officialLinks) {
      assert.ok(link.url.startsWith('https://'), `Official link must use HTTPS: ${link.url}`);
    }
  }
});
