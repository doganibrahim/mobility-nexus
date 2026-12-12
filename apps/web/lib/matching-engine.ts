/**
 * ErasmusMobility - Client-Side Resilient Matching Engine
 * Implements identical 10 Hard Filters & Two-Tier Scoring as the Backend API.
 */

import type {
  MatchHostsRequestDto,
  HostMatchCandidate,
  MatchHostsResponseDto,
  HostVerificationStatus,
  SevenCriteriaDiagnostics,
  CriterionEvaluation,
  MatchingCriterionKey,
  CriterionMatchStatus,
  EvaluateCriteriaRequestDto,
  EvaluateCriteriaResponseDto,
  EvaluateCriteriaItemResult,
  SectorCode,
  ActionCode,
  OrganisationCapability,
} from '@mobility-nexus/types';

export interface ClientHostRecord {
  id: string;
  name: string;
  legalName?: string;
  tradingName?: string;
  organisationType: string;
  slug: string;
  countryCode: string;
  city: string;
  registeredAddress: string;
  yearEstablished: number;
  oid: string;
  websiteUrl: string;
  generalEmail: string;
  telephone: string;
  primarySector: string;
  verificationStatus: HostVerificationStatus;
  profileCompletenessScore: number;
  contactPerson: string;
  contactTitle?: string;
  contactEmail: string;
  contactLanguages: string[];
  languages: string[];
  maxLearnersPerTerm: number;
  totalAnnualCapacity: number;
  activities: string[];
  isActive: boolean;
  providesAccommodation: boolean;
  accommodationDetails?: string | null;
  providesMeals: boolean;
  mealsDetails?: string | null;
  providesTransfers: boolean;
  transfersDetails?: string | null;
  acceptsUnder18: boolean;
  minDurationDays?: number;
  maxDurationDays?: number;
  accessibilityFeatures?: {
    wheelchairAccessible?: boolean;
    specialDiet?: boolean;
    visualAid?: boolean;
  };
  hasKa121: boolean;
  hasKa122: boolean;
  hasVetLearner: boolean;
  hasStaffMobility: boolean;
  yearsOfExperience: number;
  totalParticipantsHosted: number;
  turkishGroupsHosted: number;
  turkishParticipantsHosted: number;
  emergencyContactPerson?: string;
  emergencyContactPhone?: string;
  shortDescription?: string;
  shortDescriptionEn?: string;
  nameEn?: string;
  sectors?: string[];
  supportedSectors?: SectorCode[];
  supportedActions?: ActionCode[];
  capabilities?: OrganisationCapability[];
  sendingCountries?: string[];
}

export function mapStoredHostToClientRecord(host: any): ClientHostRecord {
  const isMinorSafe = host.acceptsUnder18 !== false;

  // Expand activity synonyms for Erasmus+ matching
  const rawActivities: string[] =
    Array.isArray(host.activities) && host.activities.length > 0
      ? host.activities
      : ['VET_INTERNSHIP', 'JOB_SHADOWING'];

  const expandedActivities = new Set<string>();
  for (const act of rawActivities) {
    expandedActivities.add(act);
    if (act === 'VET_INTERNSHIP') {
      expandedActivities.add('VET_SHORT_TERM');
      expandedActivities.add('VET_LONG_TERM_PRO');
      expandedActivities.add('VET_LEARNER_SHORT');
      expandedActivities.add('VET_LEARNER_LONG');
    }
    if (act === 'JOB_SHADOWING') {
      expandedActivities.add('STAFF_JOB_SHADOWING');
      expandedActivities.add('TEACHING_ASSIGNMENT');
      expandedActivities.add('PREPARATORY_VISIT');
      expandedActivities.add('STUDY_VISIT');
      expandedActivities.add('YOUTH_WORKER_MOBILITY');
    }
    if (
      act === 'STAFF_COURSE_TRAINING' ||
      act === 'COURSES_TRAINING' ||
      act === 'STAFF_COURSES' ||
      act === 'TRAINING_COURSE' ||
      act === 'SEMINAR' ||
      act === 'PBA' ||
      act === 'YOUTH_WORKER_MOBILITY'
    ) {
      expandedActivities.add('STAFF_COURSE_TRAINING');
      expandedActivities.add('TRAINING_COURSE');
      expandedActivities.add('SEMINAR');
      expandedActivities.add('PBA');
      expandedActivities.add('YOUTH_WORKER_MOBILITY');
    }
  }

  const hostSectorsNormalized: SectorCode[] =
    Array.isArray(host.supportedSectors) && host.supportedSectors.length > 0
      ? host.supportedSectors
      : ['VET'];
  const supportsYouthOrShortStaff =
    hostSectorsNormalized.includes('YOU') ||
    expandedActivities.has('JOB_SHADOWING') ||
    expandedActivities.has('STAFF_COURSE_TRAINING') ||
    expandedActivities.has('YOUTH_WORKER_MOBILITY');

  const rawLanguages: string[] =
    Array.isArray(host.languages) && host.languages.length > 0
      ? host.languages
      : Array.isArray(host.workingLanguages) && host.workingLanguages.length > 0
      ? host.workingLanguages
      : ['EN'];

  const primarySector = host.primarySector || (Array.isArray(host.sectors) && host.sectors[0]) || 'ict';

  return {
    id: host.id,
    name: host.name,
    legalName: host.legalName || host.name,
    tradingName: host.tradingName || host.name,
    organisationType: host.organisationType || 'Company',
    slug: host.slug || host.id,
    countryCode: (host.countryCode || '').toUpperCase(),
    city: host.city || '',
    registeredAddress:
      host.registeredAddress || host.address || [host.city, host.countryCode].filter(Boolean).join(', '),
    yearEstablished: Number(host.yearEstablished) || 0,
    oid: host.oid || '',
    websiteUrl: host.websiteUrl || '',
    generalEmail: host.generalEmail || host.contactEmail || '',
    telephone: host.telephone || host.contactPhone || '',
    primarySector,
    sectors: host.sectors || [primarySector],
    verificationStatus: (host.verificationStatus as any) || 'PENDING',
    profileCompletenessScore: Number(host.profileCompletenessScore) || 0,
    contactPerson: host.contactPerson || '',
    contactTitle: host.contactTitle || '',
    contactEmail: host.contactEmail || host.generalEmail || '',
    contactLanguages: rawLanguages,
    languages: rawLanguages,
    maxLearnersPerTerm: Number(host.maxLearnersPerTerm) || 0,
    totalAnnualCapacity: Number(host.totalAnnualCapacity) || 0,
    activities: Array.from(expandedActivities),
    isActive: host.isActive !== false,
    providesAccommodation: Boolean(host.providesAccommodation),
    accommodationDetails: host.accommodationDetails || null,
    providesMeals: Boolean(host.providesMeals),
    mealsDetails: host.mealsDetails || null,
    providesTransfers: Boolean(host.providesTransfers),
    transfersDetails: host.transfersDetails || null,
    acceptsUnder18: isMinorSafe,
    minDurationDays: Number(host.minDurationDays) || (supportsYouthOrShortStaff ? 2 : 5),
    maxDurationDays: Number(host.maxDurationDays) || 120,
    accessibilityFeatures: host.accessibilityFeatures || {
      wheelchairAccessible: false,
      specialDiet: false,
      visualAid: false,
    },
    hasKa121: host.hasKa121 !== false,
    hasKa122: host.hasKa122 !== false,
    hasVetLearner: host.hasVetLearner !== false,
    hasStaffMobility: host.hasStaffMobility !== false,
    yearsOfExperience: Number(host.yearsOfExperience) || 0,
    totalParticipantsHosted: Number(host.totalParticipantsHosted) || 0,
    turkishGroupsHosted: Number(host.turkishGroupsHosted) || 0,
    turkishParticipantsHosted: Number(host.turkishParticipantsHosted) || 0,
    emergencyContactPerson: host.emergencyContactPerson || host.contactPerson || '',
    emergencyContactPhone: host.emergencyContactPhone || host.telephone || '',
    shortDescription: host.shortDescription || '',
    shortDescriptionEn: host.shortDescriptionEn || host.shortDescription || '',
    nameEn: host.nameEn || host.name,
    supportedSectors: hostSectorsNormalized,
    supportedActions: Array.isArray(host.supportedActions) && host.supportedActions.length > 0
      ? host.supportedActions
      : [
          ...(hostSectorsNormalized.includes('VET') && host.hasKa121 !== false ? (['KA121-VET'] as ActionCode[]) : []),
          ...(hostSectorsNormalized.includes('VET') && host.hasKa122 !== false ? (['KA122-VET'] as ActionCode[]) : []),
          ...(hostSectorsNormalized.includes('SCH') ? (['KA121-SCH', 'KA122-SCH'] as ActionCode[]) : []),
          ...(hostSectorsNormalized.includes('ADU') ? (['KA121-ADU', 'KA122-ADU'] as ActionCode[]) : []),
          ...(hostSectorsNormalized.includes('YOU') ? (['KA151-YOU', 'KA152-YOU', 'KA153-YOU'] as ActionCode[]) : []),
        ],
    capabilities: Array.isArray(host.capabilities) && host.capabilities.length > 0
      ? host.capabilities
      : ['HOSTING'],
    sendingCountries: Array.isArray(host.sendingCountries)
      ? host.sendingCountries.map((c: string) => String(c).trim().toUpperCase())
      : [],
  };
}

