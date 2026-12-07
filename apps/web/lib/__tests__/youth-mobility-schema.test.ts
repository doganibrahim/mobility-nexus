import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CreateYouthAccreditationDto,
  CreateYouthApvPlanDto,
  CreateYouthMobilityProjectDto,
  CreateYouthpassTemplateDto,
  YouthAccreditation,
  YouthActionCode,
  YouthActivityFormat,
  YouthApvPlan,
  YouthMobilityProject,
  YouthpassCompetenceCode,
  YouthpassTemplate,
} from '@mobility-nexus/types';

function loadMigration0017Sql(): string {
  const candidates = [
    path.resolve(process.cwd(), 'packages/database/migrations/0017_youth_mobility_and_accreditation.sql'),
    path.resolve(process.cwd(), '../../packages/database/migrations/0017_youth_mobility_and_accreditation.sql'),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  assert.ok(found, `Migration 0017 SQL file not found in: ${candidates.join(', ')}`);
  return fs.readFileSync(found, 'utf-8');
}

test('0017_youth_mobility_and_accreditation.sql defines all 4 tables, FKs, and indexes with zero dummy inserts', () => {
  const sql = loadMigration0017Sql();

  const requiredTables = [
    'youth_accreditations',
    'youth_mobility_projects',
    'youth_apv_plans',
    'youthpass_templates',
  ];
  for (const table of requiredTables) {
    assert.ok(
      sql.includes(`CREATE TABLE IF NOT EXISTS ${table}`),
      `Expected CREATE TABLE IF NOT EXISTS ${table}`,
    );
    assert.ok(
      sql.includes(`trg_${table}_updated_at`),
      `Expected updated_at trigger for ${table}`,
    );
  }

  // Foreign key relationships
  assert.ok(sql.includes('REFERENCES organisation(id) ON DELETE CASCADE'));
  assert.ok(sql.includes('REFERENCES youth_accreditations(id) ON DELETE SET NULL'));
  assert.ok(sql.includes('REFERENCES youth_mobility_projects(id) ON DELETE CASCADE'));
  assert.ok(sql.includes('REFERENCES country_ref(code) ON UPDATE CASCADE'));

  // Action code discrimination & official KA152 / KA153 constraints
  assert.ok(sql.includes("action_code IN ('KA151-YOU', 'KA152-YOU', 'KA153-YOU')"));
  assert.ok(sql.includes('chk_youth_projects_ka152_age'));
  assert.ok(sql.includes('chk_youth_projects_ka152_participants'));
  assert.ok(sql.includes('chk_youth_projects_ka152_duration'));
  assert.ok(sql.includes('chk_youth_projects_ka152_leaders'));
  assert.ok(sql.includes('chk_youth_projects_ka153_participants'));
  assert.ok(sql.includes('duration_days >= 1 AND duration_days <= 2'));

  // Required JSONB columns & GIN indexes
  assert.ok(sql.includes('partner_countries JSONB NOT NULL'));
  assert.ok(sql.includes('key_competences JSONB NOT NULL'));
  assert.ok(sql.includes('USING GIN (partner_countries)'));
  assert.ok(sql.includes('USING GIN (key_competences)'));

  // Zero dummy data policy: no INSERT INTO in DDL migration
  assert.equal(/\bINSERT\s+INTO\b/i.test(sql), false, 'Migration 0017 must not seed dummy rows');
});

test('Shared @mobility-nexus/types youth domain interfaces cover KA151/KA152/KA153, APV, and 8 Youthpass competences', () => {
  const actions: YouthActionCode[] = ['KA151-YOU', 'KA152-YOU', 'KA153-YOU'];
  assert.equal(actions.length, 3);

  const formats: YouthActivityFormat[] = [
    'YOUTH_EXCHANGE',
    'TRAINING_COURSE',
    'SEMINAR',
    'PARTNERSHIP_BUILDING_ACTIVITY',
    'STUDY_VISIT',
    'JOB_SHADOWING',
    'SYSTEM_DEVELOPMENT',
  ];
  assert.equal(formats.length, 7);

  const competences: YouthpassCompetenceCode[] = [
    'MULTILINGUAL',
    'PERSONAL_SOCIAL_LEARNING',
    'CITIZENSHIP',
    'ENTREPRENEURSHIP',
    'CULTURAL_AWARENESS_EXPRESSION',
    'DIGITAL',
    'STEM_MATH_SCIENCE',
    'LITERACY',
  ];
  assert.equal(competences.length, 8);

  const accDto: CreateYouthAccreditationDto = {
    organisationId: '00000000-0000-4000-8000-000000000001',
    accreditationCode: '2026-1-TR01-KA150-YOU-000000001',
    targetAgeRange: '13-30',
    annualYouthQuota: 40,
    inclusionTargetPercent: 30,
    youthpassEnabled: true,
  };

  const acc: YouthAccreditation = {
    id: '00000000-0000-4000-8000-000000000010',
    organisationId: accDto.organisationId,
    accreditationCode: accDto.accreditationCode,
    status: 'ACTIVE',
    targetAgeRange: accDto.targetAgeRange || '13-30',
    annualYouthQuota: accDto.annualYouthQuota || 30,
    inclusionTargetPercent: accDto.inclusionTargetPercent || 25,
    youthpassEnabled: true,
    activityDistribution: { youthExchangesCount: 2, youthWorkerMobilitiesCount: 1, apvCount: 1 },
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  const ka152ProjectDto: CreateYouthMobilityProjectDto = {
    organisationId: acc.organisationId,
    actionCode: 'KA152-YOU',
    activityFormat: 'YOUTH_EXCHANGE',
    projectTitle: 'Green & Inclusive Youth Dialogue',
    theme: 'Inclusion & Green Transition',
    minAge: 15,
    maxAge: 24,
    participantCount: 24,
    fewerOpportunitiesCount: 8,
    groupLeaderCount: 3,
    startDate: '2027-07-01',
    endDate: '2027-07-10',
    durationDays: 10,
    hasApv: true,
    partnerCountries: [
      { countryCode: 'TR', youthCount: 8, groupLeaderCount: 1, role: 'COORDINATOR' },
      { countryCode: 'DE', youthCount: 8, groupLeaderCount: 1, role: 'HOST' },
      { countryCode: 'ES', youthCount: 8, groupLeaderCount: 1, role: 'PARTNER' },
    ],
  };

  const ka153Project: YouthMobilityProject = {
    id: '00000000-0000-4000-8000-000000000020',
    organisationId: acc.organisationId,
    actionCode: 'KA153-YOU',
    activityFormat: 'TRAINING_COURSE',
    projectTitle: 'Non-Formal Facilitation Lab',
    theme: 'Youth Work Quality',
    minAge: null,
    maxAge: null,
    participantCount: 20,
    fewerOpportunitiesCount: 4,
    groupLeaderCount: 0,
    accompanyingPersonsCount: 0,
    venueCountryCode: 'DE',
    startDate: '2027-05-10',
    endDate: '2027-05-16',
    durationDays: 7,
    hasApv: false,
    partnerCountries: [{ countryCode: 'TR', youthCount: 10, groupLeaderCount: 0, role: 'PARTNER' }],
    nonFormalMethods: ['World Cafe', 'Simulation'],
    status: 'DRAFT',
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  const apvDto: CreateYouthApvPlanDto = {
    projectId: ka153Project.id,
    startDate: '2027-05-01',
    endDate: '2027-05-02',
    durationDays: 2,
    venueCountryCode: 'DE',
    totalApvParticipants: 3,
    youngParticipantsIncluded: true,
    participants: [
      { countryCode: 'TR', role: 'GROUP_LEADER', count: 1 },
      { countryCode: 'DE', role: 'COORDINATOR', count: 1 },
      { countryCode: 'ES', role: 'YOUNG_PARTICIPANT', count: 1 },
    ],
  };

  const apv: YouthApvPlan = {
    id: '00000000-0000-4000-8000-000000000030',
    projectId: apvDto.projectId,
    startDate: apvDto.startDate,
    endDate: apvDto.endDate,
    durationDays: apvDto.durationDays,
    totalApvParticipants: apvDto.totalApvParticipants,
    youngParticipantsIncluded: Boolean(apvDto.youngParticipantsIncluded),
    participants: apvDto.participants || [],
    status: 'PLANNED',
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  const ypDto: CreateYouthpassTemplateDto = {
    projectId: ka153Project.id,
    organisationId: acc.organisationId,
    actionCode: 'KA152-YOU',
    templateTitle: '8 Key Competences Youthpass Template',
    keyCompetences: competences.map((code) => ({
      code,
      enabled: true,
      learningOutcomesTr: `${code} yetkinlik kazanimi`,
      learningOutcomesEn: `${code} competence outcome`,
    })),
  };

  const yp: YouthpassTemplate = {
    id: '00000000-0000-4000-8000-000000000040',
    projectId: ypDto.projectId,
    organisationId: ypDto.organisationId,
    actionCode: ypDto.actionCode,
    templateTitle: ypDto.templateTitle,
    keyCompetences: ypDto.keyCompetences,
    nonFormalMethods: ['Reflection Groups'],
    isDefault: true,
    createdAt: '2026-11-28T00:00:00.000Z',
    updatedAt: '2026-11-28T00:00:00.000Z',
  };

  assert.equal(ka152ProjectDto.actionCode, 'KA152-YOU');
  assert.equal(ka153Project.minAge, null);
  assert.equal(apv.durationDays, 2);
  assert.equal(yp.keyCompetences.length, 8);
});
