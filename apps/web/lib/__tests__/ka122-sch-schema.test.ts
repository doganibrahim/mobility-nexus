import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApplicationDraftState,
  DEFAULT_DRAFT_STATE,
  DEFAULT_KA122_SCH_ORG_PROFILE,
  DEFAULT_KA122_SCH_PUPIL_SAFETY,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH,
  KA122_SCH_RULES,
  Ka122SchPupilSafetyAndSupervision,
  OFFICIAL_SCH_ACTIVITIES,
  SCH_DECISION_MATRIX_WEIGHTS,
  SCH_NEEDS_ANALYSIS_CHECKLIST,
  SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST,
  SCH_QUALITY_CHECKLIST,
  SCHOOL_EDUCATION_LEVELS,
  SECTOR_ACTIVITY_OPTIONS,
  calculateDraftCompletion,
  evaluateKa122SchDecisionMatrix,
  getRecommendedMaxPupilsPerTeacher,
  isSchPupilActivity,
  normalizeSchActivityType,
  validateKa122SchActivity,
} from '../application-draft-schema';

function createValidPupilSafety(
  overrides: Partial<Ka122SchPupilSafetyAndSupervision> = {},
): Ka122SchPupilSafetyAndSupervision {
  return {
    ...DEFAULT_KA122_SCH_PUPIL_SAFETY,
    parentalConsentRequired: true,
    parentalConsentProtocolConfirmed: true,
    accompanyingTeachersCount: 2,
    accommodationType: 'HOST_FAMILY',
    hostFamilyVettingProtocol: 'Adli sicil kaydı ve ev ziyareti ön incelemesi tamamlandı.',
    schoolFamilyCommunicationPlan: 'Günlük WhatsApp veli grubu ve haftalık okul müdürlüğü raporu.',
    minorSafeguardingPolicyConfirmed: true,
    emergencyContact24hAvailable: true,
    ...overrides,
  };
}

test('KA122-SCH official checklists and decision weights are well-formed', () => {
  assert.equal(Object.keys(SCHOOL_EDUCATION_LEVELS).length, 5);
  assert.equal(Object.keys(OFFICIAL_SCH_ACTIVITIES).length, 6);
  assert.equal(SECTOR_ACTIVITY_OPTIONS.SCH.length, 6);
  assert.ok(SCH_NEEDS_ANALYSIS_CHECKLIST.length >= 6);
  assert.ok(SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST.length >= 6);
  assert.ok(SCH_QUALITY_CHECKLIST.length >= 7);
  assert.ok(DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH.length >= 5);

  const totalWeight = SCH_DECISION_MATRIX_WEIGHTS.reduce((sum, w) => sum + w.weightPercent, 0);
  assert.equal(totalWeight, 100);
});

test('normalizeSchActivityType maps legacy and canonical SCH codes', () => {
  assert.equal(normalizeSchActivityType('SCH_GROUP_MOBILITY'), 'SCHOOL_GROUP_MOBILITY');
  assert.equal(normalizeSchActivityType('SCH_SHORT_TERM_PUPIL'), 'SHORT_TERM_PUPIL_MOBILITY');
  assert.equal(normalizeSchActivityType('SCH_LONG_TERM_PUPIL'), 'LONG_TERM_PUPIL_MOBILITY');
  assert.equal(normalizeSchActivityType('COURSES_TRAINING'), 'STAFF_COURSES');
  assert.equal(normalizeSchActivityType('STAFF_COURSES'), 'STAFF_COURSES');
  assert.equal(normalizeSchActivityType('VET_SHORT_TERM'), null);

  assert.equal(isSchPupilActivity('SCHOOL_GROUP_MOBILITY'), true);
  assert.equal(isSchPupilActivity('SCH_SHORT_TERM_PUPIL'), true);
  assert.equal(isSchPupilActivity('JOB_SHADOWING'), false);
  assert.equal(isSchPupilActivity('STAFF_COURSES'), false);
});

