import type {
  Ka154EventFormat,
  Ka154ParticipationScope,
  Ka154TimelineMilestone,
} from '@mobility-nexus/types';

export const KA154_YOU_RULES = {
  actionCode: 'KA154-YOU' as const,
  minAge: 13,
  maxAge: 30,
  minDurationMonths: 3,
  maxDurationMonths: 24,
  monthlyManagementEur: 500,
  coachingDailyEur: 241,
  maxCoachingDays: 12,
  physicalEventPerParticipantEur: 100,
  inclusionPerParticipantEur: 125,
  maxTotalGrantEur: 60000,
} as const;

export const KA154_EVENT_FORMAT_OPTIONS: ReadonlyArray<{
  code: Ka154EventFormat;
  labelTr: string;
  labelEn: string;
  descTr: string;
  descEn: string;
}> = [
  {
    code: 'POLICY_DIALOGUE_WORKSHOP',
    labelTr: 'Politika Diyaloğu Çalıştayı',
    labelEn: 'Policy Dialogue Workshop',
    descTr: 'Gençler ile yerel/ulusal karar alıcıların ortak politika önerileri geliştirdiği yapılandırılmış çalıştaylar.',
    descEn: 'Structured workshops where young people co-design policy proposals with decision-makers.',
  },
  {
    code: 'YOUTH_PARLIAMENT_SIMULATION',
    labelTr: 'Gençlik Meclisi Simülasyonu',
    labelEn: 'Youth Parliament Simulation',
    descTr: 'Demokratik yasama, müzakere ve oylama süreçlerini deneyimleyen gençlik meclisi oturumları.',
    descEn: 'Simulated parliamentary sessions practicing democratic debate, consensus, and voting.',
  },
  {
    code: 'DIGITAL_HYBRID_CONSULTATION',
    labelTr: 'Dijital / Hibrit İstişare',
    labelEn: 'Digital / Hybrid Consultation',
    descTr: 'Çevrimiçi anketler, dijital forumlar ve hibrit tartışma masalarıyla geniş gençlik katılımı.',
    descEn: 'Broad youth engagement through online consultations, digital forums, and hybrid town halls.',
  },
  {
    code: 'ADVOCACY_CAMPAIGN',
    labelTr: 'Savunuculuk Kampanyası',
    labelEn: 'Advocacy Campaign',
    descTr: 'İklim, kapsayıcılık veya dijital haklar ekseninde genç liderli farkındalık ve politika savunuculuğu.',
    descEn: 'Youth-led awareness and policy advocacy addressing climate, inclusion, or digital rights.',
  },
  {
    code: 'CITIZENSHIP_LAB',
    labelTr: 'Aktif Vatandaşlık Laboratuvarı',
    labelEn: 'Active Citizenship Lab',
    descTr: 'Gençlerin toplumsal sorunlara yenilikçi demokratik çözümler ürettiği uygulamalı tasarım laboratuvarı.',
    descEn: 'Hands-on civic innovation labs co-creating solutions to local and European challenges.',
  },
  {
    code: 'LOCAL_DEMOCRACY_FORUM',
    labelTr: 'Yerel Demokrasi Forumu',
    labelEn: 'Local Democracy Forum',
    descTr: 'Belediyeler, gençlik konseyleri ve sivil toplumun katıldığı açık kamusal gençlik forumları.',
    descEn: 'Open public forums connecting youth groups with municipalities, councils, and civil society.',
  },
] as const;

export const KA154_DECISION_MAKER_PRESETS: ReadonlyArray<{
  id: string;
  labelTr: string;
  labelEn: string;
}> = [
  { id: 'MUNICIPALITY_COUNCIL', labelTr: 'Belediye / Kent Konseyi', labelEn: 'Municipality / City Council' },
  { id: 'YOUTH_MINISTRY_DIRECTORATE', labelTr: 'Gençlik ve Spor İl Müdürlüğü', labelEn: 'Provincial Youth Directorate' },
  { id: 'PARLIAMENT_POLICYMAKERS', labelTr: 'Parlamento / Politika Yapıcılar', labelEn: 'Parliament / Policy Makers' },
  { id: 'UNIVERSITY_SENATE', labelTr: 'Üniversite Senatosu / Rektörlük', labelEn: 'University Senate / Governance' },
  { id: 'SCHOOL_BOARDS', labelTr: 'İl/İlçe Milli Eğitim & Okul Meclisleri', labelEn: 'Education Boards & School Councils' },
  { id: 'NGO_YOUTH_NETWORKS', labelTr: 'Ulusal / AB Gençlik Konseyleri', labelEn: 'National / EU Youth Councils' },
] as const;

export interface Ka154YouProjectPlan {
  scope: Ka154ParticipationScope;
  eventFormat: Ka154EventFormat;
  targetDecisionMakers: string[];
  youthGroupCount: number;
  estimatedYoungParticipants: number;
  fewerOpportunitiesCount: number;
  projectDurationMonths: number;
  coachingDays: number;
  partnerCountryCodes: string[];
  hasPhysicalMobility: boolean;
  physicalEventParticipants: number;
  physicalEventDays: number;
  physicalVenueCountryCode: string;
  physicalVenueCity: string;
  physicalHostName: string;
  physicalLogisticsSummary: string;
  civicParticipationTheme: string;
  timeline: Ka154TimelineMilestone[];
}

