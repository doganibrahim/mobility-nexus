import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  buildMobilityInquiryFromAcceptedOffer,
  DemandPoolDb,
  setDemandPoolDataFilePathForTest,
  validateDemandPoolCreateInput,
  validateDemandPoolOfferInput,
} from '../demand-pool-db';

const tempDir = path.join(os.tmpdir(), `mobility-nexus-dp-offer-test-${process.pid}-${Date.now()}`);
const tempFile = path.join(tempDir, 'demand-pool-offers-test.json');

describe('PKG-EXP-22 Demand Pool offers workflow, MATCHED transition & MobilityInquiry conversion', () => {
  beforeEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
    setDemandPoolDataFilePathForTest(tempFile);
  });

  after(async () => {
    setDemandPoolDataFilePathForTest(null);
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('enforces role, country, sector compatibility, self-offer block, and duplicate offer conflict (409)', async () => {
    const reqInput = validateDemandPoolCreateInput({
      requesterOrgId: 'org-school-1',
      requesterOrgName: 'Mesleki Egitim Okulu',
      requesterOid: 'E10111111',
      actionCode: 'KA122-VET',
      sectorCode: 'VET',
      sendingCountry: 'TR',
      preferredTargetCountries: ['DE', 'AT'],
      participantType: 'student',
      participantCount: 12,
      durationDays: 14,
      supportNeeds: { accommodation: true, meals: true, transfers: false },
      filterSnapshot: { vetField: 'Bilisim Teknolojileri', iscedCode: '0613' },
      sourceContext: 'MATCHING_ENGINE',
    });
    const openReq = await DemandPoolDb.createRequest(reqInput.data!);

    // 1. Self-offer blocked
    const selfOffer = validateDemandPoolOfferInput(
      openReq,
      {
        responderOrgId: 'org-school-1',
        responderRole: 'HOST',
        responderCountry: 'DE',
        responderSectors: ['VET'],
        offerMessage: 'Kendi talebimize teklif testi.',
      },
      [],
    );
    assert.equal(selfOffer.ok, false);
    assert.equal(selfOffer.statusCode, 400);

    // 2. Non-HOST/PARTNER role blocked
    const invalidRole = validateDemandPoolOfferInput(
      openReq,
      {
        responderOrgId: 'org-host-de',
        responderRole: 'VIEWER',
        responderCountry: 'DE',
        responderSectors: ['VET'],
        offerMessage: 'Yetkisiz rol teklif testi mesaji.',
      },
      [],
    );
    assert.equal(invalidRole.ok, false);
    assert.equal(invalidRole.statusCode, 400);

    // 3. Country mismatch blocked (FR not in [DE, AT])
    const wrongCountry = validateDemandPoolOfferInput(
      openReq,
      {
        responderOrgId: 'org-host-fr',
        responderRole: 'HOST',
        responderCountry: 'FR',
        responderSectors: ['VET'],
        offerMessage: 'Fransa merkezli kurum olarak teklif testi.',
      },
      [],
    );
    assert.equal(wrongCountry.ok, false);
    assert.equal(wrongCountry.statusCode, 400);

    // 4. Sector mismatch blocked (YOU only host trying to respond to VET demand)
    const wrongSector = validateDemandPoolOfferInput(
      openReq,
      {
        responderOrgId: 'org-host-de-you',
        responderRole: 'HOST',
        responderCountry: 'DE',
        responderSectors: ['YOU'],
        offerMessage: 'Sadece genclik sektoru icin teklif testi.',
      },
      [],
    );
    assert.equal(wrongSector.ok, false);
    assert.equal(wrongSector.statusCode, 400);

    // 5. Valid HOST offer succeeds and increments offersCount
    const validOffer = validateDemandPoolOfferInput(
      openReq,
      {
        responderOrgId: 'org-host-de',
        responderOrgName: 'Berlin VET Hub',
        responderRole: 'HOST',
        responderCountry: 'de',
        responderSectors: ['VET', 'SCH'],
        hostId: 'host-berlin-1',
        proposedDates: '2026-10-05 / 2026-10-19',
        proposedCapacity: 12,
        offerMessage: '<b>Berlin</b> tesisimizde 12 ogrenci icin 14 gunluk staj ve konaklama saglayabiliriz.',
      },
      [],
    );
    assert.equal(validOffer.ok, true);
    const savedOffer = await DemandPoolDb.createOffer(openReq.id, validOffer.data!);
    assert.equal(savedOffer.status, 'SENT');
    assert.equal(savedOffer.responderCountry, 'DE');
    assert.equal(
      savedOffer.offerMessage,
      'Berlin tesisimizde 12 ogrenci icin 14 gunluk staj ve konaklama saglayabiliriz.',
    );

    const refreshedReq = await DemandPoolDb.getById(openReq.id);
    assert.equal(refreshedReq?.offersCount, 1);

    // 6. Duplicate offer from same responder returns 409 Conflict
    const existingOffers = await DemandPoolDb.listOffers(openReq.id);
    const duplicateOffer = validateDemandPoolOfferInput(
      openReq,
      {
        responderOrgId: 'org-host-de',
        responderRole: 'HOST',
        responderCountry: 'DE',
        responderSectors: ['VET'],
        offerMessage: 'Ayni kurumun ikinci teklif denemesi.',
      },
      existingOffers,
    );
    assert.equal(duplicateOffer.ok, false);
    assert.equal(duplicateOffer.statusCode, 409);
  });

  it('transitions demand to MATCHED on ACCEPTED offer, keeps OPEN on REJECTED, and builds standard MobilityInquiry', async () => {
    const reqInput = validateDemandPoolCreateInput({
      requesterOrgId: 'org-youth-1',
      requesterOrgName: 'Genclik Dernegi',
      requesterOid: 'E10222222',
      actionCode: 'KA152-YOU',
      sectorCode: 'YOU',
      sendingCountry: 'TR',
      preferredTargetCountries: ['ES', 'IT'],
      participantType: 'youth',
      participantCount: 20,
      durationDays: 8,
      startWindow: '2026-08-10 / 2026-08-18',
      supportNeeds: { accommodation: true, meals: true, transfers: true, apvNeeded: true },
      filterSnapshot: { selectedCity: 'Izmir' },
      sourceContext: 'PARTNER_SEARCH',
    });
    const req = await DemandPoolDb.createRequest(reqInput.data!);

    const offerA = await DemandPoolDb.createOffer(req.id, {
      responderOrgId: 'org-partner-it',
      responderOrgName: 'Milano Youth Partner',
      responderCountry: 'IT',
      responderRole: 'PARTNER',
      responderSectors: ['YOU'],
      offerMessage: 'Milano ev sahipligi teklifimizi iletiyoruz.',
      proposedCapacity: 20,
    });

    const offerB = await DemandPoolDb.createOffer(req.id, {
      responderOrgId: 'org-host-es',
      responderOrgName: 'Valencia Youth Host',
      responderCountry: 'ES',
      responderRole: 'HOST',
      responderSectors: ['YOU'],
      hostId: 'host-es-1',
      offerMessage: 'Valencia genclik degisimi ve APV destegi sunabiliriz.',
      proposedDates: '2026-08-10 / 2026-08-18',
      proposedCapacity: 20,
    });

    // Reject Offer A -> Request remains OPEN
    const rejected = await DemandPoolDb.decideOffer(offerA.id, 'REJECTED', 'Tarih uyusmadi');
    assert.equal(rejected?.offer.status, 'REJECTED');
    assert.equal(rejected?.request?.status, 'OPEN');

    // Accept Offer B -> Request automatically transitions to MATCHED
    const accepted = await DemandPoolDb.decideOffer(offerB.id, 'ACCEPTED', 'Kabul edildi');
    assert.equal(accepted?.offer.status, 'ACCEPTED');
    assert.equal(accepted?.request?.status, 'MATCHED');

    // Further offers on MATCHED request are rejected
    const afterMatchOffer = validateDemandPoolOfferInput(
      accepted!.request!,
      {
        responderOrgId: 'org-another-es',
        responderRole: 'HOST',
        responderCountry: 'ES',
        responderSectors: ['YOU'],
        offerMessage: 'Eslesmis talebe yeni teklif denemesi.',
      },
      [offerA, offerB],
    );
    assert.equal(afterMatchOffer.ok, false);
    assert.equal(afterMatchOffer.statusCode, 400);

    // Convert accepted offer -> standard MobilityInquiry
    const inquiry = buildMobilityInquiryFromAcceptedOffer(
      accepted!.request!,
      accepted!.offer,
    );
    assert.equal(inquiry.isMock, false);
    assert.equal(inquiry.projectType, 'KA152-YOU');
    assert.equal(inquiry.schoolName, 'Genclik Dernegi');
    assert.equal(inquiry.schoolOid, 'E10222222');
    assert.equal(inquiry.hostId, 'host-es-1');
    assert.equal(inquiry.hostName, 'Valencia Youth Host');
    assert.equal(inquiry.hostCountry, 'ES');
    assert.equal(inquiry.participantCount, 20);
    assert.equal(inquiry.durationDays, 8);
    assert.equal(inquiry.status, 'ACCEPTED');
    assert.equal(inquiry.youthGroupDetails?.youthActionCode, 'KA152-YOU');
    assert.equal(inquiry.youthGroupDetails?.apvRequested, true);
    assert.equal(inquiry.logisticsRequired.accommodation, true);
    assert.equal(inquiry.logisticsRequired.transfers, true);
  });
});
