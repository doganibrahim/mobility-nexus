import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADULT_EDUCATION_ORG_TYPES,
  ADULT_LEARNER_PROFILES,
  ADU_DECISION_MATRIX_WEIGHTS,
  ADU_LOCAL_DISSEMINATION_CHANNELS,
  ADU_NEEDS_ANALYSIS_CHECKLIST,
  ADU_OBJECTIVES_CHECKLIST,
  ADU_QUALITY_CHECKLIST,
  ApplicationDraftState,
  DEFAULT_DRAFT_STATE,
  DEFAULT_KA122_ADU_DISSEMINATION,
  DEFAULT_KA122_ADU_LEARNER_INCLUSION,
  DEFAULT_KA122_ADU_ORG_PROFILE,
  DEFAULT_KA122_SCH_ORG_PROFILE,
  DEFAULT_KA122_SCH_PUPIL_SAFETY,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU,
  KA122_ADU_RULES,
  Ka122AduLearnerInclusionSupport,
  OFFICIAL_ADU_ACTIVITIES,
  SECTOR_ACTIVITY_OPTIONS,
  calculateDraftCompletion,
  evaluateKa122AduDecisionMatrix,
  isAduLearnerActivity,
  normalizeAduActivityType,
  validateKa122AduActivity,
} from '../application-draft-schema';

function createValidAduInclusion(
  overrides: Partial<Ka122AduLearnerInclusionSupport> = {},
): Ka122AduLearnerInclusionSupport {
  return {
    ...DEFAULT_KA122_ADU_LEARNER_INCLUSION,
    fewerOpportunitiesCategories: ['FEWER_OPPORTUNITIES', 'BASIC_SKILLS_LOW_LITERACY'],
    inclusionAndBasicSkillsJustification:
      'Düşük temel becerilere ve sosyoekonomik engellere sahip yetişkin kursiyerler için temel dijital ve dil okuryazarlığı programı.',
    accompanyingPersonsRequired: true,
    accompanyingPersonsCount: 1,
    accompanyingJustification:
      'Yetişkin öğrenici grubuna dil desteği ve yerel oryantasyon rehberliği için 1 usta öğretici eşlik edecektir.',
    accessibilityAndSupportMeasures: 'Tercüme desteği ve erişilebilir eğitim mekanı sağlanmaktadır.',
    learningAgreementAndRecognitionConfirmed: true,
    ...overrides,
  };
}

test('KA122-ADU org types, learner profiles, checklists and decision weights are complete', () => {
  assert.equal(Object.keys(ADULT_EDUCATION_ORG_TYPES).length, 5);
  assert.equal(Object.keys(ADULT_LEARNER_PROFILES).length, 7);
  assert.equal(Object.keys(OFFICIAL_ADU_ACTIVITIES).length, 5);
  assert.equal(SECTOR_ACTIVITY_OPTIONS.ADU.length, 5);
  assert.ok(ADU_NEEDS_ANALYSIS_CHECKLIST.length >= 6);
  assert.ok(ADU_OBJECTIVES_CHECKLIST.length >= 4);
  assert.ok(ADU_QUALITY_CHECKLIST.length >= 7);
  assert.ok(ADU_LOCAL_DISSEMINATION_CHANNELS.length >= 5);
  assert.ok(DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU.length >= 4);

  const totalWeight = ADU_DECISION_MATRIX_WEIGHTS.reduce((sum, w) => sum + w.weightPercent, 0);
  assert.equal(totalWeight, 100);
});

test('normalizeAduActivityType maps legacy and canonical ADU activity codes', () => {
  assert.equal(normalizeAduActivityType('ADU_GROUP_MOBILITY'), 'ADULT_GROUP_MOBILITY');
  assert.equal(normalizeAduActivityType('ADU_INDIVIDUAL_LEARNER'), 'ADULT_INDIVIDUAL_MOBILITY');
  assert.equal(normalizeAduActivityType('TEACHING_ASSIGNMENT'), 'TEACHING_TRAINING_ASSIGNMENT');
  assert.equal(normalizeAduActivityType('COURSES_TRAINING'), 'STAFF_COURSES');
  assert.equal(normalizeAduActivityType('STAFF_COURSES'), 'STAFF_COURSES');
  assert.equal(normalizeAduActivityType('SCHOOL_GROUP_MOBILITY'), null);

  assert.equal(isAduLearnerActivity('ADULT_GROUP_MOBILITY'), true);
  assert.equal(isAduLearnerActivity('ADU_INDIVIDUAL_LEARNER'), true);
  assert.equal(isAduLearnerActivity('JOB_SHADOWING'), false);
  assert.equal(isAduLearnerActivity('TEACHING_TRAINING_ASSIGNMENT'), false);
});

