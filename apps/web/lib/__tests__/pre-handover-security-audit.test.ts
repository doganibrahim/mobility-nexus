import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { escapeHtml } from '../email-service';

function resolveRepoRoot(): string {
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, 'apps', 'web', 'package.json'))) return cwd;
  const parentTwo = path.resolve(cwd, '..', '..');
  if (fs.existsSync(path.join(parentTwo, 'apps', 'web', 'package.json'))) return parentTwo;
  return cwd;
}

const REPO_ROOT = resolveRepoRoot();
const WEB_ROOT = path.join(REPO_ROOT, 'apps', 'web');
const API_ROOT = path.join(REPO_ROOT, 'apps', 'api');

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', 'dist', '.git', '.tmp-web-test', '.tmp-sch-test', '__tests__'].includes(entry.name)) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.spec.ts')) {
      out.push(full);
    }
  }
  return out;
}

test('Security Audit: zero hardcoded admin secret, NEXT_PUBLIC_ADMIN_SECRET_KEY, doc-to-meow, or personal admin email in runtime code', () => {
  const forbiddenPatterns = [
    'super-secret-jwt-key-change-in-production-erasmusmobility-2026',
    'NEXT_PUBLIC_ADMIN_SECRET_KEY',
    'doc-to-meow',
    'ibrahimdogan.js@gmail.com',
  ];

  const runtimeFiles = [
    ...walkFiles(path.join(WEB_ROOT, 'app')),
    ...walkFiles(path.join(WEB_ROOT, 'components')),
    ...walkFiles(path.join(WEB_ROOT, 'lib')),
    path.join(WEB_ROOT, 'proxy.ts'),
    ...walkFiles(path.join(API_ROOT, 'src')),
  ].filter((f) => fs.existsSync(f));

  const hits: string[] = [];
  for (const file of runtimeFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pat of forbiddenPatterns) {
      if (content.includes(pat)) {
        hits.push(`${path.relative(REPO_ROOT, file)} contains "${pat}"`);
      }
    }
  }

  assert.deepEqual(hits, [], `Forbidden production secrets/strings found:\n${hits.join('\n')}`);
});

test('Security Audit: zero user-facing CAPPINNO branding in runtime code', () => {
  const runtimeFiles = [
    ...walkFiles(path.join(WEB_ROOT, 'app')),
    ...walkFiles(path.join(WEB_ROOT, 'components')),
    ...walkFiles(path.join(WEB_ROOT, 'lib')),
    ...walkFiles(path.join(API_ROOT, 'src')),
  ].filter((f) => fs.existsSync(f));

  const hits: string[] = [];
  for (const file of runtimeFiles) {
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes('CAPPINNO')) {
      hits.push(path.relative(REPO_ROOT, file));
    }
  }

  assert.deepEqual(hits, [], `Legacy CAPPINNO branding still found in:\n${hits.join('\n')}`);
});

test('Security Audit: all /api/admin/** routes and verification/commercial routes enforce verifyAdminAccess/requireAdminApiAccess', () => {
  const adminRoutes = walkFiles(path.join(WEB_ROOT, 'app', 'api', 'admin')).filter((f) =>
    f.endsWith('route.ts'),
  );
  const extraAdminRoutes = [
    path.join(WEB_ROOT, 'app', 'api', 'hosts', '[id]', 'verification', 'review', 'route.ts'),
    path.join(WEB_ROOT, 'app', 'api', 'hosts', 'verifications', 'queue', 'route.ts'),
    path.join(WEB_ROOT, 'app', 'api', 'analytics', 'commercial', 'route.ts'),
  ];

  const unprotected: string[] = [];
  for (const route of [...adminRoutes, ...extraAdminRoutes]) {
    const content = fs.readFileSync(route, 'utf8');
    if (!content.includes('verifyAdminAccess') && !content.includes('requireAdminApiAccess')) {
      unprotected.push(path.relative(REPO_ROOT, route));
    }
  }

  assert.equal(adminRoutes.length >= 15, true, 'Expected at least 15 /api/admin routes');
  assert.deepEqual(unprotected, [], `Unprotected admin routes:\n${unprotected.join('\n')}`);

  const adminLayout = fs.readFileSync(path.join(WEB_ROOT, 'app', 'admin', 'layout.tsx'), 'utf8');
  assert.match(adminLayout, /verifyAdminAccess/, 'app/admin/layout.tsx must enforce server-side admin check');
});

test('Infrastructure Audit: CSP allows Railway/API origin, pg is installed in web, and migration runner exists', () => {
  const nextConfig = fs.readFileSync(path.join(WEB_ROOT, 'next.config.ts'), 'utf8');
  assert.match(nextConfig, /serverExternalPackages:\s*\["pg"\]/);
  assert.match(nextConfig, /up\.railway\.app/);
  assert.match(nextConfig, /NEXT_PUBLIC_API_URL/);
  assert.match(nextConfig, /https:\/\/calendar\.google\.com/);

  const webPkg = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, 'package.json'), 'utf8'));
  assert.ok(webPkg.dependencies?.pg, 'apps/web/package.json must declare pg dependency');
  assert.ok(webPkg.scripts?.test, 'apps/web/package.json must declare test script');

  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'scripts', 'run-migrations.mjs')), true);
  assert.equal(
    fs.existsSync(
      path.join(REPO_ROOT, 'packages', 'database', 'migrations', '0021_web_persistence_state_and_contacts.sql'),
    ),
    true,
  );
});

test('UX & SEO Audit: custom 404/error boundaries exist and Clerk legal links point to /privacy and /terms', () => {
  assert.equal(fs.existsSync(path.join(WEB_ROOT, 'app', 'not-found.tsx')), true);
  assert.equal(fs.existsSync(path.join(WEB_ROOT, 'app', 'error.tsx')), true);
  assert.equal(fs.existsSync(path.join(WEB_ROOT, 'app', 'global-error.tsx')), true);

  const layout = fs.readFileSync(path.join(WEB_ROOT, 'app', 'layout.tsx'), 'utf8');
  assert.match(layout, /privacyPageUrl:\s*'\/privacy'/);
  assert.match(layout, /termsPageUrl:\s*'\/terms'/);
});

test('Email Security: escapeHtml neutralizes HTML injection vectors', () => {
  const malicious = `<script>alert("xss")</script> & 'single'`;
  const escaped = escapeHtml(malicious);
  assert.equal(escaped.includes('<script>'), false);
  assert.equal(escaped, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;single&#39;');
});

test('Bug Report Feature: API route, modal, email handler, and footer link are wired with rate limiting and escaping', () => {
  const bugRoute = fs.readFileSync(path.join(WEB_ROOT, 'app', 'api', 'bug-report', 'route.ts'), 'utf8');
  assert.match(bugRoute, /checkRateLimit/);
  assert.match(bugRoute, /sendBugReportEmail/);
  assert.match(bugRoute, /sanitizeInput/);

  const bugModal = fs.readFileSync(path.join(WEB_ROOT, 'components', 'ui', 'BugReportModal.tsx'), 'utf8');
  assert.match(bugModal, /\/api\/bug-report/);

  const footer = fs.readFileSync(path.join(WEB_ROOT, 'components', 'layout', 'AppFooter.tsx'), 'utf8');
  assert.match(footer, /BugReportModal/);
  assert.match(footer, /Report a Bug/);
});
