import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApplicationDraftState,
  DEFAULT_DRAFT_STATE,
  DEFAULT_KA151_YOU_PLAN,
  DEFAULT_KA151_YOU_YOUTHPASS,
  DEFAULT_OFFICIAL_QUESTIONS_KA151_YOU,
  KA151_YOU_RULES,
  YOUTHPASS_KEY_COMPETENCES,
  YOUTH_NON_FORMAL_METHODS,
  calculateDraftCompletion,
  syncKa151AccreditationFromProfile,
  validateKa151YouPlan,
} from '../application-draft-schema';
import {
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../draft-narrative-prompt';

test('YOUTHPASS_KEY_COMPETENCES defines all 8 unique EU Key Competences with TR/EN metadata', () => {
  assert.equal(YOUTHPASS_KEY_COMPETENCES.length, 8);
  const codes = new Set(YOUTHPASS_KEY_COMPETENCES.map((c) => c.code));
  assert.equal(codes.size, 8);
  assert.ok(codes.has('MULTILINGUAL'));
  assert.ok(codes.has('PERSONAL_SOCIAL_LEARNING'));
  assert.ok(codes.has('CITIZENSHIP'));
  assert.ok(codes.has('ENTREPRENEURSHIP'));
  assert.ok(codes.has('CULTURAL_AWARENESS_EXPRESSION'));
  assert.ok(codes.has('DIGITAL'));
  assert.ok(codes.has('STEM_MATH_SCIENCE'));
  assert.ok(codes.has('LITERACY'));
  for (const item of YOUTHPASS_KEY_COMPETENCES) {
    assert.ok(item.labelTr.trim().length > 0);
    assert.ok(item.labelEn.trim().length > 0);
    assert.ok(item.exampleOutcomeTr.trim().length > 0);
    assert.ok(item.exampleOutcomeEn.trim().length > 0);
  }
  assert.ok(YOUTH_NON_FORMAL_METHODS.length >= 6);
});

test('syncKa151AccreditationFromProfile synchronizes YOU accreditation for SENDING, HOSTING, and dual-role orgs', () => {
  const sendingOrg = {
    capabilities: ['SENDING'],
    sectors: ['YOU'],
    sectorAccreditations: {
      YOU: {
        status: 'YES' as const,
        accreditationCode: '2024-1-TR01-KA150-YOU-000101',
        validUntil: '2027-12-31',
      },
    },
  };
  const syncedSending = syncKa151AccreditationFromProfile(sendingOrg);
  assert.equal(syncedSending.accreditationCode, '2024-1-TR01-KA150-YOU-000101');
  assert.equal(syncedSending.accreditationValidUntil, '2027-12-31');
  assert.equal(syncedSending.accreditationStatus, 'YES');
  assert.equal(syncedSending.organisationRole, 'SENDING');
  assert.equal(syncedSending.syncedFromOrgProfile, true);

  const hostingOrg = {
    capabilities: ['HOSTING'],
    sectors: ['YOU'],
    sectorAccreditations: {
      YOU: {
        status: 'YES' as const,
        accreditationCode: '2025-1-DE04-KA150-YOU-000202',
        validUntil: '2027-12-31',
      },
    },
  };
  const syncedHosting = syncKa151AccreditationFromProfile(hostingOrg);
  assert.equal(syncedHosting.accreditationCode, '2025-1-DE04-KA150-YOU-000202');
  assert.equal(syncedHosting.organisationRole, 'HOSTING');
  assert.equal(syncedHosting.syncedFromOrgProfile, true);

  const dualOrg = {
    capabilities: ['SENDING', 'HOSTING'],
    sectors: ['YOU'],
    sectorAccreditations: {
      YOU: {
        status: 'YES' as const,
        accreditationCode: '2025-1-TR01-KA150-YOU-000303',
      },
    },
  };
  const syncedDual = syncKa151AccreditationFromProfile(dualOrg);
  assert.equal(syncedDual.organisationRole, 'BOTH');
  assert.equal(syncedDual.accreditationCode, '2025-1-TR01-KA150-YOU-000303');
});

test('validateKa151YouPlan enforces accreditation code, 13-30 age alignment, minor warning, inclusion bounds, and APV days', () => {
  const emptyCheck = validateKa151YouPlan(DEFAULT_KA151_YOU_PLAN, DEFAULT_KA151_YOU_YOUTHPASS);
  assert.equal(emptyCheck.isReady, false);
  assert.ok(emptyCheck.issues.some((i) => i.code === 'MISSING_ACCREDITATION_CODE'));
  assert.ok(emptyCheck.issues.some((i) => i.code === 'NO_ACTIVITIES_PLANNED'));

  const validPlan = {
    ...DEFAULT_KA151_YOU_PLAN,
    accreditationCode: '2024-1-TR01-KA150-YOU-000555',
    accreditationStatus: 'YES' as const,
    activityDistribution: {
      youthExchangesCount: 2,
      youthExchangesParticipants: 20,
      youthWorkerMobilitiesCount: 1,
      youthWorkerParticipants: 4,
      inclusionSupportParticipants: 6,
      apvCount: 1,
      apvParticipants: 2,
    },
    ageGroupDistribution: {
      age13to17: 6,
      age18to24: 10,
      age25to30: 4,
    },
    fewerOpportunitiesCount: 6,
    fewerOpportunitiesPercentage: 30,
    apvDays: 2 as const,
  };

  const validCheck = validateKa151YouPlan(validPlan, DEFAULT_KA151_YOU_YOUTHPASS);
  assert.equal(validCheck.isReady, true);
  assert.equal(validCheck.totalYouthAgeParticipants, 20);
  assert.equal(validCheck.totalPlannedParticipants, 24);
  assert.equal(validCheck.computedFewerOpportunitiesPercent, 30);
  assert.ok(validCheck.issues.some((i) => i.code === 'MINOR_PARTICIPANTS_SUPERVISION'));

  const badInclusion = validateKa151YouPlan(
    { ...validPlan, fewerOpportunitiesCount: 50 },
    DEFAULT_KA151_YOU_YOUTHPASS,
  );
  assert.equal(badInclusion.isReady, false);
  assert.ok(badInclusion.issues.some((i) => i.code === 'FEWER_OPPORTUNITIES_EXCEEDS_TOTAL'));

  const noCompetenceYouthpass = {
    ...DEFAULT_KA151_YOU_YOUTHPASS,
    competences: DEFAULT_KA151_YOU_YOUTHPASS.competences.map((c) => ({ ...c, enabled: false })),
  };
  const noCompCheck = validateKa151YouPlan(validPlan, noCompetenceYouthpass);
  assert.equal(noCompCheck.isReady, false);
  assert.ok(noCompCheck.issues.some((i) => i.code === 'NO_YOUTHPASS_COMPETENCE'));
  assert.equal(KA151_YOU_RULES.apvMaxDays, 2);
});

test('calculateDraftCompletion handles KA151-YOU independently without regressing KA122 VET', () => {
  const vetDraft: ApplicationDraftState = { ...DEFAULT_DRAFT_STATE };
  const vetCompletion = calculateDraftCompletion(vetDraft);
  assert.ok(vetCompletion.overallPercentage >= 0 && vetCompletion.overallPercentage <= 100);

  const ka151Draft: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA151',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      formType: 'KA151',
      sectorCode: 'YOU',
      actionCode: 'KA151-YOU',
      applicantName: 'Anadolu Genclik Dernegi',
      applicantOid: 'E10998877',
      applicantCity: 'Ankara',
      accreditationCode: '2024-1-TR01-KA150-YOU-000777',
      projectDurationMonths: 15,
    },
    ka151YouPlan: {
      ...DEFAULT_KA151_YOU_PLAN,
      accreditationCode: '2024-1-TR01-KA150-YOU-000777',
      activityDistribution: {
        youthExchangesCount: 1,
        youthExchangesParticipants: 12,
        youthWorkerMobilitiesCount: 1,
        youthWorkerParticipants: 3,
        inclusionSupportParticipants: 4,
        apvCount: 1,
        apvParticipants: 2,
      },
      ageGroupDistribution: { age13to17: 4, age18to24: 6, age25to30: 2 },
      fewerOpportunitiesCount: 4,
      targetPartnerCountries: ['DE', 'ES'],
    },
    ka151Youthpass: {
      ...DEFAULT_KA151_YOU_YOUTHPASS,
      reflectionPlan: 'Gunluk 30 dakikalik yansitma cemberi',
      mentorSupportNotes: 'Grup lideri rehberligi',
    },
  };

  const ka151Completion = calculateDraftCompletion(ka151Draft);
  assert.equal(ka151Completion.sectionPercentages.context, 100);
  assert.equal(ka151Completion.sectionPercentages.ka151YouPlan, 100);
  assert.equal(ka151Completion.sectionPercentages.ka151Youthpass, 100);
  assert.ok(ka151Completion.overallPercentage >= 60);
});