function normalizeCountryCode(code?: string): string {
  const upper = (code || '').trim().toUpperCase();
  return upper === 'EL' ? 'GR' : upper;
}

function getEffectiveSupportedSectors(host: ClientHostRecord): SectorCode[] {
  return host.supportedSectors && host.supportedSectors.length > 0
    ? host.supportedSectors
    : ['VET'];
}

function getEffectiveSupportedActions(host: ClientHostRecord): ActionCode[] {
  if (host.supportedActions && host.supportedActions.length > 0) {
    return host.supportedActions;
  }
  const sectors = getEffectiveSupportedSectors(host);
  const derived: ActionCode[] = [];
  if (sectors.includes('VET')) {
    if (host.hasKa121 !== false) derived.push('KA121-VET');
    if (host.hasKa122 !== false) derived.push('KA122-VET');
  }
  if (sectors.includes('SCH')) {
    derived.push('KA121-SCH', 'KA122-SCH');
  }
  if (sectors.includes('ADU')) {
    derived.push('KA121-ADU', 'KA122-ADU');
  }
  if (sectors.includes('YOU')) {
    derived.push('KA151-YOU', 'KA152-YOU', 'KA153-YOU');
  }
  return derived;
}

const KA153_TRAINING_EQUIVALENTS = new Set([
  'STAFF_COURSE_TRAINING',
  'TRAINING_COURSE',
  'COURSES_TRAINING',
  'STAFF_COURSES',
  'SEMINAR',
  'PBA',
  'YOUTH_WORKER_MOBILITY',
]);

const KA153_SHADOWING_EQUIVALENTS = new Set([
  'JOB_SHADOWING',
  'STAFF_JOB_SHADOWING',
  'STUDY_VISIT',
  'YOUTH_WORKER_MOBILITY',
]);

function matchesActivityGoal(
  hostActivities: string[],
  mobilityGoal: string,
  actionCode?: string,
): boolean {
  if (hostActivities.includes(mobilityGoal)) return true;
  if (actionCode === 'KA153-YOU') {
    if (KA153_TRAINING_EQUIVALENTS.has(mobilityGoal)) {
      return hostActivities.some((a) => KA153_TRAINING_EQUIVALENTS.has(a));
    }
    if (KA153_SHADOWING_EQUIVALENTS.has(mobilityGoal)) {
      return hostActivities.some((a) => KA153_SHADOWING_EQUIVALENTS.has(a));
    }
  }
  return false;
}

export function evaluateHardFiltersClient(
  host: ClientHostRecord,
  query: MatchHostsRequestDto,
): { isEligible: boolean; disqualificationReasons: string[]; passedFilters: string[] } {
  const passedFilters: string[] = [];
  const disqualificationReasons: string[] = [];

  // 1. Project Type Match
  if (query.projectType === 'KA121' && host.hasKa121 === false) {
    disqualificationReasons.push('Ev sahibi KA121 (Akredite) hareketlilik kabul etmemektedir.');
  } else if (query.projectType === 'KA122' && host.hasKa122 === false) {
    disqualificationReasons.push('Ev sahibi KA122 (Kısa Dönem) hareketlilik kabul etmemektedir.');
  } else {
    passedFilters.push('project_type');
  }

  // 1b. Hosting Capability Check
  if (host.capabilities && host.capabilities.length > 0 && !host.capabilities.includes('HOSTING')) {
    disqualificationReasons.push('Kurum yalnızca gönderici rolündedir, ev sahipliği yapmamaktadır.');
  } else {
    passedFilters.push('hosting_capability');
  }

  // 2. Country & Bidirectional Route Match
  const requestedCountries = [
    ...(query.targetCountries || []),
    ...(query.receivingCountryCode ? [query.receivingCountryCode] : []),
  ]
    .map((c) => normalizeCountryCode(c))
    .filter(Boolean);
  const isAnyCountry =
    requestedCountries.length === 0 ||
    requestedCountries.includes('ANY') ||
    requestedCountries.includes('TÜMÜ') ||
    requestedCountries.includes('ALL');

  const hostCountry = normalizeCountryCode(host.countryCode);
  const sendingCountry = normalizeCountryCode(query.sendingCountryCode);
  const allowsNational = query.actionCode === 'KA154-YOU';

  if (sendingCountry && hostCountry === sendingCountry && !allowsNational) {
    disqualificationReasons.push(
      `Çift yönlü rota uyuşmazlığı: Gönderen ülke (${sendingCountry}) ile ev sahibi ülke (${hostCountry}) aynı olamaz (KA154-YOU hariç).`,
    );
  } else if (!isAnyCountry && !requestedCountries.includes(hostCountry)) {
    disqualificationReasons.push(
      `Hedef ülke uyuşmazlığı: Ev sahibi ${host.countryCode} ülkesindedir. Tercih edilen ülkeler: [${requestedCountries.join(', ')}].`,
    );
  } else {
    passedFilters.push('country');
  }

  // 2b. 5-Sector & Action Code Match
  if (query.targetSector) {
    const hostSectors = getEffectiveSupportedSectors(host);
    if (!hostSectors.includes(query.targetSector)) {
      disqualificationReasons.push(
        `Sektör uyuşmazlığı: Ev sahibi ${query.targetSector} sektörünü desteklememektedir (Desteklenen: [${hostSectors.join(', ')}]).`,
      );
    } else {
      passedFilters.push('target_sector');
    }
  }

  if (query.actionCode) {
    const hostActions = getEffectiveSupportedActions(host);
    if (!hostActions.includes(query.actionCode)) {
      disqualificationReasons.push(
        `Eylem kodu uyuşmazlığı: Ev sahibi ${query.actionCode} eylemini desteklememektedir.`,
      );
    } else {
      passedFilters.push('action_code');
    }
  }

  // 3. Activity Type Match
  const hostActivities = host.activities || [];
  if (!matchesActivityGoal(hostActivities, query.mobilityGoal, query.actionCode)) {
    disqualificationReasons.push(
      `Faaliyet türü uyuşmazlığı: Ev sahibi seçilen faaliyeti (${query.mobilityGoal}) sunmamaktadır.`,
    );
  } else {
    passedFilters.push('activity_type');
  }

  // 4. Participant Profile Match
  if (query.actionCode === 'KA153-YOU') {
    // KA153-YOU youth workers have no upper age limit and are not VET student interns
    passedFilters.push('participant_profile');
  } else if (query.participantType === 'student' && host.hasVetLearner === false) {
    disqualificationReasons.push('Ev sahibi meslek lisesi öğrencisi (stajyer) kabul etmemektedir.');
  } else if (
    (query.participantType === 'teacher' || query.participantType === 'staff') &&
    host.hasStaffMobility === false
  ) {
    disqualificationReasons.push('Ev sahibi öğretmen/eğitici personel hareketliliği kabul etmemektedir.');
  } else {
    passedFilters.push('participant_profile');
  }

  // 5. Capacity Check (if host declared a term capacity > 0; 0 means undeclared / confirmed on inquiry)
  const totalNeeded = (query.participantCount || 0) + (query.accompanyingPersonsCount || 0);
  const declaredMaxCapacity = Number(host.maxLearnersPerTerm) || 0;
  if (declaredMaxCapacity > 0 && totalNeeded > declaredMaxCapacity) {
    disqualificationReasons.push(
      `Kontenjan yetersizliği: Talep edilen ${totalNeeded} kişi (${query.participantCount} asil + ${query.accompanyingPersonsCount || 0} refakatçi), ev sahibi dönemlik azami kontenjanı ${declaredMaxCapacity} kişi.`,
    );
  } else {
    passedFilters.push('capacity');
  }

  // 6. Age Group (KA153-YOU has no upper age restriction)
  if (
    query.actionCode !== 'KA153-YOU' &&
    (query.ageGroup === 'under_18' || query.ageGroup === 'mixed') &&
    host.acceptsUnder18 === false
  ) {
    disqualificationReasons.push('Ev sahibi yasal/kurumsal olarak 18 yaş altı (reşit olmayan) stajyer kabul etmemektedir.');
  } else {
    passedFilters.push('age_group');
  }

  // 7. Duration Check
  if (query.durationDays && query.durationDays > 0) {
    const minDays = host.minDurationDays || 2;
    const maxDays = host.maxDurationDays || 365;
    if (query.durationDays < minDays || query.durationDays > maxDays) {
      disqualificationReasons.push(
        `Süre uyuşmazlığı: Talep edilen ${query.durationDays} gün, ev sahibi kabul sınırları [${minDays}–${maxDays}] gün.`,
      );
    } else {
      passedFilters.push('duration');
    }
  } else {
    passedFilters.push('duration');
  }

  // 8. Language Compatibility
  const hostLangs = (host.languages || ['EN']).map((l) => l.toUpperCase());
  const reqLangs = (query.languages && query.languages.length > 0 ? query.languages : ['EN']).map((l) => l.toUpperCase());
  const hasLangOverlap = reqLangs.some((l) => hostLangs.includes(l)) || hostLangs.includes('EN');
  if (!hasLangOverlap) {
    disqualificationReasons.push(
      `Dil uyuşmazlığı: Ev sahibi dilleri [${hostLangs.join(', ')}], talep edilen [${reqLangs.join(', ')}].`,
    );
  } else {
    passedFilters.push('language');
  }

  // 9. Special Needs
  if (query.specialNeeds?.wheelchairAccessible && !host.accessibilityFeatures?.wheelchairAccessible) {
    disqualificationReasons.push('Erişilebilirlik uyuşmazlığı: Ev sahibi tekerlekli sandalye erişimine uygun değildir.');
  } else if (query.specialNeeds?.specialDiet && !host.accessibilityFeatures?.specialDiet) {
    disqualificationReasons.push('Özel diyet uyuşmazlığı: Ev sahibi talep edilen özel diyet/beslenme desteğini sağlayamamaktadır.');
  } else {
    passedFilters.push('special_needs');
  }

  // 10. Mandatory Logistics Requirements (Strict Hard Filter)
  if (query.logisticsRequired?.accommodation && !host.providesAccommodation) {
    disqualificationReasons.push('Zorunlu konaklama şartı karşılanmıyor: Ev sahibi konaklama hizmeti sunmamaktadır.');
  } else {
    passedFilters.push('logistics_accommodation');
  }

  if (query.logisticsRequired?.meals && !host.providesMeals) {
    disqualificationReasons.push('Zorunlu yemek şartı karşılanmıyor: Ev sahibi yemek hizmeti sunmamaktadır.');
  } else {
    passedFilters.push('logistics_meals');
  }

  if (query.logisticsRequired?.transfers && !host.providesTransfers) {
    disqualificationReasons.push('Zorunlu transfer şartı karşılanmıyor: Ev sahibi transfer hizmeti sunmamaktadır.');
  } else {
    passedFilters.push('logistics_transfers');
  }

  return {
    isEligible: disqualificationReasons.length === 0,
    disqualificationReasons,
    passedFilters,
  };
}

