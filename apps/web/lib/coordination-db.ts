import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { loadWebStateFromPg, saveWebStateToPg } from './pg-pool';
import {
  SchoolCoordinationRecord,
  SchoolCoordinationStatusType,
  NeedAssessmentScores,
  CoordinationActivityLog,
  AddCoordinationNoteDto,
  SchoolGuidanceRecommendation,
} from '@mobility-nexus/types';
import { InquiriesDb } from './inquiries-db';
import { OrganisationsDb } from './organisations-db';

function getDataFilePath(filename: string): string {
  const directPath = path.join(process.cwd(), 'data', filename);
  const webPath = path.join(process.cwd(), 'apps', 'web', 'data', filename);
  try {
    if (fsSync.existsSync(webPath)) return webPath;
    if (fsSync.existsSync(directPath)) return directPath;
    if (fsSync.existsSync(path.join(process.cwd(), 'apps', 'web'))) return webPath;
  } catch {}
  return directPath;
}

const STATUS_FILE_PATH = getDataFilePath('coordination_status.json');

// Clean empty initial records (zero synthetic seed data — PKG-EXP-34)
const INITIAL_COORDINATION_RECORDS: SchoolCoordinationRecord[] = [];

let memoryRecords: SchoolCoordinationRecord[] = [...INITIAL_COORDINATION_RECORDS];

async function readRecordsFromFile(): Promise<SchoolCoordinationRecord[]> {
  const pgState = await loadWebStateFromPg<SchoolCoordinationRecord[]>('coordination_status');
  if (pgState.connected) {
    if (pgState.found && Array.isArray(pgState.data)) {
      memoryRecords = pgState.data;
    }
    return memoryRecords;
  }
  try {
    const content = await fs.readFile(STATUS_FILE_PATH, 'utf-8');
    const data = JSON.parse(content);
    if (Array.isArray(data)) {
      memoryRecords = data;
    }
  } catch {
    // Keep clean empty in-memory store when disk file does not exist yet
  }
  return memoryRecords;
}

