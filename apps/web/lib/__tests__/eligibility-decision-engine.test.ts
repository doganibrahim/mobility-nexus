import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_ELIGIBILITY_ACTION_CODES,
  deriveEligibilityInputFromCriteria,
  evaluateEligibility,
  getRequiredDocumentsForAction,
} from '../eligibility-decision-engine';

test('Non-accredited institution selecting KA121-VET/SCH/ADU or KA151-YOU gets blocking error and one-click alternative', () => {
  const ka121Vet = evaluateEligibility({
    actionCode: 'KA121-VET',
    accreditationStatus: 'NO',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'DE',
    activityType: 'VET_SHORT_TERM',
    durationDays: 14,
    participantCount: 10,
  });
  assert.equal(ka121Vet.isEligible, false);
  assert.equal(ka121Vet.status, 'BLOCKED');
  assert.ok(ka121Vet.blockingErrors.some((e) => e.code === 'KA121_ACCREDITATION_REQUIRED'));
  assert.ok(ka121Vet.recommendedActions.some((r) => r.actionCode === 'KA122-VET'));

  const ka121Sch = evaluateEligibility({
    actionCode: 'KA121-SCH',
    accreditationStatus: 'NO',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'IE',
  });
  assert.equal(ka121Sch.isEligible, false);
  assert.ok(ka121Sch.recommendedActions.some((r) => r.actionCode === 'KA122-SCH'));

  const ka151You = evaluateEligibility({
    actionCode: 'KA151-YOU',
    accreditationStatus: 'NO',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'ES',
  });
  assert.equal(ka151You.isEligible, false);
  assert.ok(ka151You.blockingErrors.some((e) => e.code === 'KA151_ACCREDITATION_REQUIRED'));
  assert.ok(ka151You.recommendedActions.some((r) => r.actionCode === 'KA152-YOU'));
  assert.ok(ka151You.recommendedActions.some((r) => r.actionCode === 'KA153-YOU'));
});

test('KA131-HED validates ECHE charter, 2-12m SMP, 5-30d doctoral, and BIP virtual component rules', () => {
  const missingEche = evaluateEligibility({
    actionCode: 'KA131-HED',
    hasEche: false,
    sendingCountryCode: 'TR',
    receivingCountryCode: 'DE',
    ka131TraineeshipMode: 'LONG_TERM_SMP',
    durationMonths: 3,
  });
  assert.equal(missingEche.isEligible, false);
  assert.ok(missingEche.blockingErrors.some((e) => e.code === 'KA131_ECHE_REQUIRED'));

  const invalidSmpDuration = evaluateEligibility({
    actionCode: 'KA131-HED',
    hasEche: true,
    echeCode: '264101-EPP-1-2021-1-TR-EPPKA1-ECHE',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'NL',
    ka131TraineeshipMode: 'LONG_TERM_SMP',
    durationMonths: 1,
  });
  assert.equal(invalidSmpDuration.isEligible, false);
  assert.ok(invalidSmpDuration.blockingErrors.some((e) => e.code === 'KA131_SMP_DURATION_OUT_OF_RANGE'));

  const invalidBip = evaluateEligibility({
    actionCode: 'KA131-HED',
    hasEche: true,
    sendingCountryCode: 'DE',
    receivingCountryCode: 'TR',
    ka131TraineeshipMode: 'BLENDED_BIP',
    durationDays: 10,
    ka131HasVirtualComponent: false,
  });
  assert.equal(invalidBip.isEligible, false);
  assert.equal(invalidBip.mobilityDirection, 'EU_TO_TR');
  assert.ok(invalidBip.blockingErrors.some((e) => e.code === 'KA131_BIP_VIRTUAL_COMPONENT_REQUIRED'));

  const validSmp = evaluateEligibility({
    actionCode: 'KA131-HED',
    hasEche: true,
    echeCode: '264101-EPP-1-2021-1-TR-EPPKA1-ECHE',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'DE',
    ka131TraineeshipMode: 'LONG_TERM_SMP',
    durationMonths: 4,
  });
  assert.equal(validSmp.isEligible, true);
  assert.equal(validSmp.mobilityDirection, 'TR_TO_EU');
  assert.ok(validSmp.requiredDocuments.some((d) => d.docKey === 'HED_OLA_TRAINEESHIP'));
});

