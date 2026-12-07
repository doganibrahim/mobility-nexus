import type {
  Ka131OlaTraineeshipPayload,
  Ka131StudyCycle,
  Ka131TraineeshipOffer,
  LearningAgreementPayload,
  MobilityDossier,
} from '@mobility-nexus/types';

export type Ka131TraineeshipMode =
  | 'LONG_TERM_SMP'
  | 'SHORT_TERM_DOCTORAL'
  | 'BLENDED_BIP';

export const KA131_STUDY_CYCLES: ReadonlyArray<{
  code: Ka131StudyCycle;
  labelTr: string;
  labelEn: string;
}> = [
  { code: 'SHORT_CYCLE', labelTr: 'Ön Lisans (EQF 5)', labelEn: 'Short Cycle (EQF 5)' },
  { code: 'BACHELOR', labelTr: 'Lisans (EQF 6)', labelEn: 'Bachelor (EQF 6)' },
  { code: 'MASTER', labelTr: 'Yüksek Lisans (EQF 7)', labelEn: 'Master (EQF 7)' },
  { code: 'DOCTORAL', labelTr: 'Doktora (EQF 8)', labelEn: 'Doctoral (EQF 8)' },
  {
    code: 'RECENT_GRADUATE',
    labelTr: 'Yeni Mezun Stajı (12 Ay İçinde)',
    labelEn: 'Recent Graduate (Within 12 Months)',
  },
] as const;

export const KA131_TRAINEESHIP_MODES: ReadonlyArray<{
  code: Ka131TraineeshipMode;
  labelTr: string;
  labelEn: string;
  boundsTr: string;
  boundsEn: string;
}> = [
  {
    code: 'LONG_TERM_SMP',
    labelTr: 'Uzun Dönem Staj (SMP)',
    labelEn: 'Long-Term Traineeship (SMP)',
    boundsTr: '2–12 ay (60–360 gün)',
    boundsEn: '2–12 months (60–360 days)',
  },
  {
    code: 'SHORT_TERM_DOCTORAL',
    labelTr: 'Kısa Dönem Doktora Stajı',
    labelEn: 'Short-Term Doctoral Traineeship',
    boundsTr: '5–30 gün (Doktora öğrencileri)',
    boundsEn: '5–30 days (Doctoral candidates)',
  },
  {
    code: 'BLENDED_BIP',
    labelTr: 'Karma Yoğun Program (BIP / Kısa Karma)',
    labelEn: 'Blended Intensive Programme (BIP)',
    boundsTr: '5–30 gün fiziksel + sanal bileşen',
    boundsEn: '5–30 days physical + virtual component',
  },
] as const;

export const KA131_ISCED_F_OPTIONS: ReadonlyArray<{
  code: string;
  labelTr: string;
  labelEn: string;
}> = [
  { code: '0613', labelTr: '0613 — Yazılım ve Uygulama Geliştirme', labelEn: '0613 — Software & Applications Development' },
  { code: '0612', labelTr: '0612 — Veri Tabanı ve Ağ Tasarımı', labelEn: '0612 — Database & Network Design' },
  { code: '0713', labelTr: '0713 — Elektrik ve Enerji Mühendisliği', labelEn: '0713 — Electricity & Energy' },
  { code: '0714', labelTr: '0714 — Elektronik ve Otomasyon', labelEn: '0714 — Electronics & Automation' },
  { code: '0715', labelTr: '0715 — Makine ve Mekatronik', labelEn: '0715 — Mechanics & Metal Trades' },
  { code: '0731', labelTr: '0731 — Mimarlık ve Şehir Planlama', labelEn: '0731 — Architecture & Town Planning' },
  { code: '0413', labelTr: '0413 — İşletme ve Yönetim', labelEn: '0413 — Management & Administration' },
  { code: '0521', labelTr: '0521 — Çevre Bilimleri ve Sürdürülebilirlik', labelEn: '0521 — Environmental Sciences' },
  { code: '0912', labelTr: '0912 — Tıp ve Sağlık Bilimleri', labelEn: '0912 — Medicine & Health Sciences' },
  { code: '0111', labelTr: '0111 — Eğitim Bilimleri', labelEn: '0111 — Education Science' },
] as const;

