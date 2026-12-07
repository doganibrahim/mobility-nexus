/**
 * ErasmusMobility - Core Calculation Engine & Algorithms
 */

import {
  ASSESSMENT_QUESTIONS,
  ERASMUS_COUNTRY_GROUP_RATES,
  ERASMUS_GRANT_RULES,
  ERASMUS_TRAVEL_DISTANCE_BANDS,
  ErasmusGrantGroup,
  ErasmusTravelDistanceBand,
  HOST_METRIC_CONFIG,
  OFFICIAL_VET_ACTIVITIES,
  VET_FIELDS,
} from './constants';
import {
  ActionCode,
  DecisionResult,
  Ka122EligibilityCheckItem,
  Ka122EligibilityResult,
  Ka122EligibilityState,
  Ka154ParticipationScope,
  MobilityDirection,
  MobilityGoal,
  ParticipantType,
  SectorCode,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES, resolveMobilityDirection } from './countries';

export interface AssessmentResult {
  score: number;
  totalQuestions: number;
  answeredCount: number;
  missingQuestions: number[];
  readinessText: string;
  readinessType: 'good' | 'warn' | 'bad';
  gap: number;
}

export interface HostScoreResult {
  score: number;
  label: string;
  level: 'good' | 'warn' | 'bad';
}

export interface DecisionEngineResult {
  score: number;
  action:
    | 'KA121-VET'
    | 'KA122-VET'
    | 'KA120-VET Erasmus Accreditation Recommended'
    | 'Akreditasyon durumu doğrulanmalı'
    | 'Accreditation status must be verified';
  readiness: string;
  level: 'good' | 'warn' | 'bad';
  rationale: string;
  validationErrors?: string[];
  isDataValid?: boolean;
}

export interface LearningOutcomesResult {
  technicalOutcome: string;
  transversalOutcome: string;
}

/**
 * Maps technical mobility goal keys (e.g. JOB_SHADOWING, VET_SHORT_TERM)
 * to clean, human-readable labels in Turkish or English.
 */
export function getHumanReadableMobilityGoal(
  goal: string | undefined,
  locale: 'tr' | 'en' = 'tr',
): string {
  if (!goal) return '—';

  const map: Record<string, { tr: string; en: string }> = {
    JOB_SHADOWING: {
      tr: 'İşbaşı Gözlem',
      en: 'Job Shadowing',
    },
    VET_SHORT_TERM: {
      tr: 'Kısa Dönemli Öğrenci Hareketliliği',
      en: 'Short-term Learner Mobility',
    },
    VET_LONG_TERM_PRO: {
      tr: 'ErasmusPro Uzun Dönemli Staj',
      en: 'ErasmusPro Long-term Mobility',
    },
    VET_GROUP_MOBILITY: {
      tr: 'Öğrenici Grup Hareketliliği',
      en: 'Group Mobility of VET Learners',
    },
    VET_SKILLS_COMPETITION: {
      tr: 'Mesleki Beceri Yarışmasına Katılım',
      en: 'Participation in VET Skills Competitions',
    },
    TEACHING_ASSIGNMENT: {
      tr: 'Öğretme veya Eğitim Görevi',
      en: 'Teaching or Training Assignment',
    },
    STAFF_COURSE_TRAINING: {
      tr: 'Kurslar ve Eğitimler',
      en: 'Courses and Training',
    },
    INVITED_EXPERT: {
      tr: 'Davetli Uzman',
      en: 'Invited Expert',
    },
    HOSTING_TEACHERS: {
      tr: 'Eğitimdeki Öğretmenleri Ağırlama',
      en: 'Hosting Teachers in Training',
    },
    PREPARATORY_VISIT: {
      tr: 'Hazırlık Ziyareti',
      en: 'Preparatory Visit',
    },
  };

  if (map[goal]) {
    return locale === 'tr' ? map[goal].tr : map[goal].en;
  }

  const official = OFFICIAL_VET_ACTIVITIES[goal];
  if (official) {
    return locale === 'tr' ? official.nameTr : official.nameEn;
  }

  return goal.replace(/_/g, ' ');
}

/**
 * Validates planned activity duration against official Erasmus+ rules
 */
export function validateActivityDuration(
  goal: string,
  days: number,
  locale: 'tr' | 'en' = 'tr',
): {
  isValid: boolean;
  minDays: number;
  maxDays: number;
  warning?: string;
  rule: string;
} {
  const config = OFFICIAL_VET_ACTIVITIES[goal];
  if (!config) {
    return {
      isValid: true,
      minDays: 1,
      maxDays: 365,
      rule: locale === 'en' ? 'Standard Erasmus+ rule' : 'Standart Erasmus+ kuralı',
    };
  }

  const { minDays, maxDays, ruleDescriptionTr, ruleDescriptionEn } = config;
  const activeRule = locale === 'en' ? ruleDescriptionEn : ruleDescriptionTr;

  if (days <= 0) {
    return {
      isValid: true,
      minDays,
      maxDays,
      rule: activeRule,
    };
  }

  if (days < minDays) {
    return {
      isValid: false,
      minDays,
      maxDays,
      warning:
        locale === 'en'
          ? `Selected duration (${days} days) is below the official Erasmus+ minimum duration (${minDays} days).`
          : `Seçilen süre (${days} gün), bu faaliyet için Erasmus+ asgari süresinden (${minDays} gün) düşüktür.`,
      rule: activeRule,
    };
  }

  if (days > maxDays) {
    return {
      isValid: false,
      minDays,
      maxDays,
      warning:
        locale === 'en'
          ? `Selected duration (${days} days) exceeds the official Erasmus+ maximum duration (${maxDays} days).`
          : `Seçilen süre (${days} gün), bu faaliyet için Erasmus+ azami süresini (${maxDays} gün) aşmaktadır.`,
      rule: activeRule,
    };
  }

  return {
    isValid: true,
    minDays,
    maxDays,
    rule: activeRule,
  };
}

/**
 * 1. Scores the 12-question competence assessment (1-5 scale)
 */
export function scoreAssessment(
  answers: Record<number, number>,
  targetScore = 80,
): AssessmentResult {
  const missingQuestions: number[] = [];
  let totalPoints = 0;
  let answeredCount = 0;

  ASSESSMENT_QUESTIONS.forEach((q) => {
    const val = answers[q.id];
    if (val && val >= 1 && val <= 5) {
      totalPoints += val;
      answeredCount++;
    } else {
      missingQuestions.push(q.id);
    }
  });

  if (missingQuestions.length > 0) {
    return {
      score: 0,
      totalQuestions: ASSESSMENT_QUESTIONS.length,
      answeredCount,
      missingQuestions,
      readinessText: `Eksik Sorular: ${missingQuestions.join(', ')} numaralı soruları yanıtlayın.`,
      readinessType: 'warn',
      gap: targetScore,
    };
  }

  const score = Math.round((totalPoints / (ASSESSMENT_QUESTIONS.length * 5)) * 100);
  const gap = Math.max(0, targetScore - score);

  let readinessText = '';
  let readinessType: 'good' | 'warn' | 'bad' = 'good';

  if (score >= 80) {
    readinessText = 'Strong readiness (Yüksek Hazırlık Seviyesi)';
    readinessType = 'good';
  } else if (score >= 65) {
    readinessText = 'Good readiness (Yeterli Seviye)';
    readinessType = 'good';
  } else if (score >= 50) {
    readinessText = 'Preparation recommended (Ön Hazırlık Önerilir)';
    readinessType = 'warn';
  } else {
    readinessText = 'Additional preparation strongly recommended (Kapsamlı Destek Gereklidir)';
    readinessType = 'bad';
  }

  return {
    score,
    totalQuestions: ASSESSMENT_QUESTIONS.length,
    answeredCount,
    missingQuestions: [],
    readinessText,
    readinessType,
    gap,
  };
}