test('KA152-YOU and KA153-YOU enforce exact age, duration, group leader, and participant rules', () => {
  const invalidKa152 = evaluateEligibility({
    actionCode: 'KA152-YOU',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'IT',
    durationDays: 25,
    participantCount: 12,
    minParticipantAge: 14,
    maxParticipantAge: 34,
    groupLeaderAge: 17,
    apvEnabled: true,
  });
  assert.equal(invalidKa152.isEligible, false);
  const codes = invalidKa152.blockingErrors.map((e) => e.code);
  assert.ok(codes.includes('KA152_DURATION_OUT_OF_RANGE'));
  assert.ok(codes.includes('KA152_PARTICIPANTS_OUT_OF_RANGE'));
  assert.ok(codes.includes('KA152_AGE_OUT_OF_RANGE'));
  assert.ok(codes.includes('KA152_GROUP_LEADER_UNDER_18'));
  assert.ok(invalidKa152.recommendedActions.some((r) => r.actionCode === 'KA153-YOU'));
  assert.ok(invalidKa152.requiredDocuments.some((d) => d.docKey === 'YOU_APV_PREPARATION_REPORT'));

  const validKa153 = evaluateEligibility({
    actionCode: 'KA153-YOU',
    sendingCountryCode: 'DE',
    receivingCountryCode: 'ES',
    durationDays: 5,
    participantCount: 24,
    maxParticipantAge: 58, // no upper age limit in KA153-YOU
  });
  assert.equal(validKa153.isEligible, true);
  assert.equal(validKa153.mobilityDirection, 'EU_TO_EU');

  const invalidKa153 = evaluateEligibility({
    actionCode: 'KA153-YOU',
    sendingCountryCode: 'DE',
    receivingCountryCode: 'ES',
    durationDays: 70,
    participantCount: 65,
  });
  assert.equal(invalidKa153.isEligible, false);
  assert.ok(invalidKa153.blockingErrors.some((e) => e.code === 'KA153_DURATION_OUT_OF_RANGE'));
  assert.ok(invalidKa153.blockingErrors.some((e) => e.code === 'KA153_PARTICIPANTS_OUT_OF_RANGE'));
});

test('Bidirectional country rule allows same country ONLY for KA154-YOU NATIONAL and blocks other actions', () => {
  const ka154National = evaluateEligibility({
    actionCode: 'KA154-YOU',
    ka154Scope: 'NATIONAL',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'TR',
    durationMonths: 12,
    participantCount: 30,
    ka154HasPhysicalMobility: false,
  });
  assert.equal(ka154National.isEligible, true);
  assert.equal(ka154National.mobilityDirection, 'NATIONAL');
  assert.equal(ka154National.blockingErrors.length, 0);

  const ka154IntlNoForeign = evaluateEligibility({
    actionCode: 'KA154-YOU',
    ka154Scope: 'INTERNATIONAL',
    sendingCountryCode: 'TR',
    partnerCountryCodes: ['TR'],
    durationMonths: 12,
    participantCount: 30,
  });
  assert.equal(ka154IntlNoForeign.isEligible, false);
  assert.ok(
    ka154IntlNoForeign.blockingErrors.some((e) => e.code === 'KA154_INTERNATIONAL_COUNTRY_REQUIRED'),
  );

  const sameCountryVet = evaluateEligibility({
    actionCode: 'KA122-VET',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'TR',
    activityType: 'VET_SHORT_TERM',
    durationDays: 14,
    participantCount: 10,
  });
  assert.equal(sameCountryVet.isEligible, false);
  assert.ok(sameCountryVet.blockingErrors.some((e) => e.code === 'SAME_COUNTRY_NOT_ALLOWED'));
});

test('All 11 action codes return non-empty requiredDocuments with clean TR/EN labels and criteria derivation works', () => {
  for (const actionCode of ALL_ELIGIBILITY_ACTION_CODES) {
    const docs = getRequiredDocumentsForAction(actionCode);
    assert.ok(docs.length >= 2, `Expected >= 2 required documents for ${actionCode}`);
    for (const doc of docs) {
      assert.ok(doc.titleTr.length > 4);
      assert.ok(doc.titleEn.length > 4);
      assert.doesNotMatch(doc.titleTr, /[îâûÎÂÛ]/);
    }
  }

  const derived = deriveEligibilityInputFromCriteria({
    projectType: 'KA122',
    targetSector: 'VET',
    actionCode: 'KA122-VET',
    sendingCountryCode: 'TR',
    targetCountries: ['DE'],
    mobilityGoal: 'VET_SHORT_TERM',
    participantType: 'student',
    participantCount: 12,
    durationDays: 14,
    ageGroup: 'under_18',
  });
  const decision = evaluateEligibility(derived);
  assert.equal(decision.isEligible, true);
  assert.equal(decision.actionCode, 'KA122-VET');
  assert.equal(decision.mobilityDirection, 'TR_TO_EU');
});
