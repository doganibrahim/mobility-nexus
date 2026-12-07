import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ERASMUS_COUNTRY_GROUP_RATES,
  ERASMUS_GRANT_RULES,
  ERASMUS_TRAVEL_DISTANCE_BANDS,
} from '../constants';
import {
  calculateMultiSectorGrantBudget,
  calculateStaffCourseFeeGrant,
  calculateTravelGrant,
  checkKa122Eligibility,
  getCountryGrantGroup,
  makeDecision,
  resolveTravelDistanceBand,
  scoreAssessment,
  scoreHost,
  validateActivityDuration,
} from '../calculations';

test('Bidirectional routes resolve destination country group (1, 2, 3) and calculate tiered day-15+ individual support accurately', () => {
  assert.equal(getCountryGrantGroup('FI'), 1);
  assert.equal(getCountryGrantGroup('DE'), 2);
  assert.equal(getCountryGrantGroup('TR'), 3);

  // TR -> FI (Group 1, 20 days VET Learner -> 14d @ 106 + 6d @ 70% of 106)
  const trToFi = calculateMultiSectorGrantBudget({
    actionCode: 'KA122-VET',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'FI',
    participantCount: 2,
    participantRole: 'LEARNER',
    durationDays: 20,
    distanceBand: 'BAND_2000_2999',
    isGreenTravel: false,
  });
  assert.equal(trToFi.mobilityDirection, 'TR_TO_EU');
  assert.equal(trToFi.countryGroup, 1);
  const expectedPerLearner = Math.round(14 * 106 + 6 * 106 * 0.7);
  assert.equal(trToFi.breakdown.individualSupportEur, expectedPerLearner * 2);
  assert.equal(trToFi.breakdown.travelSupportEur, 395 * 2);

  // DE -> TR (Group 3 incoming to Türkiye, 10 days VET Learner -> 10d @ 82)
  const deToTr = calculateMultiSectorGrantBudget({
    actionCode: 'KA122-VET',
    sendingCountryCode: 'DE',
    receivingCountryCode: 'TR',
    participantCount: 4,
    participantRole: 'LEARNER',
    durationDays: 10,
    distanceBand: 'BAND_500_1999',
  });
  assert.equal(deToTr.mobilityDirection, 'EU_TO_TR');
  assert.equal(deToTr.countryGroup, 3);
  assert.equal(deToTr.breakdown.individualSupportEur, 10 * 82 * 4);
  assert.ok(trToFi.breakdown.individualSupportEur / 2 > deToTr.breakdown.individualSupportEur / 4);
});

test('Travel distance bands cover all 7 official ranges and apply Green Travel rates + extra travel days', () => {
  assert.equal(Object.keys(ERASMUS_TRAVEL_DISTANCE_BANDS).length, 7);
  assert.equal(resolveTravelDistanceBand({ distanceKm: 55 }), 'BAND_10_99');
  assert.equal(resolveTravelDistanceBand({ distanceKm: 320 }), 'BAND_100_499');
  assert.equal(resolveTravelDistanceBand({ distanceKm: 1200 }), 'BAND_500_1999');
  assert.equal(resolveTravelDistanceBand({ distanceKm: 2500 }), 'BAND_2000_2999');
  assert.equal(resolveTravelDistanceBand({ distanceKm: 3500 }), 'BAND_3000_3999');
  assert.equal(resolveTravelDistanceBand({ distanceKm: 5200 }), 'BAND_4000_7999');
  assert.equal(resolveTravelDistanceBand({ distanceKm: 9000 }), 'BAND_8000_PLUS');

  const std = calculateTravelGrant({
    participantCount: 5,
    distanceBand: 'BAND_500_1999',
    isGreenTravel: false,
  });
  assert.equal(std.perParticipantEur, 309);
  assert.equal(std.totalEur, 309 * 5);
  assert.equal(std.extraTravelDays, 0);

  const green = calculateTravelGrant({
    participantCount: 5,
    distanceBand: 'BAND_500_1999',
    isGreenTravel: true,
    greenTravelExtraDays: 3,
  });
  assert.equal(green.perParticipantEur, 417);
  assert.equal(green.totalEur, 417 * 5);
  assert.equal(green.isGreenTravel, true);
  assert.equal(green.extraTravelDays, 3);
});

test('KA131-HED calculates monthly living support by country group + 150 EUR traineeship top-up and short-term BIP daily rates', () => {
  const smpGroup1 = calculateMultiSectorGrantBudget({
    actionCode: 'KA131-HED',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'SE', // Group 1 -> 600 EUR/mo
    participantCount: 2,
    durationMonths: 4,
    fewerOpportunitiesCount: 1,
    ka131TraineeshipMode: 'LONG_TERM_SMP',
    includeHedTraineeshipTopUp: true,
    distanceBand: 'BAND_2000_2999',
    isGreenTravel: true,
  });
  assert.equal(smpGroup1.countryGroup, 1);
  assert.equal(smpGroup1.breakdown.individualSupportEur, 4 * ERASMUS_COUNTRY_GROUP_RATES[1].hedSmpMonthlyBaseEur * 2);
  assert.equal(smpGroup1.breakdown.traineeshipTopUpEur, 4 * ERASMUS_GRANT_RULES.hedTraineeshipTopUpMonthlyEur * 2);
  assert.equal(smpGroup1.breakdown.inclusionSupportEur, 4 * ERASMUS_GRANT_RULES.hedFewerOpportunitiesTopUpMonthlyEur * 1);
  assert.equal(smpGroup1.breakdown.travelSupportEur, 535 * 2);

  const bipShort = calculateMultiSectorGrantBudget({
    actionCode: 'KA131-HED',
    sendingCountryCode: 'DE',
    receivingCountryCode: 'ES',
    participantCount: 3,
    durationDays: 18, // 14d @ 79 + 4d @ 56
    fewerOpportunitiesCount: 1,
    ka131TraineeshipMode: 'BLENDED_BIP',
    distanceBand: 'BAND_500_1999',
  });
  assert.equal(bipShort.mobilityDirection, 'EU_TO_EU');
  assert.equal(bipShort.breakdown.individualSupportEur, (14 * 79 + 4 * 56) * 3);
  assert.equal(bipShort.breakdown.inclusionSupportEur, 150);
});