/**
 * 2. Scores the Host Organization using 10 weighted metrics (h1-h10)
 */
export function scoreHost(metrics: Record<string, number>): HostScoreResult {
  let weightedSum = 0;

  HOST_METRIC_CONFIG.forEach((m) => {
    const val = Math.max(0, Math.min(100, metrics[m.id] ?? m.defaultVal));
    weightedSum += (val * m.weight) / 100;
  });

  const score = Math.round(weightedSum);

  let label = 'Weak match';
  let level: 'good' | 'warn' | 'bad' = 'bad';

  if (score >= 85) {
    label = 'Excellent host (Mükemmel Eşleşme)';
    level = 'good';
  } else if (score >= 70) {
    label = 'Suitable host (Uygun Kuruluş)';
    level = 'good';
  } else if (score >= 55) {
    label = 'Conditional shortlist (Şartlı Kısa Liste)';
    level = 'warn';
  } else {
    label = 'Weak match (Yetersiz Uyum)';
    level = 'bad';
  }

  return { score, label, level };
}

/**
 * KA122-VET Pre-Application Eligibility Gatekeeper
 * Evaluates accreditation, participant cap (30), project duration (6-18 months),
 * and past grants within 36 months (max 3).
 */
export function checkKa122Eligibility(
  params: Ka122EligibilityState,
  locale: 'tr' | 'en' = 'tr',
): Ka122EligibilityResult {
  const isEn = locale === 'en';
  const checks: Ka122EligibilityCheckItem[] = [];

  // Check 1: Accreditation status
  if (params.accredited === 'yes') {
    checks.push({
      id: 'accreditation',
      title: isEn ? 'Accreditation Status' : 'Akreditasyon Durumu',
      passed: false,
      status: 'recommend_ka121',
      message: isEn
        ? 'Your institution already holds Erasmus Accreditation (KA120). You cannot apply for KA122 calls; apply directly for KA121-VET annual grant allocation.'
        : 'Kurumunuz zaten Erasmus Akreditasyonuna (KA120) sahiptir. KA122 yarışmalı başvurusuna katılamaz; akreditasyon kapsamındaki yıllık bütçe tahsisatı için doğrudan KA121-VET başvurusunda bulunmalıdır.',
    });
  } else if (params.accredited === 'unknown') {
    checks.push({
      id: 'accreditation',
      title: isEn ? 'Accreditation Status' : 'Akreditasyon Durumu',
      passed: false,
      status: 'warning',
      message: isEn
        ? 'Your organization OID and KA120 accreditation status must be confirmed. Accredited institutions should apply for KA121 annual budget allocation.'
        : 'Kurumunuzun OID kaydı ve Erasmus Akreditasyon (KA120) durumu teyit edilmelidir. Akredite kurumlar KA122 yerine KA121 yıllık bütçe tahsisatına başvurmalıdır.',
    });
  } else {
    checks.push({
      id: 'accreditation',
      title: isEn ? 'Accreditation Status' : 'Akreditasyon Durumu',
      passed: true,
      status: 'eligible',
      message: isEn
        ? 'Your institution is non-accredited and fully eligible to apply for KA122 short-term mobility projects.'
        : 'Kurumunuz akredite değildir; KA122 kısa dönemli projeye başvuru hakkına sahiptir.',
    });
  }

  // Check 2: Participant count limit (max 30 for KA122)
  const count = params.participantCount || 0;
  if (count > 30) {
    checks.push({
      id: 'participant_limit',
      title: isEn ? 'Participant Cap (Max 30)' : 'Katılımcı Sınırı (Maks. 30)',
      passed: false,
      status: 'recommend_ka120',
      message: isEn
        ? `Planned headcount (${count} learners) exceeds the KA122 cap of 30. Groups over 30 require KA120 Accreditation or a consortium.`
        : `Planlanan katılımcı sayısı (${count} kişi), KA122 azami kotası olan 30 kişiyi aşmaktadır. 30 üzeri katılımcı için KA120 Akreditasyonu veya konsorsiyum ortaklığı gereklidir.`,
    });
  } else {
    checks.push({
      id: 'participant_limit',
      title: isEn ? 'Participant Cap (Max 30)' : 'Katılımcı Sınırı (Maks. 30)',
      passed: true,
      status: 'eligible',
      message: isEn
        ? `Planned headcount of ${count} participants complies with the KA122 maximum limit of 30.`
        : `Planlanan ${count} katılımcı, KA122 azami 30 kişi kuralına uygundur.`,
    });
  }

  // Check 3: Project duration (6 - 18 months for KA122)
  const duration = params.projectDurationMonths || 12;
  if (duration < 6 || duration > 18) {
    checks.push({
      id: 'project_duration',
      title: isEn ? 'Project Duration (6–18 Months)' : 'Proje Süresi (6–18 Ay)',
      passed: false,
      status: 'ineligible',
      message: isEn
        ? `Specified duration (${duration} months) violates guidelines. Official rules require KA122-VET projects to span between 6 and 18 months.`
        : `Belirtilen proje süresi (${duration} ay) kural dışıdır. Resmi Erasmus+ rehberine göre KA122-VET proje süresi 6 ile 18 ay arasında olmalıdır.`,
    });
  } else {
    checks.push({
      id: 'project_duration',
      title: isEn ? 'Project Duration (6–18 Months)' : 'Proje Süresi (6–18 Ay)',
      passed: true,
      status: 'eligible',
      message: isEn
        ? `Project duration (${duration} months) falls within the eligible 6 to 18-month range.`
        : `Proje süresi (${duration} ay), resmi 6 ila 18 ay uygunluk aralığındadır.`,
    });
  }

  // Check 4: Past grants in consecutive 5 call years (max 3 grants for KA122)
  const pastGrants = params.pastKa122GrantsCount || 0;
  if (pastGrants >= 3) {
    checks.push({
      id: 'past_grants',
      title: isEn ? 'Past Grants Limit (Max 3 in 5 Call Years)' : 'Önceki Hibe Sayısı (5 Ardışık Çağrı Yılında Maks. 3)',
      passed: false,
      status: 'recommend_ka120',
      message: isEn
        ? `Your institution reached the 3-grant cap (${pastGrants} grants) in 5 consecutive call years. A new KA122 call is ineligible; KA120 Accreditation is required.`
        : `Kurumunuz 5 ardışık çağrı yılı içinde azami 3 KA122 hibesi hakkına (${pastGrants} hibe) ulaşmıştır. Yeni KA122 başvurusu kural gereği elenir; doğrudan KA120 Akreditasyonu önerilir.`,
    });
  } else {
    checks.push({
      id: 'past_grants',
      title: isEn ? 'Past Grants Limit (Max 3 in 5 Call Years)' : 'Önceki Hibe Sayısı (5 Ardışık Çağrı Yılında Maks. 3)',
      passed: true,
      status: 'eligible',
      message: isEn
        ? `Grants in the past 5 consecutive call years (${pastGrants}) comply with the quota of 3.`
        : `5 ardışık çağrı yılı içindeki hibe sayısı (${pastGrants}), kural gereği 3 hakkı doldurmamıştır.`,
    });
  }

  // Check 5: Mobility Strategy
  if (params.mobilityStrategy === 'regular_annual') {
    checks.push({
      id: 'strategy',
      title: isEn ? 'Mobility Strategy' : 'Hareketlilik Stratejisi',
      passed: true,
      status: 'recommend_ka120',
      message: isEn
        ? 'Your institution aims for sustainable annual mobilities. KA120 Erasmus Accreditation is strongly recommended over ad-hoc KA122 calls.'
        : 'Kurumunuz her yıl düzenli ve sürdürülebilir bir bütçe tahsisatıyla hareketlilik hedeflemektedir. Tek seferlik KA122 yerine KA120 Erasmus Akreditasyonu tavsiye edilir.',
    });
  } else {
    checks.push({
      id: 'strategy',
      title: isEn ? 'Mobility Strategy' : 'Hareketlilik Stratejisi',
      passed: true,
      status: 'eligible',
      message: isEn
        ? 'A short-term, specific-need project approach is well suited for KA122.'
        : 'Kısa dönemli ve somut ihtiyaç odaklı proje yaklaşımı KA122 ile uyumludur.',
    });
  }

  // Determine overall recommendation
  if (params.accredited === 'yes') {
    return {
      isEligibleForKa122: false,
      recommendedPathway: 'KA121-VET',
      summaryTitle: isEn ? 'KA121-VET Pathway Recommended' : 'KA121-VET Başvuru Yolu Önerilir',
      summaryMessage: isEn
        ? 'Because your school is accredited, you must submit KA121 for annual budget allocation rather than participating in competitive KA122 calls.'
        : 'Kurumunuz akredite olduğundan KA122 yarışmalı teklif çağrısına katılamaz; akredite kurumlara yönelik yıllık bütçe tahsisatı için KA121 başvuru yolunu kullanmalıdır.',
      checks,
    };
  }

  const hasKa120Drivers =
    params.mobilityStrategy === 'regular_annual' ||
    pastGrants >= 3 ||
    count > 30;

  if (hasKa120Drivers) {
    return {
      isEligibleForKa122: false,
      recommendedPathway: 'KA120-VET',
      summaryTitle: isEn ? 'KA120-VET Erasmus Accreditation Recommended' : 'KA120-VET Erasmus Akreditasyonu Önerilir',
      summaryMessage: isEn
        ? 'Due to annual mobility vision, participant cohort cap, or the 3-grant quota in 5 call years, KA120-VET Accreditation is the recommended route.'
        : 'Yıllık düzenli hareketlilik vizyonu, katılımcı sayısı kotası veya 5 ardışık çağrı yılı hibe kotası (maks. 3 hibe) nedeniyle kurumunuz için en stratejik yol KA120-VET Akreditasyonudur.',
      checks,
    };
  }

  const hasIneligible = checks.some((c) => c.status === 'ineligible');
  if (hasIneligible) {
    return {
      isEligibleForKa122: false,
      recommendedPathway: 'NEEDS_VERIFICATION',
      summaryTitle: isEn ? 'Eligibility Criteria Must Be Corrected' : 'Uygunluk Kriteri Düzeltilmeli',
      summaryMessage: isEn
        ? 'Project duration or fundamental criteria conflict with official Erasmus+ regulations.'
        : 'Proje süresi veya temel kriterlerde Erasmus+ kurallarına aykırı parametreler bulunmaktadır.',
      checks,
    };
  }

  if (params.accredited === 'unknown') {
    return {
      isEligibleForKa122: false,
      recommendedPathway: 'NEEDS_VERIFICATION',
      summaryTitle: isEn ? 'Awaiting Accreditation Confirmation (Conditional)' : 'Akreditasyon Teyidi Bekleniyor (Şartlı Uygunluk)',
      summaryMessage: isEn
        ? 'Your OID registration and KA120 accreditation status must be formally verified. If non-accredited, KA122 is eligible; if accredited, apply for KA121.'
        : 'Kurumunuzun OID kaydı ve Erasmus Akreditasyon (KA120) durumu resmi olarak doğrulanmalıdır. Kurumunuz akredite değilse KA122 başvurusuna uygundur; akredite ise KA121 yıllık hibe tahsisatına başvurmalıdır.',
      checks,
    };
  }

  return {
    isEligibleForKa122: true,
    recommendedPathway: 'KA122-VET',
    summaryTitle: isEn ? 'Fully Eligible for KA122-VET' : 'KA122-VET İçin Tam Uygunluk Sağlandı',
    summaryMessage: isEn
      ? 'Your institution successfully fulfills all KA122-VET preliminary eligibility checks.'
      : 'Kurumunuz tüm KA122-VET uygunluk kontrollerini başarıyla geçmiştir.',
    checks,
  };
}