test('validateKa122SchActivity enforces exact duration bounds for all 6 SCH activities', () => {
  const validPupilSafety = createValidPupilSafety({ accompanyingTeachersCount: 2 });

  const cases: Array<{
    type: keyof typeof OFFICIAL_SCH_ACTIVITIES;
    min: number;
    max: number;
    participants: number;
    safety?: Ka122SchPupilSafetyAndSupervision;
  }> = [
    { type: 'JOB_SHADOWING', min: 2, max: 60, participants: 2 },
    { type: 'STAFF_COURSES', min: 2, max: 30, participants: 1 },
    { type: 'TEACHING_ASSIGNMENT', min: 2, max: 365, participants: 1 },
    { type: 'SCHOOL_GROUP_MOBILITY', min: 2, max: 30, participants: 8, safety: validPupilSafety },
    { type: 'SHORT_TERM_PUPIL_MOBILITY', min: 10, max: 29, participants: 2, safety: validPupilSafety },
    { type: 'LONG_TERM_PUPIL_MOBILITY', min: 30, max: 365, participants: 2, safety: validPupilSafety },
  ];

  for (const c of cases) {
    const belowMin = validateKa122SchActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.min - 1,
      pupilSafety: c.safety,
    });
    assert.equal(belowMin.isValid, false, `${c.type} below min should fail`);
    assert.ok(belowMin.errors.some((e) => e.code === 'DURATION_OUT_OF_RANGE'));

    const atMin = validateKa122SchActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.min,
      pupilSafety: c.safety,
    });
    assert.equal(atMin.isValid, true, `${c.type} at min (${c.min}) should pass`);

    const atMax = validateKa122SchActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.max,
      pupilSafety: c.safety,
    });
    assert.equal(atMax.isValid, true, `${c.type} at max (${c.max}) should pass`);

    const aboveMax = validateKa122SchActivity({
      activityType: c.type,
      participantCount: c.participants,
      durationDays: c.max + 1,
      pupilSafety: c.safety,
    });
    assert.equal(aboveMax.isValid, false, `${c.type} above max should fail`);
    assert.ok(aboveMax.errors.some((e) => e.code === 'DURATION_OUT_OF_RANGE'));
  }
});

test('SCHOOL_GROUP_MOBILITY enforces minimum 2 pupils', () => {
  const onePupil = validateKa122SchActivity({
    activityType: 'SCHOOL_GROUP_MOBILITY',
    participantCount: 1,
    durationDays: 7,
    pupilSafety: createValidPupilSafety({ accompanyingTeachersCount: 1 }),
  });
  assert.equal(onePupil.isValid, false);
  assert.ok(onePupil.errors.some((e) => e.code === 'MIN_PARTICIPANTS_NOT_MET'));

  const twoPupils = validateKa122SchActivity({
    activityType: 'SCHOOL_GROUP_MOBILITY',
    participantCount: 2,
    durationDays: 7,
    pupilSafety: createValidPupilSafety({ accompanyingTeachersCount: 1 }),
  });
  assert.equal(twoPupils.isValid, true);
});

test('STAFF_COURSES computes 10-day / 800 EUR cap and 20-day project budget warnings without failing', () => {
  const fifteenDays = validateKa122SchActivity({
    activityType: 'STAFF_COURSES',
    participantCount: 2,
    durationDays: 15,
  });
  assert.equal(fifteenDays.isValid, true);
  assert.equal(fifteenDays.courseFeeBudgetInfo?.fundedDaysPerParticipant, 10);
  assert.equal(fifteenDays.courseFeeBudgetInfo?.maxFeePerParticipantEur, 800);
  assert.equal(fifteenDays.courseFeeBudgetInfo?.exceedsTenDayCap, true);
  assert.equal(fifteenDays.courseFeeBudgetInfo?.exceedsTwentyDayWarning, true);
  assert.ok(fifteenDays.warnings.some((w) => w.code === 'COURSE_FEE_TEN_DAY_CAP'));
  assert.ok(fifteenDays.warnings.some((w) => w.code === 'COURSE_FEE_TWENTY_DAY_WARNING'));

  const fiveDaysThreeTeachers = validateKa122SchActivity({
    activityType: 'STAFF_COURSES',
    participantCount: 3,
    durationDays: 5,
  });
  assert.equal(fiveDaysThreeTeachers.isValid, true);
  assert.equal(fiveDaysThreeTeachers.courseFeeBudgetInfo?.exceedsTenDayCap, false);
  assert.equal(fiveDaysThreeTeachers.courseFeeBudgetInfo?.exceedsTwentyDayWarning, false);
  assert.equal(fiveDaysThreeTeachers.courseFeeBudgetInfo?.totalEstimatedCourseFeeEur, 1200);
});