test('KA151-YOU narrative prompt supports TR and EN, includes Youthpass and KA150-YOU data, and avoids fake OIDs or VET boilerplate', () => {
  const ka151Draft: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA151',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      formType: 'KA151',
      sectorCode: 'YOU',
      actionCode: 'KA151-YOU',
      applicantName: 'Ornek Genclik Vakfi',
      applicantOid: '',
      applicantCity: 'Izmir',
      accreditationCode: '2025-1-TR01-KA150-YOU-000888',
      applicationLanguage: 'tr',
    },
    ka151YouPlan: {
      ...DEFAULT_KA151_YOU_PLAN,
      accreditationCode: '2025-1-TR01-KA150-YOU-000888',
      organisationRole: 'BOTH',
      activityDistribution: {
        youthExchangesCount: 2,
        youthExchangesParticipants: 16,
        youthWorkerMobilitiesCount: 1,
        youthWorkerParticipants: 4,
        inclusionSupportParticipants: 5,
        apvCount: 1,
        apvParticipants: 2,
      },
      ageGroupDistribution: { age13to17: 6, age18to24: 8, age25to30: 2 },
      fewerOpportunitiesCount: 5,
      fewerOpportunitiesPercentage: 31,
      apvDays: 2,
    },
    ka151Youthpass: DEFAULT_KA151_YOU_YOUTHPASS,
  };

  const questions = resolveNarrativeQuestions(ka151Draft);
  assert.equal(questions.length, DEFAULT_OFFICIAL_QUESTIONS_KA151_YOU.length);
  assert.equal(questions[0].code, 'KA151-ACC-01');

  const promptTr = buildDraftNarrativePrompt({
    draft: ka151Draft,
    batchQuestions: questions,
    outputLanguage: 'tr',
  });
  assert.ok(promptTr.includes('KA151-YOU'));
  assert.ok(promptTr.includes('2025-1-TR01-KA150-YOU-000888'));
  assert.ok(promptTr.includes('Youthpass'));
  assert.ok(promptTr.includes('MINOR SAFEGUARDING'));
  assert.ok(promptTr.includes('TURKISH'));
  assert.equal(promptTr.includes('E10000000'), false);
  assert.equal(promptTr.includes('KA122-VET'), false);

  const promptEn = buildDraftNarrativePrompt({
    draft: ka151Draft,
    batchQuestions: questions,
    outputLanguage: 'en',
  });
  assert.ok(promptEn.includes('ENGLISH'));
  assert.ok(promptEn.includes('Non-Formal Education'));
});