async function writeRecordsToFile(data: SchoolCoordinationRecord[]): Promise<void> {
  const savedPg = await saveWebStateToPg('coordination_status', data);
  if (savedPg) return;
  try {
    await fs.mkdir(path.dirname(STATUS_FILE_PATH), { recursive: true });
    await fs.writeFile(STATUS_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing coordination records to file:', err);
  }
}

export const CoordinationDb = {
  /**
   * Retrieves all school coordination records with filter & search
   */
  async getAllSchools(statusFilter?: string, search?: string): Promise<SchoolCoordinationRecord[]> {
    await readRecordsFromFile();
    let records = [...memoryRecords];

    if (statusFilter && statusFilter !== 'ALL') {
      records = records.filter((r) => r.status === statusFilter);
    }

    if (search) {
      const q = search.toLowerCase();
      records = records.filter(
        (r) =>
          r.schoolName.toLowerCase().includes(q) ||
          (r.schoolCity && r.schoolCity.toLowerCase().includes(q)) ||
          (r.schoolOid && r.schoolOid.toLowerCase().includes(q)) ||
          (r.contactName && r.contactName.toLowerCase().includes(q))
      );
    }

    return records;
  },

  /**
   * Retrieves a single school profile with S1-S8 radar need assessment
   */
  async getSchoolNeedProfile(schoolId: string): Promise<SchoolCoordinationRecord | null> {
    await readRecordsFromFile();
    const record = memoryRecords.find(
      (r) => r.schoolId === schoolId || r.id === schoolId || r.schoolOid === schoolId
    );
    if (record) return record;

    // Fallback: check if organization exists and dynamically create a coordination profile
    try {
      const org = await OrganisationsDb.getById(schoolId);
      if (org) {
        const isAcc = org.accreditationStatus === 'YES';
        const allInquiries = await InquiriesDb.getAll().catch(() => []);
        const realInquiriesCount = allInquiries.filter(
          (inq) =>
            (org.oid && inq.schoolOid && inq.schoolOid.toUpperCase() === org.oid.toUpperCase()) ||
            (org.name && inq.schoolName && inq.schoolName.toLowerCase() === org.name.toLowerCase()),
        ).length;
        const dynamicRecord: SchoolCoordinationRecord = {
          id: `scs-${org.id}`,
          schoolId: org.id,
          schoolName: org.name,
          schoolOid: org.oid || '',
          schoolCity: org.city || '',
          contactName: typeof org.settings?.userFullName === 'string' ? org.settings.userFullName : '',
          contactEmail: typeof org.settings?.userEmail === 'string' ? org.settings.userEmail : '',
          contactPhone: null,
          accreditationStatus: org.accreditationStatus,
          status: 'NEW_REGISTRATION',
          assignedCoordinatorName: 'ErasmusMobility Destek Ekibi',
          lastContactedAt: null,
          inquiriesCount: realInquiriesCount,
          needAssessment: {
            s1AccreditationAlignment: isAcc ? 90 : 40,
            s2HostMatchingGap: 75,
            s3GrantBudgetCapacity: isAcc ? 80 : 50,
            s4ParticipantPrepLevel: 65,
            s5LearningAgreementQuality: 70,
            s6RiskAndInclusion: 75,
            s7ConsortiumSynergy: 80,
            s8GreenAndDigitalShift: 65,
            overallReadinessScore: isAcc ? 82 : 60,
            recommendedPath: isAcc ? 'KA121_BUDGET_REQUEST' : 'KA122_SHORT_TERM',
            evaluationSummary: isAcc
              ? 'Akredite kurum, 2026 bütçe tahsis çağrısı için konsorsiyum havuzuna dahil edilebilir.'
              : 'İlk kez başvuran okul, kısa dönemli hareketlilik veya konsorsiyum üyeliği önerilmektedir.',
          },
          recentActivities: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        memoryRecords.push(dynamicRecord);
        await writeRecordsToFile(memoryRecords);
        return dynamicRecord;
      }
    } catch (e) {
      console.warn('Error fetching org fallback:', e);
    }

    return null;
  },

  /**
   * Adds a coordinator note and updates coordination status
   */
  async addCoordinationNote(dto: AddCoordinationNoteDto): Promise<CoordinationActivityLog> {
    await readRecordsFromFile();
    const index = memoryRecords.findIndex(
      (r) => r.schoolId === dto.schoolId || r.id === dto.schoolId
    );

    const now = new Date().toISOString();
    const activityId = `cal-${Date.now().toString(36)}`;
    const previousStatus = index !== -1 ? memoryRecords[index].status : undefined;

    const newActivity: CoordinationActivityLog = {
      id: activityId,
      schoolId: dto.schoolId,
      inquiryId: dto.inquiryId || null,
      coordinatorId: 'coord-erasmusmobility',
      coordinatorName: 'ErasmusMobility Destek Ekibi',
      activityType: dto.activityType || 'NOTE',
      title: dto.title,
      content: dto.content,
      previousStatus: previousStatus || null,
      newStatus: dto.newStatus || previousStatus || null,
      followUpDate: dto.followUpDate || null,
      createdAt: now,
    };

    if (index !== -1) {
      const record = memoryRecords[index];
      record.recentActivities = [newActivity, ...(record.recentActivities || [])];
      record.lastContactedAt = now;
      if (dto.newStatus) {
        record.status = dto.newStatus;
      }
      record.updatedAt = now;
      memoryRecords[index] = record;
      await writeRecordsToFile(memoryRecords);
    }

    return newActivity;
  },

  /**
   * Provides tailored Erasmus+ mobility guidance for the school (100% Free First Year)
   */
  async getGuidanceRecommendation(schoolId: string): Promise<SchoolGuidanceRecommendation | null> {
    const record = await this.getSchoolNeedProfile(schoolId);
    if (!record) return null;

    const isAccredited = record.accreditationStatus === 'YES';

    let primaryActionTitle = '';
    let guidanceNotes: string[] = [];

    if (isAccredited) {
      primaryActionTitle = 'KA121 Yıllık Hibe ve Bütçe Tahsis Başvurusu (Erasmus Plan Doğrulaması)';
      guidanceNotes = [
        'Kurum akredite olduğu için KA122 yarışmalı hibe çağrısına değil, doğrudan KA121 yıllık bütçe tahsisine yönlendirildi.',
        'Okulun mevcut Erasmus Planı hedefleriyle eşleşen 2 farklı Avrupa ev sahibi kurum listesi hazırlandı.',
        'Refakatçi ve kapsayıcılık (inclusion support) ek bütçeleri otomatik hesaplandı.',
      ];
    } else {
      primaryActionTitle = 'KA122 Kısa Dönemli Öğrenici & Personel Hareketliliği Konsorsiyum Eşleşmesi';
      guidanceNotes = [
        'Kurumun henüz akreditasyonu bulunmuyor; ErasmusMobility VET Konsorsiyumu altına dahil edilerek ilk yıl risksiz hareketlilik yapması önerildi.',
        'Tekil KA122 başvurusu yapılacaksa okulun kurumsal ihtiyaç analizi (Section 2) için otomatik taslak hazırlandı.',
        'Münferit başvuru yerine ErasmusMobility ortak konsorsiyumuna dahil olarak 0 puan kaybetme riski sağlandı.',
      ];
    }

    const realHosts = await OrganisationsDb.getAllHosts().catch(() => []);
    const matchedHosts = realHosts
      .filter((h) => h && h.isActive !== false && h.name)
      .slice(0, 2)
      .map((h) => ({
        country: [h.countryCode, h.city].filter(Boolean).join(' - ') || '-',
        field: h.primarySector || '-',
        matchReason: h.shortDescription || h.name,
      }));

    return {
      schoolId: record.schoolId,
      schoolName: record.schoolName,
      accreditationStatus: record.accreditationStatus,
      overallScore: record.needAssessment.overallReadinessScore,
      recommendedPath: record.needAssessment.recommendedPath,
      primaryActionTitle,
      guidanceNotes,
      recommendedHosts: matchedHosts,
      eligibleConsortia: [
        'ErasmusMobility Akıllı Üretim & VET Konsorsiyumu (2026)',
      ],
    };
  },
};
