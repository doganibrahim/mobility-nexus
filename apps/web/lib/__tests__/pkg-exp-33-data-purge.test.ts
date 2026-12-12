import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function resolveRepoRoot(): string {
  // Handle running both from source (apps/web/lib/__tests__) and compiled (.tmp-sch-test)
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), '..', '..'),
    path.resolve(__dirname, '..', '..', '..', '..'),
    path.resolve(__dirname, '..', '..', '..', '..', '..'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'packages', 'database', 'migrations'))) {
      return dir;
    }
  }
  return process.cwd();
}

const REPO_ROOT = resolveRepoRoot();
const DATA_DIR = path.join(REPO_ROOT, 'apps', 'web', 'data');
const MIGRATIONS_DIR = path.join(REPO_ROOT, 'packages', 'database', 'migrations');

test('PKG-EXP-33: Disk JSON data stores contain zero dummy/synthetic records', () => {
  const emptyArrayFiles = [
    'inquiries.json',
    'organisations.json',
    'contact_messages.json',
    'library_documents.json',
  ];

  for (const filename of emptyArrayFiles) {
    const raw = fs.readFileSync(path.join(DATA_DIR, filename), 'utf8');
    const parsed = JSON.parse(raw);
    assert.ok(Array.isArray(parsed), `${filename} must be a JSON array`);
    assert.equal(parsed.length, 0, `${filename} must contain 0 synthetic records`);
  }

  // reviews.json must be empty object (no bavaria-vet-academy synthetic key)
  const reviewsParsed = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'reviews.json'), 'utf8'));
  assert.deepEqual(reviewsParsed, {});

  // marketplace.json must have zero synthetic courses, sessions, outcomes, jobShadowingOffers, applications
  const marketplaceRaw = fs.readFileSync(path.join(DATA_DIR, 'marketplace.json'), 'utf8');
  const marketplace = JSON.parse(marketplaceRaw);
  assert.deepEqual(marketplace, {
    courses: [],
    sessions: [],
    outcomes: [],
    jobShadowingOffers: [],
    applications: [],
  });
  assert.equal(marketplaceRaw.includes('crs-muc-01'), false);
  assert.equal(marketplaceRaw.includes('jso-stu-01'), false);
  assert.equal(marketplaceRaw.includes('app-mkt-'), false);

  // hosts.json must preserve real European host-sp-* records with zero manual test records or fake phone/OID/capacity
  const hostsRaw = fs.readFileSync(path.join(DATA_DIR, 'hosts.json'), 'utf8');
  const hosts = JSON.parse(hostsRaw) as Array<{ host: Record<string, unknown>; userId?: string }>;
  assert.ok(Array.isArray(hosts) && hosts.length >= 50, 'hosts.json must preserve verified European host-sp-* records');

  const forbiddenStrings = [
    'host-mvjgvj2n-jr8x',
    'host-mu87yrf5-l3vv',
    'test_user_custom_456',
    'test_user_euromind_123',
    'user_host_456',
    '+49 30 1234567',
    '+34 954 123456',
    'E10294819',
    'E10887766',
  ];
  for (const token of forbiddenStrings) {
    assert.equal(hostsRaw.includes(token), false, `hosts.json must not contain forbidden dummy token: ${token}`);
  }

  for (const entry of hosts) {
    assert.ok(
      String(entry.host.id || '').startsWith('host-sp-'),
      `Only real host-sp-* providers should remain in hosts.json (found: ${String(entry.host.id)})`,
    );
    assert.ok(
      String(entry.userId || '').startsWith('system_sp-'),
      `host-sp-* userId must be system_sp-* (found: ${String(entry.userId)})`,
    );
    assert.equal(entry.host.contactPhone, null, 'contactPhone must not contain synthetic default numbers');
    assert.equal(entry.host.maxLearnersPerTerm, null, 'maxLearnersPerTerm must not contain uniform synthetic capacity');
    assert.equal(entry.host.totalAnnualCapacity, null, 'totalAnnualCapacity must not contain uniform synthetic capacity');
  }
});

test('PKG-EXP-33: SQL migrations 0009, 0010, 0014 have zero synthetic INSERTs and 0020 purges all seed data', () => {
  const m0009 = fs.readFileSync(path.join(MIGRATIONS_DIR, '0009_admin_cms_and_library.sql'), 'utf8');
  assert.equal(/INSERT\s+INTO\s+library_resource/i.test(m0009), false, '0009 must not seed broken library_resource rows');
  assert.equal(/INSERT\s+INTO\s+cms_content_revision/i.test(m0009), false, '0009 must not seed cms_content_revision rows');
  assert.equal(m0009.includes('/guides/ka121-vet-guide-2026.pdf'), false);
  assert.equal(m0009.includes('/templates/erasmus-vet-learning-agreement-template.docx'), false);

  const m0010 = fs.readFileSync(path.join(MIGRATIONS_DIR, '0010_school_coordination_and_need_assessment.sql'), 'utf8');
  assert.equal(/INSERT\s+INTO/i.test(m0010), false, '0010 must not contain any synthetic INSERT statements');

  const m0014 = fs.readFileSync(path.join(MIGRATIONS_DIR, '0014_provider_profiles_and_reviews.sql'), 'utf8');
  assert.equal(/INSERT\s+INTO/i.test(m0014), false, '0014 must not contain any synthetic INSERT statements');

  const m0020Path = path.join(MIGRATIONS_DIR, '0020_purge_synthetic_seed_data.sql');
  assert.ok(fs.existsSync(m0020Path), '0020_purge_synthetic_seed_data.sql must exist');
  const m0020 = fs.readFileSync(m0020Path, 'utf8');

  const requiredPurgeMarkers = [
    'information_schema.tables',
    'mobility_inquiries',
    'is_mock = TRUE',
    'inq-mock-%',
    'scs-01',
    'sna-01',
    'cal-01',
    'rev-bavaria-01',
    'pol-bavaria-01',
    'rev-init-01',
    'crs-muc-01',
    'jso-stu-01',
    'app-mkt-001',
    'doc-ka121-guide',
    'host-mvjgvj2n-jr8x',
  ];
  for (const marker of requiredPurgeMarkers) {
    assert.ok(m0020.includes(marker), `0020_purge_synthetic_seed_data.sql must cover: ${marker}`);
  }
});

test('PKG-EXP-33: Temporary scratch scripts and Excel summary artifacts are deleted', () => {
  const removedFiles = [
    'scratch_read_excel.py',
    'scratch_read_excel2.py',
    'excel_summary.json',
    'excel_data_summary.json',
    path.join('apps', 'web', 'scripts', 'migrate_store.py'),
  ];

  for (const rel of removedFiles) {
    assert.equal(
      fs.existsSync(path.join(REPO_ROOT, rel)),
      false,
      `Temporary developer file must be deleted: ${rel}`,
    );
  }
});
