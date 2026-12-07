import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DRAFT_STATE,
  DEFAULT_OFFICIAL_QUESTIONS_KA121,
  DEFAULT_OFFICIAL_QUESTIONS_KA122,
  DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH,
  evaluateKa122SchDecisionMatrix,
} from '../application-draft-schema';
import { KA122_SCH_GUIDANCE_TEMPLATE_PRESET } from '../application-draft-demo-presets';
import {
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../draft-narrative-prompt';

test('resolveNarrativeQuestions selects SCH, VET, and KA121 question sets accurately', () => {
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
    resolveNarrativeQuestions(KA122_SCH_GUIDANCE_TEMPLATE_PRESET.draftData).map((q) => q.id),
    DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH.map((q) => q.id),
  );
});

test('buildDraftNarrativePrompt generates KA122-SCH Turkish & English prompts with School Education terminology', () => {
  const schDraft = {
    ...KA122_SCH_GUIDANCE_TEMPLATE_PRESET.draftData,
    context: {
      ...KA122_SCH_GUIDANCE_TEMPLATE_PRESET.draftData.context,
      applicantName: 'Cumhuriyet Ortaokulu',
      applicantCity: 'Ankara',
      applicantOid: 'E10123456',
    },
  };

  const enPrompt = buildDraftNarrativePrompt({
    draft: schDraft,
    batchQuestions: DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH.slice(0, 3),
    outputLanguage: 'en',
  });
  assert.ok(enPrompt.includes('OUTPUT LANGUAGE: ALL ANSWERS MUST BE STRICTLY WRITTEN IN FORMAL, PROFESSIONAL, AND PERSUASIVE ENGLISH'));
  assert.ok(enPrompt.includes('KA122-SCH'));
  assert.ok(enPrompt.includes('Cumhuriyet Ortaokulu'));
  assert.ok(enPrompt.includes('Lower Secondary School'));
  assert.ok(enPrompt.includes('10-14'));
  assert.ok(enPrompt.includes('CLIL'));
  assert.ok(enPrompt.includes('eTwinning'));
  assert.ok(enPrompt.includes('European School Education Platform (ESEP)'));
  assert.ok(enPrompt.includes('800 EUR max per participant'));
  assert.ok(enPrompt.includes('MANDATORY MINOR SAFEGUARDING & PUPIL SAFETY'));
  assert.equal(enPrompt.includes('ECVET'), false, 'SCH prompt must not use VET-only ECVET terminology');
  assert.equal(enPrompt.includes('chamber of commerce'), false);

  const trPrompt = buildDraftNarrativePrompt({
    draft: schDraft,
    batchQuestions: DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH.slice(0, 2),
    outputLanguage: 'tr',
  });
  assert.ok(trPrompt.includes('STRICTLY WRITTEN IN FORMAL, INSTITUTIONAL TURKISH'));
  assert.ok(trPrompt.includes('Cumhuriyet Ortaokulu'));
  assert.ok(trPrompt.includes('answer in Turkish'));
});

test('KA122_SCH_GUIDANCE_TEMPLATE_PRESET contains no fabricated real school name and passes decision matrix', () => {
  const preset = KA122_SCH_GUIDANCE_TEMPLATE_PRESET;
  assert.equal(preset.isDemoTemplate, true);
  assert.equal(preset.sectorCode, 'SCH');
  assert.equal(preset.actionCode, 'KA122-SCH');
  assert.equal(preset.schoolProfile.schoolName, '');
  assert.equal(preset.schoolProfile.oid, '');
  assert.equal(preset.draftData.context.applicantName, '');
  assert.equal(preset.draftData.context.applicantOid, '');
  assert.ok((preset.draftData.schActivities?.length ?? 0) >= 2);

  const decision = evaluateKa122SchDecisionMatrix({
    orgProfile: preset.draftData.schOrgProfile!,
    projectDurationMonths: preset.draftData.context.projectDurationMonths,
    activities: preset.draftData.schActivities!,
    pedagogicalPlan: preset.draftData.schPedagogicalPlan,
    hasDisseminationPlan: true,
  });
  assert.equal(decision.isEligible, true);
  assert.equal(decision.recommendedPathway, 'KA122-SCH');
});