/**
 * 3. 8-Factor Decision Engine (KA121 vs KA122 vs KA120)
 */
export function makeDecision(params: {
  accredited: 'yes' | 'no' | 'unknown';
  institutionNeed: string;
  erasmusPlan: string;
  escoTerm: string;
  iscedCode: string;
  language: number;
  competenceScore: number | null;
  targetScore: number;
  hostScore: number | null;
  // Optional Eligibility Gatekeeper & Planning Parameters
  participantCount?: number;
  accompanyingPersonsCount?: number;
  startDate?: string;
  endDate?: string;
  mobilityGoal?: string;
  locale?: 'tr' | 'en';
  projectDurationMonths?: number;
  pastKa122GrantsCount?: number;
  mobilityStrategy?: 'ad_hoc' | 'regular_annual';
}): DecisionEngineResult {
  const isEn = params.locale === 'en';
  const validationErrors: string[] = [];

  // Gatekeeper Check 1: Participant Count
  if (params.participantCount !== undefined && params.participantCount <= 0) {
    validationErrors.push(
      isEn
        ? 'Participant count must be at least 1 person.'
        : 'Katılımcı sayısı en az 1 kişi olmalıdır.'
    );
  }

  // Gatekeeper Check 2: Accompanying Persons Count
  if (
    params.accompanyingPersonsCount !== undefined &&
    params.accompanyingPersonsCount < 0
  ) {
    validationErrors.push(
      isEn
        ? 'Accompanying persons count cannot be negative.'
        : 'Refakat eden kişi sayısı negatif olamaz (yoksa 0 giriniz).'
    );
  }

  // Gatekeeper Check 3: Date Chronology
  if (params.startDate && params.endDate) {
    const start = new Date(params.startDate).getTime();
    const end = new Date(params.endDate).getTime();
    if (end < start) {
      validationErrors.push(
        isEn
          ? `End date (${params.endDate}) cannot be earlier than start date (${params.startDate}).`
          : `Planlanan bitiş tarihi (${params.endDate}), başlangıç tarihinden (${params.startDate}) önce olamaz.`
      );
    }
  }

  // If critical validation fails, suspend evaluation and return invalid state
  if (validationErrors.length > 0) {
    return {
      score: 0,
      action: params.accredited === 'yes' ? 'KA121-VET' : 'KA122-VET',
      readiness: isEn
        ? 'Invalid Plan Data (Correction Required)'
        : 'Geçersiz Veri (Düzeltme Gerekli)',
      level: 'bad',
      rationale: isEn
        ? `Evaluation suspended due to invalid planning parameters: ${validationErrors.join(' • ')}`
        : `Planlama parametrelerindeki kural ihlalleri nedeniyle değerlendirme durduruldu: ${validationErrors.join(' • ')}`,
      validationErrors,
      isDataValid: false,
    };
  }

  const compScore = params.competenceScore ?? 65;
  const hScore = params.hostScore ?? 70;

  const needScore = params.institutionNeed.trim().length > 10 ? 85 : 55;
  const escoScore = params.escoTerm.trim() ? 90 : 40;
  const iscedScore = params.iscedCode.trim() ? 95 : 40;
  const langScore = Math.max(0, Math.min(100, params.language || 60));
  const inclusionScore = 75;
  const alignmentScore = params.erasmusPlan.trim()
    ? 90
    : params.accredited === 'no'
      ? 75
      : 45;

  const gap = Math.max(0, (params.targetScore || 80) - compScore);
  const gapPriority = Math.min(100, 50 + gap * 2);

  // 8 weighted criteria
  const score = Math.round(
    gapPriority * 0.25 +
      needScore * 0.2 +
      escoScore * 0.15 +
      iscedScore * 0.1 +
      hScore * 0.15 +
      langScore * 0.05 +
      inclusionScore * 0.05 +
      alignmentScore * 0.05,
  );

  let action:
    | 'KA121-VET'
    | 'KA122-VET'
    | 'KA120-VET Erasmus Accreditation Recommended'
    | 'Akreditasyon durumu doğrulanmalı'
    | 'Accreditation status must be verified' = isEn
    ? 'Accreditation status must be verified'
    : 'Akreditasyon durumu doğrulanmalı';

  let rationale = '';

  if (params.accredited === 'yes') {
    action = 'KA121-VET';
    rationale = isEn
      ? 'In accredited schools, mobility must align with active Erasmus Plan objectives and be executed under KA121 annual budget allocation.'
      : 'Akredite okulda faaliyet mevcut Erasmus Plan hedeflerine bağlanmalı ve yıllık tahsisat (KA121) kapsamında yürütülmelidir.';
  } else if (params.accredited === 'unknown') {
    action = isEn
      ? 'Accreditation status must be verified'
      : 'Akreditasyon durumu doğrulanmalı';
    rationale = isEn
      ? 'The organization OID and Erasmus Accreditation status must be verified with the National Agency.'
      : 'Kurumun OID ve Erasmus Akreditasyon durumu Ulusal Ajans nezdinde teyit edilmelidir.';
  } else {
    // accredited === 'no'
    const wantsRegular = params.mobilityStrategy === 'regular_annual';
    const hitCap = (params.pastKa122GrantsCount ?? 0) >= 3;
    const overParticipants = (params.participantCount ?? 0) > 30;

    if (wantsRegular || hitCap || overParticipants) {
      action = 'KA120-VET Erasmus Accreditation Recommended';
      rationale = isEn
        ? 'Because of your recurring annual mobility plans, large participant cohort (>30), or reaching the 3-grant cap in 5 call years, KA120-VET Accreditation is strongly recommended over a single KA122.'
        : 'Kurumun düzenli/yıllık hareketlilik planı, 30 kişiyi aşan katılımcı talebi veya 5 ardışık çağrı yılındaki KA122 hibe kotasını doldurması nedeniyle, tek seferlik KA122 yerine kurumsal KA120-VET Erasmus Akreditasyonuna başvurması şiddetle tavsiye edilir.';
    } else {
      action = 'KA122-VET';
      rationale = isEn
        ? 'In eligible non-accredited VET schools, a clear need/challenge → objective → activity → impact measurement chain must be established for KA122.'
        : 'Akreditasyonu olmayan uygun VET kuruluşunda KA122 için ihtiyaç/challenge → hedef → faaliyet → etki ölçüm zinciri kurulmalıdır.';
    }
  }

  let readiness = 'Further preparation / needs review';
  let level: 'good' | 'warn' | 'bad' = 'bad';

  if (score >= 85) {
    readiness = 'Strongly Recommended (Kesinlikle Önerilir)';
    level = 'good';
  } else if (score >= 70) {
    readiness = 'Recommended (Önerilir)';
    level = 'good';
  } else if (score >= 55) {
    readiness = 'Recommended with Preparation (Ön Hazırlık ile Önerilir)';
    level = 'warn';
  } else if (score >= 40) {
    readiness = 'Preparation Before Mobility (Mobilite Öncesi Gelişim Gerektirir)';
    level = 'warn';
  }

  return {
    score,
    action,
    readiness,
    level,
    rationale,
    isDataValid: true,
    validationErrors: [],
  };
}