test('Pupil mobilities require parental consent, accompanying teacher, vetted accommodation, and safeguarding', () => {
  const missingSafety = validateKa122SchActivity({
    activityType: 'SCHOOL_GROUP_MOBILITY',
    participantCount: 10,
    durationDays: 7,
  });
  assert.equal(missingSafety.isValid, false);
  assert.ok(missingSafety.errors.some((e) => e.code === 'PUPIL_SAFETY_REQUIRED'));

  const missingFields = validateKa122SchActivity({
    activityType: 'SHORT_TERM_PUPIL_MOBILITY',
    participantCount: 4,
    durationDays: 14,
    primarySchoolLevel: 'PRIMARY',
    pupilSafety: {
      parentalConsentRequired: true,
      parentalConsentProtocolConfirmed: false,
      accompanyingTeachersCount: 0,
      accommodationType: 'HOST_FAMILY',
      hostFamilyVettingProtocol: '',
      schoolFamilyCommunicationPlan: '',
      minorSafeguardingPolicyConfirmed: false,
      emergencyContact24hAvailable: false,
    },
  });
  assert.equal(missingFields.isValid, false);
  const errorCodes = missingFields.errors.map((e) => e.code);
  assert.ok(errorCodes.includes('PARENTAL_CONSENT_REQUIRED'));
  assert.ok(errorCodes.includes('ACCOMPANYING_TEACHER_REQUIRED'));
  assert.ok(errorCodes.includes('HOST_FAMILY_VETTING_REQUIRED'));
  assert.ok(errorCodes.includes('SCHOOL_FAMILY_COMM_REQUIRED'));
  assert.ok(errorCodes.includes('MINOR_SAFEGUARDING_REQUIRED'));
  assert.ok(errorCodes.includes('EMERGENCY_CONTACT_24H_REQUIRED'));

  // Ratio warning when 1 teacher accompanies 10 primary pupils (max recommended ratio 6:1)
  assert.equal(getRecommendedMaxPupilsPerTeacher('PRIMARY'), 6);
  const ratioExceeded = validateKa122SchActivity({
    activityType: 'SCHOOL_GROUP_MOBILITY',
    participantCount: 10,
    durationDays: 7,
    primarySchoolLevel: 'PRIMARY',
    pupilSafety: createValidPupilSafety({
      accompanyingTeachersCount: 1,
      accommodationType: 'SCHOOL_DORMITORY',
      dormitorySupervisionPlan: 'Okul yurdunda 7/24 nöbetçi öğretmen gözetimi.',
    }),
  });
  assert.equal(ratioExceeded.isValid, true);
  assert.equal(ratioExceeded.recommendedMinAccompanyingTeachers, 2);
  assert.equal(ratioExceeded.pupilsPerAccompanyingTeacherRatio, 10);
  assert.ok(ratioExceeded.warnings.some((w) => w.code === 'ACCOMPANYING_RATIO_EXCEEDED'));
});