export function calculateEducationQualityScoreClient(
  host: ClientHostRecord,
  query: MatchHostsRequestDto,
): { score: number; label: string; breakdown: any } {
  let sectorScore = 15;
  if (query.vetField) {
    const vField = query.vetField.toLowerCase();
    const pSector = (host.primarySector || '').toLowerCase();
    const allSectors = Array.isArray(host.sectors)
      ? host.sectors.map((s: string) => String(s).toLowerCase())
      : [pSector];

    if (
      vField === pSector ||
      pSector.includes(vField) ||
      vField.includes(pSector) ||
      allSectors.includes(vField) ||
      allSectors.some((s: string) => s.includes(vField) || vField.includes(s))
    ) {
      sectorScore = 25;
    } else if (
      (vField.includes('software') && (pSector.includes('automation') || allSectors.some((s) => s.includes('ict')))) ||
      (vField.includes('electric') && (pSector.includes('energy') || allSectors.some((s) => s.includes('electrical') || s.includes('green')))) ||
      (vField.includes('machinery') && (pSector.includes('robotics') || allSectors.some((s) => s.includes('machinery'))))
    ) {
      sectorScore = 20;
    }
  } else {
    sectorScore = 20;
  }

  if (query.targetSector && getEffectiveSupportedSectors(host).includes(query.targetSector)) {
    sectorScore = Math.max(sectorScore, 22);
    if (!query.vetField) sectorScore = 25;
  }

  let activityScore = 15;
  const hasGoal = Boolean(host.activities && host.activities.includes(query.mobilityGoal));
  const hasAction = !query.actionCode || getEffectiveSupportedActions(host).includes(query.actionCode);
  if (hasGoal && hasAction) {
    activityScore = 25;
  } else if (hasGoal || hasAction) {
    activityScore = 19;
  }

  let kycScore = 8;
  if (host.verificationStatus === 'VERIFIED') {
    kycScore = 20;
  } else if (host.verificationStatus === 'UNDER_REVIEW') {
    kycScore = 14;
  }

  let expScore = 8;
  const completeness = host.profileCompletenessScore || 50;
  expScore = Math.round((completeness / 100) * 10);
  const sendingCode = normalizeCountryCode(query.sendingCountryCode);
  const hasBidirectionalExp =
    (sendingCode && (host.sendingCountries || []).includes(sendingCode)) ||
    (host.totalParticipantsHosted || 0) > 0 ||
    (host.turkishGroupsHosted || 0) > 0;
  if (hasBidirectionalExp) {
    expScore = Math.min(15, expScore + 5);
  }

  let langScore = 10;
  const hostLangs = (host.languages || ['EN']).map((l) => l.toUpperCase());
  if (hostLangs.includes('EN') && hostLangs.length > 1) {
    langScore = 15;
  }

  const total = Math.min(100, sectorScore + activityScore + kycScore + expScore + langScore);

  let label = 'Yetersiz Uyum';
  if (total >= 85) label = 'Mükemmel Eğitim Kalitesi (Excellent)';
  else if (total >= 70) label = 'Yüksek Eğitim Kalitesi (High)';
  else if (total >= 55) label = 'Yeterli Eğitim Kalitesi (Moderate)';

  return {
    score: total,
    label,
    breakdown: {
      sectorMatch: Math.round((sectorScore / 25) * 100),
      activityMatch: Math.round((activityScore / 25) * 100),
      kycTrust: Math.round((kycScore / 20) * 100),
      experience: Math.round((expScore / 15) * 100),
      languageMatch: Math.round((langScore / 15) * 100),
    },
  };
}