/**
 * 4. Generates Role-Based Learning Outcomes
 */
export function generateOutcomes(
  participantType: ParticipantType,
  primaryGap: string,
  escoTerm: string,
  locale: 'tr' | 'en' = 'tr',
): LearningOutcomesResult {
  const isEn = locale === 'en';
  const defaultGap = isEn ? 'targeted vocational competence' : 'belirlenen mesleki yetkinlik';
  const gap = primaryGap.trim() || escoTerm.trim() || defaultGap;

  let technicalOutcome = '';
  if (participantType === 'teacher' || participantType === 'staff') {
    technicalOutcome = isEn
      ? `By the end of the mobility, the technical educator will directly observe contemporary European best practices and industrial standards in ${gap}, integrate at least two innovative pedagogical/technical methods into their vocational workshop, and disseminate outcomes in an institutional peer workshop.`
      : `Mobilite sonunda teknik eğitici; ${gap} alanındaki güncel Avrupa iyi uygulamalarını ve endüstri standartlarını doğrudan gözlemleyebilecek, edindiği en az iki yenilikçi pedagojik/teknik yöntemi okulundaki atölye/laboratuvar ortamına entegre edebilecek ve sonuçları meslektaşlarıyla kurumsal yaygınlaştırma çalıştayında paylaşabilecektir.`;
  } else if (participantType === 'incoming') {
    technicalOutcome = isEn
      ? `During the activity, the invited expert / educator will transfer advanced European know-how and industrial standards in ${gap} directly to host teachers and students, co-creating enriched learning materials.`
      : `Faaliyet süresince kuruma gelen uzman / eğitici; ${gap} alanındaki ileri Avrupa bilgi birikimini ve endüstriyel standartları ev sahibi okulun öğretmen ve öğrencilerine doğrudan aktaracak, yerel müfredatı zenginleştirecek ortak eğitim materyalleri geliştirecektir.`;
  } else if (participantType === 'project_team') {
    technicalOutcome = isEn
      ? `Upon completion of the preparatory visit, the project team will finalize the ${gap}-focused Learning Agreement with the host partner, audit workplace safety, mentoring, and logistics arrangements on-site, and confirm quality commitments.`
      : `Hazırlık ziyareti sonunda proje ekibi; ev sahibi kurumla ${gap} odaklı pratik öğrenme anlaşmasını (Learning Agreement) detaylandıracak, katılımcıların işyeri güvenliği, mentorluk ve lojistik düzenlemelerini yerinde denetleyerek kalite taahhütlerini kesinleştirecektir.`;
  } else {
    // student / learner
    technicalOutcome = isEn
      ? `By the end of the mobility, the VET learner will execute authentic workplace tasks in ${gap} under host mentor supervision adhering to OHS standards, present a tangible product/portfolio demonstrating practical competence, and validate achievements via Europass Mobility.`
      : `Mobilite sonunda meslek lisesi öğrencisi; ${gap} ile ilgili tanımlanmış gerçek iş görevlerini ev sahibi kurumdaki mentor gözetiminde iş sağlığı ve güvenliği kurallarına uygun biçimde icra edebilecek, edindiği pratik becerileri kanıtlayan somut bir iş/ürün çıktısı sunabilecek ve kazanımlarını Europass Hareketlilik Belgesi ile belgelendirecektir.`;
  }

  const transversalOutcome = isEn
    ? 'The participant will cultivate Occupational Health and Safety (OHS) standards, intercultural teamwork, vocational English communication, digital tools, green sustainability practices, and adaptive resilience in an authentic European working environment.'
    : 'Katılımcı; İş Sağlığı ve Güvenliği (İSG) kurallarını, çok kültürlü takım çalışmasını, mesleki yabancı dil terminolojisini, dijital iş araçlarını, yeşil/çevresel sürdürülebilirlik uygulamalarını ve kültürlerarası adaptasyon yetkinliğini gerçek bir Avrupa çalışma ortamında geliştirecektir.';

  return { technicalOutcome, transversalOutcome };
}

