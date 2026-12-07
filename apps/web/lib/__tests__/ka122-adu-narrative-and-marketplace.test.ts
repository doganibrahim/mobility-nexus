import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DRAFT_STATE,
  DEFAULT_OFFICIAL_QUESTIONS_KA121,
  DEFAULT_OFFICIAL_QUESTIONS_KA122,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH,
  calculateDraftCompletion,
  evaluateKa122AduDecisionMatrix,
} from '../application-draft-schema';
import { KA122_ADU_GUIDANCE_TEMPLATE_PRESET } from '../application-draft-demo-presets';
import {
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../draft-narrative-prompt';
import {
  deriveMarketplaceActions,
  formatActionPairBadges,
  getMarketplaceSectorMeta,
  matchesMarketplaceActionFilter,
  matchesMarketplaceSectorFilter,
  normalizeMarketplaceSectors,
} from '../marketplace-sector-helpers';

test('resolveNarrativeQuestions selects ADU, SCH, VET, and KA121 question sets accurately', () => {
  assert.deepEqual(
    resolveNarrativeQuestions(DEFAULT_DRAFT_STATE).map((q) => q.id),
    DEFAULT_OFFICIAL_QUESTIONS_KA122.map((q) => q.id),
  );

  assert.deepEqual(
    resolveNarrativeQuestions({
      ...DEFAULT_DRAFT_STATE,
      formType: 'KA121',
    }).map((q) => q.id),
    DEFAULT_OFFICIAL_QUESTIONS_KA121.map((q) => q.id),
  );

  assert.deepEqual(
    resolveNarrativeQuestions({
      ...DEFAULT_DRAFT_STATE,
      formType: 'KA122',
      context: {
        ...DEFAULT_DRAFT_STATE.context,
        sectorCode: 'SCH',
      },
    }).map((q) => q.id),
    DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH.map((q) => q.id),
  );

  assert.deepEqual(
    resolveNarrativeQuestions(KA122_ADU_GUIDANCE_TEMPLATE_PRESET.draftData).map((q) => q.id),
    DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU.map((q) => q.id),
  );
});

test('buildDraftNarrativePrompt generates KA122-ADU Turkish & English prompts with EPALE and non-formal adult terminology', () => {
  const aduDraft = {
    ...KA122_ADU_GUIDANCE_TEMPLATE_PRESET.draftData,
    context: {
      ...KA122_ADU_GUIDANCE_TEMPLATE_PRESET.draftData.context,
      applicantName: 'Ornek Halk Egitimi Merkezi',
      applicantCity: 'Izmir',
      applicantOid: 'E10123999',
    },
  };

  const enPrompt = buildDraftNarrativePrompt({
    draft: aduDraft,
    batchQuestions: DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU.slice(0, 4),
    outputLanguage: 'en',
  });
  assert.ok(enPrompt.includes('OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH'));
  assert.ok(enPrompt.includes('KA122-ADU'));
  assert.ok(enPrompt.includes('Ornek Halk Egitimi Merkezi'));
  assert.ok(enPrompt.includes('Public Adult Education Center'));
  assert.ok(enPrompt.includes('EPALE'));
  assert.ok(enPrompt.includes('andragogy'));
  assert.ok(enPrompt.includes('MANDATORY ADULT LEARNER INCLUSION & ACCOMPANYING SUPPORT'));
  assert.ok(enPrompt.includes('800 EUR max per participant'));
  assert.equal(enPrompt.includes('ECVET'), false, 'ADU prompt must not inject VET ECVET boilerplate');
  assert.equal(enPrompt.includes('vocational apprenticeships'), false);

  const trPrompt = buildDraftNarrativePrompt({
    draft: aduDraft,
    batchQuestions: DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU.slice(0, 2),
    outputLanguage: 'tr',
  });
  assert.ok(trPrompt.includes('STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH'));
  assert.ok(trPrompt.includes('Ornek Halk Egitimi Merkezi'));
  assert.ok(trPrompt.includes('answer in Turkish'));
});

test('KA122_ADU_GUIDANCE_TEMPLATE_PRESET contains no fabricated real institution name and passes ADU decision matrix', () => {
  const preset = KA122_ADU_GUIDANCE_TEMPLATE_PRESET;
  assert.equal(preset.isDemoTemplate, true);
  assert.equal(preset.sectorCode, 'ADU');
  assert.equal(preset.actionCode, 'KA122-ADU');
  assert.equal(preset.schoolProfile.schoolName, '');
  assert.equal(preset.schoolProfile.oid, '');
  assert.equal(preset.draftData.context.applicantName, '');
  assert.equal(preset.draftData.context.applicantOid, '');
  assert.ok((preset.draftData.aduActivities?.length ?? 0) >= 2);

  const decision = evaluateKa122AduDecisionMatrix({
    orgProfile: preset.draftData.aduOrgProfile!,
    projectDurationMonths: preset.draftData.context.projectDurationMonths,
    activities: preset.draftData.aduActivities!,
    pedagogicalPlan: preset.draftData.aduPedagogicalPlan,
    dissemination: preset.draftData.aduDissemination,
  });
  assert.equal(decision.isEligible, true);
  assert.equal(decision.recommendedPathway, 'KA122-ADU');
  assert.equal(decision.totalParticipants, 8);
  assert.ok(decision.readinessScore >= 90);

  const completion = calculateDraftCompletion(preset.draftData);
  assert.ok(completion.overallPercentage >= 70);
});

test('marketplace sector helpers derive SCH/ADU actions, badges, and filters accurately', () => {
  // 1. School Education Teacher Course ("Okul Egitimi Ogretmen Kursu")
  const schSectors = normalizeMarketplaceSectors(['SCH']);
  const schActions = deriveMarketplaceActions(schSectors);
  assert.deepEqual(schSectors, ['SCH']);
  assert.deepEqual(schActions, ['KA121-SCH', 'KA122-SCH']);
  assert.deepEqual(formatActionPairBadges(schSectors, schActions), ['KA121/KA122-SCH']);
  assert.equal(getMarketplaceSectorMeta('SCH').shortLabel, 'Okul Eğitimi');
  assert.equal(matchesMarketplaceSectorFilter({ supportedSectors: schSectors, supportedActions: schActions }, 'SCH'), true);
  assert.equal(matchesMarketplaceSectorFilter({ supportedSectors: schSectors, supportedActions: schActions }, 'ADU'), false);
  assert.equal(matchesMarketplaceActionFilter({ supportedSectors: schSectors, supportedActions: schActions }, 'KA122-SCH'), true);
  assert.equal(matchesMarketplaceActionFilter({ supportedSectors: schSectors, supportedActions: schActions }, 'KA121'), true);

  // 2. Adult Education Job Shadowing ("Halk Egitim Isbasi Gozlem")
  const aduSectors = normalizeMarketplaceSectors(['ADU']);
  const aduActions = deriveMarketplaceActions(aduSectors);
  assert.deepEqual(aduSectors, ['ADU']);
  assert.deepEqual(aduActions, ['KA121-ADU', 'KA122-ADU']);
  assert.deepEqual(formatActionPairBadges(aduSectors, aduActions), ['KA121/KA122-ADU']);
  assert.equal(getMarketplaceSectorMeta('ADU').shortLabel, 'Yetişkin Eğitimi');
  assert.equal(matchesMarketplaceSectorFilter({ supportedSectors: aduSectors, supportedActions: aduActions }, 'ADU'), true);
  assert.equal(matchesMarketplaceActionFilter({ supportedSectors: aduSectors, supportedActions: aduActions }, 'KA122-ADU'), true);
  assert.equal(matchesMarketplaceActionFilter({ supportedSectors: aduSectors, supportedActions: aduActions }, 'KA122-VET'), false);

  // 3. Multi-sector VET + SCH + ADU listing
  const multiSectors = normalizeMarketplaceSectors(['VET', 'SCH', 'ADU']);
  const multiActions = deriveMarketplaceActions(multiSectors);
  assert.deepEqual(multiActions, [
    'KA121-VET',
    'KA122-VET',
    'KA121-SCH',
    'KA122-SCH',
    'KA121-ADU',
    'KA122-ADU',
  ]);
  assert.deepEqual(formatActionPairBadges(multiSectors, multiActions), [
    'KA121/KA122-VET',
    'KA121/KA122-SCH',
    'KA121/KA122-ADU',
  ]);

  // 4. Legacy fallback when supportedSectors is omitted
  assert.deepEqual(normalizeMarketplaceSectors(undefined), ['VET']);
  assert.deepEqual(formatActionPairBadges(undefined, undefined), ['KA121/KA122-VET']);
  assert.equal(matchesMarketplaceSectorFilter({}, 'VET'), true);
  assert.equal(matchesMarketplaceSectorFilter({}, 'SCH'), false);
});