export interface Ka131TraineeshipPlanInput {
  echeCode?: string;
  erasmusCode?: string;
  studyCycle: Ka131StudyCycle;
  traineeshipMode: Ka131TraineeshipMode;
  durationMonths?: number;
  durationDays?: number;
  hasVirtualComponent?: boolean;
  iscedFCode?: string;
  escoSkills?: string[];
  olaRequired?: boolean;
}

export interface Ka131ValidationIssue {
  code: string;
  severity: 'error' | 'warning';
  messageTr: string;
  messageEn: string;
}

export function validateKa131TraineeshipPlan(input: Ka131TraineeshipPlanInput): {
  isValid: boolean;
  issues: Ka131ValidationIssue[];
} {
  const issues: Ka131ValidationIssue[] = [];

  if (!input.echeCode || input.echeCode.trim().length < 5) {
    issues.push({
      code: 'KA131_ECHE_REQUIRED',
      severity: 'error',
      messageTr: 'KA131-HED hareketliliği için geçerli bir ECHE (Erasmus Charter for Higher Education) numarası zorunludur.',
      messageEn: 'A valid ECHE (Erasmus Charter for Higher Education) charter number is mandatory for KA131-HED.',
    });
  }

  if (!input.erasmusCode || input.erasmusCode.trim().length < 4) {
    issues.push({
      code: 'KA131_ERASMUS_CODE_MISSING',
      severity: 'warning',
      messageTr: 'Üniversitenin resmi Erasmus Kodu (örn. TR ANKARA01) OLA belgelerinde yer alması için önerilir.',
      messageEn: 'The institutional Erasmus Code (e.g. TR ANKARA01) is recommended for OLA export.',
    });
  }

  if (input.traineeshipMode === 'LONG_TERM_SMP') {
    const months = Number(input.durationMonths || 0);
    if (months < 2 || months > 12) {
      issues.push({
        code: 'KA131_SMP_DURATION_OUT_OF_RANGE',
        severity: 'error',
        messageTr: 'KA131-HED uzun dönem staj süresi (SMP) 2 ile 12 ay arasında olmalıdır.',
        messageEn: 'KA131-HED long-term traineeship (SMP) duration must be between 2 and 12 months.',
      });
    }
  } else if (input.traineeshipMode === 'SHORT_TERM_DOCTORAL') {
    const days = Number(input.durationDays || 0);
    if (input.studyCycle !== 'DOCTORAL') {
      issues.push({
        code: 'KA131_DOCTORAL_CYCLE_REQUIRED',
        severity: 'error',
        messageTr: 'Kısa dönem doktora stajı (5–30 gün) yalnızca Doktora (EQF 8) kademesi için geçerlidir.',
        messageEn: 'Short-term doctoral traineeship (5–30 days) is only eligible for Doctoral candidates.',
      });
    }
    if (days < 5 || days > 30) {
      issues.push({
        code: 'KA131_SHORT_DOCTORAL_DAYS_OUT_OF_RANGE',
        severity: 'error',
        messageTr: 'Kısa dönem doktora stajı süresi 5 ile 30 gün arasında olmalıdır.',
        messageEn: 'Short-term doctoral traineeship duration must be between 5 and 30 days.',
      });
    }
  } else if (input.traineeshipMode === 'BLENDED_BIP') {
    const days = Number(input.durationDays || 0);
    if (days < 5 || days > 30) {
      issues.push({
        code: 'KA131_BIP_DAYS_OUT_OF_RANGE',
        severity: 'error',
        messageTr: 'Karma Yoğun Program (BIP) fiziksel hareketlilik süresi 5 ile 30 gün arasında olmalıdır.',
        messageEn: 'Blended Intensive Programme (BIP) physical mobility must be between 5 and 30 days.',
      });
    }
    if (input.hasVirtualComponent === false) {
      issues.push({
        code: 'KA131_BIP_VIRTUAL_REQUIRED',
        severity: 'error',
        messageTr: 'BIP ve kısa dönem karma hareketlilikte zorunlu sanal bileşen bulunmalıdır.',
        messageEn: 'A mandatory virtual component is required for BIP and short-term blended mobility.',
      });
    }
  }

  if (!input.iscedFCode || !/^\d{3,4}$/.test(input.iscedFCode.trim())) {
    issues.push({
      code: 'KA131_ISCED_F_REQUIRED',
      severity: 'error',
      messageTr: 'Geçerli bir ISCED-F çalışma alanı kodu (örn. 0613) seçilmelidir.',
      messageEn: 'A valid ISCED-F field code (e.g. 0613) must be selected.',
    });
  }

  return {
    isValid: !issues.some((i) => i.severity === 'error'),
    issues,
  };
}

