/**
 * NestJS Host Service — Real-Time Action, Country & Role Eligibility Engine Helper (PKG-EXP-26)
 * Mirrors apps/web/lib/eligibility-decision-engine.ts using @mobility-nexus/types contracts.
 */

import type {
  ActionCode,
  EligibilityDecisionInput,
  EligibilityDecisionResult,
  EligibilityRecommendedAction,
  EligibilityRequiredDocument,
  EligibilityRuleMessage,
  Ka154ParticipationScope,
  MatchHostsRequestDto,
  MobilityDirection,
  SectorCode,
} from '@mobility-nexus/types';

const PARTNER_REGION_CODES = new Set(['CH', 'UK']);

interface DurationBounds {
  minDays: number;
  maxDays: number;
  minParticipants?: number;
  labelTr: string;
  labelEn: string;
}

const DURATION_RULES_BY_SECTOR: Record<'VET' | 'SCH' | 'ADU', Record<string, DurationBounds>> = {
  VET: {
    VET_SHORT_TERM: { minDays: 10, maxDays: 89, labelTr: 'Kısa Dönemli Mesleki Öğrenici Hareketliliği', labelEn: 'Short-term VET Learner Mobility' },
    VET_LONG_TERM_PRO: { minDays: 90, maxDays: 365, labelTr: 'ErasmusPro Uzun Dönemli Öğrenici Hareketliliği', labelEn: 'Long-term VET Learner Mobility (ErasmusPro)' },
    VET_LONG_TERM: { minDays: 90, maxDays: 365, labelTr: 'ErasmusPro Uzun Dönemli Öğrenici Hareketliliği', labelEn: 'Long-term VET Learner Mobility (ErasmusPro)' },
    VET_GROUP_MOBILITY: { minDays: 2, maxDays: 30, minParticipants: 2, labelTr: 'VET Öğrenici Grup Hareketliliği', labelEn: 'Group Mobility of VET Learners' },
    VET_SKILLS_COMPETITION: { minDays: 1, maxDays: 10, labelTr: 'Mesleki Beceri Yarışması', labelEn: 'VET Skills Competition' },
    JOB_SHADOWING: { minDays: 2, maxDays: 60, labelTr: 'İşbaşı Gözlem', labelEn: 'Job Shadowing' },
    TEACHING_ASSIGNMENT: { minDays: 2, maxDays: 365, labelTr: 'Öğretme / Eğitim Görevi', labelEn: 'Teaching / Training Assignment' },
    STAFF_COURSE_TRAINING: { minDays: 2, maxDays: 30, labelTr: 'Personel Kursları', labelEn: 'Staff Courses and Training' },
  },
  SCH: {
    SCHOOL_GROUP_MOBILITY: { minDays: 2, maxDays: 30, minParticipants: 2, labelTr: 'Okul Öğrenci Grup Hareketliliği', labelEn: 'Group Mobility of School Pupils' },
    SCH_GROUP_MOBILITY: { minDays: 2, maxDays: 30, minParticipants: 2, labelTr: 'Okul Öğrenci Grup Hareketliliği', labelEn: 'Group Mobility of School Pupils' },
    SHORT_TERM_PUPIL_MOBILITY: { minDays: 10, maxDays: 29, labelTr: 'Kısa Dönemli Öğrenci Hareketliliği', labelEn: 'Short-term Pupil Mobility' },
    LONG_TERM_PUPIL_MOBILITY: { minDays: 30, maxDays: 365, labelTr: 'Uzun Dönemli Öğrenci Hareketliliği', labelEn: 'Long-term Pupil Mobility' },
    STAFF_COURSES: { minDays: 2, maxDays: 30, labelTr: 'Öğretmen Kursları', labelEn: 'Staff Courses' },
    STAFF_COURSE_TRAINING: { minDays: 2, maxDays: 30, labelTr: 'Öğretmen Kursları', labelEn: 'Staff Courses' },
    JOB_SHADOWING: { minDays: 2, maxDays: 60, labelTr: 'İşbaşı Gözlem', labelEn: 'Job Shadowing' },
    TEACHING_ASSIGNMENTS: { minDays: 2, maxDays: 365, labelTr: 'Öğretme Görevlendirmesi', labelEn: 'Teaching Assignments' },
  },
  ADU: {
    ADULT_GROUP_MOBILITY: { minDays: 2, maxDays: 30, minParticipants: 2, labelTr: 'Yetişkin Öğrenici Grup Hareketliliği', labelEn: 'Group Mobility of Adult Learners' },
    SHORT_TERM_ADULT_LEARNER: { minDays: 2, maxDays: 29, labelTr: 'Kısa Dönemli Yetişkin Öğrenici Hareketliliği', labelEn: 'Short-term Adult Learner Mobility' },
    LONG_TERM_ADULT_LEARNER: { minDays: 30, maxDays: 365, labelTr: 'Uzun Dönemli Yetişkin Öğrenici Hareketliliği', labelEn: 'Long-term Adult Learner Mobility' },
    STAFF_COURSES: { minDays: 2, maxDays: 30, labelTr: 'Yetişkin Eğitimi Personel Kursları', labelEn: 'Adult Education Staff Courses' },
    STAFF_COURSE_TRAINING: { minDays: 2, maxDays: 30, labelTr: 'Yetişkin Eğitimi Personel Kursları', labelEn: 'Adult Education Staff Courses' },
    JOB_SHADOWING: { minDays: 2, maxDays: 60, labelTr: 'İşbaşı Gözlem', labelEn: 'Job Shadowing' },
  },
};