export const DEFAULT_KA154_YOU_PLAN: Ka154YouProjectPlan = {
  scope: 'NATIONAL',
  eventFormat: 'POLICY_DIALOGUE_WORKSHOP',
  targetDecisionMakers: [],
  youthGroupCount: 1,
  estimatedYoungParticipants: 30,
  fewerOpportunitiesCount: 6,
  projectDurationMonths: 12,
  coachingDays: 4,
  partnerCountryCodes: [],
  hasPhysicalMobility: false,
  physicalEventParticipants: 0,
  physicalEventDays: 0,
  physicalVenueCountryCode: 'TR',
  physicalVenueCity: '',
  physicalHostName: '',
  physicalLogisticsSummary: '',
  civicParticipationTheme: '',
  timeline: [
    {
      month: 1,
      titleTr: 'Gençlik Çalışma Grubu Kurulumu ve Hazırlık',
      titleEn: 'Youth Working Group Setup & Preparation',
      activityType: 'PREPARATION',
      isPhysical: false,
    },
    {
      month: 4,
      titleTr: 'Dijital / Yerel Gençlik İstişaresi',
      titleEn: 'Digital / Local Youth Consultation',
      activityType: 'CONSULTATION',
      isPhysical: false,
    },
    {
      month: 8,
      titleTr: 'Karar Alıcılarla Politika Diyaloğu Oturumu',
      titleEn: 'Policy Dialogue Session with Decision-Makers',
      activityType: 'DIALOGUE',
      isPhysical: false,
    },
    {
      month: 11,
      titleTr: 'Sonuç Bildirgesi, Yaygınlaştırma ve İzleme',
      titleEn: 'Policy Recommendations, Dissemination & Follow-up',
      activityType: 'FOLLOW_UP',
      isPhysical: false,
    },
  ],
};

export interface Ka154BudgetSummary {
  months: number;
  coachingDaysCapped: number;
  projectManagementEur: number;
  coachingSupportEur: number;
  physicalEventsSupportEur: number;
  inclusionSupportEur: number;
  estimatedTotalEur: number;
  exceedsMaxCeiling: boolean;
}

export function calculateKa154BudgetSummary(
  plan: Ka154YouProjectPlan,
): Ka154BudgetSummary {
  const months = Math.max(0, Math.min(24, Number(plan.projectDurationMonths) || 0));
  const coachingDays = Math.max(0, Number(plan.coachingDays) || 0);
  const coachingDaysCapped = Math.min(coachingDays, KA154_YOU_RULES.maxCoachingDays);
  const physicalPax = plan.hasPhysicalMobility
    ? Math.max(0, Number(plan.physicalEventParticipants) || 0)
    : 0;
  const inclusionPax = Math.max(0, Number(plan.fewerOpportunitiesCount) || 0);

  const projectManagementEur = months * KA154_YOU_RULES.monthlyManagementEur;
  const coachingSupportEur = coachingDaysCapped * KA154_YOU_RULES.coachingDailyEur;
  const physicalEventsSupportEur =
    physicalPax * KA154_YOU_RULES.physicalEventPerParticipantEur;
  const inclusionSupportEur = inclusionPax * KA154_YOU_RULES.inclusionPerParticipantEur;
  const estimatedTotalEur =
    projectManagementEur +
    coachingSupportEur +
    physicalEventsSupportEur +
    inclusionSupportEur;

  return {
    months,
    coachingDaysCapped,
    projectManagementEur,
    coachingSupportEur,
    physicalEventsSupportEur,
    inclusionSupportEur,
    estimatedTotalEur,
    exceedsMaxCeiling: estimatedTotalEur > KA154_YOU_RULES.maxTotalGrantEur,
  };
}

export interface Ka154ValidationIssue {
  code: string;
  severity: 'error' | 'warning';
  messageTr: string;
  messageEn: string;
}

export interface Ka154ValidationResult {
  isValid: boolean;
  requiresForeignHost: boolean;
  foreignPartnerCountries: string[];
  issues: Ka154ValidationIssue[];
}

