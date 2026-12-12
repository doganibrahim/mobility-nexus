import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { MarketplaceDb } from '../marketplace-db';
import {
  mapStoredHostToClientRecord,
  matchHostsClientSide,
} from '../matching-engine';
import { CoordinationDb } from '../coordination-db';
import { DossierDb, INITIAL_DOSSIERS, INITIAL_EXPORT_LOGS } from '../dossier-db';
import {
  PreparationDb,
  INITIAL_ASSIGNMENTS,
  INITIAL_COMPLETIONS,
  INITIAL_PREP_MODULES,
} from '../preparation-db';
import { ProviderReviewsDb } from '../provider-reviews-db';
import { QaDb, INITIAL_QA_TEST_RUNS, INITIAL_SYSTEM_METRICS } from '../qa-db';
import { LibraryDb } from '../library-db';

function resolveWebRoot(): string {
  const candidates = [
    path.resolve(process.cwd(), 'apps', 'web'),
    process.cwd(),
    path.resolve(__dirname, '..', '..'),
    path.resolve(__dirname, '..', '..', '..'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'lib', 'marketplace-db.ts'))) {
      return dir;
    }
  }
  return path.resolve(process.cwd(), 'apps', 'web');
}

const WEB_ROOT = resolveWebRoot();

test('PKG-EXP-34: MarketplaceDb starts strictly empty with zero synthetic seeds or fake ratings', async () => {
  const [courses, offers, applications] = await Promise.all([
    MarketplaceDb.getAllCourses(),
    MarketplaceDb.getAllJobShadowingOffers(),
    MarketplaceDb.getApplications(),
  ]);

  assert.equal(courses.length, 0, 'MarketplaceDb must return 0 synthetic courses');
  assert.equal(offers.length, 0, 'MarketplaceDb must return 0 synthetic job shadowing offers');
  assert.equal(applications.length, 0, 'MarketplaceDb must return 0 synthetic applications');

  const source = fs.readFileSync(path.join(WEB_ROOT, 'lib', 'marketplace-db.ts'), 'utf8');
  assert.equal(source.includes('crs-muc-01'), false);
  assert.equal(source.includes('jso-stu-01'), false);
  assert.equal(source.includes('app-mkt-001'), false);
  assert.equal(/rating:\s*5\.0/.test(source), false, 'createCourse must not assign fake rating 5.0');
  assert.equal(/reviewsCount:\s*1\b/.test(source), false, 'createCourse must not assign fake reviewsCount 1');
});

test('PKG-EXP-34: matching-engine.ts has zero CLIENT_SEED_HOSTS/[MOCK] and handles undeclared host capacity honestly', () => {
  const engineSource = fs.readFileSync(path.join(WEB_ROOT, 'lib', 'matching-engine.ts'), 'utf8');
  assert.equal(engineSource.includes('CLIENT_SEED_HOSTS'), false);
  assert.equal(engineSource.includes('[MOCK]'), false);
  assert.equal(engineSource.includes('E10000000'), false);

  const matchRouteSource = fs.readFileSync(
    path.join(WEB_ROOT, 'app', 'api', 'hosts', 'match', 'route.ts'),
    'utf8',
  );
  assert.equal(matchRouteSource.includes('CLIENT_SEED_HOSTS'), false);
  assert.ok(matchRouteSource.includes('h.isMock === true') && matchRouteSource.includes("startsWith('demo-')"));

  // Map a real European provider whose capacity was cleaned to null in PKG-EXP-33
  const mapped = mapStoredHostToClientRecord({
    id: 'host-sp-actilingua-academy',
    name: 'ActiLingua Academy',
    countryCode: 'AT',
    city: 'Vienna',
    activities: ['VET_INTERNSHIP', 'JOB_SHADOWING'],
    languages: ['EN', 'DE'],
    maxLearnersPerTerm: null,
    totalAnnualCapacity: null,
    isActive: true,
  });

  assert.equal(mapped.oid, '');
  assert.equal(mapped.yearsOfExperience, 0);
  assert.equal(mapped.totalParticipantsHosted, 0);
  assert.equal(mapped.maxLearnersPerTerm, 0);
  assert.equal(mapped.totalAnnualCapacity, 0);

  // Must NOT falsely disqualify an 8-participant group due to fabricated capacity fallback (4)
  const outcome = matchHostsClientSide(
    {
      projectType: 'KA122',
      sendingCountryCode: 'TR',
      targetCountries: ['AT'],
      mobilityGoal: 'VET_SHORT_TERM',
      participantType: 'student',
      participantCount: 8,
      durationDays: 14,
      ageGroup: '18_plus',
      targetSector: 'VET',
      actionCode: 'KA122-VET',
    },
    [mapped],
  );

  assert.equal(outcome.eligibleCount, 1);
  const candidate = outcome.matches[0];
  const capCriterion = candidate.sevenCriteria?.criteria.find((c) => c.key === 'capacity');
  const datesCriterion = candidate.sevenCriteria?.criteria.find((c) => c.key === 'dates');
  assert.equal(capCriterion?.status, 'PARTIAL');
  assert.equal(capCriterion?.hostProvided.includes('Azami 4'), false);
  assert.equal(datesCriterion?.hostProvided.includes('36'), false);
});