test('validateKa122AduActivity enforces exact duration bounds for all 5 ADU activities', () => {
  const validInclusion = createValidAduInclusion();

  const cases: Array<{
    type: keyof typeof OFFICIAL_ADU_ACTIVITIES;
    min: number;
    max: number;
    participants: number;
    inclusion?: Ka122AduLearnerInclusionSupport;
  }> = [
    { type: 'JOB_SHADOWING', min: 2, max: 60, participants: 2 },
    { type: 'STAFF_COURSES', min: 2, max: 30, participants: 1 },
    { type: 'TEACHING_TRAINING_ASSIGNMENT', min: 2, max: 365, participants: 1 },
    { type: 'ADULT_GROUP_MOBILITY', min: 2, max: 30, participants: 6, inclusion: validInclusion },
    { type: 'ADULT_INDIVIDUAL_MOBILITY', min: 2, max: 30, participants: 2, inclusion: validInclusion },
  ];

  for (const c of cases) {
    const belowMin = validateKa122AduActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.min - 1,
      learnerInclusion: c.inclusion,
    });
    assert.equal(belowMin.isValid, false, `${c.type} below min should fail`);
    assert.ok(belowMin.errors.some((e) => e.code === 'DURATION_OUT_OF_RANGE'));

    const atMin = validateKa122AduActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.min,
      learnerInclusion: c.inclusion,
    });
    assert.equal(atMin.isValid, true, `${c.type} at min (${c.min}) should pass`);

    const atMax = validateKa122AduActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.max,
      learnerInclusion: c.inclusion,
    });
    assert.equal(atMax.isValid, true, `${c.type} at max (${c.max}) should pass`);

    const aboveMax = validateKa122AduActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.max + 1,
      learnerInclusion: c.inclusion,
    });
    assert.equal(aboveMax.isValid, false, `${c.type} above max should fail`);
    assert.ok(aboveMax.errors.some((e) => e.code === 'DURATION_OUT_OF_RANGE'));
  }
});

test('ADULT_GROUP_MOBILITY requires minimum 2 learners and accompanying educator', () => {
  const singleLearner = validateKa122AduActivity({
    activityType: 'ADULT_GROUP_MOBILITY',
    participantCount: 1,
    durationDays: 7,
    learnerInclusion: createValidAduInclusion(),
  });
  assert.equal(singleLearner.isValid, false);
  assert.ok(singleLearner.errors.some((e) => e.code === 'MIN_PARTICIPANTS_NOT_MET'));

  const noAccompanying = validateKa122AduActivity({
    activityType: 'ADULT_GROUP_MOBILITY',
    participantCount: 4,
    durationDays: 7,
    learnerInclusion: createValidAduInclusion({
      accompanyingPersonsRequired: false,
      accompanyingPersonsCount: 0,
      accompanyingJustification: '',
    }),
  });
  assert.equal(noAccompanying.isValid, false);
  assert.ok(noAccompanying.errors.some((e) => e.code === 'ADULT_GROUP_ACCOMPANYING_REQUIRED'));
});

