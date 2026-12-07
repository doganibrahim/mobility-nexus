import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  buildDemandPoolCorsHeaders,
  DemandPoolDb,
  generateDemandTrackingCode,
  setDemandPoolDataFilePathForTest,
  validateDemandPoolCreateInput,
} from '../demand-pool-db';
import {
  buildDemandSnapshotFromDirectory,
  buildDemandSnapshotFromMatching,
  buildDemandSnapshotFromPartnerSearch,
} from '../demand-pool-ui-helpers';

const tempDir = path.join(os.tmpdir(), `mobility-nexus-dp-test-${process.pid}-${Date.now()}`);
const tempFile = path.join(tempDir, 'demand-pool-test.json');

describe('PKG-EXP-21 Demand Pool backend layer, tracking code & zero-result snapshots', () => {
  beforeEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
    setDemandPoolDataFilePathForTest(tempFile);
  });

  after(async () => {
    setDemandPoolDataFilePathForTest(null);
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('initializes strictly empty with zero synthetic/dummy demand requests', async () => {
    const requests = await DemandPoolDb.list();
    assert.deepEqual(requests, []);
  });

  it('validates bounds, action-sector alignment, OID, and sanitizes nested filter_snapshot payloads', () => {
    const sectorMismatch = validateDemandPoolCreateInput({
      requesterOrgId: 'org-1',
      actionCode: 'KA153-YOU',
      sectorCode: 'VET',
      sendingCountry: 'TR',
      preferredTargetCountries: ['DE'],
      participantType: 'youth_worker',
      participantCount: 10,
      durationDays: 7,
    });
    assert.equal(sectorMismatch.ok, false);
    assert.equal(sectorMismatch.statusCode, 400);

    const outOfRangeCount = validateDemandPoolCreateInput({
      requesterOrgId: 'org-1',
      actionCode: 'KA122-VET',
      sectorCode: 'VET',
      sendingCountry: 'TR',
      preferredTargetCountries: ['DE'],
      participantType: 'student',
      participantCount: 250,
      durationDays: 14,
    });
    assert.equal(outOfRangeCount.ok, false);
    assert.equal(outOfRangeCount.statusCode, 400);

    const badOid = validateDemandPoolCreateInput({
      requesterOrgId: 'org-1',
      requesterOid: 'WRONG',
      actionCode: 'KA122-VET',
      sectorCode: 'VET',
      sendingCountry: 'TR',
      preferredTargetCountries: ['DE'],
      participantType: 'student',
      participantCount: 12,
      durationDays: 14,
    });
    assert.equal(badOid.ok, false);
    assert.equal(badOid.statusCode, 400);

    const valid = validateDemandPoolCreateInput({
      requesterOrgId: 'org-1',
      requesterOrgName: '<b>Anadolu Meslek Lisesi</b><script>alert(1)</script>',
      requesterOid: 'e10123456',
      actionCode: 'KA122-VET',
      sectorCode: 'VET',
      sendingCountry: 'tr',
      preferredTargetCountries: ['de', 'IT', 'INVALID'],
      participantType: 'student',
      participantCount: 16,
      durationDays: 14,
      startWindow: '2026-10-01 / 2026-10-15',
      supportNeeds: {
        accommodation: true,
        meals: true,
        transfers: true,
        inclusionSupport: true,
      },
      filterSnapshot: {
        source: 'MATCHING_ENGINE',
        vetField: '<i>Yenilenebilir Enerji</i>',
        iscedCode: '0713',
        ageGroup: 'under_18',
        languages: ['EN', 'DE'],
      },
      sourceContext: 'MATCHING_ENGINE',
      notes: '<script>x()</script>16 ogrenci icin staj talebi',
    });

    assert.equal(valid.ok, true);
    assert.ok(valid.data);
    assert.equal(valid.data.requesterOrgName, 'Anadolu Meslek Lisesi');
    assert.equal(valid.data.requesterOid, 'E10123456');
    assert.equal(valid.data.sendingCountry, 'TR');
    assert.deepEqual(valid.data.preferredTargetCountries, ['DE', 'IT']);
    assert.equal(valid.data.filterSnapshot?.vetField, 'Yenilenebilir Enerji');
    assert.equal(valid.data.filterSnapshot?.iscedCode, '0713');
    assert.equal(valid.data.notes, '16 ogrenci icin staj talebi');
  });

  it('creates OPEN requests with unique DP-YYYY-XXXXXX tracking codes, preserves filterSnapshot verbatim, and supports multi-facet list filtering', async () => {
    const code = generateDemandTrackingCode(new Date('2026-05-01T00:00:00Z'));
    assert.match(code, /^DP-2026-[A-F0-9]{6}$/);

    const firstInput = validateDemandPoolCreateInput({
      requesterOrgId: 'org-vet-1',
      requesterOrgName: 'Teknik Okul A',
      actionCode: 'KA122-VET',
      sectorCode: 'VET',
      sendingCountry: 'TR',
      preferredTargetCountries: ['DE', 'AT'],
      participantType: 'student',
      participantCount: 12,
      durationDays: 14,
      supportNeeds: { accommodation: true, meals: true, transfers: true },
      filterSnapshot: {
        source: 'MATCHING_ENGINE',
        vetField: 'CNC & Otomasyon',
        iscedCode: '0715',
        targetCountries: ['DE', 'AT'],
      },
      sourceContext: 'MATCHING_ENGINE',
    });
    const first = await DemandPoolDb.createRequest(firstInput.data!);

    assert.equal(first.status, 'OPEN');
    assert.match(first.trackingCode || '', /^DP-\d{4}-[A-F0-9]{6}$/);
    assert.equal(first.filterSnapshot.vetField, 'CNC & Otomasyon');
    assert.equal(first.filterSnapshot.iscedCode, '0715');
    assert.equal(first.supportNeeds.accommodation, true);

    const secondInput = validateDemandPoolCreateInput({
      requesterOrgId: 'org-you-2',
      requesterOrgName: 'Genclik Dernegi B',
      actionCode: 'KA152-YOU',
      sectorCode: 'YOU',
      sendingCountry: 'TR',
      preferredTargetCountries: ['ES'],
      participantType: 'youth',
      participantCount: 24,
      durationDays: 7,
      supportNeeds: { accommodation: true, apvNeeded: true },
      filterSnapshot: {
        source: 'PARTNER_SEARCH',
        callRound: '2026-R2',
        search: 'iklim',
      },
      sourceContext: 'PARTNER_SEARCH',
    });
    const second = await DemandPoolDb.createRequest(secondInput.data!);
    assert.notEqual(first.trackingCode, second.trackingCode);

    assert.equal((await DemandPoolDb.list()).length, 2);
    assert.equal((await DemandPoolDb.list({ sectorCode: 'YOU' })).length, 1);
    assert.equal((await DemandPoolDb.list({ targetCountry: 'DE' })).length, 1);
    assert.equal((await DemandPoolDb.list({ sourceContext: 'MATCHING_ENGINE' })).length, 1);
    assert.equal((await DemandPoolDb.list({ trackingCode: first.trackingCode! })).length, 1);
    assert.equal((await DemandPoolDb.list({ search: 'otomasyon' })).length, 1);
  });

  it('builds complete prefill snapshots from Matching Engine, Directory, and Partner Search without losing active filters', () => {
    const matchDraft = buildDemandSnapshotFromMatching({
      projectType: 'KA122',
      sectorCode: 'VET',
      sendingCountry: 'TR',
      targetCountries: ['DE', 'NL'],
      mobilityGoal: 'VET_SHORT_TERM',
      participantType: 'student',
      participantCount: 15,
      accompanyingPersonsCount: 2,
      durationDays: 14,
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      vetField: 'Elektrik',
      iscedCode: '0713',
      logisticsRequired: { accommodation: true, meals: true, transfers: false },
      specialNeeds: { wheelchairAccessible: true },
    });
    assert.equal(matchDraft.sourceContext, 'MATCHING_ENGINE');
    assert.equal(matchDraft.actionCode, 'KA122-VET');
    assert.deepEqual(matchDraft.preferredTargetCountries, ['DE', 'NL']);
    assert.equal(matchDraft.supportNeeds.accommodation, true);
    assert.equal(matchDraft.supportNeeds.inclusionSupport, true);
    assert.equal(matchDraft.filterSnapshot.iscedCode, '0713');
    assert.equal(matchDraft.startWindow, '2026-10-01 / 2026-10-15');

    const dirDraft = buildDemandSnapshotFromDirectory({
      activeCategory: 'HALK_EGITIM',
      searchTerm: 'dijital okuryazarlik',
      selectedCity: 'Ankara',
      selectedDistrict: 'Cankaya',
      selectedSector: 'ADU',
      selectedRole: 'HOSTING',
    });
    assert.equal(dirDraft.sourceContext, 'DIRECTORY');
    assert.equal(dirDraft.sectorCode, 'ADU');
    assert.equal(dirDraft.actionCode, 'KA122-ADU');
    assert.equal(dirDraft.filterSnapshot.selectedCity, 'Ankara');
    assert.equal(dirDraft.filterSnapshot.searchTerm, 'dijital okuryazarlik');

    const psDraft = buildDemandSnapshotFromPartnerSearch({
      sectorCode: 'YOU',
      actionCode: 'KA153-YOU',
      targetCountry: 'IT',
      posterRole: 'HOST',
      callRound: '2026-R1',
      workingLanguage: 'EN',
      search: 'genclik calisani',
    });
    assert.equal(psDraft.sourceContext, 'PARTNER_SEARCH');
    assert.equal(psDraft.actionCode, 'KA153-YOU');
    assert.deepEqual(psDraft.preferredTargetCountries, ['IT']);
    assert.equal(psDraft.startWindow, '2026-R1');
    assert.equal(psDraft.filterSnapshot.workingLanguage, 'EN');
    assert.equal(psDraft.filterSnapshot.search, 'genclik calisani');

    const cors = buildDemandPoolCorsHeaders('https://erasmusmobility.com');
    assert.equal(cors['Access-Control-Allow-Origin'], 'https://erasmusmobility.com');
    assert.equal(cors.Vary, 'Origin');
  });
});
