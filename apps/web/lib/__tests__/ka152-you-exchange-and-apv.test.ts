import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApplicationDraftState,
  DEFAULT_DRAFT_STATE,
  DEFAULT_KA151_YOU_YOUTHPASS,
  DEFAULT_KA152_YOU_PLAN,
  DEFAULT_OFFICIAL_QUESTIONS_KA152_YOU,
  KA152_YOU_RULES,
  buildStarterKa152DailyProgramme,
  calculateDraftCompletion,
  calculateKa152BudgetSummary,
  validateKa152YouPlan,
} from '../application-draft-schema';
import {
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../draft-narrative-prompt';

test('validateKa152YouPlan flags participant count below 16 or above 60 immediately', () => {
  const validDefault = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    minorSafeguardingConfirmed: true,
  });
  assert.equal(validDefault.isValid, true);
  assert.equal(validDefault.totalYoungParticipants, 16);

  const tooFew = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    partnerGroups: DEFAULT_KA152_YOU_PLAN.partnerGroups.map((g) => ({
      ...g,
      youngParticipantsCount: 5,
    })),
  });
  assert.equal(tooFew.isValid, false);
  assert.ok(tooFew.issues.some((i) => i.code === 'PARTICIPANTS_BELOW_MIN'));

  const tooMany = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    partnerGroups: DEFAULT_KA152_YOU_PLAN.partnerGroups.map((g) => ({
      ...g,
      youngParticipantsCount: 35,
    })),
  });
  assert.equal(tooMany.isValid, false);
  assert.ok(tooMany.issues.some((i) => i.code === 'PARTICIPANTS_ABOVE_MAX'));
});

test('validateKa152YouPlan flags duration outside 5-21 days, < 2 countries, and missing or underage (<18) group leader', () => {
  const tooShort = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    activityDurationDays: 4,
  });
  assert.equal(tooShort.isValid, false);
  assert.ok(tooShort.issues.some((i) => i.code === 'DURATION_OUT_OF_RANGE'));

  const tooLong = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    activityDurationDays: 22,
  });
  assert.equal(tooLong.isValid, false);
  assert.ok(tooLong.issues.some((i) => i.code === 'DURATION_OUT_OF_RANGE'));

  const singleCountry = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    partnerGroups: [
      { ...DEFAULT_KA152_YOU_PLAN.partnerGroups[0], youngParticipantsCount: 16 },
    ],
  });
  assert.equal(singleCountry.isValid, false);
  assert.ok(singleCountry.issues.some((i) => i.code === 'INSUFFICIENT_COUNTRIES'));

  const underageLeader = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    partnerGroups: [
      DEFAULT_KA152_YOU_PLAN.partnerGroups[0],
      { ...DEFAULT_KA152_YOU_PLAN.partnerGroups[1], minGroupLeaderAge: 17 },
    ],
  });
  assert.equal(underageLeader.isValid, false);
  assert.ok(underageLeader.issues.some((i) => i.code === 'GROUP_LEADER_UNDERAGE'));

  const noLeader = validateKa152YouPlan({
    ...DEFAULT_KA152_YOU_PLAN,
    partnerGroups: [
      DEFAULT_KA152_YOU_PLAN.partnerGroups[0],
      { ...DEFAULT_KA152_YOU_PLAN.partnerGroups[1], groupLeadersCount: 0 },
    ],
  });
  assert.equal(noLeader.isValid, false);
  assert.ok(noLeader.issues.some((i) => i.code === 'MISSING_GROUP_LEADER'));
});