export function calculateLogisticsScoreClient(
  host: ClientHostRecord,
  query: MatchHostsRequestDto,
): { score: number; label: string; breakdown: any } {
  const reqAccom = query.logisticsRequired?.accommodation;
  const reqMeals = query.logisticsRequired?.meals;
  const reqTransfers = query.logisticsRequired?.transfers;

  let accomScore = 20;
  if (host.providesAccommodation) {
    accomScore = host.accommodationDetails ? 30 : 25;
  } else if (reqAccom) {
    accomScore = 0;
  }

  let mealsScore = 15;
  if (host.providesMeals) {
    mealsScore = host.mealsDetails ? 20 : 16;
  } else if (reqMeals) {
    mealsScore = 0;
  }

  let transferScore = 15;
  if (host.providesTransfers) {
    transferScore = host.transfersDetails ? 20 : 16;
  } else if (reqTransfers) {
    transferScore = 0;
  }

  let emergencyScore = 8;
  if (host.emergencyContactPerson && host.emergencyContactPhone) {
    emergencyScore = 15;
  } else if (host.emergencyContactPhone) {
    emergencyScore = 12;
  }

  let accompanyingScore = 10;
  const totalCount = (query.participantCount || 0) + (query.accompanyingPersonsCount || 0);
  const capacityHeadroom = (host.maxLearnersPerTerm || 4) - totalCount;
  if (capacityHeadroom >= 2) {
    accompanyingScore = 15;
  } else if (capacityHeadroom >= 0) {
    accompanyingScore = 12;
  }

  const total = Math.min(100, accomScore + mealsScore + transferScore + emergencyScore + accompanyingScore);

  let label = 'Temel Lojistik';
  if (total >= 85) label = 'Kapsamlı Lojistik Desteği (Comprehensive)';
  else if (total >= 70) label = 'İyi Düzeyde Lojistik (Good)';
  else if (total >= 50) label = 'Kısmi Lojistik Desteği (Partial)';
  else label = 'Lojistik Desteği Yok / Bağımsız (Self-Managed)';

  return {
    score: total,
    label,
    breakdown: {
      accommodation: Math.round((accomScore / 30) * 100),
      meals: Math.round((mealsScore / 20) * 100),
      transfers: Math.round((transferScore / 20) * 100),
      emergencySupport: Math.round((emergencyScore / 15) * 100),
      accompanyingSupport: Math.round((accompanyingScore / 15) * 100),
    },
  };
}

/**
 * 7 Core Matching Criteria Engine (PKG-IMP-03)
 * Evaluates: Country (15%), Activity (20%), Target Group (15%), Dates (10%), Duration (10%), Capacity (15%), Logistics (15%)
 */