test('KA122-SCH and KA122-ADU Staff Courses enforce 80 EUR/day, max 800 EUR (10 days) per participant cap and 20-day project warning', () => {
  const courseCalc = calculateStaffCourseFeeGrant({
    participantCount: 3,
    courseDaysPerParticipant: 12, // exceeds 10-day per-pax cap -> billed 10d = 800 EUR/pax, 30 project days > 20 warning
  });
  assert.equal(courseCalc.billableDaysPerParticipant, 10);
  assert.equal(courseCalc.cappedByPerParticipantLimit, true);
  assert.equal(courseCalc.perParticipantEur, 800);
  assert.equal(courseCalc.totalEur, 2400);
  assert.equal(courseCalc.exceedsProject20DayWarning, true);

  const schBudget = calculateMultiSectorGrantBudget({
    actionCode: 'KA122-SCH',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'IE', // Group 1
    participantCount: 3,
    participantRole: 'STAFF',
    isStaffCourse: true,
    durationDays: 12,
    courseFeeDaysPerParticipant: 12,
    distanceBand: 'BAND_2000_2999',
  });
  assert.equal(schBudget.breakdown.courseFeesEur, 2400);
  assert.ok(schBudget.warningsTr.length >= 2);
});

test('KA152-YOU, KA153-YOU (APV, visa, inclusion) and KA154-YOU (management, coaching, 60k ceiling) compute accurately', () => {
  const ka152 = calculateMultiSectorGrantBudget({
    actionCode: 'KA152-YOU',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'DE', // Group 2 -> 58 EUR/d
    participantCount: 20,
    accompanyingPersonsCount: 2,
    durationDays: 7,
    distanceBand: 'BAND_500_1999',
    isGreenTravel: true,
    greenTravelExtraDays: 2,
    apvEnabled: true,
    apvParticipantsCount: 2,
    fewerOpportunitiesCount: 4,
    visaAndExceptionalCostsEur: 1200,
  });
  assert.equal(ka152.breakdown.apvSupportEur, 2 * 680);
  assert.equal(ka152.breakdown.inclusionSupportEur, 4 * 125);
  assert.equal(ka152.breakdown.visaAndExceptionalEur, 1200);
  assert.equal(ka152.breakdown.organisationalSupportEur, 58 * (7 + 2) * 22);
  assert.equal(ka152.breakdown.travelSupportEur, 417 * 22);

  const ka154National = calculateMultiSectorGrantBudget({
    actionCode: 'KA154-YOU',
    sendingCountryCode: 'TR',
    receivingCountryCode: 'TR',
    ka154Scope: 'NATIONAL',
    ka154HasPhysicalMobility: false,
    participantCount: 30,
    durationMonths: 12,
    ka154CoachingDays: 15, // capped at 12
    fewerOpportunitiesCount: 6,
  });
  assert.equal(ka154National.mobilityDirection, 'NATIONAL');
  assert.equal(ka154National.breakdown.travelSupportEur, 0);
  assert.equal(ka154National.breakdown.projectManagementEur, 12 * 500);
  assert.equal(ka154National.breakdown.coachingSupportEur, 12 * 241);
  assert.equal(ka154National.breakdown.inclusionSupportEur, 6 * 125);
  assert.equal(ka154National.exceedsActionCeiling, false);
  assert.equal(ka154National.ceilingEur, 60000);
});

test('Existing VET calculation functions remain 100% backwards-compatible', () => {
  const dur = validateActivityDuration('VET_SHORT_TERM', 14, 'tr');
  assert.equal(dur.isValid, true);

  const elig = checkKa122Eligibility({
    accredited: 'no',
    participantCount: 15,
    projectDurationMonths: 12,
    pastKa122GrantsCount: 0,
    mobilityStrategy: 'ad_hoc',
  });
  assert.equal(elig.isEligibleForKa122, true);
  assert.equal(elig.recommendedPathway, 'KA122-VET');

  const dec = makeDecision({
    accredited: 'no',
    institutionNeed: 'Endüstri 4.0 PLC uygulama becerilerini artırma ihtiyacı',
    erasmusPlan: '',
    escoTerm: 'Industrial Robotics',
    iscedCode: '0714',
    language: 75,
    competenceScore: 68,
    targetScore: 85,
    hostScore: 82,
    participantCount: 12,
  });
  assert.equal(dec.action, 'KA122-VET');
  assert.equal(dec.isDataValid, true);

  const hostScore = scoreHost({});
  assert.ok(hostScore.score >= 0 && hostScore.score <= 100);

  const assessment = scoreAssessment({
    1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4,
    7: 4, 8: 4, 9: 4, 10: 4, 11: 4, 12: 4,
  });
  assert.equal(assessment.score, 80);
});
