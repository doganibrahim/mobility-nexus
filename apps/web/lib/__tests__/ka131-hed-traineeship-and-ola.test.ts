import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Ka131TraineeshipOffer, MobilityDossier } from '@mobility-nexus/types';
import {
  buildKa131OlaTemplatePayload,
  matchKa131TraineeshipOffers,
  validateKa131TraineeshipPlan,
} from '../ka131-hed-helpers';
import {
  Ka131TraineeshipsDb,
  setKa131DataFilePathForTest,
  validateKa131OfferCreateInput,
} from '../ka131-traineeships-db';

const tempDir = path.join(os.tmpdir(), `mobility-nexus-ka131-test-${process.pid}-${Date.now()}`);
const tempFile = path.join(tempDir, 'ka131-traineeships-test.json');

describe('PKG-EXP-24 KA131-HED Traineeship rules, matching, DB, and OLA template', () => {
  beforeEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
    setKa131DataFilePathForTest(tempFile);
  });

  after(async () => {
    setKa131DataFilePathForTest(null);
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('validates ECHE requirement, 2-12m SMP, 5-30d short-term doctoral, and BIP rules', () => {
    const missingEche = validateKa131TraineeshipPlan({
      echeCode: '',
      studyCycle: 'BACHELOR',
      traineeshipMode: 'LONG_TERM_SMP',
      durationMonths: 3,
      iscedFCode: '0613',
    });
    assert.equal(missingEche.isValid, false);
    assert.ok(missingEche.issues.some((i) => i.code === 'KA131_ECHE_REQUIRED'));

    const invalidMonths = validateKa131TraineeshipPlan({
      echeCode: '220001-EPP-1-2021-1-TR-EPPKA1-ECHE',
      erasmusCode: 'TR ANKARA01',
      studyCycle: 'MASTER',
      traineeshipMode: 'LONG_TERM_SMP',
      durationMonths: 1,
      iscedFCode: '0613',
    });
    assert.equal(invalidMonths.isValid, false);
    assert.ok(invalidMonths.issues.some((i) => i.code === 'KA131_SMP_DURATION_OUT_OF_RANGE'));

    const bachelorShortDoc = validateKa131TraineeshipPlan({
      echeCode: '220001-EPP-1-2021-1-TR-EPPKA1-ECHE',
      erasmusCode: 'TR ANKARA01',
      studyCycle: 'BACHELOR',
      traineeshipMode: 'SHORT_TERM_DOCTORAL',
      durationDays: 14,
      iscedFCode: '0613',
    });
    assert.equal(bachelorShortDoc.isValid, false);
    assert.ok(bachelorShortDoc.issues.some((i) => i.code === 'KA131_DOCTORAL_CYCLE_REQUIRED'));

    const validDoctoral = validateKa131TraineeshipPlan({
      echeCode: '220001-EPP-1-2021-1-TR-EPPKA1-ECHE',
      erasmusCode: 'TR ANKARA01',
      studyCycle: 'DOCTORAL',
      traineeshipMode: 'SHORT_TERM_DOCTORAL',
      durationDays: 15,
      iscedFCode: '0613',
    });
    assert.equal(validDoctoral.isValid, true);

    const validBip = validateKa131TraineeshipPlan({
      echeCode: '220001-EPP-1-2021-1-TR-EPPKA1-ECHE',
      erasmusCode: 'TR ANKARA01',
      studyCycle: 'BACHELOR',
      traineeshipMode: 'BLENDED_BIP',
      durationDays: 10,
      hasVirtualComponent: true,
      iscedFCode: '0714',
    });
    assert.equal(validBip.isValid, true);
  });

  it('matches KA131-HED offers by ISCED-F, duration, country, study cycle, OLA readiness, and ESCO skills', () => {
    const offers: Ka131TraineeshipOffer[] = [
      {
        id: 'off-1',
        hostId: 'host-de',
        hostName: 'Munich Software GmbH',
        hostCountry: 'DE',
        hostCity: 'Munich',
        titleTr: 'Yazilim Staji',
        titleEn: 'Software Engineering Traineeship',
        iscedFCodes: ['0613', '0612'],
        escoSkills: ['TypeScript', 'PostgreSQL', 'Cloud Architecture'],
        eligibleStudyCycles: ['BACHELOR', 'MASTER', 'DOCTORAL'],
        durationMinMonths: 2,
        durationMaxMonths: 6,
        acceptsShortTermDoctoral: true,
        acceptsBip: false,
        acceptsRecentGraduates: true,
        olaReady: true,
        stipendAvailable: true,
        weeklyHours: 35,
        mentorTitle: 'Principal Engineer',
        workingLanguages: ['EN', 'DE'],
        availableSlots: 3,
        status: 'OPEN',
        createdAt: '2026-03-01T00:00:00Z',
        updatedAt: '2026-03-01T00:00:00Z',
      },
      {
        id: 'off-2',
        hostId: 'host-es',
        hostName: 'Madrid Energy Lab',
        hostCountry: 'ES',
        hostCity: 'Madrid',
        titleTr: 'Enerji Staji',
        titleEn: 'Renewable Energy Traineeship',
        iscedFCodes: ['0713'],
        escoSkills: ['Solar PV'],
        eligibleStudyCycles: ['BACHELOR'],
        durationMinMonths: 3,
        durationMaxMonths: 12,
        acceptsShortTermDoctoral: false,
        acceptsBip: true,
        acceptsRecentGraduates: false,
        olaReady: false,
        stipendAvailable: false,
        weeklyHours: 38,
        workingLanguages: ['EN', 'ES'],
        availableSlots: 2,
        status: 'OPEN',
        createdAt: '2026-03-02T00:00:00Z',
        updatedAt: '2026-03-02T00:00:00Z',
      },
    ];

    const softwareDe = matchKa131TraineeshipOffers(offers, {
      iscedFCode: '0613',
      countryCode: 'DE',
      studyCycle: 'MASTER',
      durationMonths: 4,
      olaOnly: true,
      escoKeywords: ['typescript', 'postgresql'],
    });
    assert.equal(softwareDe.length, 1);
    assert.equal(softwareDe[0].offer.id, 'off-1');
    assert.equal(softwareDe[0].matchedSkills.length, 2);
    assert.ok(softwareDe[0].matchScore >= 90);

    const bipOnly = matchKa131TraineeshipOffers(offers, {
      traineeshipMode: 'BLENDED_BIP',
    });
    assert.equal(bipOnly.length, 1);
    assert.equal(bipOnly[0].offer.id, 'off-2');
  });

  it('stores KA131-HED offers with zero dummy initial state and builds complete Before/During/After OLA payload', async () => {
    assert.deepEqual(await Ka131TraineeshipsDb.list(), []);

    const validated = validateKa131OfferCreateInput({
      hostId: 'host-nl-1',
      hostName: 'Rotterdam Robotics BV',
      hostCountry: 'nl',
      hostCity: 'Rotterdam',
      titleTr: '<b>Robotik</b> Universite Stajyeri',
      titleEn: 'Robotics University Trainee <script>x()</script>',
      iscedFCodes: ['0714'],
      escoSkills: ['ROS2', 'Embedded C++'],
      durationMinMonths: 3,
      durationMaxMonths: 6,
      acceptsShortTermDoctoral: true,
      olaReady: true,
      stipendAvailable: true,
      weeklyHours: 36,
      mentorTitle: 'Lead Robotics Engineer',
      workingLanguages: ['en', 'nl'],
    });
    assert.equal(validated.ok, true);
    const saved = await Ka131TraineeshipsDb.create(validated.data!);
    assert.equal(saved.titleTr, 'Robotik Universite Stajyeri');
    assert.equal(saved.titleEn, 'Robotics University Trainee');

    const listed = await Ka131TraineeshipsDb.list({ iscedFCode: '0714', countryCode: 'NL' });
    assert.equal(listed.length, 1);
    assert.equal(listed[0].id, saved.id);

    const dossier: MobilityDossier = {
      id: 'dos-hed-1',
      schoolId: 'org-uni-1',
      schoolName: 'Ornek Teknik Universitesi',
      schoolOid: 'E10112233',
      hostId: saved.hostId,
      hostName: saved.hostName || '',
      hostCountry: saved.hostCountry || 'NL',
      hostCity: saved.hostCity,
      mobilityCode: 'KA131-HED-SMP',
      mobilityType: 'KA131-HED',
      vetFieldName: saved.titleEn,
      iscedCode: '0714',
      escoSkills: saved.escoSkills,
      participantCount: 1,
      startDate: '2026-07-01',
      endDate: '2026-10-01',
      durationDays: 92,
      status: 'ACTIVE',
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };

    const ola = buildKa131OlaTemplatePayload(dossier, undefined, {
      studyCycle: 'MASTER',
      sendingHei: {
        name: dossier.schoolName,
        erasmusCode: 'TR ANKARA01',
        echeCode: '220001-EPP-1-2021-1-TR-EPPKA1-ECHE',
        countryCode: 'TR',
        coordinatorName: 'Erasmus Coordinator',
        coordinatorEmail: 'erasmus@uni.edu.tr',
      },
      beforeMobility: {
        plannedStartDate: '2026-07-01',
        plannedEndDate: '2026-10-01',
        workingHoursPerWeek: 36,
        detailedProgramme: 'Robotics control systems traineeship',
        knowledgeSkillsCompetences: ['ROS2', 'Embedded C++'],
        monitoringPlan: 'Bi-weekly review',
        evaluationPlan: 'Final technical report',
        languageCompetenceLevel: 'B2',
        ectsCredits: 18,
      },
    });

    assert.equal(ola.studyCycle, 'MASTER');
    assert.equal(ola.sendingHei.erasmusCode, 'TR ANKARA01');
    assert.equal(ola.sendingHei.echeCode, '220001-EPP-1-2021-1-TR-EPPKA1-ECHE');
    assert.equal(ola.beforeMobility.workingHoursPerWeek, 36);
    assert.equal(ola.beforeMobility.ectsCredits, 18);
    assert.ok('duringMobility' in ola);
    assert.ok('afterMobility' in ola);
  });
});
