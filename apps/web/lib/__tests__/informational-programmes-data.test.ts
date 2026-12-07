import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  INFORMATIONAL_PROGRAMMES,
  INFORMATIONAL_PROGRAMME_SLUGS,
  getInformationalProgrammeBySlug,
  isInformationalProgrammeSlug,
} from '../informational-programmes-data';
import { KNOWLEDGE_LIBRARY_CATEGORIES } from '../knowledge-library-data';
import sitemap from '../../app/sitemap';

test('All 5 out-of-scope informational programmes are accessible by slug with complete TR/EN 6-section guides', () => {
  const expectedSlugs = [
    'ka171-hed',
    'ka155-you',
    'ka182-spo',
    'ka130-hed',
    'virtual-exchanges',
  ] as const;

  assert.deepEqual([...INFORMATIONAL_PROGRAMME_SLUGS], [...expectedSlugs]);
  assert.equal(INFORMATIONAL_PROGRAMMES.length, 5);
  assert.equal(getInformationalProgrammeBySlug('non-existent-slug'), undefined);
  assert.equal(isInformationalProgrammeSlug('non-existent-slug'), false);

  for (const slug of expectedSlugs) {
    assert.equal(isInformationalProgrammeSlug(slug), true);
    const guide = getInformationalProgrammeBySlug(slug);
    assert.ok(guide, `Missing guide for ${slug}`);

    // Section 1: Overview
    assert.ok(guide.overviewTr.length > 40);
    assert.ok(guide.overviewEn.length > 40);

    // Section 2: Eligibility
    assert.ok(guide.eligibilityTr.length > 40);
    assert.ok(guide.eligibilityEn.length > 40);
    assert.ok(guide.eligibleApplicantsTr.length >= 3);
    assert.ok(guide.eligibleApplicantsEn.length >= 3);

    // Section 3: Key Rules & Durations
    assert.ok(guide.keyRulesAndDurations.length >= 4);
    for (const rule of guide.keyRulesAndDurations) {
      assert.ok(rule.labelTr.length > 2 && rule.valueTr.length > 2);
      assert.ok(rule.labelEn.length > 2 && rule.valueEn.length > 2);
    }

    // Section 4: Transparent Exclusion Reason
    assert.ok(guide.exclusionReasonTr.length > 40);
    assert.ok(guide.exclusionReasonEn.length > 40);

    // Section 5: Alternative In-Platform Action
    assert.ok(guide.alternativeInPlatformAction);
    assert.ok(guide.alternativeInPlatformAction.targetUrl.startsWith('/'));

    // Section 6: Official HTTPS Links
    assert.ok(guide.officialLinks.length >= 2);
    for (const link of guide.officialLinks) {
      assert.match(link.url, /^https:\/\//);
    }
  }
});

test('knowledge-library-data exposes summary reference links to all 5 informational programme pages', () => {
  const infoCat = KNOWLEDGE_LIBRARY_CATEGORIES.find(
    (c) => c.id === 'informational-programmes',
  );
  assert.ok(infoCat, 'Expected informational-programmes category in Knowledge Library');
  assert.equal(infoCat.items.length, 5);

  const urls = infoCat.items.map((i) => i.url);
  assert.ok(urls.includes('/library/programmes/ka171-hed'));
  assert.ok(urls.includes('/library/programmes/ka155-you'));
  assert.ok(urls.includes('/library/programmes/ka182-spo'));
  assert.ok(urls.includes('/library/programmes/ka130-hed'));
  assert.ok(urls.includes('/library/programmes/virtual-exchanges'));
});

test('PKG-EXP-30 sitemap includes all 5 informational programme routes and view enforces safe external links', () => {
  const entries = sitemap();
  const sitemapUrls = entries.map((e) => e.url);

  for (const slug of INFORMATIONAL_PROGRAMME_SLUGS) {
    assert.ok(
      sitemapUrls.some((u) => u.endsWith(`/library/programmes/${slug}`)),
      `Missing /library/programmes/${slug} in sitemap.ts`,
    );
  }

  const viewSource = fs.readFileSync(
    path.resolve(process.cwd(), 'apps/web/components/library/InformationalProgrammeView.tsx'),
    'utf-8',
  );
  assert.match(viewSource, /rel="noopener noreferrer"/);
  assert.match(viewSource, /Salt Bilgilendirme Sayfası/);
  assert.doesNotMatch(viewSource, /CreatePartnerSearchModal|ZeroResultDemandCard|MobilityInquiryModal/);
});