export function evaluateSevenCriteriaClient(
  host: ClientHostRecord,
  query: MatchHostsRequestDto,
): SevenCriteriaDiagnostics {
  const criteria: CriterionEvaluation[] = [];
  const primaryBlockersTr: string[] = [];
  const primaryBlockersEn: string[] = [];
  const actionableRecommendationsTr: string[] = [];
  const actionableRecommendationsEn: string[] = [];

  // 1. Country & Bidirectional Route Match (Weight: 15%)
  const requestedCountries = [
    ...(query.targetCountries || []),
    ...(query.receivingCountryCode ? [query.receivingCountryCode] : []),
  ]
    .map((c) => normalizeCountryCode(c))
    .filter(Boolean);
  const isAnyCountry =
    requestedCountries.length === 0 ||
    requestedCountries.includes('ANY') ||
    requestedCountries.includes('TÜMÜ') ||
    requestedCountries.includes('ALL');

  const hostCountry = normalizeCountryCode(host.countryCode);
  const sendingCountry = normalizeCountryCode(query.sendingCountryCode);
  const sameCountryDisqualified = Boolean(sendingCountry && hostCountry === sendingCountry && query.actionCode !== 'KA154-YOU');
  const countryMatch = !sameCountryDisqualified && (isAnyCountry || requestedCountries.includes(hostCountry));

  const countryEval: CriterionEvaluation = {
    key: 'country',
    labelTr: 'Hedef Ülke & Rota Uyumu',
    labelEn: 'Target Country & Route Match',
    weightPercent: 15,
    status: countryMatch ? 'MATCH' : 'MISMATCH',
    scoreContribution: countryMatch ? 100 : 0,
    weightedScore: countryMatch ? 15 : 0,
    schoolRequested: isAnyCountry ? 'Tüm Uygun Ülkeler (Any)' : requestedCountries.join(', '),
    schoolRequestedEn: isAnyCountry ? 'All Eligible Countries (Any)' : requestedCountries.join(', '),
    hostProvided: `${host.countryCode} (${host.city})`,
    hostProvidedEn: `${host.countryCode} (${host.city})`,
    messageTr: sameCountryDisqualified
      ? `Ulusal rota kısıtı: Gönderen ülke (${sendingCountry}) ile ev sahibi ülke (${hostCountry}) aynı olamaz (KA154-YOU hariç).`
      : countryMatch
        ? `Ev sahibi (${host.countryCode} - ${host.city}), seçilen uluslararası rota ve ülke tercihi ile uyumludur.`
        : `Hedef ülke uyuşmazlığı: Ev sahibi ${host.countryCode} ülkesindedir. Tercih edilen: [${requestedCountries.join(', ')}].`,
    messageEn: sameCountryDisqualified
      ? `National route restriction: Sending (${sendingCountry}) and host (${hostCountry}) country cannot match (except KA154-YOU).`
      : countryMatch
        ? `Host location (${host.countryCode} - ${host.city}) matches the requested international route.`
        : `Country mismatch: Host is located in ${host.countryCode}. Requested: [${requestedCountries.join(', ')}].`,
    actionableHintTr: countryMatch
      ? undefined
      : sameCountryDisqualified
        ? `Farklı bir hedef ülke seçin veya ulusal gençlik katılımı için KA154-YOU eylemini kullanın.`
        : `Hedef ülke filtrenizi 'Tüm Ülkeler' yapabilir veya ${host.countryCode} ülkesini tercih listenize ekleyebilirsiniz.`,
    actionableHintEn: countryMatch
      ? undefined
      : sameCountryDisqualified
        ? `Select a different destination country or use KA154-YOU for national youth participation.`
        : `Set country filter to 'All' or add ${host.countryCode} to preferred destinations.`,
  };
  criteria.push(countryEval);
  if (!countryMatch) {
    primaryBlockersTr.push(countryEval.messageTr);
    primaryBlockersEn.push(countryEval.messageEn);
    if (countryEval.actionableHintTr) actionableRecommendationsTr.push(countryEval.actionableHintTr);
    if (countryEval.actionableHintEn) actionableRecommendationsEn.push(countryEval.actionableHintEn);
  }

  // 2. Activity Type, Sector & Action (Weight: 20%)
  const hostActivities = host.activities || [];
  const hostSectors = getEffectiveSupportedSectors(host);
  const hostActions = getEffectiveSupportedActions(host);
  const sectorOk = !query.targetSector || hostSectors.includes(query.targetSector);
  const actionOk = !query.actionCode || hostActions.includes(query.actionCode);
  const activityOk = matchesActivityGoal(hostActivities, query.mobilityGoal, query.actionCode);
  const activityMatch = activityOk && sectorOk && actionOk;

  const activityEval: CriterionEvaluation = {
    key: 'activityType',
    labelTr: 'Faaliyet, Sektör & Eylem Uyumu',
    labelEn: 'Activity, Sector & Action Match',
    weightPercent: 20,
    status: activityMatch ? 'MATCH' : 'MISMATCH',
    scoreContribution: activityMatch ? 100 : 0,
    weightedScore: activityMatch ? 20 : 0,
    schoolRequested: [query.mobilityGoal, query.targetSector, query.actionCode].filter(Boolean).join(' • '),
    schoolRequestedEn: [query.mobilityGoal, query.targetSector, query.actionCode].filter(Boolean).join(' • '),
    hostProvided: hostActivities.length > 0 ? hostActivities.join(', ') : 'Belirtilmedi',
    hostProvidedEn: hostActivities.length > 0 ? hostActivities.join(', ') : 'Not Specified',
    messageTr: !sectorOk
      ? `Sektör uyuşmazlığı: Ev sahibi ${query.targetSector} sektörünü desteklememektedir (Desteklenen: [${hostSectors.join(', ')}]).`
      : !actionOk
        ? `Eylem kodu uyuşmazlığı: Ev sahibi ${query.actionCode} eylemini desteklememektedir.`
        : activityOk
          ? `Ev sahibi seçilen faaliyeti (${query.mobilityGoal})${query.targetSector ? ` ve ${query.targetSector} sektörünü` : ''} aktif olarak sunmaktadır.`
          : `Faaliyet uyuşmazlığı: Ev sahibi ${query.mobilityGoal} faaliyetini sunmamaktadır.`,
    messageEn: !sectorOk
      ? `Sector mismatch: Host does not support ${query.targetSector} (Supported: [${hostSectors.join(', ')}]).`
      : !actionOk
        ? `Action mismatch: Host does not support ${query.actionCode}.`
        : activityOk
          ? `Host actively provides mentoring for ${query.mobilityGoal}${query.targetSector ? ` in ${query.targetSector}` : ''}.`
          : `Activity mismatch: Host does not provide ${query.mobilityGoal}.`,
    actionableHintTr: activityMatch
      ? undefined
      : `Ev sahibinin sunduğu faaliyetleri (${hostActivities.slice(0, 3).join(', ')}) inceleyebilir veya faaliyet türünüzü uyarlayabilirsiniz.`,
    actionableHintEn: activityMatch
      ? undefined
      : `Consider activities offered by host (${hostActivities.slice(0, 3).join(', ')}) or adjust requirements.`,
  };
  criteria.push(activityEval);
  if (!activityMatch) {
    primaryBlockersTr.push(activityEval.messageTr);
    primaryBlockersEn.push(activityEval.messageEn);
    if (activityEval.actionableHintTr) actionableRecommendationsTr.push(activityEval.actionableHintTr);
    if (activityEval.actionableHintEn) actionableRecommendationsEn.push(activityEval.actionableHintEn);
  }

  // 3. Target Group & Age Compatibility (Weight: 15%)
  let targetStatus: CriterionMatchStatus = 'MATCH';
  let targetScoreContribution = 100;
  let targetMessageTr = '';
  let targetMessageEn = '';
  let targetHintTr: string | undefined;
  let targetHintEn: string | undefined;

  const isMinor = query.ageGroup === 'under_18' || query.ageGroup === 'mixed';
  if (query.participantType === 'student' && host.hasVetLearner === false) {
    targetStatus = 'MISMATCH';
    targetScoreContribution = 0;
    targetMessageTr = 'Ev sahibi meslek lisesi öğrencisi (stajyer) kabul etmemektedir.';
    targetMessageEn = 'Host does not accept VET students/interns.';
    targetHintTr = 'Öğrenci stajı kabul eden ev sahipleri listesine göz atın.';
    targetHintEn = 'Filter for hosts accepting student mobility.';
  } else if (
    (query.participantType === 'teacher' || query.participantType === 'staff') &&
    host.hasStaffMobility === false
  ) {
    targetStatus = 'MISMATCH';
    targetScoreContribution = 0;
    targetMessageTr = 'Ev sahibi öğretmen veya personel hareketliliği kabul etmemektedir.';
    targetMessageEn = 'Host does not accept teacher/staff mobility.';
    targetHintTr = 'İşbaşı gözlem (Job Shadowing) veya eğitici kabul eden kurumları seçin.';
    targetHintEn = 'Select hosts that accommodate staff job shadowing.';
  } else if (isMinor && host.acceptsUnder18 === false) {
    targetStatus = 'MISMATCH';
    targetScoreContribution = 0;
    targetMessageTr = 'Yasal kısıt: Ev sahibi 18 yaş altı (reşit olmayan) stajyer kabul etmemektedir (Yalnızca 18+ Yetişkin).';
    targetMessageEn = 'Host legal policy does not allow minors under 18 (18+ adults only).';
    targetHintTr = 'Katılımcı grubunuzu 18+ mezun veya son sınıf öğrencilerinden oluşturun ya da 18 yaş altı kabul eden partnerleri seçin.';
    targetHintEn = 'Form group with adult 18+ students or choose hosts accepting under-18.';
  } else if (query.ageGroup === 'mixed' && host.acceptsUnder18) {
    targetStatus = 'PARTIAL';
    targetScoreContribution = 80;
    targetMessageTr = 'Karma yaş grubu: Ev sahibi reşit olmayanları kabul ediyor; refakatçi ve veli izin prosedürleri gereklidir.';
    targetMessageEn = 'Mixed age group: Host accepts minors; parental and accompanying person policies apply.';
    targetHintTr = 'Her reşit olmayan öğrenci için refakatçi oranını ve veli muvafakatnamelerini tamamlayın.';
    targetHintEn = 'Verify accompanying person ratio and parental consent forms.';
  } else {
    targetMessageTr = `Hedef profil (${query.participantType === 'student' ? 'Meslek Lisesi Öğrencisi' : 'Öğretmen/Eğitici'}) ve yaş grubu (${query.ageGroup === 'under_18' ? '18 Yaş Altı' : '18+'}) ev sahibi ile tam uyumludur.`;
    targetMessageEn = `Participant profile (${query.participantType}) and age group (${query.ageGroup}) fully compatible with host.`;
  }

  const targetEval: CriterionEvaluation = {
    key: 'targetGroup',
    labelTr: 'Hedef Grup & Yaş Uygunluğu',
    labelEn: 'Target Group & Age Compatibility',
    weightPercent: 15,
    status: targetStatus,
    scoreContribution: targetScoreContribution,
    weightedScore: Math.round((targetScoreContribution * 15) / 100),
    schoolRequested: `${query.participantType === 'student' ? 'Öğrenci' : 'Öğretmen/Personel'} (${query.ageGroup === 'under_18' ? '18 Yaş Altı' : query.ageGroup === 'mixed' ? 'Karma Yaş' : '18+'})`,
    schoolRequestedEn: `${query.participantType === 'student' ? 'VET Student' : 'Staff/Teacher'} (${query.ageGroup === 'under_18' ? 'Under 18' : query.ageGroup === 'mixed' ? 'Mixed Age' : '18+'})`,
    hostProvided: `${host.hasVetLearner ? 'Öğrenci ✓' : 'Öğrenci ✕'} • ${host.hasStaffMobility ? 'Personel ✓' : 'Personel ✕'} • ${host.acceptsUnder18 ? '18 Yaş Altı Uygun' : 'Yalnızca 18+'}`,
    hostProvidedEn: `${host.hasVetLearner ? 'Student ✓' : 'Student ✕'} • ${host.hasStaffMobility ? 'Staff ✓' : 'Staff ✕'} • ${host.acceptsUnder18 ? 'Under-18 OK' : '18+ Only'}`,
    messageTr: targetMessageTr,
    messageEn: targetMessageEn,
    actionableHintTr: targetHintTr,
    actionableHintEn: targetHintEn,
  };
  criteria.push(targetEval);
  if (targetStatus === 'MISMATCH') {
    primaryBlockersTr.push(targetMessageTr);
    primaryBlockersEn.push(targetMessageEn);
  }
  if (targetHintTr) actionableRecommendationsTr.push(targetHintTr);
  if (targetHintEn) actionableRecommendationsEn.push(targetHintEn);

  // 4. Dates & Term Availability (Weight: 10%)
  let datesStatus: CriterionMatchStatus = 'MATCH';
  let datesScore = 100;
  let datesMsgTr = '';
  let datesMsgEn = '';
  let datesHintTr: string | undefined;
  let datesHintEn: string | undefined;

  const declaredAnnualCapacity = Number(host.totalAnnualCapacity) || 0;

  if (!host.isActive) {
    datesStatus = 'MISMATCH';
    datesScore = 0;
    datesMsgTr = 'Ev sahibi şu anda pasif durumda veya bu dönem için grup kabul etmemektedir.';
    datesMsgEn = 'Host is currently inactive or not accepting groups for this term.';
    datesHintTr = 'Aktif ve başvuruları açık ev sahiplerini listeleyin.';
    datesHintEn = 'Browse active hosts accepting mobility groups.';
  } else if (declaredAnnualCapacity === 0) {
    datesMsgTr = 'Ev sahibi aktif durumdadır; dönemlik yıllık kontenjan talep üzerine kurumla teyit edilir.';
    datesMsgEn = 'Host is active; annual term availability is confirmed directly upon inquiry.';
  } else if (declaredAnnualCapacity < 15) {
    datesStatus = 'PARTIAL';
    datesScore = 70;
    datesMsgTr = `Sınırlı yıllık kontenjan: Ev sahibi yıllık toplam ${declaredAnnualCapacity} katılımcı ağırlayabilmektedir. Dönem doluluk riski olabilir.`;
    datesMsgEn = `Limited annual capacity: Host accommodates up to ${declaredAnnualCapacity} participants annually.`;
    datesHintTr = 'Tarihlerinizi erkenden rezerve etmek için ev sahibiyle derhal talep iletişimi başlatın.';
    datesHintEn = 'Initiate early inquiry to reserve target period.';
  } else {
    datesMsgTr = `Ev sahibi aktif ve yıllık ${declaredAnnualCapacity} kişilik kapasiteyle planlanan dönem için müsait durumdadır.`;
    datesMsgEn = `Host is active with annual capacity of ${declaredAnnualCapacity} for target mobility periods.`;
  }

  const datesEval: CriterionEvaluation = {
    key: 'dates',
    labelTr: 'Tarihler & Dönem Müsaitliği',
    labelEn: 'Dates & Term Availability',
    weightPercent: 10,
    status: datesStatus,
    scoreContribution: datesScore,
    weightedScore: Math.round((datesScore * 10) / 100),
    schoolRequested: 'Planlanan Dönem (2026/2027)',
    schoolRequestedEn: 'Planned Term (2026/2027)',
    hostProvided:
      declaredAnnualCapacity > 0
        ? `Yıllık Kapasite: ${declaredAnnualCapacity} kişi (${host.isActive ? 'Aktif' : 'Pasif'})`
        : host.isActive
          ? 'Aktif (Kontenjan talep üzerine teyit edilir)'
          : 'Pasif',
    hostProvidedEn:
      declaredAnnualCapacity > 0
        ? `Annual Capacity: ${declaredAnnualCapacity} (${host.isActive ? 'Active' : 'Inactive'})`
        : host.isActive
          ? 'Active (Capacity confirmed upon inquiry)'
          : 'Inactive',
    messageTr: datesMsgTr,
    messageEn: datesMsgEn,
    actionableHintTr: datesHintTr,
    actionableHintEn: datesHintEn,
  };
  criteria.push(datesEval);
  if (datesStatus === 'MISMATCH') {
    primaryBlockersTr.push(datesMsgTr);
    primaryBlockersEn.push(datesMsgEn);
  }
  if (datesHintTr) actionableRecommendationsTr.push(datesHintTr);
  if (datesHintEn) actionableRecommendationsEn.push(datesHintEn);

  // 5. Duration Limits (Weight: 10%)
  const reqDuration = query.durationDays || 14;
  const minDays = host.minDurationDays || 2;
  const maxDays = host.maxDurationDays || 365;

  let durStatus: CriterionMatchStatus = 'MATCH';
  let durScore = 100;
  let durMsgTr = '';
  let durMsgEn = '';
  let durHintTr: string | undefined;
  let durHintEn: string | undefined;

  if (reqDuration >= minDays && reqDuration <= maxDays) {
    durMsgTr = `Talep edilen ${reqDuration} günlük süre, ev sahibinin kabul aralığına [${minDays}–${maxDays} gün] tam uygundur.`;
    durMsgEn = `Requested duration of ${reqDuration} days fits within host range [${minDays}–${maxDays} days].`;
  } else if (Math.abs(reqDuration - minDays) <= 3 || Math.abs(reqDuration - maxDays) <= 5) {
    durStatus = 'PARTIAL';
    durScore = 60;
    durMsgTr = `Süre yakın sınırda: Talep edilen ${reqDuration} gün, ev sahibi aralığı [${minDays}–${maxDays} gün]. Küçük bir esneklik gerekebilir.`;
    durMsgEn = `Duration near threshold: Requested ${reqDuration} days vs host limits [${minDays}–${maxDays} days].`;
    durHintTr = `Hareketlilik sürenizi ${minDays} veya ${maxDays} gün seviyesine yuvarlayarak tam uyum sağlayabilirsiniz.`;
    durHintEn = `Adjust duration towards ${minDays} or ${maxDays} days for full compliance.`;
  } else {
    durStatus = 'MISMATCH';
    durScore = 0;
    durMsgTr = `Süre uyuşmazlığı: Talep edilen ${reqDuration} gün, ev sahibi kabul sınırları [${minDays}–${maxDays} gün] dışındadır.`;
    durMsgEn = `Duration mismatch: Requested ${reqDuration} days is outside host limits [${minDays}–${maxDays} days].`;
    durHintTr = `Hareketlilik sürenizi ev sahibinin kabul aralığı olan [${minDays}–${maxDays}] güne revize edin.`;
    durHintEn = `Revise mobility duration to match host range [${minDays}–${maxDays} days].`;
  }

  const durEval: CriterionEvaluation = {
    key: 'duration',
    labelTr: 'Hareketlilik Süresi',
    labelEn: 'Mobility Duration',
    weightPercent: 10,
    status: durStatus,
    scoreContribution: durScore,
    weightedScore: Math.round((durScore * 10) / 100),
    schoolRequested: `${reqDuration} Gün`,
    schoolRequestedEn: `${reqDuration} Days`,
    hostProvided: `${minDays}–${maxDays} Gün`,
    hostProvidedEn: `${minDays}–${maxDays} Days`,
    messageTr: durMsgTr,
    messageEn: durMsgEn,
    actionableHintTr: durHintTr,
    actionableHintEn: durHintEn,
  };
  criteria.push(durEval);
  if (durStatus === 'MISMATCH') {
    primaryBlockersTr.push(durMsgTr);
    primaryBlockersEn.push(durMsgEn);
  }
  if (durHintTr) actionableRecommendationsTr.push(durHintTr);
  if (durHintEn) actionableRecommendationsEn.push(durHintEn);

  // 6. Participant Capacity (Weight: 15%)
  const totalCount = (query.participantCount || 6) + (query.accompanyingPersonsCount || 0);
  const declaredMaxCap = Number(host.maxLearnersPerTerm) || 0;

  let capStatus: CriterionMatchStatus = 'MATCH';
  let capScore = 100;
  let capMsgTr = '';
  let capMsgEn = '';
  let capHintTr: string | undefined;
  let capHintEn: string | undefined;

  if (declaredMaxCap === 0) {
    capStatus = 'PARTIAL';
    capScore = 80;
    capMsgTr = `Kontenjan teyit edilmeli: Ev sahibi dönemlik sabit üst sınır beyan etmemiştir; talep edilen ${totalCount} kişilik grup için kontenjan kurumla doğrudan teyit edilmelidir.`;
    capMsgEn = `Capacity to be confirmed: Host has not declared a fixed term cap; confirm availability for ${totalCount} participants directly with the host.`;
    capHintTr = 'Talep gönderirken katılımcı ve refakatçi sayınızı belirterek dönemlik müsaitliği teyit edin.';
    capHintEn = 'Include exact participant and accompanying counts in your inquiry to confirm availability.';
  } else if (totalCount < declaredMaxCap) {
    capMsgTr = `Kontenjan uygun: Talep edilen ${totalCount} kişi (${query.participantCount} asil + ${query.accompanyingPersonsCount || 0} refakatçi), ev sahibinin ${declaredMaxCap} kişilik azami kapasitesine rahatça sığmaktadır.`;
    capMsgEn = `Capacity suitable: Requested ${totalCount} participants fits comfortably in ${declaredMaxCap} host slots.`;
  } else if (totalCount === declaredMaxCap) {
    capStatus = 'PARTIAL';
    capScore = 80;
    capMsgTr = `Kontenjan tam sınırda: Talep edilen ${totalCount} kişi, ev sahibinin dönemlik azami ${declaredMaxCap} kişilik kontenjanını doldurmaktadır.`;
    capMsgEn = `Capacity at boundary: Requested ${totalCount} participants uses 100% of host capacity (${declaredMaxCap}).`;
    capHintTr = 'Refakatçi sayısında artış planlanıyorsa ev sahibi ile önceden teyit edin.';
    capHintEn = 'Confirm with host if additional accompanying persons might join.';
  } else {
    capStatus = 'MISMATCH';
    capScore = 0;
    capMsgTr = `Kontenjan yetersizliği: Talep edilen ${totalCount} kişi (${query.participantCount} asil + ${query.accompanyingPersonsCount || 0} refakatçi), ev sahibinin azami ${declaredMaxCap} kişilik dönem kontenjanını aşmaktadır.`;
    capMsgEn = `Capacity deficit: Requested ${totalCount} participants exceeds host maximum term capacity of ${declaredMaxCap}.`;
    capHintTr = `Katılımcı sayınızı ${declaredMaxCap} kişiye düşürün veya grubu iki farklı döneme bölerek iki ayrı hareketlilik akışı planlayın.`;
    capHintEn = `Reduce group size to ${declaredMaxCap} or split participants into two sequential mobility flows.`;
  }

  const capEval: CriterionEvaluation = {
    key: 'capacity',
    labelTr: 'Katılımcı Sayısı & Kontenjan',
    labelEn: 'Participant Capacity',
    weightPercent: 15,
    status: capStatus,
    scoreContribution: capScore,
    weightedScore: Math.round((capScore * 15) / 100),
    schoolRequested: `${totalCount} Kişi (${query.participantCount || 6} Katılımcı + ${query.accompanyingPersonsCount || 0} Refakatçi)`,
    schoolRequestedEn: `${totalCount} Persons (${query.participantCount || 6} Participants + ${query.accompanyingPersonsCount || 0} Accompanying)`,
    hostProvided:
      declaredMaxCap > 0
        ? `Azami ${declaredMaxCap} Kişi / Dönem`
        : 'Kontenjan Kurumla Teyit Edilecek',
    hostProvidedEn:
      declaredMaxCap > 0
        ? `Max ${declaredMaxCap} Persons / Term`
        : 'Capacity Confirmed Upon Inquiry',
    messageTr: capMsgTr,
    messageEn: capMsgEn,
    actionableHintTr: capHintTr,
    actionableHintEn: capHintEn,
  };
  criteria.push(capEval);
  if (capStatus === 'MISMATCH') {
    primaryBlockersTr.push(capMsgTr);
    primaryBlockersEn.push(capMsgEn);
  }
  if (capHintTr) actionableRecommendationsTr.push(capHintTr);
  if (capHintEn) actionableRecommendationsEn.push(capHintEn);

  // 7. Logistics & Special Needs (Weight: 15%)
  const reqAccom = Boolean(query.logisticsRequired?.accommodation);
  const reqMeals = Boolean(query.logisticsRequired?.meals);
  const reqTransfers = Boolean(query.logisticsRequired?.transfers);
  const reqWheelchair = Boolean(query.specialNeeds?.wheelchairAccessible);
  const reqSpecialDiet = Boolean(query.specialNeeds?.specialDiet);

  const hasAnyReq = reqAccom || reqMeals || reqTransfers || reqWheelchair || reqSpecialDiet;

  let logStatus: CriterionMatchStatus = 'MATCH';
  let logScore = 100;
  let logMsgTr = '';
  let logMsgEn = '';
  let logHintTr: string | undefined;
  let logHintEn: string | undefined;

  const failedItems: string[] = [];
  const failedItemsEn: string[] = [];
  if (reqAccom && !host.providesAccommodation) {
    failedItems.push('Konaklama');
    failedItemsEn.push('Accommodation');
  }
  if (reqMeals && !host.providesMeals) {
    failedItems.push('Yemek');
    failedItemsEn.push('Meals');
  }
  if (reqTransfers && !host.providesTransfers) {
    failedItems.push('Transfer');
    failedItemsEn.push('Transfers');
  }
  if (reqWheelchair && !host.accessibilityFeatures?.wheelchairAccessible) {
    failedItems.push('Tekerlekli Sandalye');
    failedItemsEn.push('Wheelchair Access');
  }
  if (reqSpecialDiet && !host.accessibilityFeatures?.specialDiet) {
    failedItems.push('Özel Diyet');
    failedItemsEn.push('Special Diet');
  }

  const providedItems: string[] = [];
  const providedItemsEn: string[] = [];
  if (host.providesAccommodation) {
    providedItems.push('Konaklama');
    providedItemsEn.push('Accommodation');
  }
  if (host.providesMeals) {
    providedItems.push('Yemek');
    providedItemsEn.push('Meals');
  }
  if (host.providesTransfers) {
    providedItems.push('Transfer');
    providedItemsEn.push('Transfers');
  }
  if (host.accessibilityFeatures?.wheelchairAccessible) {
    providedItems.push('Engelsiz Erişim');
    providedItemsEn.push('Accessibility');
  }

  if (!hasAnyReq) {
    logScore = 100;
    logMsgTr = 'Okul özel bir lojistik zorunluluğu belirtmedi. Ev sahibi ihtiyaç duyulduğunda esnek destek sunabilmektedir.';
    logMsgEn = 'No mandatory logistics required by school. Host offers flexible assistance.';
  } else if (failedItems.length === 0) {
    logScore = 100;
    logMsgTr = `Talep edilen tüm lojistik hizmetler (${[reqAccom && 'Konaklama', reqMeals && 'Yemek', reqTransfers && 'Transfer', reqWheelchair && 'Erişilebilirlik'].filter(Boolean).join(', ')}) ev sahibi tarafından eksiksiz karşılanmaktadır.`;
    logMsgEn = 'All requested logistics and accessibility services are fully provided by host.';
  } else if (failedItems.length > 0 && (reqAccom && !host.providesAccommodation)) {
    logStatus = 'MISMATCH';
    logScore = 0;
    logMsgTr = `Zorunlu lojistik uyuşmazlığı: Okul tarafından talep edilen kritik şartlar (${failedItems.join(', ')}) ev sahibi tarafından sağlanamamaktadır.`;
    logMsgEn = `Logistics mismatch: Mandatory requirements (${failedItemsEn.join(', ')}) cannot be provided by host.`;
    logHintTr = 'Konaklamayı Erasmus+ harcırah yöntemiyle okulun kendisinin organize etmesini seçebilir veya tam konaklama sunan ev sahiplerini inceleyebilirsiniz.';
    logHintEn = 'Consider self-managed accommodation via Erasmus daily allowances or select full-service hosts.';
  } else {
    logStatus = 'PARTIAL';
    logScore = 65;
    logMsgTr = `Kısmi lojistik: Ev sahibi temel hizmetleri karşılarken bazı kalemler (${failedItems.join(', ')}) eksiktir.`;
    logMsgEn = `Partial logistics: Host covers core services but misses (${failedItemsEn.join(', ')}).`;
    logHintTr = `Eksik kalan ${failedItems.join(', ')} hizmetini harcırah bütçesi veya yerel tedarikçilerle planlayın.`;
    logHintEn = `Plan for (${failedItemsEn.join(', ')}) using allowance or local service providers.`;
  }

  const logEval: CriterionEvaluation = {
    key: 'logistics',
    labelTr: 'Lojistik & Özel İhtiyaçlar',
    labelEn: 'Logistics & Special Needs',
    weightPercent: 15,
    status: logStatus,
    scoreContribution: logScore,
    weightedScore: Math.round((logScore * 15) / 100),
    schoolRequested: hasAnyReq
      ? [reqAccom && 'Konaklama', reqMeals && 'Yemek', reqTransfers && 'Transfer', reqWheelchair && 'Erişilebilirlik'].filter(Boolean).join(', ')
      : 'Esnek / Bağımsız Yönetim',
    schoolRequestedEn: hasAnyReq
      ? [reqAccom && 'Accommodation', reqMeals && 'Meals', reqTransfers && 'Transfers', reqWheelchair && 'Accessibility'].filter(Boolean).join(', ')
      : 'Flexible / Self-Managed',
    hostProvided: providedItems.length > 0 ? providedItems.join(', ') : 'Hizmet Sağlanmıyor (Bağımsız)',
    hostProvidedEn: providedItemsEn.length > 0 ? providedItemsEn.join(', ') : 'Not Provided (Self-Managed)',
    messageTr: logMsgTr,
    messageEn: logMsgEn,
    actionableHintTr: logHintTr,
    actionableHintEn: logHintEn,
  };
  criteria.push(logEval);
  if (logStatus === 'MISMATCH') {
    primaryBlockersTr.push(logMsgTr);
    primaryBlockersEn.push(logMsgEn);
  }
  if (logHintTr) actionableRecommendationsTr.push(logHintTr);
  if (logHintEn) actionableRecommendationsEn.push(logHintEn);

  // Summary counts and overall suitability score
  const matchedCount = criteria.filter((c) => c.status === 'MATCH').length;
  const partialCount = criteria.filter((c) => c.status === 'PARTIAL').length;
  const mismatchCount = criteria.filter((c) => c.status === 'MISMATCH').length;

  const totalWeighted = criteria.reduce((sum, c) => sum + c.weightedScore, 0);
  const overallSuitabilityScore = Math.min(100, Math.max(0, totalWeighted));

  let grade: 'EXCELLENT' | 'HIGH' | 'MODERATE' | 'LOW' = 'LOW';
  if (overallSuitabilityScore >= 85 && mismatchCount === 0) grade = 'EXCELLENT';
  else if (overallSuitabilityScore >= 70 && mismatchCount === 0) grade = 'HIGH';
  else if (overallSuitabilityScore >= 50) grade = 'MODERATE';

  const formulaExplanationTr =
    'Uygunluk Skoru Formülü: %15 Ülke + %20 Faaliyet Türü + %15 Hedef Grup/Yaş + %10 Dönem Müsaitliği + %10 Süre + %15 Kontenjan + %15 Lojistik İhtiyaçlar = %100 Toplam Ağırlık. Kritik uyuşmazlık içeren kriterler elenme nedenidir.';
  const formulaExplanationEn =
    'Suitability Formula: 15% Country + 20% Activity + 15% Target Group/Age + 10% Term Availability + 10% Duration + 15% Capacity + 15% Logistics = 100% Total Weight. Critical mismatches result in disqualification.';

  return {
    overallSuitabilityScore,
    grade,
    formulaExplanationTr,
    formulaExplanationEn,
    criteria,
    matchedCount,
    partialCount,
    mismatchCount,
    primaryBlockersTr,
    primaryBlockersEn,
    actionableRecommendationsTr,
    actionableRecommendationsEn,
  };
}

