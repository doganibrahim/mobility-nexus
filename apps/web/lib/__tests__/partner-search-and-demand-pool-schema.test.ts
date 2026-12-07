import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CreateDemandPoolOfferDto,
  CreatePartnerSearchApplicationDto,
  DemandPoolOffer,
  DemandPoolRequest,
  DemandPoolRequestDto,
  PartnerSearchApplication,
  PartnerSearchListing,
  PartnerSearchListingDto,
} from '@mobility-nexus/types';

const MIGRATION_PATH = [
  path.resolve(process.cwd(), 'packages/database/migrations/0018_partner_search_and_demand_pool.sql'),
  path.resolve(__dirname, '../../../../../packages/database/migrations/0018_partner_search_and_demand_pool.sql'),
  path.resolve(__dirname, '../../../../packages/database/migrations/0018_partner_search_and_demand_pool.sql'),
].find((p) => fs.existsSync(p)) ||
  path.resolve(process.cwd(), 'packages/database/migrations/0018_partner_search_and_demand_pool.sql');

test('0018_partner_search_and_demand_pool.sql defines all 4 tables, FKs, constraints, and indexes with zero dummy inserts', () => {
  assert.ok(fs.existsSync(MIGRATION_PATH), 'Migration 0018 SQL file must exist');
  const sql = fs.readFileSync(MIGRATION_PATH, 'utf8');

  // 1. All 4 required tables
  assert.match(sql, /CREATE TABLE IF NOT EXISTS partner_search_listings/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS partner_search_applications/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS demand_pool_requests/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS demand_pool_offers/i);

  // 2. Foreign key integrity against existing tables
  assert.match(sql, /organisation_id UUID NOT NULL REFERENCES organisation\(id\)/i);
  assert.match(sql, /listing_id UUID NOT NULL REFERENCES partner_search_listings\(id\)/i);
  assert.match(sql, /applicant_org_id UUID NOT NULL REFERENCES organisation\(id\)/i);
  assert.match(sql, /requester_org_id UUID NOT NULL REFERENCES organisation\(id\)/i);
  assert.match(sql, /sending_country VARCHAR\(3\) NOT NULL REFERENCES country_ref\(code\)/i);
  assert.match(sql, /request_id UUID NOT NULL REFERENCES demand_pool_requests\(id\)/i);
  assert.match(sql, /responder_org_id UUID NOT NULL REFERENCES organisation\(id\)/i);
  assert.match(sql, /host_id UUID REFERENCES host_organisation\(id\)/i);

  // 3. Key columns & CHECK constraints
  assert.match(sql, /poster_role IN \('COORDINATOR', 'HOST', 'SENDING_PARTNER'\)/i);
  assert.match(sql, /target_countries TEXT\[\]/i);
  assert.match(sql, /required_partner_types TEXT\[\]/i);
  assert.match(sql, /working_languages TEXT\[\]/i);
  assert.match(sql, /oid_snapshot VARCHAR/i);
  assert.match(sql, /preferred_target_countries TEXT\[\]/i);
  assert.match(sql, /support_needs JSONB/i);
  assert.match(sql, /filter_snapshot JSONB/i);
  assert.match(sql, /status IN \('OPEN', 'MATCHED', 'CLOSED'\)/i);
  assert.match(sql, /status IN \('SENT', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'\)/i);

  // 4. Triggers & GIN + B-Tree performance indexes
  assert.match(sql, /trg_partner_search_listings_updated_at/i);
  assert.match(sql, /trg_partner_search_applications_updated_at/i);
  assert.match(sql, /trg_demand_pool_requests_updated_at/i);
  assert.match(sql, /trg_demand_pool_offers_updated_at/i);
  assert.match(sql, /USING GIN \(target_countries\)/i);
  assert.match(sql, /USING GIN \(working_languages\)/i);
  assert.match(sql, /USING GIN \(preferred_target_countries\)/i);
  assert.match(sql, /USING GIN \(filter_snapshot\)/i);

  // 5. Strict zero dummy INSERT policy
  assert.equal(/INSERT\s+INTO/i.test(sql), false, 'Migration 0018 must not contain synthetic INSERT rows');
});

test('Shared @mobility-nexus/types exports PartnerSearchListingDto, DemandPoolRequestDto, and entity contracts', () => {
  const listingDto: PartnerSearchListingDto = {
    organisationId: '00000000-0000-0000-0000-000000000001',
    actionCode: 'KA152-YOU',
    sectorCode: 'YOU',
    posterRole: 'COORDINATOR',
    titleTr: 'Uluslararasi Genclik Degisimi Ortak Araniyor',
    titleEn: 'Looking for Youth Exchange Partners',
    descriptionTr: '13-30 yas arasi yaygin egitim ortagi ariyoruz.',
    descriptionEn: 'Seeking non-formal youth partners for ages 13-30.',
    targetCountries: ['DE', 'ES', 'IT'],
    requiredPartnerTypes: ['NGO', 'YOUTH_CENTER'],
    callRound: '2026-R2',
    applicationDeadline: '2026-10-01',
    workingLanguages: ['EN'],
  };

  const appDto: CreatePartnerSearchApplicationDto = {
    listingId: '00000000-0000-0000-0000-000000000010',
    applicantOrgId: '00000000-0000-0000-0000-000000000002',
    proposedRole: 'SENDING_PARTNER',
    message: 'We can contribute a group of 8 participants and 18+ leader.',
    oidSnapshot: 'E10123456',
  };

  const demandDto: DemandPoolRequestDto = {
    requesterOrgId: '00000000-0000-0000-0000-000000000001',
    actionCode: 'KA122-SCH',
    sectorCode: 'SCH',
    sendingCountry: 'TR',
    preferredTargetCountries: ['FI', 'EE'],
    participantType: 'teacher',
    participantCount: 4,
    startWindow: '2026-11',
    durationDays: 7,
    supportNeeds: { accommodation: true, transfers: true },
    filterSnapshot: { sector: 'SCH', country: 'FI', actionCode: 'KA122-SCH' },
    sourceContext: 'DIRECTORY',
  };

  const offerDto: CreateDemandPoolOfferDto = {
    requestId: '00000000-0000-0000-0000-000000000020',
    responderOrgId: '00000000-0000-0000-0000-000000000003',
    hostId: '00000000-0000-0000-0000-000000000030',
    offerMessage: 'We can host your 4 teachers in November.',
    proposedDates: '2026-11-10 / 2026-11-16',
    proposedCapacity: 6,
  };

  const listing: PartnerSearchListing = {
    ...listingDto,
    id: 'l-1',
    requiredPartnerTypes: listingDto.requiredPartnerTypes || [],
    workingLanguages: listingDto.workingLanguages || ['EN'],
    status: 'OPEN',
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  const application: PartnerSearchApplication = {
    ...appDto,
    id: 'a-1',
    status: 'PENDING',
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  const demand: DemandPoolRequest = {
    ...demandDto,
    id: 'd-1',
    supportNeeds: demandDto.supportNeeds || {},
    filterSnapshot: demandDto.filterSnapshot || {},
    sourceContext: 'DIRECTORY',
    status: 'OPEN',
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  const offer: DemandPoolOffer = {
    ...offerDto,
    id: 'o-1',
    status: 'SENT',
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  assert.equal(listing.posterRole, 'COORDINATOR');
  assert.equal(application.status, 'PENDING');
  assert.equal(demand.status, 'OPEN');
  assert.equal(offer.status, 'SENT');
});
