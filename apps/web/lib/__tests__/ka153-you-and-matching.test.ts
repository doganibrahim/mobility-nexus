import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApplicationDraftState,
  DEFAULT_DRAFT_STATE,
  DEFAULT_KA151_YOU_YOUTHPASS,
  DEFAULT_KA153_YOU_PLAN,
  DEFAULT_OFFICIAL_QUESTIONS_KA153_YOU,
  KA153_ACTIVITY_FORMATS,
  KA153_YOU_RULES,
  calculateDraftCompletion,
  validateKa153YouPlan,
} from '../application-draft-schema';
import {
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../draft-narrative-prompt';
import {
  mapStoredHostToClientRecord,
  matchKa153YouthWorkerHosts,
} from '../matching-engine';

test('KA153_ACTIVITY_FORMATS defines all 5 official formats and rules enforce no upper age limit', () => {
  const keys = Object.keys(KA153_ACTIVITY_FORMATS);
  assert.deepEqual(keys.sort(), [
    'JOB_SHADOWING',
    'PBA',
    'SEMINAR',
    'STUDY_VISIT',
    'TRAINING_COURSE',
  ]);
  assert.equal(KA153_YOU_RULES.minDurationDays, 2);
  assert.equal(KA153_YOU_RULES.maxDurationDays, 60);
  assert.equal(KA153_YOU_RULES.maxParticipants, 50);
  assert.equal(KA153_YOU_RULES.hasUpperAgeLimit, false);
});

test('validateKa153YouPlan enforces 2-60 day duration and 1-50 participant capacity with zero upper age restriction', () => {
  const valid = validateKa153YouPlan({
    ...DEFAULT_KA153_YOU_PLAN,
    durationDays: 2,
    participantCount: 50,
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.ageUpperLimitApplied, false);

  const tooShort = validateKa153YouPlan({
    ...DEFAULT_KA153_YOU_PLAN,
    durationDays: 1,
  });
  assert.equal(tooShort.isValid, false);
  assert.ok(tooShort.issues.some((i) => i.code === 'DURATION_OUT_OF_RANGE'));

  const tooLong = validateKa153YouPlan({
    ...DEFAULT_KA153_YOU_PLAN,
    durationDays: 61,
  });
  assert.equal(tooLong.isValid, false);
  assert.ok(tooLong.issues.some((i) => i.code === 'DURATION_OUT_OF_RANGE'));

  const tooMany = validateKa153YouPlan({
    ...DEFAULT_KA153_YOU_PLAN,
    participantCount: 51,
  });
  assert.equal(tooMany.isValid, false);
  assert.ok(tooMany.issues.some((i) => i.code === 'PARTICIPANTS_OUT_OF_RANGE'));
});

test('matchKa153YouthWorkerHosts matches YOU-sector hosts for Training Courses and Job Shadowing (including 2-day activities) and excludes VET-only hosts', () => {
  const youCourseHost = mapStoredHostToClientRecord({
    id: 'host-you-course-1',
    name: 'European Youth Training Hub',
    countryCode: 'DE',
    city: 'Berlin',
    supportedSectors: ['YOU'],
    activities: ['TRAINING_COURSE', 'JOB_SHADOWING'],
    languages: ['EN', 'DE'],
    maxLearnersPerTerm: 30,
    totalAnnualCapacity: 200,
    acceptsUnder18: false,
    isActive: true,
    verificationStatus: 'VERIFIED',
  });

  const vetOnlyHost = mapStoredHostToClientRecord({
    id: 'host-vet-only-1',
    name: 'Industrial VET Partner',
    countryCode: 'DE',
    city: 'Munich',
    supportedSectors: ['VET'],
    activities: ['VET_INTERNSHIP', 'JOB_SHADOWING'],
    languages: ['EN'],
    maxLearnersPerTerm: 25,
    totalAnnualCapacity: 150,
    isActive: true,
    verificationStatus: 'VERIFIED',
  });

  const trainingRes = matchKa153YouthWorkerHosts([youCourseHost, vetOnlyHost], {
    activityFormat: 'TRAINING_COURSE',
    durationDays: 2,
    participantCount: 15,
    targetCountries: ['DE'],
    sendingCountryCode: 'TR',
  });
  assert.equal(trainingRes.eligibleCount, 1);
  assert.equal(trainingRes.matches[0].hostId, 'host-you-course-1');

  const shadowingRes = matchKa153YouthWorkerHosts([youCourseHost, vetOnlyHost], {
    activityFormat: 'JOB_SHADOWING',
    durationDays: 5,
    participantCount: 6,
    targetCountries: ['DE'],
    sendingCountryCode: 'TR',
  });
  assert.equal(shadowingRes.eligibleCount, 1);
  assert.equal(shadowingRes.matches[0].hostId, 'host-you-course-1');
});

test('KA153-YOU draft completion and TR/EN narrative prompt work cleanly without fake OIDs or VET jargon', () => {
  const ka153Draft: ApplicationDraftState = {
    ...DEFAULT_DRAFT_STATE,
    formType: 'KA153',
    context: {
      ...DEFAULT_DRAFT_STATE.context,
      formType: 'KA153',
      sectorCode: 'YOU',
      actionCode: 'KA153-YOU',
      applicantName: 'Anadolu Genclik Calisanlari Agi',
      applicantOid: '',
      applicantCity: 'Ankara',
      projectTitle: 'Youth Work Quality & Digital Facilitation',
      projectDurationMonths: 12,
      applicationLanguage: 'tr',
    },
    ka153YouPlan: {
      ...DEFAULT_KA153_YOU_PLAN,
      activityFormat: 'PBA',
      durationDays: 5,
      participantCount: 24,
      hostCountryCode: 'DE',
      partnerCountries: ['TR', 'DE', 'ES'],
      youthWorkQualityObjectives: 'Yaygin egitim kalitesini ve kapsayici genclik calismasini guclendirmek',
      trainerFacilitatorProfile: 'Uluslararasi genclik egitmeni ve Youthpass kolaylastiricilari',
      systemLevelImpactAndDissemination: 'SALTO-YOUTH ve yerel genclik merkezlerinde acik kilavuz paylasimi',
    },
    ka151Youthpass: {
      ...DEFAULT_KA151_YOU_YOUTHPASS,
      reflectionPlan: 'Gunluk kolaylastirici yansitma oturumlari',
      mentorSupportNotes: 'Egitmen esliginde Youthpass belgelendirmesi',
    },
  };

  const completion = calculateDraftCompletion(ka153Draft);
  assert.equal(completion.sectionPercentages.ka153ActivityQuality, 100);

  const questions = resolveNarrativeQuestions(ka153Draft);
  assert.equal(questions.length, DEFAULT_OFFICIAL_QUESTIONS_KA153_YOU.length);
  assert.equal(questions[0].code, 'KA153-QLT-01');

  const promptTr = buildDraftNarrativePrompt({
    draft: ka153Draft,
    batchQuestions: questions,
    outputLanguage: 'tr',
  });
  assert.ok(promptTr.includes('KA153-YOU'));
  assert.ok(promptTr.includes('Partnership-Building Activity (PBA)'));
  assert.ok(promptTr.includes('no upper age limit'));
  assert.ok(promptTr.includes('TURKISH'));
  assert.equal(promptTr.includes('E10000000'), false);
  assert.equal(promptTr.includes('KA122-VET'), false);

  const promptEn = buildDraftNarrativePrompt({
    draft: ka153Draft,
    batchQuestions: questions,
    outputLanguage: 'en',
  });
  assert.ok(promptEn.includes('ENGLISH'));
  assert.ok(promptEn.includes('Youth Work Quality & Digital Facilitation'));
});