test('PKG-EXP-34: CoordinationDb, DossierDb, PreparationDb, LibraryDb, ProviderReviewsDb, and QaDb start strictly clean', async () => {
  const [schools, dossiers, exportLogs, prepAssignments, prepModules, docs, revs, snapshot] =
    await Promise.all([
      CoordinationDb.getAllSchools(),
      DossierDb.getAllDossiers(),
      DossierDb.getExportLogs(),
      PreparationDb.getAllAssignments(),
      PreparationDb.getAllModules(),
      LibraryDb.getAllDocuments(),
      LibraryDb.getAllRevisions(),
      QaDb.getCommercialSnapshot(),
    ]);

  assert.equal(schools.length, 0);
  assert.equal(dossiers.length, 0);
  assert.equal(exportLogs.length, 0);
  assert.equal(INITIAL_DOSSIERS.length, 0);
  assert.equal(INITIAL_EXPORT_LOGS.length, 0);
  assert.equal(prepAssignments.length, 0);
  assert.equal(INITIAL_ASSIGNMENTS.length, 0);
  assert.equal(INITIAL_COMPLETIONS.length, 0);
  assert.equal(prepModules.length, INITIAL_PREP_MODULES.length);
  assert.equal(docs.length, 0);
  assert.equal(revs.length, 0);
  assert.equal(INITIAL_QA_TEST_RUNS.length, 0);
  assert.equal(INITIAL_SYSTEM_METRICS.length, 0);

  // Unreviewed host must return 0 overall average & 0 metrics (never 4.8)
  const breakdown = ProviderReviewsDb.getReviewsBreakdown('host-sp-actilingua-academy', 'ActiLingua Academy');
  assert.equal(breakdown.totalReviews, 0);
  assert.equal(breakdown.overallAverage, 0);
  assert.deepEqual(breakdown.metricAverages, {
    responseTime: 0,
    communication: 0,
    serviceDelivery: 0,
    programmeAlignment: 0,
    problemSolving: 0,
  });
  assert.equal(breakdown.reviews.length, 0);

  // Commercial snapshot reflects live data counts (not fake 48 / 112 / 1.45M)
  assert.equal(snapshot.totalRegisteredSchools, 0);
  assert.equal(snapshot.activeMobilityMatches, 0);
  assert.equal(snapshot.totalParticipantsPrepared, 0);
  assert.equal(snapshot.totalDossiersExported, 0);
  assert.equal(snapshot.estimatedGrantVolumeEur, 0);
  assert.ok(snapshot.totalHostOrganisations >= 50, 'Live host count should reflect real hosts.json catalog');

  const qaSource = fs.readFileSync(path.join(WEB_ROOT, 'lib', 'qa-db.ts'), 'utf8');
  assert.equal(qaSource.includes('Math.random'), false, 'qa-db.ts must not simulate test runs with Math.random');
});
