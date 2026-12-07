import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CreateHeiEcheRecordDto,
  CreateKa131TraineeshipOfferDto,
  CreateKa154ParticipationProjectDto,
  HeiEcheRecord,
  Ka131OlaTraineeshipPayload,
  Ka131TraineeshipOffer,
  Ka154ParticipationProject,
} from '@mobility-nexus/types';

function resolveMigrationPath(fileName: string): string {
  const candidates = [
    path.resolve(process.cwd(), 'packages/database/migrations', fileName),
    path.resolve(process.cwd(), '../../packages/database/migrations', fileName),
    path.resolve(__dirname, '../../../../packages/database/migrations', fileName),
    path.resolve(__dirname, '../../../../../packages/database/migrations', fileName),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(`Migration file not found: ${fileName}`);
}

describe('PKG-EXP-23 Migration 0019 (KA131-HED & KA154-YOU) schema & shared types', () => {
  it('defines hei_eche_records, ka131_traineeship_offers (GIN ISCED-F & ESCO), and ka154_participation_projects with zero dummy inserts', () => {
    const sqlPath = resolveMigrationPath('0019_ka131_hed_traineeships_and_ka154_youth.sql');
    const sql = fs.readFileSync(sqlPath, 'utf-8');

    // Pure DDL policy: strictly zero synthetic/dummy INSERT rows
    assert.doesNotMatch(sql, /\bINSERT\s+INTO\b/i);

    // 1. hei_eche_records table & required columns
    assert.match(sql, /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+hei_eche_records/i);
    assert.match(sql, /organisation_id\s+UUID\s+NOT\s+NULL\s+REFERENCES\s+organisation\(id\)/i);
    assert.match(sql, /eche_code\s+VARCHAR\(60\)\s+NOT\s+NULL\s+UNIQUE/i);
    assert.match(sql, /erasmus_code\s+VARCHAR\(40\)\s+NOT\s+NULL/i);
    assert.match(sql, /is_consortium\s+BOOLEAN\s+NOT\s+NULL\s+DEFAULT\s+FALSE/i);
    assert.match(sql, /accreditation_valid_until\s+DATE/i);
    assert.match(sql, /trg_hei_eche_records_updated_at/i);

    // 2. ka131_traineeship_offers table, columns, and GIN indexes on ISCED-F & ESCO
    assert.match(sql, /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+ka131_traineeship_offers/i);
    assert.match(sql, /host_id\s+UUID\s+NOT\s+NULL\s+REFERENCES\s+host_organisation\(id\)/i);
    assert.match(sql, /isced_f_codes\s+TEXT\[\]\s+NOT\s+NULL/i);
    assert.match(sql, /esco_skills\s+TEXT\[\]\s+NOT\s+NULL/i);
    assert.match(sql, /duration_min_months\s+SMALLINT/i);
    assert.match(sql, /duration_max_months\s+SMALLINT/i);
    assert.match(sql, /accepts_short_term_doctoral\s+BOOLEAN/i);
    assert.match(sql, /accepts_bip\s+BOOLEAN/i);
    assert.match(sql, /ola_ready\s+BOOLEAN/i);
    assert.match(sql, /stipend_available\s+BOOLEAN/i);
    assert.match(sql, /working_languages\s+TEXT\[\]/i);
    assert.match(sql, /USING\s+GIN\s*\(isced_f_codes\)/i);
    assert.match(sql, /USING\s+GIN\s*\(esco_skills\)/i);
    assert.match(sql, /trg_ka131_traineeship_offers_updated_at/i);

    // 3. ka154_participation_projects table, constraints, and GIN indexes
    assert.match(sql, /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+ka154_participation_projects/i);
    assert.match(sql, /scope\s+VARCHAR\(20\)\s+NOT\s+NULL[\s\S]*?'NATIONAL',\s*'INTERNATIONAL'/i);
    assert.match(sql, /event_format\s+VARCHAR\(60\)\s+NOT\s+NULL/i);
    assert.match(sql, /target_decision_makers\s+TEXT\[\]/i);
    assert.match(sql, /youth_group_count\s+INTEGER/i);
    assert.match(sql, /has_physical_mobility\s+BOOLEAN/i);
    assert.match(sql, /timeline\s+JSONB/i);
    assert.match(sql, /USING\s+GIN\s*\(target_decision_makers\)/i);
    assert.match(sql, /USING\s+GIN\s*\(timeline\)/i);
    assert.match(sql, /trg_ka154_participation_projects_updated_at/i);
  });

  it('exports @mobility-nexus/types Section 15 contracts cleanly for ECHE, KA131 offers, OLA, and KA154 projects', () => {
    const echeDto: CreateHeiEcheRecordDto = {
      organisationId: 'org-hei-1',
      echeCode: '220001-EPP-1-2021-1-TR-EPPKA1-ECHE',
      erasmusCode: 'TR ANKARA01',
      isConsortium: false,
      accreditationValidUntil: '2027-12-31',
    };
    const echeRecord: HeiEcheRecord = {
      id: 'eche-1',
      organisationId: echeDto.organisationId,
      echeCode: echeDto.echeCode,
      erasmusCode: echeDto.erasmusCode,
      isConsortium: false,
      accreditationValidUntil: echeDto.accreditationValidUntil,
      status: 'ACTIVE',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const offerDto: CreateKa131TraineeshipOfferDto = {
      hostId: 'host-1',
      titleTr: 'Yazilim Muhendisligi Universite Staji',
      titleEn: 'Software Engineering University Traineeship',
      iscedFCodes: ['0613'],
      escoSkills: ['software development', 'cloud computing'],
      durationMinMonths: 2,
      durationMaxMonths: 6,
      acceptsShortTermDoctoral: true,
      acceptsBip: true,
      olaReady: true,
      stipendAvailable: true,
      workingLanguages: ['EN', 'DE'],
    };
    const offer: Ka131TraineeshipOffer = {
      id: 'offer-1',
      hostId: offerDto.hostId,
      titleTr: offerDto.titleTr,
      titleEn: offerDto.titleEn,
      iscedFCodes: offerDto.iscedFCodes,
      escoSkills: offerDto.escoSkills,
      eligibleStudyCycles: ['BACHELOR', 'MASTER', 'DOCTORAL'],
      durationMinMonths: 2,
      durationMaxMonths: 6,
      acceptsShortTermDoctoral: true,
      acceptsBip: true,
      acceptsRecentGraduates: true,
      olaReady: true,
      stipendAvailable: true,
      workingLanguages: ['EN', 'DE'],
      availableSlots: 4,
      status: 'OPEN',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const ola: Ka131OlaTraineeshipPayload = {
      traineeName: 'Test Trainee',
      traineeEmail: 'trainee@example.edu',
      studyCycle: 'MASTER',
      iscedFCode: '0613',
      sendingHei: {
        name: 'Test University',
        erasmusCode: 'TR ANKARA01',
        echeCode: echeRecord.echeCode,
        countryCode: 'TR',
        coordinatorName: 'Coordinator',
        coordinatorEmail: 'erasmus@example.edu',
      },
      receivingEnterprise: {
        name: 'Host Enterprise',
        countryCode: 'DE',
        city: 'Berlin',
        mentorName: 'Mentor',
        mentorTitle: 'Engineering Lead',
        mentorEmail: 'mentor@example.com',
      },
      beforeMobility: {
        plannedStartDate: '2026-07-01',
        plannedEndDate: '2026-09-30',
        workingHoursPerWeek: 35,
        detailedProgramme: 'Full-stack engineering traineeship',
        knowledgeSkillsCompetences: ['TypeScript', 'PostgreSQL'],
        monitoringPlan: 'Weekly mentor check-in',
        evaluationPlan: 'Final competency review',
        languageCompetenceLevel: 'B2',
        ectsCredits: 15,
      },
      duringMobility: {},
      afterMobility: {
        traineeshipCertificateIssued: false,
      },
    };

    const ka154Dto: CreateKa154ParticipationProjectDto = {
      organisationId: 'org-youth-1',
      projectTitle: 'Yerel Genclik Meclisi ve Iklim Diyaloglari',
      scope: 'NATIONAL',
      eventFormat: 'YOUTH_PARLIAMENT_SIMULATION',
      targetDecisionMakers: ['Belediye Meclisi', 'Il Genclik Mudurlugu'],
      youthGroupCount: 3,
      hasPhysicalMobility: false,
      timeline: [
        {
          month: 1,
          titleTr: 'Hazirlik ve Genclik Istisaresi',
          titleEn: 'Preparation and Youth Consultation',
          activityType: 'PREPARATION',
          isPhysical: false,
        },
      ],
    };
    const ka154Project: Ka154ParticipationProject = {
      id: 'ka154-1',
      organisationId: ka154Dto.organisationId,
      projectTitle: ka154Dto.projectTitle,
      scope: 'NATIONAL',
      eventFormat: 'YOUTH_PARLIAMENT_SIMULATION',
      targetDecisionMakers: ka154Dto.targetDecisionMakers!,
      youthGroupCount: 3,
      estimatedYoungParticipants: 40,
      hasPhysicalMobility: false,
      partnerCountryCodes: ['TR'],
      projectDurationMonths: 12,
      coachingDays: 4,
      timeline: ka154Dto.timeline!,
      status: 'DRAFT',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    assert.equal(echeRecord.status, 'ACTIVE');
    assert.equal(offer.olaReady, true);
    assert.equal(ola.studyCycle, 'MASTER');
    assert.equal(ka154Project.scope, 'NATIONAL');
    assert.equal(ka154Project.hasPhysicalMobility, false);
  });
});