export function validateKa154YouPlan(
  plan: Ka154YouProjectPlan,
  applicantCountryCode = 'TR',
): Ka154ValidationResult {
  const issues: Ka154ValidationIssue[] = [];
  const normalizedApplicant = (applicantCountryCode || 'TR').trim().toUpperCase();
  const distinctForeignCountries = Array.from(
    new Set(
      (plan.partnerCountryCodes || [])
        .map((c) => String(c || '').trim().toUpperCase())
        .filter((c) => /^[A-Z]{2}$/.test(c) && c !== normalizedApplicant),
    ),
  );

  // 1. Duration rule: 3–24 months
  if (
    plan.projectDurationMonths < KA154_YOU_RULES.minDurationMonths ||
    plan.projectDurationMonths > KA154_YOU_RULES.maxDurationMonths
  ) {
    issues.push({
      code: 'KA154_DURATION_OUT_OF_RANGE',
      severity: 'error',
      messageTr: 'KA154-YOU proje süresi 3 ile 24 ay arasında olmalıdır.',
      messageEn: 'KA154-YOU project duration must be between 3 and 24 months.',
    });
  }

  // 2. Scope rule: NATIONAL (single country allowed, NO foreign host required) vs INTERNATIONAL (min 1 foreign partner country)
  if (plan.scope === 'INTERNATIONAL' && distinctForeignCountries.length < 1) {
    issues.push({
      code: 'KA154_INTERNATIONAL_PARTNER_REQUIRED',
      severity: 'error',
      messageTr:
        'Uluslararası (INTERNATIONAL) KA154-YOU projeleri için başvuran ülke dışında en az 1 yabancı ortak ülke seçilmelidir.',
      messageEn:
        'International KA154-YOU projects require at least 1 foreign partner country in addition to the applicant country.',
    });
  }

  // 3. Youth group & participants
  if (plan.youthGroupCount < 1) {
    issues.push({
      code: 'KA154_YOUTH_GROUP_REQUIRED',
      severity: 'error',
      messageTr: 'En az 1 gençlik grubu veya gençlik kuruluşu katılımı tanımlanmalıdır.',
      messageEn: 'At least 1 youth group or youth organisation must be defined.',
    });
  }
  if (plan.estimatedYoungParticipants < 4) {
    issues.push({
      code: 'KA154_MIN_PARTICIPANTS',
      severity: 'error',
      messageTr: 'KA154-YOU faaliyetlerinde en az 4 genç katılımcı (13–30 yaş) yer almalıdır.',
      messageEn: 'KA154-YOU activities must involve at least 4 young participants (ages 13–30).',
    });
  }

  // 4. Target decision-makers
  if (!plan.targetDecisionMakers || plan.targetDecisionMakers.length === 0) {
    issues.push({
      code: 'KA154_DECISION_MAKERS_MISSING',
      severity: 'warning',
      messageTr:
        'Gençlerin diyalog kuracağı en az bir karar alıcı kurum veya mekanizma seçilmesi değerlendirme puanını güçlendirir.',
      messageEn:
        'Selecting at least one target decision-maker institution strengthens the democratic dialogue quality score.',
    });
  }

  // 5. Conditional physical mobility validation (only when physical mobility is enabled)
  if (plan.hasPhysicalMobility) {
    if (plan.physicalEventParticipants < 4) {
      issues.push({
        code: 'KA154_PHYSICAL_PAX_REQUIRED',
        severity: 'error',
        messageTr:
          'Fiziksel Gençlik Katılımı Etkinliği (Youth Participation Events) aktifken en az 4 fiziksel katılımcı belirtilmelidir.',
        messageEn:
          'At least 4 physical participants must be specified when Youth Participation Events are enabled.',
      });
    }
    if (!plan.physicalVenueCity.trim()) {
      issues.push({
        code: 'KA154_PHYSICAL_VENUE_MISSING',
        severity: 'warning',
        messageTr: 'Fiziksel etkinlik şehri ve ev sahipliği/lojistik bilgisini girmeniz önerilir.',
        messageEn: 'Please provide the physical event city and hosting/logistics details.',
      });
    }
  }

  // 6. Coaching day cap warning
  if (plan.coachingDays > KA154_YOU_RULES.maxCoachingDays) {
    issues.push({
      code: 'KA154_COACHING_CAP_EXCEEDED',
      severity: 'warning',
      messageTr: `Koçluk desteği standart bütçe hesabında en fazla ${KA154_YOU_RULES.maxCoachingDays} gün üzerinden hesaplanır.`,
      messageEn: `Coaching support is capped at ${KA154_YOU_RULES.maxCoachingDays} days in the standard budget estimate.`,
    });
  }

  // 7. Max grant cap
  const budget = calculateKa154BudgetSummary(plan);
  if (budget.exceedsMaxCeiling) {
    issues.push({
      code: 'KA154_BUDGET_CEILING_EXCEEDED',
      severity: 'warning',
      messageTr: `Tahmini toplam bütçe (${budget.estimatedTotalEur.toLocaleString('tr-TR')} EUR) resmi 60.000 EUR KA154-YOU üst sınırını aşıyor.`,
      messageEn: `Estimated grant (${budget.estimatedTotalEur.toLocaleString('en-US')} EUR) exceeds the official 60,000 EUR KA154-YOU cap.`,
    });
  }

  const requiresForeignHost =
    plan.scope === 'INTERNATIONAL' && plan.hasPhysicalMobility;

  return {
    isValid: !issues.some((i) => i.severity === 'error'),
    requiresForeignHost,
    foreignPartnerCountries: distinctForeignCountries,
    issues,
  };
}