test('Adult learner mobilities strictly enforce inclusion and low basic skills justification', () => {
  const missingInclusion = validateKa122AduActivity({
    activityType: 'ADULT_INDIVIDUAL_MOBILITY',
    participantCount: 2,
    durationDays: 10,
  });
  assert.equal(missingInclusion.isValid, false);
  assert.ok(missingInclusion.errors.some((e) => e.code === 'ADULT_INCLUSION_REQUIRED'));

  const nonQualifyingOnly = validateKa122AduActivity({
    activityType: 'ADULT_INDIVIDUAL_MOBILITY',
    participantCount: 1,
    durationDays: 7,
    learnerInclusion: createValidAduInclusion({
      fewerOpportunitiesCategories: ['SENIOR_ACTIVE_AGEING'],
      inclusionAndBasicSkillsJustification: 'Kısa açıklama',
      learningAgreementAndRecognitionConfirmed: false,
      accompanyingPersonsRequired: false,
      accompanyingPersonsCount: 0,
    }),
  });
  assert.equal(nonQualifyingOnly.isValid, false);
  const errCodes = nonQualifyingOnly.errors.map((e) => e.code);
  assert.ok(errCodes.includes('ADULT_INCLUSION_CATEGORY_REQUIRED'));
  assert.ok(errCodes.includes('ADULT_INCLUSION_JUSTIFICATION_REQUIRED'));
  assert.ok(errCodes.includes('ADULT_RECOGNITION_REQUIRED'));

  const validIndividual = validateKa122AduActivity({
    activityType: 'ADULT_INDIVIDUAL_MOBILITY',
    participantCount: 1,
    durationDays: 14,
    learnerInclusion: createValidAduInclusion({
      fewerOpportunitiesCategories: ['DIGITAL_LITERACY', 'DISABILITY_ACCESSIBILITY'],
      accompanyingPersonsRequired: false,
      accompanyingPersonsCount: 0,
      accompanyingJustification: '',
    }),
  });
  assert.equal(validIndividual.isValid, true);
  assert.ok(
    validIndividual.warnings.some((w) => w.code === 'ADULT_DISABILITY_ACCOMPANYING_RECOMMENDED'),
  );
});

test('ADU STAFF_COURSES computes course fee caps without failing', () => {
  const result = validateKa122AduActivity({
    activityType: 'STAFF_COURSES',
    participantCount: 2,
    durationDays: 14,
  });
  assert.equal(result.isValid, true);
  assert.equal(result.courseFeeBudgetInfo?.fundedDaysPerParticipant, 10);
  assert.equal(result.courseFeeBudgetInfo?.maxFeePerParticipantEur, 800);
  assert.equal(result.courseFeeBudgetInfo?.exceedsTenDayCap, true);
  assert.equal(result.courseFeeBudgetInfo?.exceedsTwentyDayWarning, true);
});

test('evaluateKa122AduDecisionMatrix handles eligibility, quota, accreditation, and dissemination', () => {
  const validDecision = evaluateKa122AduDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_ADU_ORG_PROFILE },
    projectDurationMonths: 12,
    activities: [
      {
        id: 'adu-1',
        activityType: 'ADULT_GROUP_MOBILITY',
        participantCount: 6,
        durationDays: 7,
        learnerInclusion: createValidAduInclusion(),
      },
      {
        id: 'adu-2',
        activityType: 'JOB_SHADOWING',
        participantCount: 3,
        durationDays: 5,
      },
    ],
    pedagogicalPlan: {
      selectedNeeds: ['adu-need-basic-skills', 'adu-need-digital'],
      selectedObjectives: ['adu-obj-inclusion', 'adu-obj-digital'],
      nonFormalCurriculumTransferPlan: 'Halk eğitimi kurs modüllerine dijital okuryazarlık aktarımı.',
    },
    dissemination: {
      ...DEFAULT_KA122_ADU_DISSEMINATION,
      epalePublicationPlanned: true,
      localLifelongLearningChannels: [
        ADU_LOCAL_DISSEMINATION_CHANNELS[0],
        ADU_LOCAL_DISSEMINATION_CHANNELS[1],
      ],
      communityImpactSummary: 'İlçe halk eğitimi sergisi ve EPALE açık kaynak paylaşımı.',
    },
  });

  assert.equal(validDecision.isEligible, true);
  assert.equal(validDecision.recommendedPathway, 'KA122-ADU');
  assert.equal(validDecision.totalParticipants, 9);
  assert.equal(validDecision.readinessScore, 100);

  const accredited = evaluateKa122AduDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_ADU_ORG_PROFILE, hasKa120AduAccreditation: true },
    projectDurationMonths: 12,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 2, durationDays: 5 }],
  });
  assert.equal(accredited.isEligible, false);
  assert.equal(accredited.recommendedPathway, 'KA121-ADU');

  const grantCapHit = evaluateKa122AduDecisionMatrix({
    orgProfile: {
      ...DEFAULT_KA122_ADU_ORG_PROFILE,
      pastKa122AduGrantsCount: KA122_ADU_RULES.maxPastGrantsIn5Years,
    },
    projectDurationMonths: 12,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 2, durationDays: 5 }],
  });
  assert.equal(grantCapHit.isEligible, false);
  assert.equal(grantCapHit.recommendedPathway, 'KA120-ADU');

  const overCap = evaluateKa122AduDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_ADU_ORG_PROFILE },
    projectDurationMonths: 12,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 31, durationDays: 5 }],
  });
  assert.equal(overCap.isEligible, false);
  assert.equal(overCap.recommendedPathway, 'KA120-ADU');

  const invalidDuration = evaluateKa122AduDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_ADU_ORG_PROFILE },
    projectDurationMonths: 4,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 2, durationDays: 5 }],
  });
  assert.equal(invalidDuration.isEligible, false);
  assert.equal(invalidDuration.recommendedPathway, 'NEEDS_CORRECTION');
});