function deriveSector(actionCode: ActionCode): SectorCode {
  if (actionCode.endsWith('-SCH')) return 'SCH';
  if (actionCode.endsWith('-ADU')) return 'ADU';
  if (actionCode.endsWith('-YOU')) return 'YOU';
  if (actionCode.endsWith('-HED')) return 'HED';
  return 'VET';
}

function normalizeCountry(code?: string | null): string {
  return (code || '').trim().toUpperCase();
}

function resolveDirection(sending: string, receiving?: string): MobilityDirection {
  if (!receiving || sending === receiving) return 'NATIONAL';
  if (sending === 'TR' && receiving !== 'TR') return 'TR_TO_EU';
  if (sending !== 'TR' && receiving === 'TR') return 'EU_TO_TR';
  return 'EU_TO_EU';
}

function pushUniqueRec(
  list: EligibilityRecommendedAction[],
  rec: EligibilityRecommendedAction,
): void {
  if (!list.some((r) => r.actionCode === rec.actionCode)) {
    list.push(rec);
  }
}

export function deriveEligibilityInputFromCriteria(
  criteria: MatchHostsRequestDto,
  overrides?: Partial<EligibilityDecisionInput>,
): EligibilityDecisionInput {
  const sector: SectorCode =
    overrides?.sectorCode ||
    criteria.targetSector ||
    (criteria.actionCode ? deriveSector(criteria.actionCode) : 'VET');

  const actionCode: ActionCode =
    overrides?.actionCode ||
    criteria.actionCode ||
    (sector === 'HED'
      ? 'KA131-HED'
      : sector === 'YOU'
        ? 'KA152-YOU'
        : (`${criteria.projectType === 'KA121' ? 'KA121' : 'KA122'}-${sector}` as ActionCode));

  const firstTarget = (criteria.targetCountries || []).find(
    (c) => c && c.toUpperCase() !== 'ANY',
  );

  return {
    actionCode,
    sectorCode: sector,
    sendingCountryCode: normalizeCountry(
      overrides?.sendingCountryCode || criteria.sendingCountryCode || 'TR',
    ),
    receivingCountryCode:
      normalizeCountry(
        overrides?.receivingCountryCode || criteria.receivingCountryCode || firstTarget || '',
      ) || undefined,
    activityType: overrides?.activityType || criteria.mobilityGoal,
    durationDays: overrides?.durationDays ?? criteria.durationDays,
    participantCount: overrides?.participantCount ?? criteria.participantCount,
    minParticipantAge:
      overrides?.minParticipantAge ??
      (criteria.ageGroup === 'under_18' ? 16 : criteria.ageGroup === '18_plus' ? 18 : undefined),
    ...overrides,
  };
}