export function matchHostsClientSide(
  query: MatchHostsRequestDto,
  hostsPool: ClientHostRecord[] = [],
): MatchHostsResponseDto {
  const matches: HostMatchCandidate[] = [];
  const disqualified: HostMatchCandidate[] = [];

  for (const host of hostsPool) {
    const { isEligible, disqualificationReasons, passedFilters } = evaluateHardFiltersClient(host, query);
    const { score: educationScore, label: educationScoreLabel, breakdown: eduBreakdown } =
      calculateEducationQualityScoreClient(host, query);
    const { score: logisticsScore, label: logisticsScoreLabel, breakdown: logBreakdown } =
      calculateLogisticsScoreClient(host, query);

    const sevenCriteria = evaluateSevenCriteriaClient(host, query);

    const hasLogisticsRequest = Boolean(
      query.logisticsRequired?.accommodation ||
      query.logisticsRequired?.meals ||
      query.logisticsRequired?.transfers,
    );

    const compositeScore = hasLogisticsRequest
      ? Math.round(educationScore * 0.7 + logisticsScore * 0.3)
      : educationScore;

    let matchGrade: 'EXCELLENT' | 'HIGH' | 'MODERATE' | 'LOW' = 'LOW';
    if (compositeScore >= 85) matchGrade = 'EXCELLENT';
    else if (compositeScore >= 70) matchGrade = 'HIGH';
    else if (compositeScore >= 55) matchGrade = 'MODERATE';

    const candidate: HostMatchCandidate = {
      hostId: host.id,
      hostName: host.name,
      hostNameEn: host.nameEn || host.name,
      legalName: host.legalName,
      countryCode: host.countryCode,
      city: host.city,
      oid: host.oid,
      primarySector: host.primarySector,
      supportedSectors: getEffectiveSupportedSectors(host),
      supportedActions: getEffectiveSupportedActions(host),
      capabilities: host.capabilities || ['HOSTING'],
      organisationType: host.organisationType,
      verificationStatus: host.verificationStatus,
      profileCompletenessScore: host.profileCompletenessScore,
      shortDescription: host.shortDescription,
      shortDescriptionEn: host.shortDescriptionEn || host.shortDescription,
      websiteUrl: host.websiteUrl,
      providesAccommodation: host.providesAccommodation,
      accommodationDetails: host.accommodationDetails,
      providesMeals: host.providesMeals,
      mealsDetails: host.mealsDetails,
      providesTransfers: host.providesTransfers,
      transfersDetails: host.transfersDetails,
      acceptsUnder18: host.acceptsUnder18,
      maxLearnersPerTerm: host.maxLearnersPerTerm,
      supportedActivities: host.activities,
      workingLanguages: host.languages,
      isEligible,
      disqualificationReasons,
      passedFilters,
      educationScore,
      educationScoreLabel,
      logisticsScore,
      logisticsScoreLabel,
      compositeScore,
      matchGrade,
      scoreBreakdown: {
        sectorMatch: eduBreakdown.sectorMatch,
        activityMatch: eduBreakdown.activityMatch,
        kycTrust: eduBreakdown.kycTrust,
        experience: eduBreakdown.experience,
        languageMatch: eduBreakdown.languageMatch,
        accommodation: logBreakdown.accommodation,
        meals: logBreakdown.meals,
        transfers: logBreakdown.transfers,
        emergencySupport: logBreakdown.emergencySupport,
      },
      sevenCriteria,
    };

    if (isEligible) {
      matches.push(candidate);
    } else {
      disqualified.push(candidate);
    }
  }

  matches.sort((a, b) => b.compositeScore - a.compositeScore || b.educationScore - a.educationScore);
  disqualified.sort((a, b) => b.compositeScore - a.compositeScore);

  const totalParticipants = (query.participantCount || 0) + (query.accompanyingPersonsCount || 0);

  return {
    totalEvaluated: hostsPool.length,
    eligibleCount: matches.length,
    disqualifiedCount: disqualified.length,
    matches,
    disqualified,
    queryCriteria: {
      projectType: query.projectType,
      targetCountries: query.targetCountries || [],
      mobilityGoal: query.mobilityGoal,
      participantType: query.participantType,
      totalParticipants,
      ageGroup: query.ageGroup,
      vetField: query.vetField,
    },
  };
}

