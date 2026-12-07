import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  buildPartnerSearchCorsHeaders,
  PartnerSearchDb,
  setPartnerSearchDataFilePathForTest,
  validateListingCreateInput,
  validateListingUpdateInput,
  validatePartnerSearchApplicationInput,
} from '../partner-search-db';

const tempDir = path.join(os.tmpdir(), `mobility-nexus-ps-test-${process.pid}-${Date.now()}`);
const tempFile = path.join(tempDir, 'partner-search-test.json');

describe('PKG-EXP-19 Partner Search resilient data layer & validation', () => {
  beforeEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
    setPartnerSearchDataFilePathForTest(tempFile);
  });

  after(async () => {
    setPartnerSearchDataFilePathForTest(null);
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('starts strictly empty with zero dummy/synthetic listings', async () => {
    const listings = await PartnerSearchDb.list();
    assert.deepEqual(listings, []);
  });

  it('sanitizes HTML/script payloads and enforces action-sector alignment on create', () => {
    const mismatch = validateListingCreateInput({
      organisationId: 'org-test-1',
      actionCode: 'KA152-YOU',
      sectorCode: 'VET',
      posterRole: 'COORDINATOR',
      titleTr: 'Genclik Degisimi Ortagi Araniyor',
      titleEn: 'Seeking Youth Exchange Partner',
      descriptionTr: 'Bu ilan sektorel uyusmazlik testi icin olusturulmustur.',
      descriptionEn: 'This listing tests action and sector alignment validation.',
      targetCountries: ['DE'],
    });
    assert.equal(mismatch.ok, false);
    assert.equal(mismatch.statusCode, 400);

    const sanitized = validateListingCreateInput({
      organisationId: 'org-test-1',
      organisationName: '<b>Kurum Test</b><script>alert(1)</script>',
      organisationCountry: 'tr',
      organisationOid: 'e10234567',
      actionCode: 'KA152-YOU',
      sectorCode: 'YOU',
      posterRole: 'COORDINATOR',
      titleTr: '  <h1>Iklim ve Genclik Degisimi</h1>  ',
      titleEn: 'Climate & Youth Exchange <script>x()</script>',
      descriptionTr: 'Genclik katilimi ve cevre odakli <b>KA152-YOU</b> proje ortagi ariyoruz.',
      descriptionEn: 'Seeking European youth partners for a <i>KA152-YOU</i> exchange project.',
      targetCountries: ['de', 'ES', 'INVALID'],
      workingLanguages: ['en', 'de'],
      priorityTags: ['Green', '<span>Inclusion</span>'],
      callRound: '2026-R1',
      applicationDeadline: '2026-10-01',
    });

    assert.equal(sanitized.ok, true);
    assert.ok(sanitized.data);
    assert.equal(sanitized.data.organisationName, 'Kurum Test');
    assert.equal(sanitized.data.organisationCountry, 'TR');
    assert.equal(sanitized.data.organisationOid, 'E10234567');
    assert.equal(sanitized.data.titleTr, 'Iklim ve Genclik Degisimi');
    assert.equal(sanitized.data.titleEn, 'Climate & Youth Exchange');
    assert.deepEqual(sanitized.data.targetCountries, ['DE', 'ES']);
    assert.deepEqual(sanitized.data.workingLanguages, ['EN', 'DE']);
    assert.deepEqual(sanitized.data.priorityTags, ['Green', 'Inclusion']);
  });

  it('supports multi-facet filtering across sector, action, targetCountry, posterRole, callRound, workingLanguage and search', async () => {
    const firstValid = validateListingCreateInput({
      organisationId: 'org-you-1',
      organisationName: 'Genclik Dernegi A',
      organisationCountry: 'TR',
      actionCode: 'KA152-YOU',
      sectorCode: 'YOU',
      posterRole: 'COORDINATOR',
      titleTr: 'Dijital Genclik Degisimi Projesi',
      titleEn: 'Digital Youth Exchange Initiative',
      descriptionTr: 'Avrupa genelinde 18-25 yas arasi gencler icin ortak ariyoruz.',
      descriptionEn: 'Seeking European partners for a digital youth exchange project.',
      targetCountries: ['DE', 'NL'],
      workingLanguages: ['EN', 'DE'],
      priorityTags: ['Digital', 'Youth'],
      callRound: '2026-R1',
    });
    assert.equal(firstValid.ok, true);
    await PartnerSearchDb.createListing(firstValid.data!);

    const secondValid = validateListingCreateInput({
      organisationId: 'org-vet-2',
      organisationName: 'Meslek Lisesi B',
      organisationCountry: 'ES',
      actionCode: 'KA210-VET',
      sectorCode: 'VET',
      posterRole: 'HOST',
      titleTr: 'Yenilenebilir Enerji Staj Ev Sahibi',
      titleEn: 'Renewable Energy VET Host Partner',
      descriptionTr: 'Mesleki egitim ogrencileri icin yesil enerji staj ortakligi sunuyoruz.',
      descriptionEn: 'Offering green energy vocational internship hosting across Spain.',
      targetCountries: ['TR', 'PL'],
      workingLanguages: ['EN', 'ES'],
      priorityTags: ['Green', 'Solar'],
      callRound: '2026-R2',
    });
    assert.equal(secondValid.ok, true);
    await PartnerSearchDb.createListing(secondValid.data!);

    assert.equal((await PartnerSearchDb.list()).length, 2);
    assert.equal((await PartnerSearchDb.list({ sectorCode: 'YOU' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ actionCode: 'KA210-VET' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ targetCountry: 'DE' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ posterRole: 'HOST' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ callRound: '2026-R2' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ workingLanguage: 'ES' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ search: 'yenilenebilir' })).length, 1);
    assert.equal((await PartnerSearchDb.list({ search: 'digital' })).length, 1);
    assert.equal(
      (await PartnerSearchDb.list({ sectorCode: 'YOU', targetCountry: 'TR' })).length,
      0,
    );
  });

  it('validates OID, country, active roles, self-application, duplicates, and closed listings on apply', async () => {
    const validListing = validateListingCreateInput({
      organisationId: 'org-owner-1',
      organisationName: 'Koordinator Kurum',
      organisationCountry: 'TR',
      actionCode: 'KA153-YOU',
      sectorCode: 'YOU',
      posterRole: 'COORDINATOR',
      titleTr: 'Genclik Calisanlari Egitim Kursu Ortagi',
      titleEn: 'Youth Workers Training Course Partner',
      descriptionTr: 'KA153-YOU kapsaminda ev sahibi ve gonderici ortak kurumlar ariyoruz.',
      descriptionEn: 'Looking for experienced hosting and sending partners under KA153-YOU.',
      targetCountries: ['IT', 'DE'],
      workingLanguages: ['EN'],
      callRound: '2026-R1',
    });
    const listing = await PartnerSearchDb.createListing(validListing.data!);

    // 1. Self-application rejected
    const selfAttempt = validatePartnerSearchApplicationInput(
      listing,
      {
        applicantOrgId: 'org-owner-1',
        applicantCountry: 'TR',
        applicantActiveRoles: ['HOST'],
        proposedRole: 'HOST',
        oidSnapshot: 'E10111111',
        message: 'Kendi ilanimiza basvuru testi.',
      },
      [],
    );
    assert.equal(selfAttempt.ok, false);
    assert.equal(selfAttempt.statusCode, 400);

    // 2. Invalid OID rejected
    const badOid = validatePartnerSearchApplicationInput(
      listing,
      {
        applicantOrgId: 'org-applicant-2',
        applicantCountry: 'IT',
        applicantActiveRoles: ['HOST'],
        proposedRole: 'HOST',
        oidSnapshot: 'INVALID-OID',
        message: 'Gecersiz OID format testi mesaji.',
      },
      [],
    );
    assert.equal(badOid.ok, false);
    assert.equal(badOid.statusCode, 400);

    // 3. Invalid country rejected
    const badCountry = validatePartnerSearchApplicationInput(
      listing,
      {
        applicantOrgId: 'org-applicant-2',
        applicantCountry: 'ITALY',
        applicantActiveRoles: ['HOST'],
        proposedRole: 'HOST',
        oidSnapshot: 'E10222222',
        message: 'Gecersiz ulke kodu testi mesaji.',
      },
      [],
    );
    assert.equal(badCountry.ok, false);
    assert.equal(badCountry.statusCode, 400);

    // 4. Incompatible active role rejected (SENDING_PARTNER trying to apply as HOST)
    const badRole = validatePartnerSearchApplicationInput(
      listing,
      {
        applicantOrgId: 'org-applicant-2',
        applicantCountry: 'IT',
        applicantActiveRoles: ['SENDING_PARTNER'],
        proposedRole: 'HOST',
        oidSnapshot: 'E10222222',
        message: 'Uyumsuz rol testi icin basvuru mesaji.',
      },
      [],
    );
    assert.equal(badRole.ok, false);
    assert.equal(badRole.statusCode, 400);

    // 5. Valid application accepted and persisted
    const validApp = validatePartnerSearchApplicationInput(
      listing,
      {
        applicantOrgId: 'org-applicant-2',
        applicantOrgName: 'Roma Ev Sahibi Kurumu',
        applicantCountry: 'it',
        applicantActiveRoles: ['host_organisation'],
        proposedRole: 'HOST',
        oidSnapshot: 'e10222222',
        message: '<b>Roma</b> merkezli ev sahibi kurum olarak egitim kursuna destek verebiliriz.',
        pifSummary: { capacity: 24, city: 'Roma' },
      },
      [],
    );
    assert.equal(validApp.ok, true);
    const savedApp = await PartnerSearchDb.createApplication(listing.id, validApp.data!);
    assert.equal(savedApp.oidSnapshot, 'E10222222');
    assert.equal(savedApp.applicantCountry, 'IT');
    assert.equal(
      savedApp.message,
      'Roma merkezli ev sahibi kurum olarak egitim kursuna destek verebiliriz.',
    );

    const refreshedListing = await PartnerSearchDb.getById(listing.id);
    assert.equal(refreshedListing?.applicationsCount, 1);

    // 6. Duplicate application from same organisation rejected with 409
    const existingApps = await PartnerSearchDb.listApplications(listing.id);
    const duplicate = validatePartnerSearchApplicationInput(
      listing,
      {
        applicantOrgId: 'org-applicant-2',
        applicantCountry: 'IT',
        applicantActiveRoles: ['HOST'],
        proposedRole: 'HOST',
        oidSnapshot: 'E10222222',
        message: 'Ayni kurumun ikinci basvuru denemesi.',
      },
      existingApps,
    );
    assert.equal(duplicate.ok, false);
    assert.equal(duplicate.statusCode, 409);

    // 7. Update application decision
    const decided = await PartnerSearchDb.updateApplicationStatus(
      listing.id,
      savedApp.id,
      'ACCEPTED',
      '<b>Kabul edildi</b>, mandat sureci baslatiliyor.',
    );
    assert.equal(decided?.status, 'ACCEPTED');
    assert.equal(decided?.decisionNote, 'Kabul edildi, mandat sureci baslatiliyor.');

    // 8. Patch listing to CLOSED and verify further applications are blocked
    const updateValidation = validateListingUpdateInput(listing, { status: 'CLOSED' });
    assert.equal(updateValidation.ok, true);
    const closedListing = await PartnerSearchDb.updateListing(listing.id, updateValidation.data!);
    assert.equal(closedListing?.status, 'CLOSED');

    const closedAttempt = validatePartnerSearchApplicationInput(
      closedListing!,
      {
        applicantOrgId: 'org-applicant-3',
        applicantCountry: 'DE',
        applicantActiveRoles: ['HOST'],
        proposedRole: 'HOST',
        oidSnapshot: 'E10333333',
        message: 'Kapali ilana basvuru denemesi.',
      },
      existingApps,
    );
    assert.equal(closedAttempt.ok, false);
    assert.equal(closedAttempt.statusCode, 400);
  });

  it('builds CORS headers cleanly with Vary: Origin', () => {
    const headers = buildPartnerSearchCorsHeaders('https://erasmusmobility.com');
    assert.equal(headers['Access-Control-Allow-Origin'], 'https://erasmusmobility.com');
    assert.match(headers['Access-Control-Allow-Methods'], /PATCH/);
    assert.equal(headers.Vary, 'Origin');
  });
});
