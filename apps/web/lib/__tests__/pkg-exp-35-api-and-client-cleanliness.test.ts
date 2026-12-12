import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { apiClient } from '../api-client';

function resolveRepoRoot(): string {
  const candidates = [
    process.cwd(),
    path.resolve(process.cwd(), '..', '..'),
    path.resolve(__dirname, '..', '..', '..', '..'),
    path.resolve(__dirname, '..', '..', '..', '..', '..'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'apps', 'api', 'src'))) {
      return dir;
    }
  }
  return process.cwd();
}

const REPO_ROOT = resolveRepoRoot();

test('PKG-EXP-35: NestJS hosts, organisations, and members services contain zero synthetic seeding', () => {
  const hostsServiceSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'apps', 'api', 'src', 'hosts', 'hosts.service.ts'),
    'utf8',
  );
  const orgsServiceSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'apps', 'api', 'src', 'organisations', 'organisations.service.ts'),
    'utf8',
  );
  const membersServiceSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'apps', 'api', 'src', 'members', 'members.service.ts'),
    'utf8',
  );

  assert.equal(hostsServiceSrc.includes('seedDefaultHosts'), false, 'hosts.service.ts must not define or call seedDefaultHosts');
  assert.equal(hostsServiceSrc.includes('[MOCK]'), false, 'hosts.service.ts must not contain [MOCK] hosts');
  assert.equal(hostsServiceSrc.includes('rev-bavaria-01'), false, 'hosts.service.ts must not contain synthetic reviews');
  assert.equal(hostsServiceSrc.includes('host-de-technordic'), false, 'hosts.service.ts must not contain mock host IDs');

  assert.equal(orgsServiceSrc.includes('Ankara Mesleki ve Teknik Anadolu Lisesi'), false);
  assert.equal(orgsServiceSrc.includes('E10123456'), false);

  assert.equal(membersServiceSrc.includes('Mustafa Demir'), false);
  assert.equal(membersServiceSrc.includes('u1111111'), false);
  assert.ok(membersServiceSrc.includes('process.env.FRONTEND_URL'), 'members.service.ts must read FRONTEND_URL');
});

test('PKG-EXP-35: apiClient rejects with real errors instead of fabricating org-loc/host-loc/inv-tok or fake 4.8/12 reviews', async () => {
  const apiClientSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'apps', 'web', 'lib', 'api-client.ts'),
    'utf8',
  );
  assert.equal(apiClientSrc.includes('org-loc-'), false);
  assert.equal(apiClientSrc.includes('host-loc-'), false);
  assert.equal(apiClientSrc.includes('inv-tok-'), false);
  assert.equal(apiClientSrc.includes('totalReviews: 12'), false);
  assert.equal(apiClientSrc.includes('overallAverage: 4.8'), false);
  assert.equal(apiClientSrc.includes('overallScore: 4.8'), false);
  assert.equal(apiClientSrc.includes('URL.createObjectURL'), false);

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ message: 'Simulated backend failure' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })) as typeof fetch;

  try {
    await assert.rejects(
      () => apiClient.createOrganisation({ name: 'Test Org' }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () => apiClient.updateOrganisation('org-1', { name: 'Updated Org' }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () => apiClient.createInvitation('org-1', { email: 'user@example.org', role: 'MEMBER' }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () =>
        apiClient.registerHost({
          name: 'Test Host',
          organisationType: 'Company',
          countryCode: 'DE',
          city: 'Berlin',
          registeredAddress: 'Street 1',
          yearEstablished: 2020,
          oid: 'E10800099',
          websiteUrl: 'https://example.org',
          generalEmail: 'info@example.org',
          telephone: '+49 30 0000001',
          primarySector: 'ict',
          contactPerson: 'Test Person',
          contactTitle: 'Lead',
          contactEmail: 'lead@example.org',
          consentPublicDisplay: true,
        }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () => apiClient.updateHostPortfolio('host-1', { shortDescription: 'desc' }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () => apiClient.submitHostVerification('host-1', { taxVatNumber: 'DE123' }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () => apiClient.reviewHostVerification('host-1', { status: 'VERIFIED' }),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () => apiClient.getHostReviewsBreakdown('host-1'),
      /Simulated backend failure/,
    );
    await assert.rejects(
      () =>
        apiClient.submitHostReview('host-1', {
          schoolName: 'Test School',
          projectType: 'KA121',
          mobilityYear: 2026,
          metrics: {
            responseTime: 5,
            communication: 5,
            serviceDelivery: 5,
            programmeAlignment: 5,
            problemSolving: 5,
          },
          comment: 'Test comment',
        }),
      /Simulated backend failure/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