function getRequiredDocs(
  actionCode: ActionCode,
  opts: {
    apvEnabled?: boolean;
    hasUnder18?: boolean;
    ka154Scope?: Ka154ParticipationScope;
    ka154HasPhysicalMobility?: boolean;
  },
): EligibilityRequiredDocument[] {
  const sector = deriveSector(actionCode);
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
        titleTr: '18 Yaş Altı Öğrenci Veli Muvafakatnamesi ve Refakatçi Planı',
        titleEn: 'Parental Consent Form & Minor Safeguarding / Accompanying Teacher Plan',
        mandatory: opts.hasUnder18 !== false,
        stage: 'PRE_MOBILITY',
        sectorCode: 'SCH',
        libraryCategoryHint: 'safeguarding',
      },
    );
  } else if (actionCode === 'KA121-ADU' || actionCode === 'KA122-ADU') {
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
        docKey: 'ADU_EPALE_RECOGNITION',
        titleTr: 'Yaygın Öğrenme Tanınma Belgesi (Europass) ve EPALE Kaydı',
        titleEn: 'Non-Formal Recognition (Europass) & EPALE Record',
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
        docKey: 'HED_TRAINEESHIP_CERTIFICATE',
        titleTr: 'Staj Tamamlama Belgesi (Traineeship Certificate)',
        titleEn: 'Traineeship Certificate & ECTS Recognition',
        mandatory: true,
        stage: 'POST_MOBILITY',
        sectorCode: 'HED',
        libraryCategoryHint: 'higher-education',
      },
    );
  } else {
    if (actionCode === 'KA151-YOU') {
      docs.push({
        docKey: 'KA150_YOU_ACCREDITATION_CERT',
        titleTr: 'KA150-YOU Gençlik Akreditasyonu ve Kalite Standartları Beyanı',
        titleEn: 'KA150-YOU Youth Accreditation & Quality Standards Declaration',
        mandatory: true,
        stage: 'PRE_APPLICATION',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }
    if (actionCode !== 'KA154-YOU' || opts.ka154Scope === 'INTERNATIONAL') {
      docs.push({
        docKey: 'YOU_PARTNER_MANDATE_LETTERS',
        titleTr: 'Ortak Kuruluş Yetki Belgeleri (Mandate Letters)',
        titleEn: 'Partner Organisation Mandate Letters',
        mandatory: true,
        stage: 'PRE_APPLICATION',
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
    }
    if (opts.apvEnabled) {
      docs.push({
        docKey: 'YOU_APV_PREPARATION_REPORT',
        titleTr: 'Ön Hazırlık Ziyareti (APV) Raporu',
        titleEn: 'Advance Planning Visit (APV) Report',
        mandatory: true,
        stage: 'PRE_MOBILITY',
        sectorCode: 'YOU',
        libraryCategoryHint: 'youth',
      });
    }
    docs.push({
      docKey: 'YOUTHPASS_CERTIFICATE',
      titleTr: 'Youthpass 8 Anahtar Yetkinlik Sertifikası',
      titleEn: 'Youthpass 8 Key Competences Certificate',
      mandatory: true,
      stage: 'POST_MOBILITY',
      sectorCode: sector,
      libraryCategoryHint: 'youthpass',
    });
  }

  return docs;
}

export function evaluateEligibilityRules(
  input: EligibilityDecisionInput,
): EligibilityDecisionResult {
  const actionCode = input.actionCode;
  const sectorCode = input.sectorCode || deriveSector(actionCode);
  const sending = normalizeCountry(input.sendingCountryCode || 'TR') || 'TR';
  const receiving = normalizeCountry(input.receivingCountryCode);
  const partners = Array.from(
    new Set(
      (input.partnerCountryCodes || [])
        .map((c) => normalizeCountry(c))
        .filter((c) => /^[A-Z]{2}$/.test(c)),
    ),
  );
  const foreignPartners = partners.filter((c) => c !== sending);
  const ka154Scope: Ka154ParticipationScope =
    input.ka154Scope ||
    (foreignPartners.length > 0 || (receiving && receiving !== sending) ? 'INTERNATIONAL' : 'NATIONAL');

  const effectiveReceiving =
    receiving ||
    foreignPartners[0] ||
    (actionCode === 'KA154-YOU' && ka154Scope === 'NATIONAL' ? sending : '');

  const mobilityDirection = resolveDirection(sending, effectiveReceiving || undefined);
  const blockingErrors: EligibilityRuleMessage[] = [];
  const warnings: EligibilityRuleMessage[] = [];
  const recommendedActions: EligibilityRecommendedAction[] = [];
  let checkedRulesCount = 0;

  const hasAccreditation =
    input.accreditationStatus === 'YES' || Boolean(input.accreditationCode?.trim());

  // 1. Accreditation & ECHE
  if (actionCode === 'KA121-VET' || actionCode === 'KA121-SCH' || actionCode === 'KA121-ADU') {
    checkedRulesCount++;
    const fallback = `KA122-${sectorCode}` as ActionCode;
    if (input.accreditationStatus === 'NO') {
      blockingErrors.push({
        code: 'KA121_ACCREDITATION_REQUIRED',
        severity: 'BLOCKING',
        category: 'ACCREDITATION',
        field: 'accreditationStatus',
        titleTr: `${actionCode} İçin Onaylı Erasmus Akreditasyonu Zorunludur`,
        titleEn: `Approved Erasmus Accreditation Is Mandatory for ${actionCode}`,
        messageTr: `Akreditasyonu bulunmayan kurumlar ${actionCode} yerine kısa dönemli ${fallback} programına başvurmalıdır.`,
        messageEn: `Non-accredited organisations must apply under ${fallback} instead of ${actionCode}.`,
      });
      pushUniqueRec(recommendedActions, {
        actionCode: fallback,
        sectorCode,
        reasonTr: `Akreditasyon gerektirmeyen kısa dönemli ${sectorCode} hareketlilik programı.`,
        reasonEn: `Short-term ${sectorCode} mobility without prior accreditation.`,
        ctaLabelTr: `Tek Tıkla ${fallback} Formuna Geç`,
        ctaLabelEn: `Switch to ${fallback}`,
        targetUrl: `/school/application-draft?type=KA122&sector=${sectorCode}`,
      });
    }
  }

  if (actionCode === 'KA151-YOU' && input.accreditationStatus === 'NO') {
    checkedRulesCount++;
    blockingErrors.push({
      code: 'KA151_ACCREDITATION_REQUIRED',
      severity: 'BLOCKING',
      category: 'ACCREDITATION',
      field: 'accreditationStatus',
      titleTr: 'KA151-YOU İçin KA150-YOU Gençlik Akreditasyonu Zorunludur',
      titleEn: 'KA150-YOU Youth Accreditation Is Mandatory for KA151-YOU',
      messageTr: 'KA150-YOU akreditasyonu olmadan KA151-YOU seçilemez; KA152-YOU veya KA153-YOU ile devam edebilirsiniz.',
      messageEn: 'KA151-YOU requires KA150-YOU accreditation; switch to KA152-YOU or KA153-YOU.',
    });
    pushUniqueRec(recommendedActions, {
      actionCode: 'KA152-YOU',
      sectorCode: 'YOU',
      reasonTr: 'Akreditasyon gerektirmeyen 13–30 yaş gençlik değişimleri.',
      reasonEn: 'Youth Exchanges (13–30) without accreditation.',
      ctaLabelTr: 'KA152-YOU Formuna Geç',
      ctaLabelEn: 'Switch to KA152-YOU',
      targetUrl: '/school/application-draft?type=KA152',
    });
    pushUniqueRec(recommendedActions, {
      actionCode: 'KA153-YOU',
      sectorCode: 'YOU',
      reasonTr: 'Akreditasyon gerektirmeyen gençlik çalışanları hareketliliği.',
      reasonEn: 'Mobility of Youth Workers without accreditation.',
      ctaLabelTr: 'KA153-YOU Formuna Geç',
      ctaLabelEn: 'Switch to KA153-YOU',
      targetUrl: '/school/application-draft?type=KA153',
    });
  }

  if (actionCode === 'KA131-HED') {
    checkedRulesCount++;
    const hasEche = input.hasEche === true || Boolean(input.echeCode?.trim());
    if (input.hasEche === false || (!hasEche && input.echeCode !== undefined)) {
      blockingErrors.push({
        code: 'KA131_ECHE_REQUIRED',
        severity: 'BLOCKING',
        category: 'ACCREDITATION',
        field: 'echeCode',
        titleTr: 'KA131-HED İçin Geçerli ECHE Belgesi Zorunludur',
        titleEn: 'Valid ECHE Charter Is Mandatory for KA131-HED',
        messageTr: 'KA131-HED yükseköğretim hareketliliği yalnızca ECHE belgesine sahip üniversitelere açıktır.',
        messageEn: 'KA131-HED mobility requires a valid Erasmus Charter for Higher Education (ECHE).',
      });
    }
  }

  if (
    (actionCode === 'KA122-VET' || actionCode === 'KA122-SCH' || actionCode === 'KA122-ADU') &&
    typeof input.pastKa122GrantsIn5Years === 'number' &&
    input.pastKa122GrantsIn5Years >= 3
  ) {
    checkedRulesCount++;
    blockingErrors.push({
      code: 'KA122_FIVE_YEAR_LIMIT_EXCEEDED',
      severity: 'BLOCKING',
      category: 'ACCREDITATION',
      field: 'pastKa122GrantsIn5Years',
      titleTr: '5 Yılda En Fazla 3 KA122 Hibesi Kuralı Aşıldı',
      titleEn: 'Max 3 KA122 Grants in 5 Call Years Reached',
      messageTr: `Son 5 yılda ${input.pastKa122GrantsIn5Years} KA122 hibesi alındığı için KA121-${sectorCode} akreditasyon yoluna geçilmelidir.`,
      messageEn: `${input.pastKa122GrantsIn5Years} KA122 grants received in 5 years; transition to KA121-${sectorCode}.`,
    });
  } else if (
    (actionCode === 'KA122-VET' || actionCode === 'KA122-SCH' || actionCode === 'KA122-ADU') &&
    hasAccreditation
  ) {
    warnings.push({
      code: 'KA122_ALREADY_ACCREDITED',
      severity: 'WARNING',
      category: 'ACCREDITATION',
      titleTr: `Akredite Kurum: KA121-${sectorCode} Önerilir`,
      titleEn: `Accredited Institution: KA121-${sectorCode} Recommended`,
      messageTr: `Aktif akreditasyonunuzla KA121-${sectorCode} yıllık hibe talebi açmanız önerilir.`,
      messageEn: `Consider KA121-${sectorCode} annual grant using your active accreditation.`,
    });
  }

  // 2. Country route rules
  checkedRulesCount++;
  const sameCountry = Boolean(receiving && sending === receiving);
  if (actionCode === 'KA154-YOU') {
    if (ka154Scope === 'INTERNATIONAL') {
      const foreignCount = new Set([
        ...foreignPartners,
        ...(receiving && receiving !== sending ? [receiving] : []),
      ]).size;
      if (foreignCount < 1) {
        blockingErrors.push({
          code: 'KA154_INTERNATIONAL_COUNTRY_REQUIRED',
          severity: 'BLOCKING',
          category: 'COUNTRY_ROUTE',
          titleTr: 'Uluslararası KA154-YOU İçin En Az 1 Yabancı Ortak Ülke Gereklidir',
          titleEn: 'International KA154-YOU Requires At Least 1 Foreign Partner Country',
          messageTr: 'Uluslararası kapsamda en az 1 yabancı ülke ekleyin veya Ulusal (NATIONAL) kapsama geçin.',
          messageEn: 'Add at least 1 foreign partner country or switch scope to NATIONAL.',
        });
      }
    }
  } else if (sameCountry) {
    blockingErrors.push({
      code: 'SAME_COUNTRY_NOT_ALLOWED',
      severity: 'BLOCKING',
      category: 'COUNTRY_ROUTE',
      field: 'receivingCountryCode',
      titleTr: `${actionCode} Eyleminde Gönderen ve Ev Sahibi Ülke Aynı Olamaz`,
      titleEn: `Sending and Hosting Country Cannot Be Identical for ${actionCode}`,
      messageTr: `Gönderen (${sending}) ve ev sahibi (${receiving}) ülke aynı olamaz. Tek ülke projesi yalnızca KA154-YOU Ulusal modunda geçerlidir.`,
      messageEn: `Sending (${sending}) and hosting (${receiving}) countries must differ. Single-country projects are only valid under KA154-YOU National.`,
    });
  }

  if (receiving && PARTNER_REGION_CODES.has(receiving)) {
    warnings.push({
      code: 'PARTNER_REGION_BILATERAL_RULES',
      severity: 'WARNING',
      category: 'COUNTRY_ROUTE',
      titleTr: `${receiving} İkili / Ortak Ülke Kurallarına Tabidir`,
      titleEn: `${receiving} Is Subject to Bilateral Partner Rules`,
      messageTr: `${receiving} için ikili anlaşma veya uluslararası kota kurallarını doğrulayın.`,
      messageEn: `Verify bilateral or third-country quota rules for ${receiving}.`,
    });
  }

  // 3. Duration, Age & Participants
  const days = typeof input.durationDays === 'number' ? input.durationDays : undefined;
  const months = typeof input.durationMonths === 'number' ? input.durationMonths : undefined;
  const pax = typeof input.participantCount === 'number' ? input.participantCount : undefined;
  const actKey = (input.activityType || '').trim().toUpperCase();

  if (sectorCode === 'VET' || sectorCode === 'SCH' || sectorCode === 'ADU') {
    const rule = DURATION_RULES_BY_SECTOR[sectorCode][actKey];
    if (rule && typeof days === 'number') {
      checkedRulesCount++;
      if (days < rule.minDays || days > rule.maxDays) {
        blockingErrors.push({
          code: `${sectorCode}_DURATION_OUT_OF_RANGE`,
          severity: 'BLOCKING',
          category: 'DURATION',
          field: 'durationDays',
          titleTr: `${rule.labelTr} Süre Sınırı Dışında`,
          titleEn: `Duration Out of Range for ${rule.labelEn}`,
          messageTr: `Resmi faaliyet süresi ${rule.minDays}–${rule.maxDays} gün olmalıdır (girilen: ${days} gün).`,
          messageEn: `Official duration is ${rule.minDays}–${rule.maxDays} days (provided: ${days} days).`,
        });
      }
    }
    if (actionCode.startsWith('KA122-') && typeof pax === 'number' && pax > 30) {
      checkedRulesCount++;
      blockingErrors.push({
        code: `KA122_${sectorCode}_PARTICIPANT_CAP`,
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        field: 'participantCount',
        titleTr: `${actionCode} Azami 30 Katılımcı Sınırı Aşıldı`,
        titleEn: `${actionCode} Max 30 Participants Exceeded`,
        messageTr: `Kısa dönemli ${actionCode} projelerinde en fazla 30 katılımcı planlanabilir (girilen: ${pax}).`,
        messageEn: `${actionCode} projects allow up to 30 participants (provided: ${pax}).`,
      });
    }
  } else if (actionCode === 'KA131-HED') {
    const mode = input.ka131TraineeshipMode || 'LONG_TERM_SMP';
    checkedRulesCount++;
    if (mode === 'LONG_TERM_SMP') {
      const effMonths = typeof months === 'number' ? months : typeof days === 'number' ? Number((days / 30).toFixed(2)) : undefined;
      if (typeof effMonths === 'number' && (effMonths < 2 || effMonths > 12)) {
        blockingErrors.push({
          code: 'KA131_SMP_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          titleTr: 'KA131-HED Uzun Dönem Staj Süresi 2–12 Ay Olmalıdır',
          titleEn: 'KA131-HED Long-Term Traineeship Must Be 2–12 Months',
          messageTr: `Uzun dönemli staj 2–12 ay aralığında olmalıdır (girilen: ${effMonths} ay).`,
          messageEn: `Long-term traineeships must last 2–12 months (provided: ${effMonths} months).`,
        });
      }
    } else {
      if (typeof days === 'number' && (days < 5 || days > 30)) {
        blockingErrors.push({
          code: 'KA131_SHORT_BIP_DURATION_OUT_OF_RANGE',
          severity: 'BLOCKING',
          category: 'DURATION',
          titleTr: 'KA131-HED Kısa Dönem / BIP Süresi 5–30 Gün Olmalıdır',
          titleEn: 'KA131-HED Short-Term / BIP Must Be 5–30 Days',
          messageTr: `Fiziksel süre 5–30 gün aralığında olmalıdır (girilen: ${days} gün).`,
          messageEn: `Physical duration must be 5–30 days (provided: ${days} days).`,
        });
      }
      if (mode === 'BLENDED_BIP' && input.ka131HasVirtualComponent === false) {
        blockingErrors.push({
          code: 'KA131_BIP_VIRTUAL_COMPONENT_REQUIRED',
          severity: 'BLOCKING',
          category: 'SCOPE',
          titleTr: 'BIP İçin Zorunlu Sanal Bileşen Eksik',
          titleEn: 'Mandatory Virtual Component Missing for BIP',
          messageTr: 'Karma hareketlilikte (BIP) çevrimiçi sanal bileşen zorunludur.',
          messageEn: 'Blended Mobility (BIP) requires a mandatory virtual component.',
        });
      }
    }
  } else if (actionCode === 'KA152-YOU') {
    checkedRulesCount++;
    if (typeof days === 'number' && (days < 5 || days > 21)) {
      blockingErrors.push({
        code: 'KA152_DURATION_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'DURATION',
        titleTr: 'KA152-YOU Süresi 5–21 Gün Olmalıdır',
        titleEn: 'KA152-YOU Duration Must Be 5–21 Days',
        messageTr: `Gençlik değişimi 5–21 gün sürmelidir (girilen: ${days} gün).`,
        messageEn: `Youth Exchanges must last 5–21 days (provided: ${days} days).`,
      });
    }
    if (typeof pax === 'number' && (pax < 16 || pax > 60)) {
      blockingErrors.push({
        code: 'KA152_PARTICIPANTS_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        titleTr: 'KA152-YOU Katılımcı Sayısı 16–60 Olmalıdır',
        titleEn: 'KA152-YOU Participants Must Be 16–60',
        messageTr: `KA152-YOU için 16–60 genç katılımcı gerekir (girilen: ${pax}).`,
        messageEn: `KA152-YOU requires 16–60 young participants (provided: ${pax}).`,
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
        titleTr: 'KA152-YOU Yaş Sınırı (13–30) İhlali',
        titleEn: 'KA152-YOU Age Limit (13–30) Violated',
        messageTr: 'KA152-YOU katılımcıları 13–30 yaş aralığında olmalıdır.',
        messageEn: 'KA152-YOU participants must be aged 13–30.',
      });
    }
    if (typeof input.groupLeaderAge === 'number' && input.groupLeaderAge < 18) {
      blockingErrors.push({
        code: 'KA152_GROUP_LEADER_UNDER_18',
        severity: 'BLOCKING',
        category: 'AGE',
        titleTr: 'KA152-YOU Grup Lideri 18+ Olmalıdır',
        titleEn: 'KA152-YOU Group Leader Must Be 18+',
        messageTr: 'Her ulusal grupta en az 18 yaşında grup lideri zorunludur.',
        messageEn: 'Each national group requires a group leader aged 18 or above.',
      });
    }
  } else if (actionCode === 'KA153-YOU') {
    checkedRulesCount++;
    if (typeof days === 'number' && (days < 2 || days > 60)) {
      blockingErrors.push({
        code: 'KA153_DURATION_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'DURATION',
        titleTr: 'KA153-YOU Süresi 2–60 Gün Olmalıdır',
        titleEn: 'KA153-YOU Duration Must Be 2–60 Days',
        messageTr: `KA153-YOU faaliyetleri 2–60 gün olmalıdır (girilen: ${days} gün).`,
        messageEn: `KA153-YOU activities must last 2–60 days (provided: ${days} days).`,
      });
    }
    if (typeof pax === 'number' && (pax < 1 || pax > 50)) {
      blockingErrors.push({
        code: 'KA153_PARTICIPANTS_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'PARTICIPANTS',
        titleTr: 'KA153-YOU Katılımcı Sayısı 1–50 Olmalıdır',
        titleEn: 'KA153-YOU Participants Must Be 1–50',
        messageTr: `KA153-YOU için en fazla 50 katılımcı kabul edilir (girilen: ${pax}).`,
        messageEn: `KA153-YOU allows 1–50 participants (provided: ${pax}).`,
      });
    }
  } else if (actionCode === 'KA154-YOU') {
    checkedRulesCount++;
    if (typeof months === 'number' && (months < 3 || months > 24)) {
      blockingErrors.push({
        code: 'KA154_DURATION_OUT_OF_RANGE',
        severity: 'BLOCKING',
        category: 'DURATION',
        titleTr: 'KA154-YOU Süresi 3–24 Ay Olmalıdır',
        titleEn: 'KA154-YOU Duration Must Be 3–24 Months',
        messageTr: `KA154-YOU projeleri 3–24 ay olmalıdır (girilen: ${months} ay).`,
        messageEn: `KA154-YOU projects must last 3–24 months (provided: ${months} months).`,
      });
    }
  }

  const requiredDocuments = getRequiredDocs(actionCode, {
    apvEnabled: input.apvEnabled,
    hasUnder18: typeof input.minParticipantAge === 'number' ? input.minParticipantAge < 18 : undefined,
    ka154Scope,
    ka154HasPhysicalMobility: input.ka154HasPhysicalMobility,
  });

  const isEligible = blockingErrors.length === 0;
  return {
    isEligible,
    status: !isEligible ? 'BLOCKED' : warnings.length > 0 ? 'ELIGIBLE_WITH_WARNINGS' : 'ELIGIBLE',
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
