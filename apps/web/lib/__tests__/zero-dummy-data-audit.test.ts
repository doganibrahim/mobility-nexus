import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

interface DummyInventoryDoc {
  quickLookupSuspectIdentifiers: {
    inquiryIds: string[];
    organisationIds: string[];
    hostIds: string[];
    contactMessageIds: string[];
    marketplaceApplicationIds: string[];
    courseAndJobShadowingIds: string[];
    dossierAndPrepIds: string[];
    oids: string[];
    emails: string[];
    phoneNumbers: string[];
    personNames: string[];
  };
  remediationStatus?: {
    phase: string;
    packagesCompleted: string[];
    auditTestFile: string;
    status: string;
  };
}

function resolveRepoRoot(): string {
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), '..', '..'),
    path.resolve(__dirname, '..', '..', '..', '..'),
    path.resolve(__dirname, '..', '..', '..', '..', '..'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'docs', 'dummy-data-inventory.json'))) {
      return dir;
    }
  }
  return process.cwd();
}

const REPO_ROOT = resolveRepoRoot();

function collectRuntimeFiles(): string[] {
  const scanRoots = [
    path.join(REPO_ROOT, 'apps', 'web', 'data'),
    path.join(REPO_ROOT, 'apps', 'web', 'lib'),
    path.join(REPO_ROOT, 'apps', 'web', 'components'),
    path.join(REPO_ROOT, 'apps', 'web', 'app'),
    path.join(REPO_ROOT, 'apps', 'api', 'src'),
  ];

  const files: string[] = [];

  function walk(dir: string): void {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (['node_modules', '.next', '__tests__', '.tmp-sch-test'].includes(entry.name)) {
          continue;
        }
        walk(full);
      } else {
        if (!/\.(ts|tsx|json)$/.test(entry.name)) continue;
        if (entry.name.endsWith('.spec.ts') || entry.name.endsWith('.test.ts')) continue;
        const normalized = full.replace(/\\/g, '/');
        // Exclude official public institutional directories (real Turkish schools/chambers/OSBs)
        if (normalized.includes('/apps/web/lib/data/')) continue;
        files.push(full);
      }
    }
  }

  for (const root of scanRoots) {
    walk(root);
  }
  return files;
}

test('PKG-EXP-37 Audit 1: Strict 0 matches for all 10 mandatory suspectIdentifiers across entire runtime codebase', () => {
  const mandatorySuspectIdentifiers = [
    'inq-mock-',
    'demo-host-berlin',
    'E10999001',
    'E10999002',
    'E10999003',
    'E10384729',
    'Gianluigi Buffon',
    'kapadokyateknik.k12.tr',
    'pendikmtal.k12.tr',
    '[MOCK]',
  ];

  const runtimeFiles = collectRuntimeFiles();
  assert.ok(runtimeFiles.length > 200, `Expected >200 runtime files, got ${runtimeFiles.length}`);

  const violations: string[] = [];
  for (const file of runtimeFiles) {
    const rel = path.relative(REPO_ROOT, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    for (const token of mandatorySuspectIdentifiers) {
      if (content.includes(token)) {
        violations.push(`${rel} contains forbidden token "${token}"`);
      }
    }
  }

  assert.deepEqual(violations, [], `Found forbidden dummy identifiers:\n${violations.join('\n')}`);
});

test('PKG-EXP-37 Audit 2: Full docs/dummy-data-inventory.json quickLookupSuspectIdentifiers runtime audit', () => {
  const inventoryPath = path.join(REPO_ROOT, 'docs', 'dummy-data-inventory.json');
  const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8')) as DummyInventoryDoc;
  assert.equal(inventory.remediationStatus?.status, 'VERIFIED_ZERO_DUMMY_DATA');

  const q = inventory.quickLookupSuspectIdentifiers;
  const allInventoryTokens = Array.from(
    new Set([
      ...q.inquiryIds,
      ...q.organisationIds,
      ...q.hostIds,
      ...q.contactMessageIds,
      ...q.marketplaceApplicationIds,
      ...q.courseAndJobShadowingIds,
      ...q.dossierAndPrepIds,
      ...q.oids,
      ...q.emails,
      ...q.phoneNumbers,
      ...q.personNames,
    ]),
  );

  const runtimeFiles = collectRuntimeFiles();
  const violations: string[] = [];

  for (const file of runtimeFiles) {
    const rel = path.relative(REPO_ROOT, file).replace(/\\/g, '/');
    // Skip OpenAPI @ApiProperty example DTO files (non-runtime Swagger metadata — DUMMY-036/037)
    if (rel.startsWith('apps/api/src/') && rel.includes('/dto/') && rel.endsWith('.dto.ts')) {
      continue;
    }

    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      // Ignore JSDoc/code comments and purely visual UI placeholder/format hint lines
      if (
        trimmed.startsWith('*') ||
        trimmed.startsWith('//') ||
        trimmed.includes('placeholder=') ||
        trimmed.includes('Örn:') ||
        trimmed.includes('Örn.') ||
        trimmed.includes('e.g.')
      ) {
        continue;
      }

      for (const token of allInventoryTokens) {
        if (line.includes(token)) {
          violations.push(`${rel}:${i + 1} [${token}] -> ${trimmed.slice(0, 120)}`);
        }
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Found runtime dummy-data inventory violations:\n${violations.join('\n')}`,
  );
});

test('PKG-EXP-37 Audit 3: Primary application routes exist and enforce clean empty-state defaults', () => {
  const requiredRoutePages = [
    'apps/web/app/page.tsx',
    'apps/web/app/marketplace/page.tsx',
    'apps/web/app/directory/page.tsx',
    'apps/web/app/school/pipeline/page.tsx',
    'apps/web/app/school/application-draft/page.tsx',
    'apps/web/app/dossier/page.tsx',
    'apps/web/app/preparation/page.tsx',
    'apps/web/app/admin/page.tsx',
  ];

  const bannedRouteDefaults = ['dos-01', 'part-01', 'asg-01', 'E10000000', 'demo-host-berlin', '[MOCK]'];

  for (const rel of requiredRoutePages) {
    const abs = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(abs), `Primary route must exist: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.ok(
      /export\s+default\s+(async\s+)?function/.test(content),
      `Route ${rel} must export a default page component`,
    );
    for (const banned of bannedRouteDefaults) {
      assert.equal(content.includes(banned), false, `Route ${rel} must not contain "${banned}"`);
    }
  }
});