test('evaluateKa122SchDecisionMatrix checks 5-year limit, accreditation, cap, duration, and readiness', () => {
  const validDecision = evaluateKa122SchDecisionMatrix({
    orgProfile: {
      ...DEFAULT_KA122_SCH_ORG_PROFILE,
      primarySchoolLevel: 'LOWER_SECONDARY',
      schoolLevels: ['LOWER_SECONDARY'],
      hasFewerOpportunitiesPupils: true,
      pastKa122SchGrantsCount: 1,
    },
    projectDurationMonths: 12,
    activities: [
      {
        id: 'act-1',
        activityType: 'SCHOOL_GROUP_MOBILITY',
        participantCount: 10,
        durationDays: 7,
        pupilSafety: createValidPupilSafety({
          accompanyingTeachersCount: 2,
          accommodationType: 'SCHOOL_DORMITORY',
          dormitorySupervisionPlan: 'Okul yurdu gözetimi.',
        }),
      },
      {
        id: 'act-2',
        activityType: 'JOB_SHADOWING',
        participantCount: 4,
        durationDays: 5,
      },
    ],
    pedagogicalPlan: {
      selectedNeeds: ['sch-need-curriculum', 'sch-need-inclusion'],
      selectedObjectives: ['sch-obj-curriculum', 'sch-obj-inclusion'],
      curriculumIntegrationPlan: 'Fen ve İngilizce zümre planlarına entegrasyon.',
      wholeSchoolDisseminationPlan: 'eTwinning ve okul semineri.',
    },
    hasDisseminationPlan: true,
  });

  assert.equal(validDecision.isEligible, true);
  assert.equal(validDecision.recommendedPathway, 'KA122-SCH');
  assert.equal(validDecision.totalParticipants, 14);
  assert.equal(validDecision.readinessScore, 100);

  // Accredited school -> KA121-SCH
  const accredited = evaluateKa122SchDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_SCH_ORG_PROFILE, hasKa120SchAccreditation: true },
    projectDurationMonths: 12,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 3, durationDays: 5 }],
  });
  assert.equal(accredited.isEligible, false);
  assert.equal(accredited.recommendedPathway, 'KA121-SCH');

  // 3 past grants in 5 years -> KA120-SCH
  const grantCapHit = evaluateKa122SchDecisionMatrix({
    orgProfile: {
      ...DEFAULT_KA122_SCH_ORG_PROFILE,
      pastKa122SchGrantsCount: KA122_SCH_RULES.maxPastGrantsIn5Years,
    },
    projectDurationMonths: 12,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 3, durationDays: 5 }],
  });
  assert.equal(grantCapHit.isEligible, false);
  assert.equal(grantCapHit.recommendedPathway, 'KA120-SCH');

  // >30 participants -> KA120-SCH
  const overParticipants = evaluateKa122SchDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_SCH_ORG_PROFILE },
    projectDurationMonths: 12,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 31, durationDays: 5 }],
  });
  assert.equal(overParticipants.isEligible, false);
  assert.equal(overParticipants.recommendedPathway, 'KA120-SCH');

  // Duration out of 6-18 months -> NEEDS_CORRECTION
  const invalidDuration = evaluateKa122SchDecisionMatrix({
    orgProfile: { ...DEFAULT_KA122_SCH_ORG_PROFILE },
    projectDurationMonths: 24,
    activities: [{ activityType: 'JOB_SHADOWING', participantCount: 3, durationDays: 5 }],
  });
  assert.equal(invalidDuration.isEligible, false);
  assert.equal(invalidDuration.recommendedPathway, 'NEEDS_CORRECTION');
});

test('calculateDraftCompletion preserves VET behavior and tracks KA122-SCH pupil safety', () => {
  const vetResult = calculateDraftCompletion(DEFAULT_DRAFT_STATE);
  assert.equal(vetResult.sectionPercentages.orgProfile, 83);
  assert.equal(vetResult.sectionPercentages.activityDetails, 100);

  const schIncompleteDraft: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA122',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      formType: 'KA122',
      sectorCode: 'SCH',
      actionCode: 'KA122-SCH',
      applicantName: 'Atatürk Anadolu Lisesi',
      applicantOid: 'E10123456',
      projectTitle: 'Yabancı Dil ve STEM Odaklı Okul Gelişimi',
    },
    schOrgProfile: { ...DEFAULT_KA122_SCH_ORG_PROFILE },
    needs: [
      {
        id: 'n1',
        title: 'CLIL öğretim ihtiyacı',
        evidence: 'Öğretmen anketi',
        targetGroup: 'İngilizce öğretmenleri ve 10. sınıf öğrencileri',
      },
    ],
    objectives: [
      {
        id: 'o1',
        title: 'CLIL modülü geliştirme',
        targetIndicator: 'En az 2 ders planı',
        measurementTool: 'Zümre değerlendirmesi',
      },
    ],
    activityDetails: {
      ...DEFAULT_DRAFT_STATE.activityDetails,
      activityType: 'SCHOOL_GROUP_MOBILITY',
      standardDurationDays: 7,
      totalParticipants: 8,
    },
    qualityTeam: {
      ...DEFAULT_DRAFT_STATE.qualityTeam,
      legalRepresentativeName: 'Ayşe Demir',
      coordinatorName: 'Ali Kaya',
    },
    schPupilSafety: { ...DEFAULT_KA122_SCH_PUPIL_SAFETY },
  };

  const incompleteCompletion = calculateDraftCompletion(schIncompleteDraft);
  assert.equal(incompleteCompletion.sectionPercentages.orgProfile, 100);
  assert.ok(incompleteCompletion.sectionPercentages.activityDetails < 100);

  const schCompleteDraft: ApplicationDraftState = {
    ...schIncompleteDraft,
    schPupilSafety: createValidPupilSafety({ accompanyingTeachersCount: 2 }),
  };
  const completeCompletion = calculateDraftCompletion(schCompleteDraft);
  assert.equal(completeCompletion.sectionPercentages.activityDetails, 100);
  assert.equal(completeCompletion.overallPercentage, 100);
});
