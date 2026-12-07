/**
 * ErasmusMobility - Real-Time Action, Country & Role Eligibility Decision Engine (PKG-EXP-26)
 *
 * Central deterministic rule engine covering all 11 official Erasmus+ Key Action 1 programmes:
 * KA121-VET, KA122-VET, KA121-SCH, KA122-SCH, KA121-ADU, KA122-ADU,
 * KA151-YOU, KA152-YOU, KA153-YOU, KA154-YOU, KA131-HED.
 *
 * Browser-safe and server-safe (zero filesystem or Node-only imports).
 */

import type {
  AccreditationStatus,
  ActionCode,
  EligibilityDecisionInput,
  EligibilityDecisionResult,
  EligibilityRecommendedAction,
  EligibilityRequiredDocument,
  EligibilityRuleMessage,
  Ka154ParticipationScope,
  MatchHostsRequestDto,
  MobilityDirection,
  OrganisationCapability,
  SectorAccreditationRecord,
  SectorCode,
} from '@mobility-nexus/types';
import type { ApplicationDraftState } from './application-draft-schema';
import { ERASMUS_COUNTRIES, resolveMobilityDirection } from './countries';

export const ALL_ELIGIBILITY_ACTION_CODES: readonly ActionCode[] = [
  'KA121-VET',
  'KA122-VET',
  'KA121-SCH',
  'KA122-SCH',
  'KA121-ADU',
  'KA122-ADU',
  'KA151-YOU',
  'KA152-YOU',
  'KA153-YOU',
  'KA154-YOU',
  'KA131-HED',
] as const;

interface ActivityDurationRule {
  minDays: number;
  maxDays: number;
  minParticipants?: number;
  labelTr: string;
  labelEn: string;
}

const VET_ACTIVITY_DURATION_RULES: Record<string, ActivityDurationRule> = {
  VET_SHORT_TERM: {
    minDays: 10,
    maxDays: 89,
    labelTr: 'Kısa Dönemli Mesleki Öğrenici Hareketliliği',
    labelEn: 'Short-term VET Learner Mobility',
  },
  VET_LONG_TERM_PRO: {
    minDays: 90,
    maxDays: 365,
    labelTr: 'ErasmusPro Uzun Dönemli Öğrenici Hareketliliği',
    labelEn: 'Long-term VET Learner Mobility (ErasmusPro)',
  },
  VET_LONG_TERM: {
    minDays: 90,
    maxDays: 365,
    labelTr: 'ErasmusPro Uzun Dönemli Öğrenici Hareketliliği',
    labelEn: 'Long-term VET Learner Mobility (ErasmusPro)',
  },
  VET_GROUP_MOBILITY: {
    minDays: 2,
    maxDays: 30,
    minParticipants: 2,
    labelTr: 'VET Öğrenici Grup Hareketliliği',
    labelEn: 'Group Mobility of VET Learners',
  },
  VET_SKILLS_COMPETITION: {
    minDays: 1,
    maxDays: 10,
    labelTr: 'Mesleki Beceri Yarışmasına Katılım',
    labelEn: 'Participation in VET Skills Competitions',
  },
  JOB_SHADOWING: {
    minDays: 2,
    maxDays: 60,
    labelTr: 'İşbaşı Gözlem (Job Shadowing)',
    labelEn: 'Job Shadowing',
  },
  TEACHING_ASSIGNMENT: {
    minDays: 2,
    maxDays: 365,
    labelTr: 'Öğretme veya Eğitim Görevi',
    labelEn: 'Teaching or Training Assignment',
  },
  STAFF_COURSE_TRAINING: {
    minDays: 2,
    maxDays: 30,
    labelTr: 'Personel Kursları ve Eğitimleri',
    labelEn: 'Staff Courses and Training',
  },
  INVITED_EXPERT: {
    minDays: 2,
    maxDays: 60,
    labelTr: 'Davetli Uzman',
    labelEn: 'Invited Expert',
  },
  HOSTING_TEACHERS: {
    minDays: 10,
    maxDays: 365,
    labelTr: 'Eğitimdeki Öğretmenleri Ağırlama',
    labelEn: 'Hosting Teachers and Educators in Training',
  },
  PREPARATORY_VISIT: {
    minDays: 1,
    maxDays: 5,
    labelTr: 'Hazırlık Ziyareti',
    labelEn: 'Preparatory Visit',
  },
};

const SCH_ACTIVITY_DURATION_RULES: Record<string, ActivityDurationRule> = {
  SCHOOL_GROUP_MOBILITY: {
    minDays: 2,
    maxDays: 30,
    minParticipants: 2,
    labelTr: 'Okul Öğrenci Grup Hareketliliği',
    labelEn: 'Group Mobility of School Pupils',
  },
  SCH_GROUP_MOBILITY: {
    minDays: 2,
    maxDays: 30,
    minParticipants: 2,
    labelTr: 'Okul Öğrenci Grup Hareketliliği',
    labelEn: 'Group Mobility of School Pupils',
  },
  SHORT_TERM_PUPIL_MOBILITY: {
    minDays: 10,
    maxDays: 29,
    labelTr: 'Kısa Dönemli Bireysel Öğrenci Hareketliliği',
    labelEn: 'Short-term Learning Mobility of Pupils',
  },
  SCH_SHORT_TERM_PUPIL: {
    minDays: 10,
    maxDays: 29,
    labelTr: 'Kısa Dönemli Bireysel Öğrenci Hareketliliği',
    labelEn: 'Short-term Learning Mobility of Pupils',
  },
  LONG_TERM_PUPIL_MOBILITY: {
    minDays: 30,
    maxDays: 365,
    labelTr: 'Uzun Dönemli Bireysel Öğrenci Hareketliliği',
    labelEn: 'Long-term Learning Mobility of Pupils',
  },
  SCH_LONG_TERM_PUPIL: {
    minDays: 30,
    maxDays: 365,
    labelTr: 'Uzun Dönemli Bireysel Öğrenci Hareketliliği',
    labelEn: 'Long-term Learning Mobility of Pupils',
  },
  STAFF_COURSES: {
    minDays: 2,
    maxDays: 30,
    labelTr: 'Öğretmen / Personel Kursları ve Eğitimleri',
    labelEn: 'Staff Courses and Training',
  },
  STAFF_COURSE_TRAINING: {
    minDays: 2,
    maxDays: 30,
    labelTr: 'Öğretmen / Personel Kursları ve Eğitimleri',
    labelEn: 'Staff Courses and Training',
  },
  JOB_SHADOWING: {
    minDays: 2,
    maxDays: 60,
    labelTr: 'İşbaşı Gözlem (Job Shadowing)',
    labelEn: 'Job Shadowing',
  },
  TEACHING_ASSIGNMENTS: {
    minDays: 2,
    maxDays: 365,
    labelTr: 'Öğretme Görevlendirmesi',
    labelEn: 'Teaching Assignments',
  },
  TEACHING_ASSIGNMENT: {
    minDays: 2,
    maxDays: 365,
    labelTr: 'Öğretme Görevlendirmesi',
    labelEn: 'Teaching Assignments',
  },
};

const ADU_ACTIVITY_DURATION_RULES: Record<string, ActivityDurationRule> = {
  ADULT_GROUP_MOBILITY: {
    minDays: 2,
    maxDays: 30,
    minParticipants: 2,
    labelTr: 'Yetişkin Öğrenici Grup Hareketliliği',
    labelEn: 'Group Mobility of Adult Learners',
  },
  ADU_GROUP_MOBILITY: {
    minDays: 2,
    maxDays: 30,
    minParticipants: 2,
    labelTr: 'Yetişkin Öğrenici Grup Hareketliliği',
    labelEn: 'Group Mobility of Adult Learners',
  },
  SHORT_TERM_ADULT_LEARNER: {
    minDays: 2,
    maxDays: 29,
    labelTr: 'Kısa Dönemli Bireysel Yetişkin Öğrenici Hareketliliği',
    labelEn: 'Short-term Learning Mobility of Adult Learners',
  },
  ADU_INDIVIDUAL_LEARNER: {
    minDays: 2,
    maxDays: 29,
    labelTr: 'Kısa Dönemli Bireysel Yetişkin Öğrenici Hareketliliği',
    labelEn: 'Short-term Learning Mobility of Adult Learners',
  },
  LONG_TERM_ADULT_LEARNER: {
    minDays: 30,
    maxDays: 365,
    labelTr: 'Uzun Dönemli Bireysel Yetişkin Öğrenici Hareketliliği',
    labelEn: 'Long-term Learning Mobility of Adult Learners',
  },
  STAFF_COURSES: {
    minDays: 2,
    maxDays: 30,
    labelTr: 'Yetişkin Eğitimi Personel Kursları',
    labelEn: 'Adult Education Staff Courses',
  },
  STAFF_COURSE_TRAINING: {
    minDays: 2,
    maxDays: 30,
    labelTr: 'Yetişkin Eğitimi Personel Kursları',
    labelEn: 'Adult Education Staff Courses',
  },
  JOB_SHADOWING: {
    minDays: 2,
    maxDays: 60,
    labelTr: 'İşbaşı Gözlem (Job Shadowing)',
    labelEn: 'Job Shadowing',
  },
};

export function deriveSectorFromActionCode(actionCode: ActionCode): SectorCode {
  if (actionCode.endsWith('-SCH')) return 'SCH';
  if (actionCode.endsWith('-ADU')) return 'ADU';
  if (actionCode.endsWith('-YOU')) return 'YOU';
  if (actionCode.endsWith('-HED')) return 'HED';
  return 'VET';
}

function normalizeCountryCode(code?: string | null): string {
  return (code || '').trim().toUpperCase();
}

function isPartnerRegionCountry(code: string): boolean {
  const found = ERASMUS_COUNTRIES.find((c) => c.code === code);
  return found?.programmeCountryGroup === 'PARTNER_REGION';
}

