import test from 'node:test';
import assert from 'node:assert/strict';

import { TRANSLATIONS } from '../i18n';
import { PLATFORM_GUIDE_DATA } from '../platform-guide-data';

function collectLeafPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectLeafPaths(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

function getByPath(obj: Record<string, unknown>, pathStr: string): unknown {
  return pathStr.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

test('i18n.tsx maintains 100% recursive TR/EN key parity with zero empty strings and covers all 10 new expansion namespaces', () => {
  const trKeys = collectLeafPaths(TRANSLATIONS.tr as unknown as Record<string, unknown>);
  const enKeys = collectLeafPaths(TRANSLATIONS.en as unknown as Record<string, unknown>);

  assert.deepEqual(trKeys, enKeys, 'TR and EN translation trees must have identical keys');
  assert.ok(trKeys.length > 200);

  for (const key of trKeys) {
    const trVal = getByPath(TRANSLATIONS.tr as unknown as Record<string, unknown>, key);
    const enVal = getByPath(TRANSLATIONS.en as unknown as Record<string, unknown>, key);
    assert.equal(typeof trVal, 'string', `Expected TR string at ${key}`);
    assert.equal(typeof enVal, 'string', `Expected EN string at ${key}`);
    assert.ok((trVal as string).trim().length > 0, `Empty TR value at ${key}`);
    assert.ok((enVal as string).trim().length > 0, `Empty EN value at ${key}`);
  }

  // Verify all 10 new PKG-EXP-31 namespaces exist in both TR and EN
  const requiredNamespaces = [
    'sectors',
    'actions',
    'roles',
    'directions',
    'partnerSearch',
    'demandPool',
    'decisionEngine',
    'libraryProgrammes',
    'ka131Hed',
    'ka154You',
  ] as const;

  for (const ns of requiredNamespaces) {
    assert.ok(TRANSLATIONS.tr[ns], `Missing TR namespace: ${ns}`);
    assert.ok(TRANSLATIONS.en[ns], `Missing EN namespace: ${ns}`);
  }

  // Verify all 11 official KA1 action keys exist
  assert.equal(Object.keys(TRANSLATIONS.tr.actions).length, 11);
  assert.equal(Object.keys(TRANSLATIONS.en.actions).length, 11);
});

test('platform-guide-data.ts documents all new multi-role, Partner Search, Demand Pool, Youth KA151-154, KA131-HED/OLA, and Decision Engine workflows in TR and EN', () => {
  const allTopics = PLATFORM_GUIDE_DATA.flatMap((cat) => cat.topics);
  const byId = new Map(allTopics.map((topic) => [topic.id, topic]));

  const requiredTopicIds = [
    'multi-role-and-accreditations',
    'partner-search-workflow',
    'demand-pool-workflow',
    'youth-programmes-ka151-154',
    'ka131-hed-traineeships-ola',
    'decision-engine-and-info-library',
    'faq-bidirectional-routes',
    'faq-ka154-national-vs-intl',
    'faq-excluded-programmes',
  ];

  for (const id of requiredTopicIds) {
    const topic = byId.get(id);
    assert.ok(topic, `Missing guide topic: ${id}`);
    assert.ok(topic.titleTr.trim().length > 5);
    assert.ok(topic.titleEn.trim().length > 5);
    assert.ok(topic.summaryTr.trim().length > 15);
    assert.ok(topic.summaryEn.trim().length > 15);
    assert.ok(topic.goalTr.trim().length > 15);
    assert.ok(topic.goalEn.trim().length > 15);
    assert.ok(topic.steps.length >= 1, `Expected >= 1 step in ${id}`);
    for (const step of topic.steps) {
      assert.ok(step.titleTr.trim().length > 3 && step.titleEn.trim().length > 3);
      assert.ok(step.actionTr.trim().length > 10 && step.actionEn.trim().length > 10);
    }
  }
});