export interface Ka131OfferMatchCriteria {
  iscedFCode?: string;
  countryCode?: string;
  studyCycle?: Ka131StudyCycle | 'ALL';
  traineeshipMode?: Ka131TraineeshipMode | 'ALL';
  durationMonths?: number;
  olaOnly?: boolean;
  stipendOnly?: boolean;
  escoKeywords?: string[];
  search?: string;
}

export interface Ka131MatchedOfferResult {
  offer: Ka131TraineeshipOffer;
  matchScore: number;
  matchedSkills: string[];
}

/**
 * Matches and scores KA131-HED traineeship offers by ISCED-F, duration, country,
 * study cycle, OLA readiness, stipend, and ESCO skills.
 */
export function matchKa131TraineeshipOffers(
  offers: Ka131TraineeshipOffer[],
  criteria: Ka131OfferMatchCriteria = {},
): Ka131MatchedOfferResult[] {
  const targetIsced = (criteria.iscedFCode || '').trim();
  const targetCountry = (criteria.countryCode || '').trim().toUpperCase();
  const targetCycle = criteria.studyCycle && criteria.studyCycle !== 'ALL' ? criteria.studyCycle : null;
  const targetMode =
    criteria.traineeshipMode && criteria.traineeshipMode !== 'ALL'
      ? criteria.traineeshipMode
      : null;
  const requestedMonths =
    criteria.durationMonths !== undefined && criteria.durationMonths > 0
      ? Number(criteria.durationMonths)
      : null;
  const escoTerms = (criteria.escoKeywords || [])
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const search = (criteria.search || '').trim().toLowerCase();

  const matched: Ka131MatchedOfferResult[] = [];

  for (const offer of offers) {
    if (offer.status !== 'OPEN') continue;

    if (
      targetCountry &&
      targetCountry !== 'ALL' &&
      (offer.hostCountry || '').toUpperCase() !== targetCountry
    ) {
      continue;
    }

    if (
      targetIsced &&
      targetIsced !== 'ALL' &&
      !offer.iscedFCodes.some((code) => code.trim().startsWith(targetIsced))
    ) {
      continue;
    }

    if (targetCycle && !offer.eligibleStudyCycles.includes(targetCycle)) {
      continue;
    }

    if (targetMode === 'SHORT_TERM_DOCTORAL' && !offer.acceptsShortTermDoctoral) {
      continue;
    }

    if (targetMode === 'BLENDED_BIP' && !offer.acceptsBip) {
      continue;
    }

    if (
      requestedMonths !== null &&
      (!targetMode || targetMode === 'LONG_TERM_SMP') &&
      (requestedMonths < offer.durationMinMonths || requestedMonths > offer.durationMaxMonths)
    ) {
      continue;
    }

    if (criteria.olaOnly && !offer.olaReady) {
      continue;
    }

    if (criteria.stipendOnly && !offer.stipendAvailable) {
      continue;
    }

    if (search) {
      const haystack = [
        offer.titleTr,
        offer.titleEn,
        offer.descriptionTr || '',
        offer.descriptionEn || '',
        offer.hostName || '',
        offer.hostCity || '',
        offer.mentorTitle || '',
        ...offer.iscedFCodes,
        ...offer.escoSkills,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) {
        continue;
      }
    }

    // Score compatible offer (base 60 + ISCED/ESCO/OLA/stipend bonuses)
    let score = 60;
    if (targetIsced && targetIsced !== 'ALL') score += 15;
    if (offer.olaReady) score += 10;
    if (offer.stipendAvailable) score += 5;

    const matchedSkills = escoTerms.filter((term) =>
      offer.escoSkills.some((skill) => skill.toLowerCase().includes(term)),
    );
    if (escoTerms.length > 0) {
      score += Math.round((matchedSkills.length / escoTerms.length) * 10);
    } else if (offer.escoSkills.length > 0) {
      score += 5;
    }

    matched.push({
      offer,
      matchScore: Math.min(100, score),
      matchedSkills,
    });
  }

  return matched.sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Builds an official Online Learning Agreement for Traineeships (OLA — KA131-HED)
 * structured into Before / During / After the Mobility sections.
 */
export function buildKa131OlaTemplatePayload(
  dossier: MobilityDossier,
  existingPayload?: Partial<LearningAgreementPayload>,
  overrides?: Partial<Ka131OlaTraineeshipPayload>,
): Ka131OlaTraineeshipPayload {
  const combinedSkills = Array.from(
    new Set([
      ...(dossier.escoSkills || []),
      ...(existingPayload?.learningOutcomes?.knowledge || []),
      ...(existingPayload?.learningOutcomes?.skills || []),
      ...(existingPayload?.learningOutcomes?.competencies || []),
    ]),
  ).filter(Boolean);

  return {
    traineeName: overrides?.traineeName || existingPayload?.studentName || '',
    traineeEmail: overrides?.traineeEmail || existingPayload?.studentEmail || '',
    studyCycle: overrides?.studyCycle || 'BACHELOR',
    iscedFCode: overrides?.iscedFCode || dossier.iscedCode || '',
    sendingHei: {
      name:
        overrides?.sendingHei?.name ||
        existingPayload?.sendingInstitution?.name ||
        dossier.schoolName ||
        '',
      erasmusCode: overrides?.sendingHei?.erasmusCode || '',
      echeCode: overrides?.sendingHei?.echeCode || '',
      countryCode: overrides?.sendingHei?.countryCode || 'TR',
      coordinatorName:
        overrides?.sendingHei?.coordinatorName ||
        existingPayload?.sendingInstitution?.contactPerson ||
        '',
      coordinatorEmail:
        overrides?.sendingHei?.coordinatorEmail ||
        existingPayload?.sendingInstitution?.contactEmail ||
        '',
    },
    receivingEnterprise: {
      name:
        overrides?.receivingEnterprise?.name ||
        existingPayload?.hostOrganisation?.name ||
        dossier.hostName ||
        '',
      countryCode: overrides?.receivingEnterprise?.countryCode || dossier.hostCountry || '',
      city: overrides?.receivingEnterprise?.city || dossier.hostCity || '',
      mentorName:
        overrides?.receivingEnterprise?.mentorName ||
        existingPayload?.hostOrganisation?.mentorName ||
        '',
      mentorTitle:
        overrides?.receivingEnterprise?.mentorTitle ||
        existingPayload?.hostOrganisation?.mentorRole ||
        '',
      mentorEmail:
        overrides?.receivingEnterprise?.mentorEmail ||
        existingPayload?.hostOrganisation?.mentorEmail ||
        dossier.hostContactEmail ||
        '',
    },
    beforeMobility: {
      plannedStartDate:
        overrides?.beforeMobility?.plannedStartDate ||
        existingPayload?.mobilityProgramme?.startDate ||
        dossier.startDate ||
        '',
      plannedEndDate:
        overrides?.beforeMobility?.plannedEndDate ||
        existingPayload?.mobilityProgramme?.endDate ||
        dossier.endDate ||
        '',
      workingHoursPerWeek:
        overrides?.beforeMobility?.workingHoursPerWeek ||
        existingPayload?.mobilityProgramme?.workingHoursPerWeek ||
        35,
      detailedProgramme:
        overrides?.beforeMobility?.detailedProgramme ||
        dossier.vetFieldName ||
        '',
      knowledgeSkillsCompetences:
        overrides?.beforeMobility?.knowledgeSkillsCompetences || combinedSkills,
      monitoringPlan:
        overrides?.beforeMobility?.monitoringPlan ||
        existingPayload?.monitoringPlan ||
        '',
      evaluationPlan:
        overrides?.beforeMobility?.evaluationPlan ||
        existingPayload?.assessmentCriteria ||
        '',
      languageCompetenceLevel:
        overrides?.beforeMobility?.languageCompetenceLevel || 'B1',
      ectsCredits: overrides?.beforeMobility?.ectsCredits,
      financialSupportEur: overrides?.beforeMobility?.financialSupportEur,
    },
    duringMobility: {
      exceptionalChangesSummary: overrides?.duringMobility?.exceptionalChangesSummary || '',
      revisedEndDate: overrides?.duringMobility?.revisedEndDate || '',
    },
    afterMobility: {
      traineeshipCertificateIssued: Boolean(
        overrides?.afterMobility?.traineeshipCertificateIssued,
      ),
      actualStartDate: overrides?.afterMobility?.actualStartDate || '',
      actualEndDate: overrides?.afterMobility?.actualEndDate || '',
      evaluationSummary: overrides?.afterMobility?.evaluationSummary || '',
    },
  };
}