/**
 * 5. Calculates Organisation Profile Completeness (0-100)
 */
export function calculateReadinessScore(state: {
  schoolName: string;
  city: string;
  oid: string;
  accredited: string;
  erasmusPlan: string;
  institutionNeed: string;
}): { score: number; passed: boolean } {
  let score = 0;
  if (state.schoolName && state.schoolName.trim().length > 3) score += 20;
  if (state.city && state.city.trim().length > 1) score += 10;
  if (state.oid && /^E10[0-9]{5,7}$/.test(state.oid.trim())) score += 20;
  if (state.accredited && state.accredited !== 'unknown') score += 15;
  if (state.institutionNeed && state.institutionNeed.trim().length > 15) score += 20;
  if (state.erasmusPlan && state.erasmusPlan.trim().length > 15) score += 15;

  return { score: Math.min(100, score), passed: score >= 70 };
}

// ==============================================================================
// 6. Multi-Sector Erasmus+ Grant & Budget Calculator Engine (PKG-EXP-28)
// ==============================================================================

export interface TravelGrantCalculationResult {
  band: ErasmusTravelDistanceBand;
  perParticipantEur: number;
  totalEur: number;
  isGreenTravel: boolean;
  extraTravelDays: number;
}

export interface StaffCourseFeeCalculationResult {
  dailyRateEur: number;
  billableDaysPerParticipant: number;
  cappedByPerParticipantLimit: boolean;
  perParticipantEur: number;
  totalEur: number;
  totalProjectCourseDays: number;
  exceedsProject20DayWarning: boolean;
}

export interface MultiSectorGrantBudgetInput {
  actionCode: ActionCode;
  sendingCountryCode?: string;
  receivingCountryCode?: string;
  participantCount: number;
  accompanyingPersonsCount?: number;
  participantRole?: 'STAFF' | 'LEARNER' | 'PUPIL' | 'YOUTH' | 'YOUTH_WORKER' | 'HED_STUDENT';
  isGroupMobility?: boolean;
  durationDays?: number;
  durationMonths?: number;
  distanceBand?: ErasmusTravelDistanceBand;
  distanceKm?: number;
  isGreenTravel?: boolean;
  greenTravelExtraDays?: number;
  fewerOpportunitiesCount?: number;
  /** SCH / ADU / VET Staff Courses */
  isStaffCourse?: boolean;
  courseFeeDaysPerParticipant?: number;
  /** YOU (KA151 / KA152 / KA153) */
  apvEnabled?: boolean;
  apvParticipantsCount?: number;
  visaAndExceptionalCostsEur?: number;
  /** KA154-YOU */
  ka154Scope?: Ka154ParticipationScope;
  ka154HasPhysicalMobility?: boolean;
  ka154PhysicalEventParticipants?: number;
  ka154CoachingDays?: number;
  /** KA131-HED */
  ka131TraineeshipMode?: 'LONG_TERM_SMP' | 'SHORT_TERM_DOCTORAL' | 'BLENDED_BIP';
  includeHedTraineeshipTopUp?: boolean;
}

export interface MultiSectorGrantBreakdown {
  individualSupportEur: number;
  traineeshipTopUpEur: number;
  travelSupportEur: number;
  organisationalSupportEur: number;
  courseFeesEur: number;
  inclusionSupportEur: number;
  apvSupportEur: number;
  visaAndExceptionalEur: number;
  coachingSupportEur: number;
  projectManagementEur: number;
}

export interface MultiSectorGrantBudgetResult {
  actionCode: ActionCode;
  sectorCode: SectorCode;
  sendingCountryCode: string;
  receivingCountryCode: string;
  mobilityDirection: MobilityDirection;
  countryGroup: ErasmusGrantGroup;
  countryGroupLabelTr: string;
  countryGroupLabelEn: string;
  travelBand: ErasmusTravelDistanceBand;
  isGreenTravel: boolean;
  greenTravelExtraDays: number;
  breakdown: MultiSectorGrantBreakdown;
  grandTotalEur: number;
  exceedsActionCeiling: boolean;
  ceilingEur: number | null;
  warningsTr: string[];
  warningsEn: string[];
}

function deriveBudgetSector(actionCode: ActionCode): SectorCode {
  if (actionCode.endsWith('-SCH')) return 'SCH';
  if (actionCode.endsWith('-ADU')) return 'ADU';
  if (actionCode.endsWith('-YOU')) return 'YOU';
  if (actionCode.endsWith('-HED')) return 'HED';
  return 'VET';
}