test('calculateKa152BudgetSummary includes APV participants, unit support, and APV travel cost when APV is enabled', () => {
  const planWithoutApv = {
    ...DEFAULT_KA152_YOU_PLAN,
    apv: { ...DEFAULT_KA152_YOU_PLAN.apv, enabled: false },
  };
  const withoutApv = calculateKa152BudgetSummary(planWithoutApv);
  assert.equal(withoutApv.apvEnabled, false);
  assert.equal(withoutApv.apvParticipants, 0);
  assert.equal(withoutApv.apvOrgSupportEur, 0);
  assert.equal(withoutApv.apvTravelEur, 0);
  assert.equal(withoutApv.apvSubtotalEur, 0);
  assert.equal(withoutApv.totalParticipantsIncludingApv, withoutApv.mainTotalParticipants);
  assert.equal(withoutApv.grandTotalEur, withoutApv.mainSubtotalEur);

  const planWithApv = {
    ...DEFAULT_KA152_YOU_PLAN,
    apv: { ...DEFAULT_KA152_YOU_PLAN.apv, enabled: true, durationDays: 2 as const },
  };
  const withApv = calculateKa152BudgetSummary(planWithApv);
  assert.equal(withApv.apvEnabled, true);
  // 2 groups * (1 leader + 1 youth) = 4 APV participants
  assert.equal(withApv.apvParticipants, 4);
  assert.equal(
    withApv.apvOrgSupportEur,
    4 * KA152_YOU_RULES.apvUnitSupportEurPerParticipant,
  );
  // Non-host DE group has 2 APV pax in BAND_500_1999 standard (309 EUR) = 618 EUR
  assert.equal(withApv.apvTravelEur, 2 * 309);
  assert.equal(withApv.apvSubtotalEur, withApv.apvOrgSupportEur + withApv.apvTravelEur);
  assert.equal(withApv.totalParticipantsIncludingApv, withoutApv.mainTotalParticipants + 4);
  assert.equal(withApv.grandTotalEur, withoutApv.mainSubtotalEur + withApv.apvSubtotalEur);
});

test('buildStarterKa152DailyProgramme covers all 5 core non-formal session pillars', () => {
  const schedule = buildStarterKa152DailyProgramme(7, 'tr');
  assert.ok(schedule.length >= 10);
  const types = new Set(schedule.map((s) => s.sessionType));
  assert.ok(types.has('ICEBREAKER'));
  assert.ok(types.has('THEMATIC_WORKSHOP'));
  assert.ok(types.has('INTERCULTURAL_NIGHT'));
  assert.ok(types.has('REFLECTION_EVALUATION'));
  assert.ok(types.has('YOUTHPASS_SESSION'));
});

test('KA152-YOU draft completion and TR/EN narrative prompt work cleanly without fake OIDs or VET jargon', () => {
  const ka152Draft: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA152',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      formType: 'KA152',
      sectorCode: 'YOU',
      actionCode: 'KA152-YOU',
      applicantName: 'Akdeniz Genclik Toplulugu',
      applicantOid: '',
      applicantCity: 'Antalya',
      projectTitle: 'Green Bridges Youth Exchange',
      projectDurationMonths: 12,
      applicationLanguage: 'tr',
    },
    ka152YouPlan: {
      ...DEFAULT_KA152_YOU_PLAN,
      venueCity: 'Antalya',
      exchangeTheme: 'Iklim Eylemi ve Genclik Katilimi',
      apv: {
        ...DEFAULT_KA152_YOU_PLAN.apv,
        enabled: true,
        durationDays: 2,
        objectives: 'Mekan guvenligi ve program ortaklastirma',
      },
      minorSafeguardingConfirmed: true,
    },
    ka151Youthpass: {
      ...DEFAULT_KA151_YOU_YOUTHPASS,
      reflectionPlan: 'Her aksam yansitma cemberi',
      mentorSupportNotes: '18+ grup lideri rehberligi',
    },
  };

  const completion = calculateDraftCompletion(ka152Draft);
  assert.equal(completion.sectionPercentages.ka152Groups, 100);
  assert.equal(completion.sectionPercentages.ka152ApvProgramme, 100);

  const questions = resolveNarrativeQuestions(ka152Draft);
  assert.equal(questions.length, DEFAULT_OFFICIAL_QUESTIONS_KA152_YOU.length);
  assert.equal(questions[0].code, 'KA152-REL-01');

  const promptTr = buildDraftNarrativePrompt({
    draft: ka152Draft,
    batchQuestions: questions,
    outputLanguage: 'tr',
  });
  assert.ok(promptTr.includes('KA152-YOU'));
  assert.ok(promptTr.includes('ADVANCE PLANNING VISIT (APV) ENABLED'));
  assert.ok(promptTr.includes('MANDATORY MINOR SAFEGUARDING'));
  assert.ok(promptTr.includes('Youthpass'));
  assert.ok(promptTr.includes('TURKISH'));
  assert.equal(promptTr.includes('E10000000'), false);
  assert.equal(promptTr.includes('KA122-VET'), false);

  const promptEn = buildDraftNarrativePrompt({
    draft: ka152Draft,
    batchQuestions: questions,
    outputLanguage: 'en',
  });
  assert.ok(promptEn.includes('ENGLISH'));
  assert.ok(promptEn.includes('Green Bridges Youth Exchange'));
});
