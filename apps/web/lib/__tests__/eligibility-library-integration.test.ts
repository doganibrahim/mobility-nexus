import test from 'node:test';
import assert from 'node:assert/strict';
import type { SectorCode } from '@mobility-nexus/types';

import {
  ALL_ELIGIBILITY_ACTION_CODES,
  buildEligibilityInputFromDraft,
  evaluateEligibility,
  getRequiredDocumentsForAction,
} from '../eligibility-decision-engine';
import {
  KNOWLEDGE_LIBRARY_CATEGORIES,
  getKnowledgeResourcesForSector,
  getTotalKnowledgeResourceCount,
  resolveLibraryResourceForDocument,
} from '../knowledge-library-data';
import {
  DEFAULT_DRAFT_STATE,
  DEFAULT_KA154_YOU_PLAN,
} from '../application-draft-schema';

test('Knowledge Library exposes verified official templates for all 5 Erasmus+ sectors (VET, SCH, ADU, YOU, HED)', () => {
  const sectors: SectorCode[] = ['VET', 'SCH', 'ADU', 'YOU', 'HED'];
  assert.ok(getTotalKnowledgeResourceCount() >= 48);

  for (const sector of sectors) {
    const items = getKnowledgeResourcesForSector(sector);
    assert.ok(items.length >= 4, `Expected >= 4 official library resources for ${sector}`);
    for (const item of items) {
      assert.match(item.url, /^https:\/\//);
      assert.ok(item.titleTr.length > 4);
      assert.ok(item.titleEn.length > 4);
    }
  }

  // Verify new multi-sector category IDs exist
  const catIds = KNOWLEDGE_LIBRARY_CATEGORIES.map((c) => c.id);
  assert.ok(catIds.includes('school-education-ka122'));
  assert.ok(catIds.includes('adult-education-ka122'));
  assert.ok(catIds.includes('youth-ka151-154'));
  assert.ok(catIds.includes('higher-education-ka131'));
});

test('Every required document across all 11 Erasmus+ actions resolves to a valid Knowledge Library deep-link and official URL', () => {
  for (const actionCode of ALL_ELIGIBILITY_ACTION_CODES) {
    const docs = getRequiredDocumentsForAction(actionCode, {
      apvEnabled: actionCode === 'KA152-YOU',
      hasUnder18: actionCode === 'KA122-SCH' || actionCode === 'KA152-YOU',
      ka154Scope: actionCode === 'KA154-YOU' ? 'INTERNATIONAL' : undefined,
      ka154HasPhysicalMobility: actionCode === 'KA154-YOU',
    });
    assert.ok(docs.length >= 2);

    for (const doc of docs) {
      const resolved = resolveLibraryResourceForDocument(doc);
      assert.ok(resolved.categoryId.length > 0, `Missing categoryId for ${doc.docKey}`);
      assert.match(resolved.libraryHref, /^\/library\?category=/);
      assert.ok(resolved.externalUrl && resolved.externalUrl.startsWith('https://'), `Missing HTTPS URL for ${doc.docKey}`);
    }
  }
});

test('buildEligibilityInputFromDraft recalculates eligibility and required documents instantaneously on form edits', () => {
  // 1. Non-accredited school selecting KA121-VET -> BLOCKED + KA122-VET one-click fix
  const blockedKa121 = evaluateEligibility(
    buildEligibilityInputFromDraft(
      {
        ...DEFAULT_DRAFT_STATE,
        formType: 'KA121',
        context: {
          ...DEFAULT_DRAFT_STATE.context,
          formType: 'KA121',
          sectorCode: 'VET',
          actionCode: 'KA121-VET',
          accreditationCode: '',
        },
      },
      { sendingCountryCode: 'TR', profileAccreditationStatus: 'NO' },
    ),
  );
  assert.equal(blockedKa121.status, 'BLOCKED');
  assert.ok(blockedKa121.recommendedActions.some((r) => r.actionCode === 'KA122-VET'));

  // 2. Switching to KA154-YOU NATIONAL with single country TR -> ELIGIBLE
  const ka154National = evaluateEligibility(
    buildEligibilityInputFromDraft(
      {
        ...DEFAULT_DRAFT_STATE,
        formType: 'KA154',
        context: {
          ...DEFAULT_DRAFT_STATE.context,
          formType: 'KA154',
          sectorCode: 'YOU',
          actionCode: 'KA154-YOU',
        },
        ka154YouPlan: {
          ...DEFAULT_KA154_YOU_PLAN,
          scope: 'NATIONAL',
          partnerCountryCodes: [],
          projectDurationMonths: 12,
          estimatedYoungParticipants: 30,
        },
      },
      { sendingCountryCode: 'TR' },
    ),
  );
  assert.equal(ka154National.status, 'ELIGIBLE');
  assert.ok(
    ka154National.requiredDocuments.some((d) => d.docKey === 'KA154_PARTICIPATION_DIALOGUE_PLAN'),
  );

  // 3. Flipping KA154-YOU to INTERNATIONAL without foreign partners -> BLOCKED
  const ka154IntlBlocked = evaluateEligibility(
    buildEligibilityInputFromDraft(
      {
        ...DEFAULT_DRAFT_STATE,
        formType: 'KA154',
        context: {
          ...DEFAULT_DRAFT_STATE.context,
          formType: 'KA154',
          sectorCode: 'YOU',
          actionCode: 'KA154-YOU',
        },
        ka154YouPlan: {
          ...DEFAULT_KA154_YOU_PLAN,
          scope: 'INTERNATIONAL',
          partnerCountryCodes: [],
        },
      },
      { sendingCountryCode: 'TR' },
    ),
  );
  assert.equal(ka154IntlBlocked.status, 'BLOCKED');
  assert.ok(
    ka154IntlBlocked.blockingErrors.some(
      (e) => e.code === 'KA154_INTERNATIONAL_COUNTRY_REQUIRED',
    ),
  );
});