/**
 * Resolves the official Erasmus+ living-cost country group (1, 2, or 3)
 * for any destination/hosting country code.
 */
export function getCountryGrantGroup(countryCode?: string | null): ErasmusGrantGroup {
  const normalized = (countryCode || '').trim().toUpperCase();
  const found = ERASMUS_COUNTRIES.find((c) => c.code === normalized);
  return found ? found.grantGroup : 2;
}

/**
 * Resolves one of the 7 official Erasmus+ distance bands from explicit band,
 * exact km distance, or bidirectional sending/receiving country heuristic.
 */
export function resolveTravelDistanceBand(params: {
  distanceBand?: ErasmusTravelDistanceBand;
  distanceKm?: number;
  sendingCountryCode?: string;
  receivingCountryCode?: string;
}): ErasmusTravelDistanceBand {
  if (params.distanceBand && ERASMUS_TRAVEL_DISTANCE_BANDS[params.distanceBand]) {
    return params.distanceBand;
  }

  if (typeof params.distanceKm === 'number' && Number.isFinite(params.distanceKm)) {
    const km = Math.max(0, params.distanceKm);
    if (km < 100) return 'BAND_10_99';
    if (km < 500) return 'BAND_100_499';
    if (km < 2000) return 'BAND_500_1999';
    if (km < 3000) return 'BAND_2000_2999';
    if (km < 4000) return 'BAND_3000_3999';
    if (km < 8000) return 'BAND_4000_7999';
    return 'BAND_8000_PLUS';
  }

  const sending = (params.sendingCountryCode || 'TR').trim().toUpperCase();
  const receiving = (params.receivingCountryCode || '').trim().toUpperCase();
  if (!receiving || sending === receiving) {
    return 'BAND_10_99';
  }

  // Far-west / Nordic routes from TR typically fall in 2000-2999 km
  const longRangeFromTr = new Set(['PT', 'IE', 'ES', 'IS', 'NO', 'SE', 'FI', 'UK']);
  const neighboringToTr = new Set(['BG', 'GR', 'CY', 'MK', 'RO']);
  if (sending === 'TR' || receiving === 'TR') {
    const other = sending === 'TR' ? receiving : sending;
    if (longRangeFromTr.has(other)) return 'BAND_2000_2999';
    if (neighboringToTr.has(other)) return 'BAND_100_499';
    return 'BAND_500_1999';
  }

  return 'BAND_500_1999';
}

/**
 * Calculates travel grant for standard or Green Travel across all 7 official distance bands.
 */
export function calculateTravelGrant(params: {
  participantCount: number;
  distanceBand?: ErasmusTravelDistanceBand;
  distanceKm?: number;
  sendingCountryCode?: string;
  receivingCountryCode?: string;
  isGreenTravel?: boolean;
  greenTravelExtraDays?: number;
  nationalWithoutTravel?: boolean;
}): TravelGrantCalculationResult {
  const count = Math.max(0, Math.floor(params.participantCount || 0));
  const band = resolveTravelDistanceBand(params);
  const cfg = ERASMUS_TRAVEL_DISTANCE_BANDS[band];

  if (params.nationalWithoutTravel || count === 0) {
    return {
      band,
      perParticipantEur: 0,
      totalEur: 0,
      isGreenTravel: false,
      extraTravelDays: 0,
    };
  }

  const effectiveGreen = Boolean(params.isGreenTravel && cfg.greenSupported);
  const perParticipantEur = effectiveGreen ? cfg.greenEur : cfg.standardEur;
  const extraTravelDays = effectiveGreen
    ? Math.max(
        0,
        Math.min(
          ERASMUS_GRANT_RULES.maxGreenTravelExtraDays,
          typeof params.greenTravelExtraDays === 'number' ? params.greenTravelExtraDays : 2,
        ),
      )
    : 0;

  return {
    band,
    perParticipantEur,
    totalEur: perParticipantEur * count,
    isGreenTravel: effectiveGreen,
    extraTravelDays,
  };
}

/**
 * Computes tiered daily individual support (100% for days 1-14, 70% from day 15 onwards).
 */
function calculateTieredDailySupportEur(dailyRateEur: number, fundedDays: number): number {
  const safeDays = Math.max(0, Math.floor(fundedDays));
  if (safeDays === 0) return 0;
  const fullRateDays = Math.min(safeDays, ERASMUS_GRANT_RULES.day15ThresholdDays);
  const reducedDays = Math.max(0, safeDays - ERASMUS_GRANT_RULES.day15ThresholdDays);
  return Math.round(
    fullRateDays * dailyRateEur +
      reducedDays * dailyRateEur * ERASMUS_GRANT_RULES.day15ReductionFactor,
  );
}

/**
 * Calculates KA122/KA121-SCH, ADU & VET Staff Course Fee grant using official Erasmus+ caps:
 * 80 EUR/day, max 10 billable days (800 EUR) per participant, warning if project total > 20 days.
 */
export function calculateStaffCourseFeeGrant(params: {
  participantCount: number;
  courseDaysPerParticipant: number;
}): StaffCourseFeeCalculationResult {
  const pax = Math.max(0, Math.floor(params.participantCount || 0));
  const requestedDays = Math.max(0, Math.floor(params.courseDaysPerParticipant || 0));
  const billableDaysPerParticipant = Math.min(
    requestedDays,
    ERASMUS_GRANT_RULES.staffCourseFeeMaxDaysPerParticipant,
  );
  const dailyRateEur = ERASMUS_GRANT_RULES.staffCourseFeeDailyEur;
  const perParticipantEur = Math.min(
    billableDaysPerParticipant * dailyRateEur,
    ERASMUS_GRANT_RULES.staffCourseFeeMaxEurPerParticipant,
  );
  const totalProjectCourseDays = billableDaysPerParticipant * pax;

  return {
    dailyRateEur,
    billableDaysPerParticipant,
    cappedByPerParticipantLimit:
      requestedDays > ERASMUS_GRANT_RULES.staffCourseFeeMaxDaysPerParticipant,
    perParticipantEur,
    totalEur: perParticipantEur * pax,
    totalProjectCourseDays,
    exceedsProject20DayWarning:
      totalProjectCourseDays > ERASMUS_GRANT_RULES.staffCourseFeeProjectWarningDays,
  };
}

/**
 * Central Multi-Sector Erasmus+ Grant & Budget Calculator (PKG-EXP-28).
 * Supports all 11 official KA1 actions with destination country group rates,
 * Green Travel bands, HED traineeship top-ups, YOU APV/visa/inclusion, and SCH/ADU course caps.
 */