test('KA122-VET, KA122-SCH, and KA122-ADU calculateDraftCompletion remain isolated under one roof', () => {
  const vet = calculateDraftCompletion(DEFAULT_DRAFT_STATE);
  assert.equal(vet.sectionPercentages.orgProfile, 83);

  const sch: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA122',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      sectorCode: 'SCH',
      actionCode: 'KA122-SCH',
      applicantName: 'Örnek Anadolu Lisesi',
      applicantOid: 'E10111222',
      projectTitle: 'SCH Dil Projesi',
    },
    schOrgProfile: { ...DEFAULT_KA122_SCH_ORG_PROFILE },
    needs: [{ id: 'n', title: 'N', evidence: 'E', targetGroup: 'T' }],
    objectives: [{ id: 'o', title: 'O', targetIndicator: 'I', measurementTool: 'M' }],
    activityDetails: { ...DEFAULT_DRAFT_STATE.activityDetails, activityType: 'SCHOOL_GROUP_MOBILITY' },
    qualityTeam: { ...DEFAULT_DRAFT_STATE.qualityTeam, legalRepresentativeName: 'A', coordinatorName: 'B' },
    schPupilSafety: { ...DEFAULT_KA122_SCH_PUPIL_SAFETY },
  };
  assert.equal(calculateDraftCompletion(sch).sectionPercentages.orgProfile, 100);

  const aduIncomplete: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA122',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      sectorCode: 'ADU',
      actionCode: 'KA122-ADU',
      applicantName: 'Merkez Halk Eğitimi Merkezi',
      applicantOid: 'E10222333',
      projectTitle: 'Yetişkinlerde Dijital ve Temel Beceri Gelişimi',
    },
    aduOrgProfile: { ...DEFAULT_KA122_ADU_ORG_PROFILE },
    needs: [{ id: 'n', title: 'N', evidence: 'E', targetGroup: 'T' }],
    objectives: [{ id: 'o', title: 'O', targetIndicator: 'I', measurementTool: 'M' }],
    activityDetails: {
      ...DEFAULT_DRAFT_STATE.activityDetails,
      activityType: 'ADULT_GROUP_MOBILITY',
      standardDurationDays: 7,
      totalParticipants: 6,
    },
    qualityTeam: { ...DEFAULT_DRAFT_STATE.qualityTeam, legalRepresentativeName: 'A', coordinatorName: 'B' },
    aduLearnerInclusion: { ...DEFAULT_KA122_ADU_LEARNER_INCLUSION },
  };
  assert.equal(calculateDraftCompletion(aduIncomplete).sectionPercentages.orgProfile, 100);
  assert.ok(calculateDraftCompletion(aduIncomplete).sectionPercentages.activityDetails < 100);

  const aduComplete: ApplicationDraftState = {
    ...aduIncomplete,
    aduLearnerInclusion: createValidAduInclusion(),
  };
  assert.equal(calculateDraftCompletion(aduComplete).sectionPercentages.activityDetails, 100);
  assert.equal(calculateDraftCompletion(aduComplete).overallPercentage, 100);
});
