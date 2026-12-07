import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_KA154_YOU_PLAN,
  KA154_DECISION_MAKER_PRESETS,
  KA154_EVENT_FORMAT_OPTIONS,
  KA154_YOU_RULES,
  calculateKa154BudgetSummary,
  validateKa154YouPlan,
} from '../ka154-you-helpers';
import {
  DEFAULT_DRAFT_STATE,
  DEFAULT_OFFICIAL_QUESTIONS_KA154_YOU,
  calculateDraftCompletion,
} from '../application-draft-schema';
import {
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../draft-narrative-prompt';

test('KA154-YOU NATIONAL scope validates cleanly with 1 country and zero foreign host requirement', () => {
  const plan = {
    ...DEFAULT_KA154_YOU_PLAN,
    scope: 'NATIONAL' as const,
    partnerCountryCodes: [],
    hasPhysicalMobility: false,
    targetDecisionMakers: ['Belediye / Kent Konseyi'],
    civicParticipationTheme: 'Yerel gençlik bütçesi ve katılımcı belediyecilik',
  };

  const result = validateKa154YouPlan(plan, 'TR');
  assert.equal(result.isValid, true);
  assert.equal(result.requiresForeignHost, false);
  assert.equal(result.foreignPartnerCountries.length, 0);
  assert.equal(result.issues.filter((i) => i.severity === 'error').length, 0);
});

test('KA154-YOU INTERNATIONAL scope requires at least 1 foreign partner country distinct from applicant country', () => {
  const invalidIntl = {
    ...DEFAULT_KA154_YOU_PLAN,
    scope: 'INTERNATIONAL' as const,
    partnerCountryCodes: ['TR'], // only applicant country — not a foreign partner
    hasPhysicalMobility: false,
  };
  const invalidResult = validateKa154YouPlan(invalidIntl, 'TR');
  assert.equal(invalidResult.isValid, false);
  assert.ok(
    invalidResult.issues.some(
      (i) => i.code === 'KA154_INTERNATIONAL_PARTNER_REQUIRED' && i.severity === 'error',
    ),
  );

  const validIntl = {
    ...invalidIntl,
    partnerCountryCodes: ['DE', 'IT'],
  };
  const validResult = validateKa154YouPlan(validIntl, 'TR');
  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.foreignPartnerCountries, ['DE', 'IT']);
  assert.equal(validResult.requiresForeignHost, false); // physical mobility is off
});

test('KA154-YOU conditional physical mobility toggles foreign host requirement and physical event budget', () => {
  const digitalBudget = calculateKa154BudgetSummary({
    ...DEFAULT_KA154_YOU_PLAN,
    projectDurationMonths: 10,
    coachingDays: 4,
    fewerOpportunitiesCount: 4,
    hasPhysicalMobility: false,
    physicalEventParticipants: 25, // ignored when physical mobility is disabled
  });
  assert.equal(digitalBudget.projectManagementEur, 10 * KA154_YOU_RULES.monthlyManagementEur);
  assert.equal(digitalBudget.coachingSupportEur, 4 * KA154_YOU_RULES.coachingDailyEur);
  assert.equal(digitalBudget.physicalEventsSupportEur, 0);
  assert.equal(digitalBudget.inclusionSupportEur, 4 * KA154_YOU_RULES.inclusionPerParticipantEur);
  assert.equal(digitalBudget.exceedsMaxCeiling, false);

  const physicalPlan = {
    ...DEFAULT_KA154_YOU_PLAN,
    scope: 'INTERNATIONAL' as const,
    partnerCountryCodes: ['ES'],
    hasPhysicalMobility: true,
    physicalEventParticipants: 20,
    physicalEventDays: 3,
    physicalVenueCountryCode: 'ES',
    physicalVenueCity: 'Valencia',
    coachingDays: 15, // exceeds cap of 12 -> capped in calculation + warning
  };
  const physicalValidation = validateKa154YouPlan(physicalPlan, 'TR');
  assert.equal(physicalValidation.isValid, true);
  assert.equal(physicalValidation.requiresForeignHost, true);
  assert.ok(physicalValidation.issues.some((i) => i.code === 'KA154_COACHING_CAP_EXCEEDED'));

  const physicalBudget = calculateKa154BudgetSummary(physicalPlan);
  assert.equal(physicalBudget.coachingDaysCapped, 12);
  assert.equal(physicalBudget.coachingSupportEur, 12 * 241);
  assert.equal(physicalBudget.physicalEventsSupportEur, 20 * 100);

  // Physical mobility enabled with < 4 physical participants triggers error
  const invalidPhysical = validateKa154YouPlan(
    { ...physicalPlan, physicalEventParticipants: 2 },
    'TR',
  );
  assert.equal(invalidPhysical.isValid, false);
  assert.ok(invalidPhysical.issues.some((i) => i.code === 'KA154_PHYSICAL_PAX_REQUIRED'));
});

test('KA154-YOU options, completion calculator, and TR/EN narrative prompts align with democratic participation standards', () => {
  assert.equal(KA154_EVENT_FORMAT_OPTIONS.length, 6);
  assert.ok(KA154_DECISION_MAKER_PRESETS.length >= 6);
  assert.equal(DEFAULT_OFFICIAL_QUESTIONS_KA154_YOU.length, 4);

  const draft = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA154' as const,
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      formType: 'KA154' as const,
      sectorCode: 'YOU' as const,
      actionCode: 'KA154-YOU' as const,
      applicantName: 'Gençlik Katılım İnisiyatifi',
      applicantOid: 'E10293847',
      projectTitle: 'Yerel Gençlik Meclisi ve Dijital İstişare',
      projectDurationMonths: 12,
      applicationLanguage: 'tr' as const,
    },
    ka154YouPlan: {
      ...DEFAULT_KA154_YOU_PLAN,
      scope: 'NATIONAL' as const,
      eventFormat: 'YOUTH_PARLIAMENT_SIMULATION' as const,
      targetDecisionMakers: ['Belediye / Kent Konseyi'],
      civicParticipationTheme: 'Gençlerin yerel iklim eylem planlarına katılımı',
      projectDurationMonths: 12,
      coachingDays: 6,
      hasPhysicalMobility: false,
    },
  };

  const completion = calculateDraftCompletion(draft);
  assert.ok(completion.sectionPercentages.ka154Participation >= 80);
  assert.ok(completion.overallPercentage > 0);

  const resolvedQuestions = resolveNarrativeQuestions(draft);
  assert.equal(resolvedQuestions.length, 4);
  assert.equal(resolvedQuestions[0].code, 'KA154-REL-01');

  const trPrompt = buildDraftNarrativePrompt({
    draft,
    batchQuestions: resolvedQuestions.slice(0, 2),
    outputLanguage: 'tr',
  });
  assert.match(trPrompt, /KA154-YOU/);
  assert.match(trPrompt, /NATIONAL/);
  assert.match(trPrompt, /500 EUR\/month/);
  assert.match(trPrompt, /Youth Parliament Simulation/);
  assert.doesNotMatch(trPrompt, /E10000000/);

  const enPrompt = buildDraftNarrativePrompt({
    draft,
    batchQuestions: resolvedQuestions.slice(0, 2),
    outputLanguage: 'en',
  });
  assert.match(enPrompt, /EU Youth Strategy/);
  assert.match(enPrompt, /DISABLED — Digital \/ Hybrid \/ Local/);
});