function addRecommendationUnique(
  list: EligibilityRecommendedAction[],
  item: EligibilityRecommendedAction,
): void {
  if (!list.some((existing) => existing.actionCode === item.actionCode)) {
    list.push(item);
  }
}

export function getRequiredDocumentsForAction(
  actionCode: ActionCode,
  options?: {
    apvEnabled?: boolean;
    hasUnder18?: boolean;
    ka154Scope?: Ka154ParticipationScope;
    ka154HasPhysicalMobility?: boolean;
  },
): EligibilityRequiredDocument[] {
  const sector = deriveSectorFromActionCode(actionCode);
  const docs: EligibilityRequiredDocument[] = [];

  if (actionCode === 'KA121-VET' || actionCode === 'KA122-VET') {
    if (actionCode === 'KA121-VET') {
      docs.push({
        docKey: 'KA120_VET_ACCREDITATION_CERT',
        titleTr: 'KA120-VET Erasmus Akreditasyon Belgesi ve Onaylı Erasmus Planı',
        titleEn: 'KA120-VET Erasmus Accreditation Certificate & Approved Erasmus Plan',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'VET',
        libraryCategoryHint: 'accreditation',
      });
    } else {
      docs.push({
        docKey: 'KA122_VET_APPLICATION_FORM',
        titleTr: 'KA122-VET Kısa Dönemli Hareketlilik Başvuru ve Onur Beyannamesi',
        titleEn: 'KA122-VET Short-Term Mobility Application & Declaration on Honour',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'VET',
        libraryCategoryHint: 'application',
      });
    }
    docs.push(
      {
        docKey: 'VET_LEARNING_AGREEMENT',
        titleTr: 'Erasmus+ Mesleki Eğitim Öğrenme Anlaşması (Learning Agreement for VET)',
        titleEn: 'Erasmus+ Learning Agreement for VET Mobility',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'VET',
        libraryCategoryHint: 'learning-agreement',
      },
      {
        docKey: 'VET_PARTICIPANT_GRANT_AGREEMENT',
        titleTr: 'Katılımcı Hibe Sözleşmesi ve Seyahat/Sigorta Poliçesi',
        titleEn: 'Participant Grant Agreement & Travel/Health Insurance Policy',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'VET',
        libraryCategoryHint: 'grant-agreement',
      },
      {
        docKey: 'EUROPASS_MOBILITY_CERT',
        titleTr: 'Europass Hareketlilik Belgesi ve Katılım Sertifikası',
        titleEn: 'Europass Mobility Document & Certificate of Attendance',
        mandatory: true,
        stage: 'POST_MOBILITY',
        sectorCode: 'VET',
        libraryCategoryHint: 'europass',
      },
    );
  } else if (actionCode === 'KA121-SCH' || actionCode === 'KA122-SCH') {
    if (actionCode === 'KA121-SCH') {
      docs.push({
        docKey: 'KA120_SCH_ACCREDITATION_CERT',
        titleTr: 'KA120-SCH Okul Eğitimi Erasmus Akreditasyon Belgesi',
        titleEn: 'KA120-SCH School Education Erasmus Accreditation Certificate',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'SCH',
        libraryCategoryHint: 'accreditation',
      });
    }
    docs.push(
      {
        docKey: 'SCH_LEARNING_AGREEMENT',
        titleTr: 'Okul Eğitimi Öğrenme Anlaşması ve Pedagojik Program',
        titleEn: 'School Education Learning Agreement & Pedagogical Programme',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'SCH',
        libraryCategoryHint: 'school-education',
      },
      {
        docKey: 'SCH_PARENTAL_SAFEGUARDING',
        titleTr: '18 Yaş Altı Öğrenci Veli Muvafakatnamesi ve Çocuk Koruma/Refakatçi Planı',
        titleEn: 'Parental Consent Form & Minor Safeguarding / Accompanying Teacher Plan',
        mandatory: options?.hasUnder18 !== false,
        stage: 'PRE_MOBILITY',
        sectorCode: 'SCH',
        libraryCategoryHint: 'safeguarding',
      },
      {
        docKey: 'SCH_CERTIFICATE_ATTENDANCE',
        titleTr: 'Okul Hareketliliği Katılım Belgesi ve Europass / E-Twinning Çıktı Kaydı',
        titleEn: 'Certificate of Attendance & Europass / eTwinning Recognition Record',
        mandatory: true,
        stage: 'POST_MOBILITY',
        sectorCode: 'SCH',
        libraryCategoryHint: 'europass',
      },
    );
  } else if (actionCode === 'KA121-ADU' || actionCode === 'KA122-ADU') {
    if (actionCode === 'KA121-ADU') {
      docs.push({
        docKey: 'KA120_ADU_ACCREDITATION_CERT',
        titleTr: 'KA120-ADU Yetişkin Eğitimi Erasmus Akreditasyon Belgesi',
        titleEn: 'KA120-ADU Adult Education Erasmus Accreditation Certificate',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'ADU',
        libraryCategoryHint: 'accreditation',
      });
    }
    docs.push(
      {
        docKey: 'ADU_INCLUSION_BASIC_SKILLS_PLAN',
        titleTr: 'Yetişkin Öğrenici Kapsayıcılık ve Temel Beceriler Gerekçe Belgesi',
        titleEn: 'Adult Learner Inclusion & Basic Skills Justification Document',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'ADU',
        libraryCategoryHint: 'adult-education',
      },
      {
        docKey: 'ADU_LEARNING_AGREEMENT',
        titleTr: 'Yetişkin Eğitimi Öğrenme Anlaşması ve Bireysel Destek Planı',
        titleEn: 'Adult Education Learning Agreement & Individual Support Plan',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'ADU',
        libraryCategoryHint: 'learning-agreement',
      },
      {
        docKey: 'ADU_EPALE_RECOGNITION',
        titleTr: 'Yaygın Öğrenme Tanınma Belgesi (Europass) ve EPALE Yaygınlaştırma Kaydı',
        titleEn: 'Non-Formal Recognition (Europass) & EPALE Dissemination Record',
        mandatory: true,
        stage: 'POST_MOBILITY',
        sectorCode: 'ADU',
        libraryCategoryHint: 'adult-education',
      },
    );
  } else if (actionCode === 'KA131-HED') {
    docs.push(
      {
        docKey: 'HED_ECHE_CHARTER',
        titleTr: 'Yükseköğretim Erasmus Beyannamesi (ECHE) ve Erasmus Kodu Onayı',
        titleEn: 'Erasmus Charter for Higher Education (ECHE) & Erasmus Code Confirmation',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'HED',
        libraryCategoryHint: 'higher-education',
      },
      {
        docKey: 'HED_OLA_TRAINEESHIP',
        titleTr: 'Online Learning Agreement for Traineeships (OLA — Before / During / After)',
        titleEn: 'Online Learning Agreement for Traineeships (OLA — Before / During / After)',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'HED',
        libraryCategoryHint: 'ola',
      },
      {
        docKey: 'HED_GRANT_AGREEMENT_OLS',
        titleTr: 'KA131-HED Öğrenci Hibe Sözleşmesi ve OLS Dil Değerlendirmesi',
        titleEn: 'KA131-HED Student Grant Agreement & OLS Language Assessment',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'HED',
        libraryCategoryHint: 'grant-agreement',
      },
      {
        docKey: 'HED_TRAINEESHIP_CERTIFICATE',
        titleTr: 'Staj Tamamlama Belgesi (Traineeship Certificate) ve AKTS / Diploma Eki Tanınması',
        titleEn: 'Traineeship Certificate & ECTS / Diploma Supplement Recognition',
        mandatory: true,
        stage: 'POST_MOBILITY',
        sectorCode: 'HED',
        libraryCategoryHint: 'higher-education',
      },
    );
  } else if (
    actionCode === 'KA151-YOU' ||
    actionCode === 'KA152-YOU' ||
    actionCode === 'KA153-YOU' ||
    actionCode === 'KA154-YOU'
  ) {
    if (actionCode === 'KA151-YOU') {
      docs.push({
        docKey: 'KA150_YOU_ACCREDITATION_CERT',
        titleTr: 'KA150-YOU Gençlik Akreditasyonu ve Gençlik Kalite Standartları Beyanı',
        titleEn: 'KA150-YOU Youth Accreditation & Youth Quality Standards Declaration',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }

    if (
      actionCode !== 'KA154-YOU' ||
      options?.ka154Scope === 'INTERNATIONAL'
    ) {
      docs.push({
        docKey: 'YOU_PARTNER_MANDATE_LETTERS',
        titleTr: 'Ortak Kuruluş Yetki Belgeleri (Mandate Letters) ve PIF Özeti',
        titleEn: 'Partner Organisation Mandate Letters & PIF Summary',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }

    if (actionCode === 'KA152-YOU') {
      docs.push({
        docKey: 'KA152_DAILY_NONFORMAL_TIMETABLE',
        titleTr: 'KA152-YOU Günlük Yaygın Eğitim Programı (5–21 Gün) ve Grup Lideri Listesi',
        titleEn: 'KA152-YOU Non-Formal Daily Timetable (5–21 Days) & Group Leaders Roster',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }

    if (actionCode === 'KA153-YOU') {
      docs.push({
        docKey: 'KA153_TRAINER_ACTIVITY_PLAN',
        titleTr: 'KA153-YOU Eğitmen / Kolaylaştırıcı Profili ve Yaygın Eğitim Müfredatı',
        titleEn: 'KA153-YOU Trainer / Facilitator Profile & Non-Formal Activity Plan',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }

    if (actionCode === 'KA154-YOU') {
      docs.push({
        docKey: 'KA154_PARTICIPATION_DIALOGUE_PLAN',
        titleTr: 'KA154-YOU Gençlik Katılımı ve Karar Alıcı Diyalog Protokolü',
        titleEn: 'KA154-YOU Youth Participation & Decision-Maker Dialogue Protocol',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
      if (options?.ka154HasPhysicalMobility) {
        docs.push({
          docKey: 'KA154_PHYSICAL_EVENT_LOGISTICS',
          titleTr: 'Gençlik Katılımı Fiziksel Etkinlik Lojistik ve Katılımcı Listesi',
          titleEn: 'Youth Participation Physical Event Logistics & Attendance Roster',
          mandatory: true,
          stage: 'DURING_MOBILITY',
          sectorCode: 'YOU',
          libraryCategoryHint: 'youth',
        });
      }
    }

    if (options?.apvEnabled) {
      docs.push({
        docKey: 'YOU_APV_PREPARATION_REPORT',
        titleTr: 'Ön Hazırlık Ziyareti (APV) Raporu ve Risk/Güvenlik Kontrol Listesi',
        titleEn: 'Advance Planning Visit (APV) Report & Safety Checklist',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }

    if (options?.hasUnder18) {
      docs.push({
        docKey: 'YOU_MINOR_SAFEGUARDING_CONSENT',
        titleTr: '18 Yaş Altı Genç Katılımcı Veli Onayı ve Koruma Taahhütnamesi',
        titleEn: 'Minor Youth Participant Parental Consent & Safeguarding Declaration',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'YOU',
        libraryCategoryHint: 'safeguarding',
      });
    }

    docs.push({
      docKey: 'YOUTHPASS_CERTIFICATE',
      titleTr: 'Youthpass 8 Anahtar Yetkinlik Sertifikası ve Katılım Listesi',
      titleEn: 'Youthpass 8 Key Competences Certificate & Participant Attendance Sheet',
      mandatory: true,
      stage: 'POST_MOBILITY',
      sectorCode: 'YOU',
      libraryCategoryHint: 'youthpass',
    });
  }

  // Fallback safeguard (all 11 actions above are explicitly handled)
  if (docs.length === 0) {
    docs.push({
      docKey: 'ERASMUS_DECLARATION_ON_HONOUR',
      titleTr: 'Erasmus+ Onur Beyannamesi ve Katılım Belgesi',
      titleEn: 'Erasmus+ Declaration on Honour & Certificate of Attendance',
      mandatory: true,
      stage: 'PRE_APPLICATION',
      sectorCode: sector,
      libraryCategoryHint: 'application',
    });
  }

  return docs;
}

/**
 * Derives a structured EligibilityDecisionInput from a standard MatchHostsRequestDto
 * so POST /api/hosts/evaluate-criteria can always return real-time eligibility decisions.
 */
export function deriveEligibilityInputFromCriteria(
  criteria: MatchHostsRequestDto,
  overrides?: Partial<EligibilityDecisionInput>,
): EligibilityDecisionInput {
  const sector: SectorCode =
    overrides?.sectorCode ||
    criteria.targetSector ||
    (criteria.actionCode ? deriveSectorFromActionCode(criteria.actionCode) : 'VET');

  const resolvedActionCode: ActionCode =
    overrides?.actionCode ||
    criteria.actionCode ||
    (sector === 'HED'
      ? 'KA131-HED'
      : sector === 'YOU'
        ? 'KA152-YOU'
        : (`${criteria.projectType === 'KA121' ? 'KA121' : 'KA122'}-${sector}` as ActionCode));

  const sending = normalizeCountryCode(
    overrides?.sendingCountryCode || criteria.sendingCountryCode || 'TR',
  );
  const firstTarget = (criteria.targetCountries || []).find(
    (c) => c && c.toUpperCase() !== 'ANY',
  );
  const receiving = normalizeCountryCode(
    overrides?.receivingCountryCode || criteria.receivingCountryCode || firstTarget || '',
  );

  const minAge =
    overrides?.minParticipantAge ??
    (criteria.ageGroup === 'under_18' ? 16 : criteria.ageGroup === '18_plus' ? 18 : undefined);

  return {
    actionCode: resolvedActionCode,
    sectorCode: sector,
    sendingCountryCode: sending || 'TR',
    receivingCountryCode: receiving || undefined,
    activityType: overrides?.activityType || criteria.mobilityGoal,
    durationDays: overrides?.durationDays ?? criteria.durationDays,
    participantCount: overrides?.participantCount ?? criteria.participantCount,
    minParticipantAge: minAge,
    ...overrides,
  };
}

/**
 * Evaluates Erasmus+ eligibility across all 11 KA1 programmes, returning blocking errors,
 * non-blocking warnings, one-click recommended alternative actions, and official required documents.
 */
export function evaluateEligibility(
  input: EligibilityDecisionInput,
): EligibilityDecisionResult {
  const actionCode = input.actionCode;
  const sectorCode: SectorCode = input.sectorCode || deriveSectorFromActionCode(actionCode);
  const sending = normalizeCountryCode(input.sendingCountryCode || 'TR') || 'TR';
  const receiving = normalizeCountryCode(input.receivingCountryCode);
  const partnerCountries = Array.from(
    new Set(
      (input.partnerCountryCodes || [])
        .map((c) => normalizeCountryCode(c))
        .filter((c) => /^[A-Z]{2}$/.test(c)),
    ),
  );
  const distinctForeignPartners = partnerCountries.filter((c) => c !== sending);

  const ka154Scope: Ka154ParticipationScope =
    input.ka154Scope || (distinctForeignPartners.length > 0 || (receiving && receiving !== sending) ? 'INTERNATIONAL' : 'NATIONAL');

  const effectiveReceiving =
    receiving ||
    distinctForeignPartners[0] ||
    (actionCode === 'KA154-YOU' && ka154Scope === 'NATIONAL' ? sending : '');

  const mobilityDirection: MobilityDirection = resolveMobilityDirection(
    sending,
    effectiveReceiving || undefined,
  );

  const blockingErrors: EligibilityRuleMessage[] = [];
  const warnings: EligibilityRuleMessage[] = [];
  const recommendedActions: EligibilityRecommendedAction[] = [];
  let checkedRulesCount = 0;

  // ============================================================================
  // 1. ACCREDITATION & ECHE GATE
  // ============================================================================
  const hasAccreditation =
    input.accreditationStatus === 'YES' || Boolean(input.accreditationCode?.trim());

  if (
    actionCode === 'KA121-VET' ||
    actionCode === 'KA121-SCH' ||
    actionCode === 'KA121-ADU'
  ) {
    checkedRulesCount++;
    const fallbackKa122 = `KA122-${sectorCode}` as ActionCode;
    if (input.accreditationStatus === 'NO' || (!hasAccreditation && input.accreditationStatus !== 'UNKNOWN' && input.accreditationStatus !== 'PENDING' && input.accreditationStatus !== undefined)) {
      blockingErrors.push({
        code: 'KA121_ACCREDITATION_REQUIRED',
        severity: 'BLOCKING',
        category: 'ACCREDITATION',
        field: 'accreditationStatus',
        officialGuideRef: 'Erasmus+ Programme Guide — KA121 Accredited Projects',
        titleTr: `${actionCode} İçin Onaylı Erasmus Akreditasyonu Zorunludur`,
        titleEn: `Approved Erasmus Accreditation Is Mandatory for ${actionCode}`,
        messageTr: `Kurumunuzun ${sectorCode} sektöründe geçerli bir KA120-${sectorCode} Erasmus Akreditasyonu bulunmadığı için ${actionCode} hibe talebine başvuramazsınız. Akredite olmayan kurumlar kısa dönemli ${fallbackKa122} programına başvurabilir.`,
        messageEn: `Your organisation does not hold a valid KA120-${sectorCode} Erasmus Accreditation, so it cannot apply under ${actionCode}. Non-accredited organisations should apply via ${fallbackKa122}.`,
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: fallbackKa122,
        sectorCode,
        reasonTr: `Akreditasyon şartı olmadan doğrudan kısa dönemli ${sectorCode} hareketlilik projesi başvurusu yapabilirsiniz.`,
        reasonEn: `Apply for a short-term ${sectorCode} mobility project without requiring prior accreditation.`,
        ctaLabelTr: `Tek Tıkla ${fallbackKa122} Formuna Geç`,
        ctaLabelEn: `Switch to ${fallbackKa122} in One Click`,
        targetUrl: `/school/application-draft?type=KA122&sector=${sectorCode}`,
      });
    } else if (input.accreditationStatus === 'UNKNOWN' || input.accreditationStatus === 'PENDING') {
      warnings.push({
        code: 'KA121_ACCREDITATION_UNVERIFIED',
        severity: 'WARNING',
        category: 'ACCREDITATION',
        field: 'accreditationCode',
        titleTr: `${actionCode} Akreditasyon Kodu Henüz Doğrulanmadı`,
        titleEn: `${actionCode} Accreditation Code Pending Verification`,
        messageTr: `Ulusal Ajans başvurusu öncesinde geçerli KA120-${sectorCode} akreditasyon kodunuzu Kurum Profiline girmeniz gerekir. Akreditasyonunuz henüz onaylanmadıysa ${fallbackKa122} seçeneğini değerlendirebilirsiniz.`,
        messageEn: `Please enter your approved KA120-${sectorCode} accreditation code in your Organisation Profile before submission. If accreditation is not yet awarded, consider ${fallbackKa122}.`,
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: fallbackKa122,
        sectorCode,
        reasonTr: `Akreditasyon onayı henüz kesinleşmediyse alternatif olarak ${fallbackKa122} başvuru taslağı hazırlayabilirsiniz.`,
        reasonEn: `If accreditation is not yet finalized, you can prepare a ${fallbackKa122} short-term draft instead.`,
        ctaLabelTr: `${fallbackKa122} Taslağını İncele`,
        ctaLabelEn: `Explore ${fallbackKa122} Draft`,
        targetUrl: `/school/application-draft?type=KA122&sector=${sectorCode}`,
      });
    }
  }

  if (actionCode === 'KA151-YOU') {
    checkedRulesCount++;
    if (input.accreditationStatus === 'NO') {
      blockingErrors.push({
        code: 'KA151_ACCREDITATION_REQUIRED',
        severity: 'BLOCKING',
        category: 'ACCREDITATION',
        field: 'accreditationStatus',
        officialGuideRef: 'Erasmus+ Programme Guide — KA151-YOU Accredited Youth Projects',
        titleTr: 'KA151-YOU İçin KA150-YOU Gençlik Akreditasyonu Zorunludur',
        titleEn: 'KA150-YOU Youth Accreditation Is Mandatory for KA151-YOU',
        messageTr: 'KA151-YOU yalnızca geçerli KA150-YOU Gençlik Akreditasyonuna sahip kuruluşlara açıktır. Akreditasyonunuz yoksa Gençlik Değişimi (KA152-YOU), Gençlik Çalışanları Hareketliliği (KA153-YOU) veya Gençlik Katılımı (KA154-YOU) programlarına başvurabilirsiniz.',
        messageEn: 'KA151-YOU is exclusively available to organisations holding a valid KA150-YOU Youth Accreditation. Without accreditation, apply under KA152-YOU, KA153-YOU, or KA154-YOU.',
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: 'KA152-YOU',
        sectorCode: 'YOU',
        reasonTr: 'Akreditasyon gerektirmeden 13–30 yaş gençlik değişimleri planlayabilirsiniz.',
        reasonEn: 'Plan Youth Exchanges (ages 13–30) without holding Youth Accreditation.',
        ctaLabelTr: 'Tek Tıkla KA152-YOU Formuna Geç',
        ctaLabelEn: 'Switch to KA152-YOU',
        targetUrl: '/school/application-draft?type=KA152',
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: 'KA153-YOU',
        sectorCode: 'YOU',
        reasonTr: 'Akreditasyon gerektirmeden gençlik çalışanları eğitimi ve işbaşı gözlem düzenleyebilirsiniz.',
        reasonEn: 'Organise Mobility of Youth Workers (2–60 days, no age cap) without accreditation.',
        ctaLabelTr: 'Tek Tıkla KA153-YOU Formuna Geç',
        ctaLabelEn: 'Switch to KA153-YOU',
        targetUrl: '/school/application-draft?type=KA153',
      });
    } else if (input.accreditationStatus === 'UNKNOWN' || input.accreditationStatus === 'PENDING') {
      warnings.push({
        code: 'KA151_ACCREDITATION_UNVERIFIED',
        severity: 'WARNING',
        category: 'ACCREDITATION',
        field: 'accreditationCode',
        titleTr: 'KA150-YOU Gençlik Akreditasyon Kodu Doğrulanmalıdır',
        titleEn: 'KA150-YOU Accreditation Code Must Be Verified',
        messageTr: 'KA151-YOU başvurusu öncesinde geçerli KA150-YOU akreditasyon kodunuzu profilinize kaydedin; aksi halde KA152-YOU veya KA153-YOU ile devam edin.',
        messageEn: 'Record your valid KA150-YOU accreditation code before applying under KA151-YOU, or switch to KA152-YOU / KA153-YOU.',
      });
    }
  }

  if (actionCode === 'KA131-HED') {
    checkedRulesCount++;
    const hasValidEche = input.hasEche === true || Boolean(input.echeCode?.trim());
    if (input.hasEche === false || (!hasValidEche && input.echeCode !== undefined)) {
      blockingErrors.push({
        code: 'KA131_ECHE_REQUIRED',
        severity: 'BLOCKING',
        category: 'ACCREDITATION',
        field: 'echeCode',
        officialGuideRef: 'Erasmus+ Programme Guide — KA131-HED Higher Education Mobility',
        titleTr: 'KA131-HED İçin Geçerli ECHE Belgesi Zorunludur',
        titleEn: 'Valid ECHE Charter Is Mandatory for KA131-HED',
        messageTr: 'KA131-HED yükseköğretim öğrenci staj ve öğrenim hareketliliği yalnızca geçerli Yükseköğretim Erasmus Beyannamesine (ECHE) sahip üniversiteler veya KA130-HED akredite konsorsiyumlar tarafından yürütülebilir.',
        messageEn: 'KA131-HED higher education mobility requires a valid Erasmus Charter for Higher Education (ECHE) or an accredited KA130-HED consortium.',
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: 'KA122-VET',
        sectorCode: 'VET',
        reasonTr: 'Kurumunuz ECHE sahibi bir yükseköğretim kurumu değilse mesleki eğitim stajları için KA122-VET kullanabilirsiniz.',
        reasonEn: 'If your institution is not an ECHE-holding HEI, consider KA122-VET for vocational traineeships.',
        ctaLabelTr: 'KA122-VET Formuna Geç',
        ctaLabelEn: 'Switch to KA122-VET',
        targetUrl: '/school/application-draft?type=KA122&sector=VET',
      });
    } else if (!hasValidEche) {
      warnings.push({
        code: 'KA131_ECHE_MISSING_INFO',
        severity: 'WARNING',
        category: 'ACCREDITATION',
        field: 'echeCode',
        titleTr: 'ECHE Belge Numarası Henüz Girilmedi',
        titleEn: 'ECHE Charter Number Not Provided Yet',
        messageTr: 'Online Learning Agreement (OLA) ve KA131-HED hibe işlemleri için kurum profilinizdeki HED akreditasyon bölümüne ECHE kodunuzu eklemeniz önerilir.',
        messageEn: 'Please add your ECHE Charter number in your Organisation Profile (HED section) before exporting OLA documents.',
      });
    }
  }

  if (
    actionCode === 'KA122-VET' ||
    actionCode === 'KA122-SCH' ||
    actionCode === 'KA122-ADU'
  ) {
    checkedRulesCount++;
    const matchingKa121 = `KA121-${sectorCode}` as ActionCode;
    if (typeof input.pastKa122GrantsIn5Years === 'number' && input.pastKa122GrantsIn5Years >= 3) {
      blockingErrors.push({
        code: 'KA122_FIVE_YEAR_LIMIT_EXCEEDED',
        severity: 'BLOCKING',
        category: 'ACCREDITATION',
        field: 'pastKa122GrantsIn5Years',
        officialGuideRef: 'Erasmus+ Programme Guide — KA122 3-in-5 Call Years Rule',
        titleTr: '5 Yılda En Fazla 3 KA122 Hibesi Kuralı Aşıldı',
        titleEn: 'Maximum 3 KA122 Grants in 5 Call Years Limit Reached',
        messageTr: `Kurumunuz son 5 ardışık çağrı yılında ${input.pastKa122GrantsIn5Years} adet ${actionCode} hibesi aldığı için yeni kısa dönemli KA122 başvurusu yapamaz. Uzun vadeli düzenli hibe için Erasmus Akreditasyonu (KA120-${sectorCode}) ve ${matchingKa121} yoluna geçmeniz gerekir.`,
        messageEn: `Your organisation has already received ${input.pastKa122GrantsIn5Years} ${actionCode} grants within 5 consecutive call years. Please transition to Erasmus Accreditation (KA120-${sectorCode}) and ${matchingKa121}.`,
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: matchingKa121,
        sectorCode,
        reasonTr: `3/5 yıl KA122 limitini dolduran kurumlar için akredite yıllık hibe yolu (${matchingKa121}) gereklidir.`,
        reasonEn: `Institutions reaching the 3-in-5 KA122 limit must transition to accredited annual grants (${matchingKa121}).`,
        ctaLabelTr: `${matchingKa121} Akredite Akışına Geç`,
        ctaLabelEn: `Switch to ${matchingKa121}`,
        targetUrl: `/school/application-draft?type=KA121&sector=${sectorCode}`,
      });
    } else if (hasAccreditation) {
      warnings.push({
        code: 'KA122_ALREADY_ACCREDITED',
        severity: 'WARNING',
        category: 'ACCREDITATION',
        field: 'accreditationStatus',
        titleTr: `Kurumunuz Akredite: ${matchingKa121} Tercih Edilmelidir`,
        titleEn: `Accredited Institution: ${matchingKa121} Is Recommended`,
        messageTr: `Kurumunuzun aktif ${sectorCode} akreditasyonu bulunduğu için kısa dönemli ${actionCode} yerine yıllık ${matchingKa121} hibe talebi açmanız önerilir.`,
        messageEn: `Since your institution already holds active ${sectorCode} accreditation, applying under ${matchingKa121} is recommended over ${actionCode}.`,
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: matchingKa121,
        sectorCode,
        reasonTr: 'Mevcut akreditasyonunuzla daha hızlı yıllık bütçe tahsisi alabilirsiniz.',
        reasonEn: 'Use your existing accreditation for streamlined annual grant allocation.',
        ctaLabelTr: `${matchingKa121} Formuna Geç`,
        ctaLabelEn: `Switch to ${matchingKa121}`,
        targetUrl: `/school/application-draft?type=KA121&sector=${sectorCode}`,
      });
    }
  }

  // ============================================================================
  // 2. BIDIRECTIONAL COUNTRY & DIRECTION RULES (TR->EU, EU->TR, EU->EU, NATIONAL)
  // ============================================================================
  checkedRulesCount++;
  const isSameCountry = Boolean(receiving && sending === receiving);

  if (actionCode === 'KA154-YOU') {
    if (ka154Scope === 'INTERNATIONAL') {
      const foreignCountries = Array.from(
        new Set([
          ...distinctForeignPartners,
          ...(receiving && receiving !== sending ? [receiving] : []),
        ]),
      );
      if (foreignCountries.length < 1) {
        blockingErrors.push({
          code: 'KA154_INTERNATIONAL_COUNTRY_REQUIRED',
          severity: 'BLOCKING',
          category: 'COUNTRY_ROUTE',
          field: 'partnerCountryCodes',
          officialGuideRef: 'Erasmus+ Programme Guide — KA154-YOU Transnational Projects',
          titleTr: 'Uluslararası KA154-YOU İçin En Az 1 Yabancı Ortak Ülke Gereklidir',
          titleEn: 'International KA154-YOU Requires At Least 1 Foreign Partner Country',
          messageTr: `Uluslararası (INTERNATIONAL) KA154-YOU projeleri en az 2 farklı ülkeden ortak kuruluş gerektirir. Tek ülkede (${sending}) yerel/ulusal gençlik katılımı yürütecekseniz kapsamı "Ulusal (NATIONAL)" moduna alabilirsiniz.`,
          messageEn: `International KA154-YOU projects require partners from at least 2 different countries. To run a single-country project in ${sending}, switch scope to "NATIONAL".`,
        });
      }
    }
    // Note: KA154-YOU NATIONAL explicitly permits single country (sending === receiving) with zero foreign host error!
  } else {
    if (isSameCountry) {
      blockingErrors.push({
        code: 'SAME_COUNTRY_NOT_ALLOWED',
        severity: 'BLOCKING',
        category: 'COUNTRY_ROUTE',
        field: 'receivingCountryCode',
        officialGuideRef: 'Erasmus+ Programme Guide — Transnational Mobility Requirement',
        titleTr: `${actionCode} Eyleminde Gönderen ve Ev Sahibi Ülke Aynı Olamaz`,
        titleEn: `Sending and Hosting Country Cannot Be Identical for ${actionCode}`,
        messageTr: `Gönderen (${sending}) ve ev sahibi (${receiving}) ülke aynı seçilmiştir. Sınır ötesi hareketlilik eylemlerinde (${actionCode}) farklı bir Program Ülkesi seçilmelidir. Tek ülkede yerel/ulusal faaliyet yalnızca KA154-YOU (Ulusal) kapsamında yürütülebilir.`,
        messageEn: `Sending (${sending}) and hosting (${receiving}) countries are identical. Cross-border actions (${actionCode}) require a different Programme Country. Single-country national projects are only allowed under KA154-YOU (National).`,
      });
      if (sectorCode === 'YOU') {
        addRecommendationUnique(recommendedActions, {
          actionCode: 'KA154-YOU',
          sectorCode: 'YOU',
          reasonTr: 'Tek ülkede (yurt dışı ev sahibi zorunluluğu olmadan) ulusal gençlik katılımı projesi yürütmek için KA154-YOU Ulusal modunu kullanabilirsiniz.',
          reasonEn: 'Use KA154-YOU National scope for single-country youth participation without a foreign host.',
          ctaLabelTr: 'KA154-YOU Ulusal Moduna Geç',
          ctaLabelEn: 'Switch to KA154-YOU National',
          targetUrl: '/school/application-draft?type=KA154',
        });
      }
    }

    if (actionCode === 'KA152-YOU' || actionCode === 'KA153-YOU') {
      const distinctAllCountries = new Set<string>([sending]);
      if (receiving) distinctAllCountries.add(receiving);
      partnerCountries.forEach((c) => distinctAllCountries.add(c));
      if (
        (receiving || partnerCountries.length > 0) &&
        distinctAllCountries.size < 2
      ) {
        blockingErrors.push({
          code: 'MIN_TWO_COUNTRIES_REQUIRED',
          severity: 'BLOCKING',
          category: 'COUNTRY_ROUTE',
          field: 'partnerCountryCodes',
          titleTr: `${actionCode} İçin En Az 2 Farklı Ülke Zorunludur`,
          titleEn: `${actionCode} Requires At Least 2 Different Countries`,
          messageTr: `${actionCode} faaliyetleri sınır ötesi ortaklık gerektirir; başvuran ülke (${sending}) dışında en az bir farklı ülkeden ortak kuruluş eklenmelidir.`,
          messageEn: `${actionCode} activities require transnational partnership with at least 1 partner country distinct from ${sending}.`,
        });
      }
    }
  }

  if (receiving && isPartnerRegionCountry(receiving)) {
    warnings.push({
      code: 'PARTNER_REGION_BILATERAL_RULES',
      severity: 'WARNING',
      category: 'COUNTRY_ROUTE',
      field: 'receivingCountryCode',
      titleTr: `${receiving} İkili / Ortak Ülke Özel Kurallarına Tabidir`,
      titleEn: `${receiving} Is Subject to Bilateral / Partner Country Rules`,
      messageTr: `${receiving} 33 resmi Erasmus+ Program Ülkesi dışındadır; bu rota için ikili anlaşma veya üçüncü ülke bütçe kotası (ör. %20 uluslararası kota) kontrol edilmelidir.`,
      messageEn: `${receiving} is outside the 33 Erasmus+ Programme Countries; verify bilateral rules or third-country budget caps before applying.`,
    });
  }

  // ============================================================================
  // 3. DURATION, PARTICIPANT & AGE LIMITS PER PROGRAMME
  // ============================================================================
  const days = typeof input.durationDays === 'number' ? input.durationDays : undefined;
  const months = typeof input.durationMonths === 'number' ? input.durationMonths : undefined;
  const pax = typeof input.participantCount === 'number' ? input.participantCount : undefined;
  const activityKey = (input.activityType || '').trim().toUpperCase();

  // --- 3A. VET (KA121-VET / KA122-VET) ---
  if (actionCode === 'KA121-VET' || actionCode === 'KA122-VET') {
    const rule = VET_ACTIVITY_DURATION_RULES[activityKey];
    if (rule && typeof days === 'number') {
      checkedRulesCount++;
      if (days < rule.minDays || days > rule.maxDays) {
        blockingErrors.push({
          code: 'VET_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          field: 'durationDays',
          officialGuideRef: 'Erasmus+ Programme Guide — KA1 VET Mobility Duration',
          titleTr: `${rule.labelTr} Süre Sınırı Aşıldı`,
          titleEn: `Duration Out of Range for ${rule.labelEn}`,
          messageTr: `${rule.labelTr} için resmi faaliyet süresi ${rule.minDays}–${rule.maxDays} gün (seyahat hariç) olmalıdır; girilen süre: ${days} gün.`,
          messageEn: `Official duration for ${rule.labelEn} is ${rule.minDays}–${rule.maxDays} days (excluding travel); provided: ${days} days.`,
        });
      }
      if (rule.minParticipants && typeof pax === 'number' && pax < rule.minParticipants) {
        blockingErrors.push({
          code: 'VET_GROUP_MIN_PARTICIPANTS',
          severity: 'BLOCKING',
          category: 'PARTICIPANTS',
          field: 'participantCount',
          titleTr: 'VET Grup Hareketliliği En Az 2 Öğrenici Gerektirir',
          titleEn: 'VET Group Mobility Requires At Least 2 Learners',
          messageTr: `Grup hareketliliği için en az ${rule.minParticipants} öğrenici planlanmalıdır (girilen: ${pax}).`,
          messageEn: `Group mobility requires at least ${rule.minParticipants} learners (provided: ${pax}).`,
        });
      }
    }
    if (actionCode === 'KA122-VET' && typeof pax === 'number' && pax > 30) {
      checkedRulesCount++;
      blockingErrors.push({
        code: 'KA122_VET_PARTICIPANT_CAP',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        officialGuideRef: 'Erasmus+ Programme Guide — KA122-VET Max 30 Participants',
        titleTr: 'KA122-VET Azami 30 Katılımcı Sınırı Aşıldı',
        titleEn: 'KA122-VET Maximum 30 Participants Cap Exceeded',
        messageTr: `Kısa dönemli KA122-VET projelerinde toplam katılımcı sayısı (refakatçiler hariç) en fazla 30 olabilir (girilen: ${pax}). Daha büyük ölçekli yıllık hareketlilikler için KA121-VET akredite projesi gerekir.`,
        messageEn: `Short-term KA122-VET projects are capped at 30 participants (excluding accompanying persons); provided: ${pax}. For larger volumes, apply under KA121-VET.`,
      });
      addRecommendationUnique(recommendedActions, {
        actionCode: 'KA121-VET',
        sectorCode: 'VET',
        reasonTr: '30 katılımcı üzeri yıllık mesleki hareketlilik hacmi için akredite KA121-VET yolu uygundur.',
        reasonEn: 'For annual VET volumes above 30 participants, accredited KA121-VET is required.',
        ctaLabelTr: 'KA121-VET Seçeneğini İncele',
        ctaLabelEn: 'Explore KA121-VET',
        targetUrl: '/school/application-draft?type=KA121&sector=VET',
      });
    }
  }

  // --- 3B. SCH (KA121-SCH / KA122-SCH) ---
  if (actionCode === 'KA121-SCH' || actionCode === 'KA122-SCH') {
    const rule = SCH_ACTIVITY_DURATION_RULES[activityKey];
    if (rule && typeof days === 'number') {
      checkedRulesCount++;
      if (days < rule.minDays || days > rule.maxDays) {
        blockingErrors.push({
          code: 'SCH_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          field: 'durationDays',
          officialGuideRef: 'Erasmus+ Programme Guide — KA1 School Education Duration',
          titleTr: `${rule.labelTr} Süre Sınırı Dışında`,
          titleEn: `Duration Out of Range for ${rule.labelEn}`,
          messageTr: `${rule.labelTr} için resmi faaliyet süresi ${rule.minDays}–${rule.maxDays} gün olmalıdır; girilen süre: ${days} gün.`,
          messageEn: `Official duration for ${rule.labelEn} is ${rule.minDays}–${rule.maxDays} days; provided: ${days} days.`,
        });
      }
      if (rule.minParticipants && typeof pax === 'number' && pax < rule.minParticipants) {
        blockingErrors.push({
          code: 'SCH_GROUP_MIN_PUPILS',
          severity: 'BLOCKING',
          category: 'PARTICIPANTS',
          field: 'participantCount',
          titleTr: 'Okul Öğrenci Grup Hareketliliği En Az 2 Öğrenci Gerektirir',
          titleEn: 'School Group Mobility Requires At Least 2 Pupils',
          messageTr: `Okul öğrenci grup hareketliliği en az ${rule.minParticipants} öğrenci ile gerçekleştirilebilir (girilen: ${pax}).`,
          messageEn: `Group mobility of school pupils requires at least ${rule.minParticipants} pupils (provided: ${pax}).`,
        });
      }
    }
    if (actionCode === 'KA122-SCH' && typeof pax === 'number' && pax > 30) {
      checkedRulesCount++;
      blockingErrors.push({
        code: 'KA122_SCH_PARTICIPANT_CAP',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        officialGuideRef: 'Erasmus+ Programme Guide — KA122-SCH Max 30 Participants',
        titleTr: 'KA122-SCH Azami 30 Katılımcı Sınırı Aşıldı',
        titleEn: 'KA122-SCH Maximum 30 Participants Cap Exceeded',
        messageTr: `Kısa dönemli KA122-SCH projeleri toplam en fazla 30 katılımcı ile sınırlıdır (girilen: ${pax}). Daha geniş okul hareketlilikleri için KA121-SCH akreditasyonu önerilir.`,
        messageEn: `Short-term KA122-SCH projects are capped at 30 participants (provided: ${pax}). Consider KA121-SCH for larger scale.`,
      });
    }
    if (typeof input.minParticipantAge === 'number' && input.minParticipantAge < 18) {
      warnings.push({
        code: 'SCH_MINOR_SAFEGUARDING_NOTICE',
        severity: 'WARNING',
        category: 'AGE',
        field: 'minParticipantAge',
        titleTr: '18 Yaş Altı Öğrenci Koruma ve Refakatçi Zorunluluğu',
        titleEn: 'Under-18 Pupil Safeguarding & Accompanying Teacher Requirement',
        messageTr: '18 yaş altı öğrenci hareketliliklerinde noter/veli muvafakatnamesi, görevli refakatçi öğretmen ve doğrulanmış konaklama güvenlik planı zorunludur.',
        messageEn: 'Parental consent, assigned accompanying teacher(s), and vetted accommodation safeguarding are mandatory for pupils under 18.',
      });
    }
  }

  // --- 3C. ADU (KA121-ADU / KA122-ADU) ---
  if (actionCode === 'KA121-ADU' || actionCode === 'KA122-ADU') {
    const rule = ADU_ACTIVITY_DURATION_RULES[activityKey];
    if (rule && typeof days === 'number') {
      checkedRulesCount++;
      if (days < rule.minDays || days > rule.maxDays) {
        blockingErrors.push({
          code: 'ADU_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          field: 'durationDays',
          officialGuideRef: 'Erasmus+ Programme Guide — KA1 Adult Education Duration',
          titleTr: `${rule.labelTr} Süre Sınırı Dışında`,
          titleEn: `Duration Out of Range for ${rule.labelEn}`,
          messageTr: `${rule.labelTr} için resmi faaliyet süresi ${rule.minDays}–${rule.maxDays} gün olmalıdır; girilen süre: ${days} gün.`,
          messageEn: `Official duration for ${rule.labelEn} is ${rule.minDays}–${rule.maxDays} days; provided: ${days} days.`,
        });
      }
      if (rule.minParticipants && typeof pax === 'number' && pax < rule.minParticipants) {
        blockingErrors.push({
          code: 'ADU_GROUP_MIN_LEARNERS',
          severity: 'BLOCKING',
          category: 'PARTICIPANTS',
          field: 'participantCount',
          titleTr: 'Yetişkin Öğrenici Grup Hareketliliği En Az 2 Öğrenici Gerektirir',
          titleEn: 'Adult Group Mobility Requires At Least 2 Learners',
          messageTr: `Yetişkin öğrenici grup hareketliliği için en az ${rule.minParticipants} öğrenici planlanmalıdır (girilen: ${pax}).`,
          messageEn: `Group mobility of adult learners requires at least ${rule.minParticipants} learners (provided: ${pax}).`,
        });
      }
    }
    if (actionCode === 'KA122-ADU' && typeof pax === 'number' && pax > 30) {
      checkedRulesCount++;
      blockingErrors.push({
        code: 'KA122_ADU_PARTICIPANT_CAP',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        officialGuideRef: 'Erasmus+ Programme Guide — KA122-ADU Max 30 Participants',
        titleTr: 'KA122-ADU Azami 30 Katılımcı Sınırı Aşıldı',
        titleEn: 'KA122-ADU Maximum 30 Participants Cap Exceeded',
        messageTr: `Kısa dönemli KA122-ADU projeleri toplam en fazla 30 katılımcı ile sınırlıdır (girilen: ${pax}).`,
        messageEn: `Short-term KA122-ADU projects are capped at 30 participants (provided: ${pax}).`,
      });
    }
  }

  // --- 3D. HED (KA131-HED) ---
  if (actionCode === 'KA131-HED') {
    const mode = input.ka131TraineeshipMode || 'LONG_TERM_SMP';
    checkedRulesCount++;
    if (mode === 'LONG_TERM_SMP') {
      const effectiveMonths =
        typeof months === 'number'
          ? months
          : typeof days === 'number'
            ? Number((days / 30).toFixed(2))
            : undefined;
      if (
        typeof effectiveMonths === 'number' &&
        (effectiveMonths < 2 || effectiveMonths > 12)
      ) {
        blockingErrors.push({
          code: 'KA131_SMP_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          field: 'durationMonths',
          officialGuideRef: 'Erasmus+ Programme Guide — KA131-HED Student Traineeships (SMP)',
          titleTr: 'KA131-HED Uzun Dönem Staj Süresi 2–12 Ay Olmalıdır',
          titleEn: 'KA131-HED Long-Term Traineeship Duration Must Be 2–12 Months',
          messageTr: `Uzun dönemli KA131-HED öğrenci stajı (SMP) en az 2 ay (60 gün), en fazla 12 ay sürelidir (girilen: ${effectiveMonths} ay). Kısa süreli fiziksel hareketlilik için Doktora (5–30 gün) veya Karma Yoğun Program (BIP) seçilebilir.`,
          messageEn: `Long-term KA131-HED Student Traineeships (SMP) must last 2–12 months (provided: ${effectiveMonths} months). For shorter stays, select Short-Term Doctoral (5–30 days) or Blended BIP.`,
        });
      }
    } else if (mode === 'SHORT_TERM_DOCTORAL' || mode === 'BLENDED_BIP') {
      if (typeof days === 'number' && (days < 5 || days > 30)) {
        blockingErrors.push({
          code: 'KA131_SHORT_BIP_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          field: 'durationDays',
          officialGuideRef: 'Erasmus+ Programme Guide — KA131-HED Short-Term / BIP Mobility',
          titleTr: 'KA131-HED Kısa Dönem / BIP Fiziksel Süresi 5–30 Gün Olmalıdır',
          titleEn: 'KA131-HED Short-Term / BIP Physical Duration Must Be 5–30 Days',
          messageTr: `Kısa dönemli doktora ve karma hareketlilik (BIP) fiziksel bileşeni 5 ile 30 gün arasında olmalıdır (girilen: ${days} gün).`,
          messageEn: `Short-term doctoral and Blended (BIP) physical mobility must last between 5 and 30 days (provided: ${days} days).`,
        });
      }
      if (mode === 'BLENDED_BIP' && input.ka131HasVirtualComponent === false) {
        blockingErrors.push({
          code: 'KA131_BIP_VIRTUAL_COMPONENT_REQUIRED',
          severity: 'BLOCKING',
          category: 'SCOPE',
          field: 'ka131HasVirtualComponent',
          officialGuideRef: 'Erasmus+ Programme Guide — Blended Mobility Virtual Component',
          titleTr: 'Karma Hareketlilik (BIP) İçin Zorunlu Sanal Bileşen Eksik',
          titleEn: 'Mandatory Virtual Component Missing for Blended Mobility (BIP)',
          messageTr: 'KA131-HED Karma Hareketlilik (BIP) projelerinde 5–30 günlük fiziksel döneme ek olarak zorunlu çevrimiçi/sanal işbirliği bileşeni bulunmalıdır.',
          messageEn: 'KA131-HED Blended Mobility (BIP) requires a mandatory virtual component alongside the 5–30 day physical period.',
        });
      }
    }
  }

  // --- 3E. KA151-YOU ---
  if (actionCode === 'KA151-YOU') {
    if (
      (typeof input.minParticipantAge === 'number' && input.minParticipantAge < 13) ||
      (typeof input.maxParticipantAge === 'number' && input.maxParticipantAge > 30)
    ) {
      checkedRulesCount++;
      warnings.push({
        code: 'KA151_YOUTH_AGE_ADVISORY',
        severity: 'WARNING',
        category: 'AGE',
        field: 'minParticipantAge',
        titleTr: 'KA151-YOU Gençlik Değişimi Yaş Aralığı (13–30 Yaş)',
        titleEn: 'KA151-YOU Youth Exchange Age Range (Ages 13–30)',
        messageTr: 'KA151-YOU kapsamındaki gençlik değişimi katılımcıları 13–30 yaş aralığında olmalıdır (gençlik çalışanları hareketliliğinde yaş üst sınırı uygulanmaz).',
        messageEn: 'Youth Exchange participants under KA151-YOU must be aged 13–30 (no upper age limit applies to youth worker mobilities).',
      });
    }
  }

  // --- 3F. KA152-YOU (Ages 13–30, 5–21 days, 16–60 pax, 18+ group leader) ---
  if (actionCode === 'KA152-YOU') {
    checkedRulesCount++;
    if (typeof days === 'number' && (days < 5 || days > 21)) {
      blockingErrors.push({
        code: 'KA152_DURATION_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'DURATION',
        field: 'durationDays',
        officialGuideRef: 'Erasmus+ Programme Guide — KA152-YOU Youth Exchanges (5–21 days)',
        titleTr: 'KA152-YOU Faaliyet Süresi 5–21 Gün Arasında Olmalıdır',
        titleEn: 'KA152-YOU Activity Duration Must Be 5–21 Days',
        messageTr: `KA152-YOU Gençlik Değişimleri seyahat günleri hariç en az 5, en fazla 21 gün sürebilir (girilen: ${days} gün).`,
        messageEn: `KA152-YOU Youth Exchanges must last between 5 and 21 activity days excluding travel (provided: ${days} days).`,
      });
    }
    if (typeof pax === 'number' && (pax < 16 || pax > 60)) {
      blockingErrors.push({
        code: 'KA152_PARTICIPANTS_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        officialGuideRef: 'Erasmus+ Programme Guide — KA152-YOU (16–60 participants)',
        titleTr: 'KA152-YOU Katılımcı Sayısı 16–60 Kişi Olmalıdır',
        titleEn: 'KA152-YOU Participant Count Must Be 16–60',
        messageTr: `KA152-YOU Gençlik Değişimlerinde toplam genç katılımcı sayısı (grup liderleri hariç) 16 ile 60 arasında olmalıdır (girilen: ${pax}).`,
        messageEn: `KA152-YOU Youth Exchanges require between 16 and 60 young participants excluding group leaders (provided: ${pax}).`,
      });
    }
    if (
      (typeof input.minParticipantAge === 'number' && input.minParticipantAge < 13) ||
      (typeof input.maxParticipantAge === 'number' && input.maxParticipantAge > 30)
    ) {
      blockingErrors.push({
        code: 'KA152_AGE_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'AGE',
        field: 'minParticipantAge',
        officialGuideRef: 'Erasmus+ Programme Guide — KA152-YOU (Ages 13–30)',
        titleTr: 'KA152-YOU Genç Katılımcı Yaş Sınırı (13–30 Yaş) İhlali',
        titleEn: 'KA152-YOU Participant Age Must Be Between 13 and 30',
        messageTr: `KA152-YOU katılımcıları 13–30 yaş aralığında olmalıdır (girilen: ${input.minParticipantAge ?? '?'}–${input.maxParticipantAge ?? '?'}). 30 yaş üzeri gençlik çalışanları için KA153-YOU uygundur.`,
        messageEn: `KA152-YOU participants must be aged 13–30 (provided: ${input.minParticipantAge ?? '?'}–${input.maxParticipantAge ?? '?'}). For youth workers over 30, use KA153-YOU.`,
      });
      if (typeof input.maxParticipantAge === 'number' && input.maxParticipantAge > 30) {
        addRecommendationUnique(recommendedActions, {
          actionCode: 'KA153-YOU',
          sectorCode: 'YOU',
          reasonTr: 'KA153-YOU Gençlik Çalışanlarının Hareketliliği eyleminde yaş üst sınırı uygulanmaz.',
          reasonEn: 'KA153-YOU Mobility of Youth Workers applies no upper age limit.',
          ctaLabelTr: 'KA153-YOU Formuna Geç',
          ctaLabelEn: 'Switch to KA153-YOU',
          targetUrl: '/school/application-draft?type=KA153',
        });
      }
    }
    if (typeof input.groupLeaderAge === 'number' && input.groupLeaderAge < 18) {
      blockingErrors.push({
        code: 'KA152_GROUP_LEADER_UNDER_18',
        severity: 'BLOCKING',
        category: 'AGE',
        field: 'groupLeaderAge',
        officialGuideRef: 'Erasmus+ Programme Guide — KA152-YOU Group Leader 18+',
        titleTr: 'KA152-YOU Grup Lideri En Az 18 Yaşında Olmalıdır',
        titleEn: 'KA152-YOU Group Leader Must Be At Least 18 Years Old',
        messageTr: `Her ulusal gençlik grubu için en az 18 yaşında bir grup lideri atanması zorunludur (girilen yaş: ${input.groupLeaderAge}).`,
        messageEn: `Each national youth group must have a group leader aged at least 18 (provided age: ${input.groupLeaderAge}).`,
      });
    }
  }

  // --- 3G. KA153-YOU (2–60 days, 1–50 participants, NO upper age limit) ---
  if (actionCode === 'KA153-YOU') {
    checkedRulesCount++;
    if (typeof days === 'number' && (days < 2 || days > 60)) {
      blockingErrors.push({
        code: 'KA153_DURATION_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'DURATION',
        field: 'durationDays',
        officialGuideRef: 'Erasmus+ Programme Guide — KA153-YOU (2–60 days)',
        titleTr: 'KA153-YOU Faaliyet Süresi 2–60 Gün Arasında Olmalıdır',
        titleEn: 'KA153-YOU Activity Duration Must Be 2–60 Days',
        messageTr: `KA153-YOU Gençlik Çalışanlarının Hareketliliği faaliyetleri (seyahat günleri hariç) 2 ile 60 gün arasında planlanmalıdır (girilen: ${days} gün).`,
        messageEn: `KA153-YOU Mobility of Youth Workers activities must last between 2 and 60 days excluding travel (provided: ${days} days).`,
      });
    }
    if (typeof pax === 'number' && (pax < 1 || pax > 50)) {
      blockingErrors.push({
        code: 'KA153_PARTICIPANTS_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        officialGuideRef: 'Erasmus+ Programme Guide — KA153-YOU (Max 50 participants)',
        titleTr: 'KA153-YOU Katılımcı Sayısı 1–50 Arasında Olmalıdır',
        titleEn: 'KA153-YOU Participant Count Must Be 1–50',
        messageTr: `KA153-YOU faaliyetlerinde eğitmen/kolaylaştırıcılar hariç en fazla 50 katılımcı yer alabilir (girilen: ${pax}).`,
        messageEn: `KA153-YOU activities allow up to 50 participants excluding trainers and facilitators (provided: ${pax}).`,
      });
    }
  }

  // --- 3H. KA154-YOU (3–24 months, ages 13–30, min 4 pax, conditional physical mobility, coaching cap 12d) ---
  if (actionCode === 'KA154-YOU') {
    checkedRulesCount++;
    if (typeof months === 'number' && (months < 3 || months > 24)) {
      blockingErrors.push({
        code: 'KA154_DURATION_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'DURATION',
        field: 'durationMonths',
        officialGuideRef: 'Erasmus+ Programme Guide — KA154-YOU (3–24 months)',
        titleTr: 'KA154-YOU Proje Süresi 3–24 Ay Arasında Olmalıdır',
        titleEn: 'KA154-YOU Project Duration Must Be 3–24 Months',
        messageTr: `KA154-YOU Gençlik Katılımı Faaliyetleri 3 ile 24 ay arasında planlanmalıdır (girilen: ${months} ay).`,
        messageEn: `KA154-YOU Youth Participation Activities must run between 3 and 24 months (provided: ${months} months).`,
      });
    }
    if (typeof pax === 'number' && pax < 4) {
      blockingErrors.push({
        code: 'KA154_MIN_PARTICIPANTS',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        titleTr: 'KA154-YOU En Az 4 Genç Katılımcı Gerektirir',
        titleEn: 'KA154-YOU Requires At Least 4 Young Participants',
        messageTr: `Gençlik katılımı faaliyetlerinde en az 4 genç katılımcı (13–30 yaş) yer almalıdır (girilen: ${pax}).`,
        messageEn: `Youth participation activities must involve at least 4 young participants aged 13–30 (provided: ${pax}).`,
      });
    }
    if (
      input.ka154HasPhysicalMobility &&
      typeof input.ka154PhysicalEventParticipants === 'number' &&
      input.ka154PhysicalEventParticipants < 4
    ) {
      blockingErrors.push({
        code: 'KA154_PHYSICAL_EVENT_MIN_PAX',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'ka154PhysicalEventParticipants',
        titleTr: 'Fiziksel Gençlik Katılımı Etkinliği En Az 4 Katılımcı Gerektirir',
        titleEn: 'Physical Youth Participation Event Requires At Least 4 Participants',
        messageTr: `Fiziksel etkinlik bileşeni (Youth Participation Events) aktifken en az 4 fiziksel katılımcı belirtilmelidir (girilen: ${input.ka154PhysicalEventParticipants}).`,
        messageEn: `When physical Youth Participation Events are enabled, at least 4 physical participants must be specified (provided: ${input.ka154PhysicalEventParticipants}).`,
      });
    }
    if (typeof input.ka154CoachingDays === 'number' && input.ka154CoachingDays > 12) {
      warnings.push({
        code: 'KA154_COACHING_CAP_EXCEEDED',
        severity: 'WARNING',
        category: 'BUDGET',
        field: 'ka154CoachingDays',
        titleTr: 'KA154-YOU Koçluk Desteği 12 Günle Sınırlıdır',
        titleEn: 'KA154-YOU Coaching Support Is Capped at 12 Days',
        messageTr: `Koçluk desteği standart bütçe hesaplamasında proje başına en fazla 12 gün (241 EUR/gün) üzerinden desteklenir (girilen: ${input.ka154CoachingDays} gün).`,
        messageEn: `Coaching support is capped at 12 days per project (241 EUR/day) in the standard budget (provided: ${input.ka154CoachingDays} days).`,
      });
    }
  }

  // ============================================================================
  // 4. ORGANISATION ROLE & CAPABILITY ALIGNMENT
  // ============================================================================
  if (
    input.requestedRole &&
    input.organisationCapabilities &&
    input.organisationCapabilities.length > 0
  ) {
    checkedRulesCount++;
    if (!input.organisationCapabilities.includes(input.requestedRole)) {
      warnings.push({
        code: 'ORG_ROLE_CAPABILITY_MISMATCH',
        severity: 'WARNING',
        category: 'ROLE',
        field: 'requestedRole',
        titleTr: 'Kurum Profilindeki Aktif Rollerle Uyumsuzluk',
        titleEn: 'Mismatch with Active Organisation Capabilities',
        messageTr: `Kurum profilinizde "${input.requestedRole}" rolü henüz aktif görünmüyor (mevcut roller: ${input.organisationCapabilities.join(', ')}). Çift Rol (Gönderen + Ev Sahibi) özelliğini Kurum Profilinden tek tıkla etkinleştirebilirsiniz.`,
        messageEn: `Role "${input.requestedRole}" is not currently enabled on your Organisation Profile (active roles: ${input.organisationCapabilities.join(', ')}). You can activate Dual Role (Sending + Hosting) from your profile.`,
      });
    }
  }

  // ============================================================================
  // 5. REQUIRED OFFICIAL DOCUMENTS
  // ============================================================================
  const hasUnder18 =
    typeof input.minParticipantAge === 'number'
      ? input.minParticipantAge < 18
      : actionCode === 'KA121-SCH' ||
        actionCode === 'KA122-SCH' ||
        actionCode === 'KA152-YOU';

  const requiredDocuments = getRequiredDocumentsForAction(actionCode, {
    apvEnabled: input.apvEnabled,
    hasUnder18,
    ka154Scope,
    ka154HasPhysicalMobility: input.ka154HasPhysicalMobility,
  });

  const isEligible = blockingErrors.length === 0;
  const status = !isEligible
    ? 'BLOCKED'
    : warnings.length > 0
      ? 'ELIGIBLE_WITH_WARNINGS'
      : 'ELIGIBLE';

  return {
    isEligible,
    status,
    actionCode,
    sectorCode,
    mobilityDirection,
    blockingErrors,
    warnings,
    recommendedActions,
    requiredDocuments,
    checkedRulesCount,
    evaluatedAt: new Date().toISOString(),
  };
}

/**
 * Converts live ApplicationDraftState + organisation context into EligibilityDecisionInput
 * so Application Draft forms & DraftSummaryCard update rules and required documents in real time.
 */
export function buildEligibilityInputFromDraft(
  draft: ApplicationDraftState,
  options?: {
    sendingCountryCode?: string;
    orgCapabilities?: OrganisationCapability[];
    profileAccreditationStatus?: AccreditationStatus;
    sectorAccreditations?: Partial<Record<SectorCode, SectorAccreditationRecord>>;
  },
): EligibilityDecisionInput {
  const isKa121 = draft.formType === 'KA121';
  const isKa151 = draft.formType === 'KA151';
  const isKa152 = draft.formType === 'KA152';
  const isKa153 = draft.formType === 'KA153';
  const isKa154 = draft.formType === 'KA154';

  const sectorCode: SectorCode =
    isKa151 || isKa152 || isKa153 || isKa154
      ? 'YOU'
      : draft.context.sectorCode || 'VET';

  const actionCode: ActionCode = isKa154
    ? 'KA154-YOU'
    : isKa153
      ? 'KA153-YOU'
      : isKa152
        ? 'KA152-YOU'
        : isKa151
          ? 'KA151-YOU'
          : ((draft.context.actionCode ||
              `${isKa121 ? 'KA121' : 'KA122'}-${sectorCode}`) as ActionCode);

  const sendingCountryCode = normalizeCountryCode(options?.sendingCountryCode || 'TR') || 'TR';
  const sectorAccRecord = options?.sectorAccreditations?.[sectorCode];
  const accreditationCode =
    draft.context.accreditationCode ||
    draft.ka151YouPlan?.accreditationCode ||
    sectorAccRecord?.accreditationCode ||
    '';

  const resolvedAccStatus: AccreditationStatus = accreditationCode.trim()
    ? 'YES'
    : sectorAccRecord?.status ||
      options?.profileAccreditationStatus ||
      (isKa121 || isKa151 ? 'UNKNOWN' : 'NO');

  const base: EligibilityDecisionInput = {
    actionCode,
    sectorCode,
    sendingCountryCode,
    accreditationStatus: resolvedAccStatus,
    accreditationCode: accreditationCode || null,
    pastKa122GrantsIn5Years: draft.context.pastKa122Count,
    organisationCapabilities: options?.orgCapabilities,
    requestedRole: 'SENDING',
  };

  if (isKa154) {
    const plan = draft.ka154YouPlan;
    return {
      ...base,
      ka154Scope: plan?.scope || 'NATIONAL',
      partnerCountryCodes: plan?.partnerCountryCodes || [],
      receivingCountryCode:
        plan?.scope === 'INTERNATIONAL'
          ? plan?.partnerCountryCodes?.[0] || plan?.physicalVenueCountryCode || undefined
          : plan?.physicalVenueCountryCode || sendingCountryCode,
      durationMonths: plan?.projectDurationMonths ?? draft.context.projectDurationMonths,
      participantCount: plan?.estimatedYoungParticipants ?? 30,
      fewerOpportunitiesCount: plan?.fewerOpportunitiesCount ?? 0,
      ka154HasPhysicalMobility: plan?.hasPhysicalMobility ?? false,
      ka154PhysicalEventParticipants: plan?.physicalEventParticipants ?? 0,
      ka154CoachingDays: plan?.coachingDays ?? 0,
      minParticipantAge: 13,
      maxParticipantAge: 30,
    };
  }

  if (isKa153) {
    const plan = draft.ka153YouPlan;
    return {
      ...base,
      receivingCountryCode: plan?.hostCountryCode || undefined,
      partnerCountryCodes: plan?.partnerCountries || [],
      durationDays: plan?.durationDays,
      participantCount: plan?.participantCount,
    };
  }

  if (isKa152) {
    const plan = draft.ka152YouPlan;
    const groups = plan?.partnerGroups || [];
    const totalYouth =
      groups.length > 0
        ? groups.reduce((sum, g) => sum + (Number(g.youngParticipantsCount) || 0), 0)
        : undefined;
    const leaderAges = groups
      .map((g) => Number(g.minGroupLeaderAge))
      .filter((a) => Number.isFinite(a) && a > 0);
    const minLeaderAge = leaderAges.length > 0 ? Math.min(...leaderAges) : undefined;
    const groupCountries = groups.map((g) => g.countryCode);
    const hasUnder18 = groups.some((g) => (Number(g.age13to17Count) || 0) > 0);

    return {
      ...base,
      receivingCountryCode: plan?.hostCountryCode || undefined,
      partnerCountryCodes: groupCountries,
      durationDays: plan?.activityDurationDays,
      participantCount: totalYouth,
      minParticipantAge: hasUnder18 ? 13 : 18,
      maxParticipantAge: 30,
      groupLeaderAge: minLeaderAge,
      apvEnabled: Boolean(plan?.apv?.enabled),
    };
  }

  if (isKa151) {
    const plan = draft.ka151YouPlan;
    const totalPax =
      (plan?.activityDistribution?.youthExchangesParticipants || 0) +
      (plan?.activityDistribution?.youthWorkerParticipants || 0);
    const hasUnder18 = (plan?.ageGroupDistribution?.age13to17 || 0) > 0;
    return {
      ...base,
      receivingCountryCode: plan?.targetPartnerCountries?.[0] || undefined,
      partnerCountryCodes: plan?.targetPartnerCountries || [],
      participantCount: totalPax || undefined,
      minParticipantAge: hasUnder18 ? 13 : 18,
      maxParticipantAge: 30,
      fewerOpportunitiesCount: plan?.fewerOpportunitiesCount,
      apvEnabled: (plan?.activityDistribution?.apvCount || 0) > 0,
    };
  }

  if (!isKa121 && sectorCode === 'SCH') {
    const firstAct = draft.schActivities?.[0];
    const totalPax = (draft.schActivities || []).reduce(
      (sum, a) => sum + (a.participantCount || 0),
      0,
    );
    return {
      ...base,
      receivingCountryCode: firstAct?.targetCountry || undefined,
      activityType: firstAct?.activityType,
      durationDays: firstAct?.durationDays,
      participantCount: totalPax || undefined,
      minParticipantAge:
        firstAct?.activityType && firstAct.activityType.includes('PUPIL')
          ? 15
          : firstAct?.activityType === 'SCHOOL_GROUP_MOBILITY'
            ? 15
            : undefined,
    };
  }

  if (!isKa121 && sectorCode === 'ADU') {
    const firstAct = draft.aduActivities?.[0];
    const totalPax = (draft.aduActivities || []).reduce(
      (sum, a) => sum + (a.participantCount || 0),
      0,
    );
    return {
      ...base,
      receivingCountryCode: firstAct?.targetCountry || undefined,
      activityType: firstAct?.activityType,
      durationDays: firstAct?.durationDays,
      participantCount: totalPax || undefined,
    };
  }

  // Default VET (KA121-VET / KA122-VET)
  const receiving =
    draft.activityDetails.hostCountry || draft.activityDetails.targetCountries?.[0] || undefined;
  return {
    ...base,
    receivingCountryCode: receiving,
    activityType: draft.activityDetails.activityType,
    durationDays: draft.activityDetails.standardDurationDays,
    participantCount: draft.activityDetails.totalParticipants,
    minParticipantAge: draft.activityDetails.accompanyingReason === 'UNDERAGE' ? 16 : 18,
  };
}