/**
 * Evaluates 7 criteria on demand for a single host or host pool (PKG-IMP-03)
 */
export function evaluateCriteriaClient(
  payload: EvaluateCriteriaRequestDto,
  hostsPool: ClientHostRecord[] = [],
): EvaluateCriteriaResponseDto {
  const targetHosts = payload.hostId
    ? hostsPool.filter((h) => h.id === payload.hostId)
    : hostsPool;

  const results: EvaluateCriteriaItemResult[] = targetHosts.map((host) => {
    const { isEligible } = evaluateHardFiltersClient(host, payload.criteria);
    const { score: educationScore } = calculateEducationQualityScoreClient(host, payload.criteria);
    const { score: logisticsScore } = calculateLogisticsScoreClient(host, payload.criteria);
    const diagnostics = evaluateSevenCriteriaClient(host, payload.criteria);

    const hasLogisticsRequest = Boolean(
      payload.criteria.logisticsRequired?.accommodation ||
      payload.criteria.logisticsRequired?.meals ||
      payload.criteria.logisticsRequired?.transfers,
    );

    const compositeScore = hasLogisticsRequest
      ? Math.round(educationScore * 0.7 + logisticsScore * 0.3)
      : educationScore;

    return {
      hostId: host.id,
      hostName: host.name,
      countryCode: host.countryCode,
      city: host.city,
      isEligible,
      suitabilityScore: diagnostics.overallSuitabilityScore,
      educationScore,
      logisticsScore,
      compositeScore,
      matchGrade: diagnostics.grade,
      diagnostics,
    };
  });

  return {
    totalEvaluated: results.length,
    queryCriteria: payload.criteria,
    results,
  };
}