export function calculateMultiSectorGrantBudget(
  input: MultiSectorGrantBudgetInput,
): MultiSectorGrantBudgetResult {
  const actionCode = input.actionCode;
  const sectorCode = deriveBudgetSector(actionCode);
  const sendingCountryCode = (input.sendingCountryCode || 'TR').trim().toUpperCase() || 'TR';
  const receivingCountryCode =
    (input.receivingCountryCode ||
      (actionCode === 'KA154-YOU' && input.ka154Scope !== 'INTERNATIONAL'
        ? sendingCountryCode
        : 'DE'))
      .trim()
      .toUpperCase();

  const mobilityDirection = resolveMobilityDirection(
    sendingCountryCode,
    receivingCountryCode,
  );
  const countryGroup = getCountryGrantGroup(receivingCountryCode);
  const groupRates = ERASMUS_COUNTRY_GROUP_RATES[countryGroup];

  const pax = Math.max(0, Math.floor(input.participantCount || 0));
  const accompanying = Math.max(0, Math.floor(input.accompanyingPersonsCount || 0));
  const totalTravellers = pax + accompanying;
  const inclusionPax = Math.max(0, Math.floor(input.fewerOpportunitiesCount || 0));

  const warningsTr: string[] = [];
  const warningsEn: string[] = [];

  const breakdown: MultiSectorGrantBreakdown = {
    individualSupportEur: 0,
    traineeshipTopUpEur: 0,
    travelSupportEur: 0,
    organisationalSupportEur: 0,
    courseFeesEur: 0,
    inclusionSupportEur: 0,
    apvSupportEur: 0,
    visaAndExceptionalEur: 0,
    coachingSupportEur: 0,
    projectManagementEur: 0,
  };

  let ceilingEur: number | null = null;

  // Determine travel grant (national KA154 without physical cross-border mobility = 0 travel)
  const isKa154NationalNoTravel =
    actionCode === 'KA154-YOU' &&
    (input.ka154Scope !== 'INTERNATIONAL' || !input.ka154HasPhysicalMobility);

  const travelTravellersCount =
    actionCode === 'KA154-YOU'
      ? input.ka154HasPhysicalMobility
        ? Math.max(0, Math.floor(input.ka154PhysicalEventParticipants || pax))
        : 0
      : totalTravellers;

  const travelCalc = calculateTravelGrant({
    participantCount: travelTravellersCount,
    distanceBand: input.distanceBand,
    distanceKm: input.distanceKm,
    sendingCountryCode,
    receivingCountryCode,
    isGreenTravel: input.isGreenTravel,
    greenTravelExtraDays: input.greenTravelExtraDays,
    nationalWithoutTravel: isKa154NationalNoTravel,
  });

  if (input.isGreenTravel && !travelCalc.isGreenTravel && !isKa154NationalNoTravel) {
    warningsTr.push(
      '4000 km ve üzeri uzun mesafe bantlarında standart hava yolu oranı uygulanır; ek yeşil seyahat katsayısı bulunmaz.',
    );
    warningsEn.push(
      'For distance bands of 4000 km or above, standard air rates apply without a separate Green Travel multiplier.',
    );
  }

  breakdown.travelSupportEur = travelCalc.totalEur;

  // ============================================================================
  // BRANCH A: KA121 / KA122 — VET, SCH, ADU
  // ============================================================================
  if (sectorCode === 'VET' || sectorCode === 'SCH' || sectorCode === 'ADU') {
    const activityDays = Math.max(0, Math.floor(input.durationDays ?? 7));
    const totalFundedDays = activityDays + travelCalc.extraTravelDays;
    const isStaff =
      input.participantRole === 'STAFF' || Boolean(input.isStaffCourse);

    const participantDailyRate =
      sectorCode === 'VET'
        ? isStaff
          ? groupRates.vetStaffDailyEur
          : groupRates.vetLearnerDailyEur
        : sectorCode === 'SCH'
          ? isStaff
            ? groupRates.schStaffDailyEur
            : groupRates.schPupilDailyEur
          : isStaff
            ? groupRates.aduStaffDailyEur
            : groupRates.aduLearnerDailyEur;

    const accompanyingDailyRate =
      sectorCode === 'VET'
        ? groupRates.vetStaffDailyEur
        : sectorCode === 'SCH'
          ? groupRates.schStaffDailyEur
          : groupRates.aduStaffDailyEur;

    const paxIndEur =
      calculateTieredDailySupportEur(participantDailyRate, totalFundedDays) * pax;
    const accIndEur =
      calculateTieredDailySupportEur(accompanyingDailyRate, totalFundedDays) * accompanying;
    breakdown.individualSupportEur = paxIndEur + accIndEur;

    const orgUnitEur = input.isGroupMobility
      ? ERASMUS_GRANT_RULES.groupMobilityOrgSupportPerParticipantEur
      : ERASMUS_GRANT_RULES.standardOrgSupportPerParticipantEur;
    breakdown.organisationalSupportEur = orgUnitEur * pax;

    breakdown.inclusionSupportEur =
      inclusionPax * ERASMUS_GRANT_RULES.inclusionOrgSupportPerParticipantEur;

    if (input.isStaffCourse) {
      const courseCalc = calculateStaffCourseFeeGrant({
        participantCount: pax,
        courseDaysPerParticipant: input.courseFeeDaysPerParticipant ?? activityDays,
      });
      breakdown.courseFeesEur = courseCalc.totalEur;
      if (courseCalc.cappedByPerParticipantLimit) {
        warningsTr.push(
          `Personel kurs ücreti kişi başı en fazla ${ERASMUS_GRANT_RULES.staffCourseFeeMaxDaysPerParticipant} gün (${ERASMUS_GRANT_RULES.staffCourseFeeMaxEurPerParticipant} EUR) ile sınırlandırılmıştır.`,
        );
        warningsEn.push(
          `Staff course fees are capped at ${ERASMUS_GRANT_RULES.staffCourseFeeMaxDaysPerParticipant} days (${ERASMUS_GRANT_RULES.staffCourseFeeMaxEurPerParticipant} EUR) per participant.`,
        );
      }
      if (courseCalc.exceedsProject20DayWarning) {
        warningsTr.push(
          `Toplam kurs ücreti gün sayısı (${courseCalc.totalProjectCourseDays} gün) proje bazlı 20 gün eşiğine yaklaşmakta/aşmaktadır; Ulusal Ajans bütçe sınırını kontrol ediniz.`,
        );
        warningsEn.push(
          `Total billable course fee days (${courseCalc.totalProjectCourseDays} days) exceed the 20-day project advisory threshold.`,
        );
      }
    }

    if (typeof input.visaAndExceptionalCostsEur === 'number' && input.visaAndExceptionalCostsEur > 0) {
      breakdown.visaAndExceptionalEur = Math.round(input.visaAndExceptionalCostsEur);
    }
  }

  // ============================================================================
  // BRANCH B: KA131-HED (Higher Education Traineeships — SMP, Doctoral, BIP)
  // ============================================================================
  else if (actionCode === 'KA131-HED') {
    const mode = input.ka131TraineeshipMode || 'LONG_TERM_SMP';

    if (mode === 'LONG_TERM_SMP') {
      const months = Math.max(
        0,
        typeof input.durationMonths === 'number'
          ? input.durationMonths
          : typeof input.durationDays === 'number'
            ? Number((input.durationDays / 30).toFixed(2))
            : 3,
      );
      breakdown.individualSupportEur = Math.round(
        months * groupRates.hedSmpMonthlyBaseEur * pax,
      );

      if (input.includeHedTraineeshipTopUp !== false) {
        breakdown.traineeshipTopUpEur = Math.round(
          months * ERASMUS_GRANT_RULES.hedTraineeshipTopUpMonthlyEur * pax,
        );
      }

      breakdown.inclusionSupportEur = Math.round(
        months * ERASMUS_GRANT_RULES.hedFewerOpportunitiesTopUpMonthlyEur * inclusionPax,
      );
    } else {
      // SHORT_TERM_DOCTORAL or BLENDED_BIP (5–30 days)
      const days = Math.max(0, Math.floor(input.durationDays ?? 10));
      const d1 = Math.min(days, 14);
      const d2 = Math.max(0, days - 14);
      const perPaxInd =
        d1 * ERASMUS_GRANT_RULES.hedShortTermDailyDays1To14Eur +
        d2 * ERASMUS_GRANT_RULES.hedShortTermDailyDays15To30Eur;
      breakdown.individualSupportEur = perPaxInd * pax;

      const shortInclusionRate =
        days >= 15
          ? ERASMUS_GRANT_RULES.hedShortTermInclusion15To30Eur
          : ERASMUS_GRANT_RULES.hedShortTermInclusion5To14Eur;
      breakdown.inclusionSupportEur = shortInclusionRate * inclusionPax;
    }

    if (typeof input.visaAndExceptionalCostsEur === 'number' && input.visaAndExceptionalCostsEur > 0) {
      breakdown.visaAndExceptionalEur = Math.round(input.visaAndExceptionalCostsEur);
    }
  }

  // ============================================================================
  // BRANCH C: KA154-YOU (Youth Participation Activities)
  // ============================================================================
  else if (actionCode === 'KA154-YOU') {
    ceilingEur = ERASMUS_GRANT_RULES.ka154MaxGrantCeilingEur;
    const months = Math.max(0, Math.min(24, Math.floor(input.durationMonths ?? 12)));
    const requestedCoachingDays = Math.max(0, Math.floor(input.ka154CoachingDays ?? 0));
    const cappedCoachingDays = Math.min(
      requestedCoachingDays,
      ERASMUS_GRANT_RULES.ka154MaxCoachingDays,
    );

    breakdown.projectManagementEur = months * ERASMUS_GRANT_RULES.ka154MonthlyManagementEur;
    breakdown.coachingSupportEur = cappedCoachingDays * ERASMUS_GRANT_RULES.ka154CoachingDailyEur;
    breakdown.inclusionSupportEur =
      inclusionPax * ERASMUS_GRANT_RULES.inclusionOrgSupportPerParticipantEur;

    if (input.ka154HasPhysicalMobility) {
      const physicalPax = Math.max(
        0,
        Math.floor(input.ka154PhysicalEventParticipants ?? pax),
      );
      breakdown.organisationalSupportEur =
        physicalPax * ERASMUS_GRANT_RULES.ka154PhysicalEventPerParticipantEur;
    }

    if (requestedCoachingDays > ERASMUS_GRANT_RULES.ka154MaxCoachingDays) {
      warningsTr.push(
        `KA154-YOU koçluk desteği en fazla ${ERASMUS_GRANT_RULES.ka154MaxCoachingDays} gün üzerinden hesaplanır.`,
      );
      warningsEn.push(
        `KA154-YOU coaching support is capped at ${ERASMUS_GRANT_RULES.ka154MaxCoachingDays} days.`,
      );
    }

    if (typeof input.visaAndExceptionalCostsEur === 'number' && input.visaAndExceptionalCostsEur > 0) {
      breakdown.visaAndExceptionalEur = Math.round(input.visaAndExceptionalCostsEur);
    }
  }

  // ============================================================================
  // BRANCH D: KA151-YOU / KA152-YOU / KA153-YOU (Youth Exchanges & Youth Workers)
  // ============================================================================
  else {
    const days = Math.max(0, Math.floor(input.durationDays ?? 7));
    const fundedDays = days + travelCalc.extraTravelDays;
    const isYouthWorker =
      actionCode === 'KA153-YOU' || input.participantRole === 'YOUTH_WORKER';

    if (isYouthWorker) {
      breakdown.individualSupportEur =
        groupRates.ka153YouthWorkerDailyEur * fundedDays * totalTravellers;
      breakdown.organisationalSupportEur =
        ERASMUS_GRANT_RULES.ka153OrgSupportPerParticipantEur * pax;
    } else {
      // KA152-YOU / KA151-YOU Youth Exchange: host country group daily org support
      breakdown.organisationalSupportEur =
        groupRates.ka152YouthDailyEur * fundedDays * totalTravellers;
    }

    if (input.apvEnabled) {
      const apvPax = Math.max(0, Math.floor(input.apvParticipantsCount ?? 2));
      breakdown.apvSupportEur =
        apvPax * ERASMUS_GRANT_RULES.apvUnitSupportPerParticipantEur;
    }

    breakdown.inclusionSupportEur =
      inclusionPax * ERASMUS_GRANT_RULES.inclusionOrgSupportPerParticipantEur;

    if (typeof input.visaAndExceptionalCostsEur === 'number' && input.visaAndExceptionalCostsEur > 0) {
      breakdown.visaAndExceptionalEur = Math.round(input.visaAndExceptionalCostsEur);
    }
  }

  const grandTotalEur =
    breakdown.individualSupportEur +
    breakdown.traineeshipTopUpEur +
    breakdown.travelSupportEur +
    breakdown.organisationalSupportEur +
    breakdown.courseFeesEur +
    breakdown.inclusionSupportEur +
    breakdown.apvSupportEur +
    breakdown.visaAndExceptionalEur +
    breakdown.coachingSupportEur +
    breakdown.projectManagementEur;

  const exceedsActionCeiling = ceilingEur !== null && grandTotalEur > ceilingEur;
  if (exceedsActionCeiling && ceilingEur !== null) {
    warningsTr.push(
      `Tahmini toplam bütçe (${grandTotalEur.toLocaleString('tr-TR')} EUR), ${actionCode} azami hibe tavanını (${ceilingEur.toLocaleString('tr-TR')} EUR) aşmaktadır.`,
    );
    warningsEn.push(
      `Estimated grant total (${grandTotalEur.toLocaleString('en-US')} EUR) exceeds the ${actionCode} ceiling (${ceilingEur.toLocaleString('en-US')} EUR).`,
    );
  }

  return {
    actionCode,
    sectorCode,
    sendingCountryCode,
    receivingCountryCode,
    mobilityDirection,
    countryGroup,
    countryGroupLabelTr: groupRates.labelTr,
    countryGroupLabelEn: groupRates.labelEn,
    travelBand: travelCalc.band,
    isGreenTravel: travelCalc.isGreenTravel,
    greenTravelExtraDays: travelCalc.extraTravelDays,
    breakdown,
    grandTotalEur,
    exceedsActionCeiling,
    ceilingEur,
    warningsTr,
    warningsEn,
  };
}
