import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { DEFAULT_DRAFT_STATE } from '../application-draft-schema';
import { DRAFT_DEMO_PRESETS } from '../application-draft-demo-presets';
import { buildDraftNarrativePrompt, resolveNarrativeQuestions } from '../draft-narrative-prompt';

function resolveWebRoot(): string {
  const candidates = [
    path.resolve(process.cwd(), 'apps', 'web'),
    process.cwd(),
    path.resolve(__dirname, '..', '..'),
    path.resolve(__dirname, '..', '..', '..'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'lib', 'store.ts'))) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), 'apps', 'web');
}

const WEB_ROOT = resolveWebRoot();

test('PKG-EXP-36: UI components, store, schemas, and prompts contain zero fabricated school/person/OID prefills', () => {
  const targetFiles = [
    'lib/store.ts',
    'components/inquiry/MobilityInquiryModal.tsx',
    'components/marketplace/MarketplaceApplicationModal.tsx',
    'components/dashboard/HostDashboardView.tsx',
    'components/dashboard/SchoolDashboardView.tsx',
    'components/dashboard/HostInquiriesSection.tsx',
    'components/admin/cms/AdminCreateCourseModal.tsx',
    'components/export/LearningAgreementExportModal.tsx',
    'app/api/inquiries/route.ts',
    'lib/draft-narrative-prompt.ts',
    'lib/application-draft-demo-presets.ts',
    'lib/application-draft-schema.ts',
    'lib/knowledge-library-data.ts',
  ];

  const forbiddenTokens = [
    'Kapadokya',
    'Seyrek',
    'İnegöl',
    'Berlin VET Training Solutions GmbH',
    'Klaus Weber',
    'Ahmet Yılmaz',
    'Metin Demir',
    'E10999001',
    'E10999002',
    'E10999003',
    'E10384729',
    'E10345678',
    'E10389241',
    'E10009988',
    'E10000000',
    '2021-1-TR01-KA120-VET-000000',
    'demo-host-berlin',
    'kapadokyateknik.k12.tr',
    'pendikmtal.k12.tr',
    'seyrekteknik.k12.tr',
  ];

  for (const rel of targetFiles) {
    const content = fs.readFileSync(path.join(WEB_ROOT, rel), 'utf8');
    for (const token of forbiddenTokens) {
      assert.equal(
        content.includes(token),
        false,
        `${rel} must not contain fabricated prefill/fallback token: ${token}`,
      );
    }
  }
});

test('PKG-EXP-36: DEFAULT_DRAFT_STATE orgProfile capacities start at 0 and all presets are empty structural templates', () => {
  assert.equal(DEFAULT_DRAFT_STATE.orgProfile.yearsOfVetExperience, 0);
  assert.equal(DEFAULT_DRAFT_STATE.orgProfile.totalVetLearnersCount, 0);
  assert.equal(DEFAULT_DRAFT_STATE.orgProfile.teachingStaffCount, 0);
  assert.equal(DEFAULT_DRAFT_STATE.orgProfile.nonTeachingStaffCount, 0);

  assert.ok(DRAFT_DEMO_PRESETS.length >= 4, 'Expected structural guidance templates for VET, SCH, and ADU');
  for (const preset of DRAFT_DEMO_PRESETS) {
    assert.equal(preset.isDemoTemplate, true, `Preset ${preset.id} must be marked as structural template`);
    assert.equal(preset.schoolProfile.schoolName, '', `Preset ${preset.id} must not prefill a school name`);
    assert.equal(preset.schoolProfile.oid, '', `Preset ${preset.id} must not prefill an OID`);
    assert.equal(preset.draftData.context.applicantName, '', `Preset ${preset.id} must not prefill applicantName`);
    assert.equal(preset.draftData.context.applicantOid, '', `Preset ${preset.id} must not prefill applicantOid`);
    assert.equal(preset.draftData.qualityTeam.legalRepresentativeName, '');
    assert.equal(preset.draftData.qualityTeam.legalRepresentativeEmail, '');
    assert.equal(preset.draftData.qualityTeam.coordinatorName, '');
    assert.equal(preset.draftData.qualityTeam.coordinatorEmail, '');
  }
});

test('PKG-EXP-36: buildDraftNarrativePrompt never injects fake E10000000 OID when applicant OID is empty', () => {
  const vetDraft = DEFAULT_DRAFT_STATE;
  const vetPrompt = buildDraftNarrativePrompt({
    draft: vetDraft,
    batchQuestions: resolveNarrativeQuestions(vetDraft).slice(0, 1),
    outputLanguage: 'tr',
  });
  assert.equal(vetPrompt.includes('E10000000'), false);

  const schDraft = {
    ...DEFAULT_DRAFT_STATE,
    context: { ...DEFAULT_DRAFT_STATE.context, sectorCode: 'SCH' as const, actionCode: 'KA122-SCH' as const },
  };
  const schPrompt = buildDraftNarrativePrompt({
    draft: schDraft,
    batchQuestions: resolveNarrativeQuestions(schDraft).slice(0, 1),
    outputLanguage: 'tr',
  });
  assert.equal(schPrompt.includes('E10000000'), false);

  const aduDraft = {
    ...DEFAULT_DRAFT_STATE,
    context: { ...DEFAULT_DRAFT_STATE.context, sectorCode: 'ADU' as const, actionCode: 'KA122-ADU' as const },
  };
  const aduPrompt = buildDraftNarrativePrompt({
    draft: aduDraft,
    batchQuestions: resolveNarrativeQuestions(aduDraft).slice(0, 1),
    outputLanguage: 'tr',
  });
  assert.equal(aduPrompt.includes('E10000000'), false);
});