export interface Ka153HostMatchParams {
  activityFormat: 'TRAINING_COURSE' | 'SEMINAR' | 'PBA' | 'STUDY_VISIT' | 'JOB_SHADOWING';
  durationDays: number;
  participantCount: number;
  targetCountries?: string[];
  sendingCountryCode?: string;
  languages?: string[];
}

/**
 * Matches YOU-sector host organisations supporting KA153-YOU Youth Worker Mobility
 * (Training Courses, Seminars, PBAs, Study Visits, and Job Shadowing) with no upper age limit.
 */
export function matchKa153YouthWorkerHosts(
  hostsPool: ClientHostRecord[],
  params: Ka153HostMatchParams,
): MatchHostsResponseDto {
  const mobilityGoal =
    params.activityFormat === 'JOB_SHADOWING' || params.activityFormat === 'STUDY_VISIT'
      ? 'JOB_SHADOWING'
      : 'STAFF_COURSE_TRAINING';

  const query: MatchHostsRequestDto = {
    projectType: 'KA122',
    targetSector: 'YOU',
    actionCode: 'KA153-YOU',
    sendingCountryCode: params.sendingCountryCode || 'TR',
    targetCountries: params.targetCountries && params.targetCountries.length > 0 ? params.targetCountries : ['ANY'],
    mobilityGoal: mobilityGoal as any,
    participantType: 'staff',
    participantCount: Math.max(1, Math.min(50, params.participantCount || 1)),
    accompanyingPersonsCount: 0,
    ageGroup: '18_plus',
    durationDays: params.durationDays || 5,
    languages: params.languages && params.languages.length > 0 ? params.languages : ['EN'],
    vetField: 'Youth Work',
  };

  return matchHostsClientSide(query, hostsPool);
}
