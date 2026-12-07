import type {
  DemandPoolSourceContext,
  DemandPoolSupportNeeds,
  SectorCode,
} from '@mobility-nexus/types';

export interface DemandPoolPrefillDraft {
  sourceContext: DemandPoolSourceContext;
  sectorCode: SectorCode;
  actionCode: string;
  sendingCountry: string;
  preferredTargetCountries: string[];
  participantType: string;
  participantCount: number;
  startWindow?: string;
  durationDays: number;
  supportNeeds: DemandPoolSupportNeeds;
  filterSnapshot: Record<string, unknown>;
  notes?: string;
}

const DEFAULT_ACTION_BY_SECTOR: Record<SectorCode, string> = {
  VET: 'KA122-VET',
  SCH: 'KA122-SCH',
  ADU: 'KA122-ADU',
  YOU: 'KA152-YOU',
  HED: 'KA131-HED',
};

function sanitizeCountryList(countries?: string[]): string[] {
  if (!Array.isArray(countries)) return [];
  return Array.from(
    new Set(
      countries
        .map((c) => String(c || '').trim().toUpperCase())
        .filter((c) => /^[A-Z]{2}$/.test(c)),
    ),
  );
}

/**
 * Converts active Host Matching Engine search criteria into a Demand Pool prefill draft
 * while preserving every active filter in filterSnapshot.
 */
export function buildDemandSnapshotFromMatching(params: {
  projectType?: string;
  sectorCode?: SectorCode;
  actionCode?: string;
  sendingCountry?: string;
  targetCountries?: string[];
  mobilityGoal?: string;
  participantType?: string;
  participantCount?: number;
  accompanyingPersonsCount?: number;
  durationDays?: number;
  startDate?: string;
  endDate?: string;
  ageGroup?: string;
  vetField?: string;
  iscedCode?: string;
  languages?: string[];
  activityFormat?: string;
  venueCity?: string;
  logisticsRequired?: {
    accommodation?: boolean;
    meals?: boolean;
    transfers?: boolean;
  };
  specialNeeds?: {
    wheelchairAccessible?: boolean;
  };
}): DemandPoolPrefillDraft {
  const sectorCode: SectorCode = params.sectorCode || 'VET';
  let actionCode = params.actionCode;
  if (!actionCode) {
    const pt = (params.projectType || 'KA122').toUpperCase();
    if (pt === 'KA121' || pt === 'KA122') {
      actionCode =
        sectorCode === 'VET' || sectorCode === 'SCH' || sectorCode === 'ADU'
          ? `${pt}-${sectorCode}`
          : DEFAULT_ACTION_BY_SECTOR[sectorCode];
    } else if (pt.includes('-')) {
      actionCode = pt;
    } else {
      actionCode = DEFAULT_ACTION_BY_SECTOR[sectorCode];
    }
  }

  const preferredTargetCountries = sanitizeCountryList(params.targetCountries);
  const startWindow =
    params.startDate && params.endDate
      ? `${params.startDate} / ${params.endDate}`
      : params.startDate || undefined;

  const supportNeeds: DemandPoolSupportNeeds = {
    accommodation: Boolean(params.logisticsRequired?.accommodation),
    meals: Boolean(params.logisticsRequired?.meals),
    transfers: Boolean(params.logisticsRequired?.transfers),
    inclusionSupport: Boolean(params.specialNeeds?.wheelchairAccessible),
  };

  return {
    sourceContext: 'MATCHING_ENGINE',
    sectorCode,
    actionCode,
    sendingCountry: (params.sendingCountry || 'TR').toUpperCase(),
    preferredTargetCountries,
    participantType: params.participantType || 'student',
    participantCount: Math.max(1, Math.min(200, Number(params.participantCount) || 6)),
    startWindow,
    durationDays: Math.max(1, Math.min(365, Number(params.durationDays) || 14)),
    supportNeeds,
    filterSnapshot: {
      source: 'MATCHING_ENGINE',
      projectType: params.projectType || null,
      sectorCode,
      actionCode,
      targetCountries: params.targetCountries || [],
      mobilityGoal: params.mobilityGoal || null,
      activityFormat: params.activityFormat || null,
      participantType: params.participantType || 'student',
      participantCount: Number(params.participantCount) || 6,
      accompanyingPersonsCount: Number(params.accompanyingPersonsCount) || 0,
      durationDays: Number(params.durationDays) || 14,
      startDate: params.startDate || null,
      endDate: params.endDate || null,
      ageGroup: params.ageGroup || null,
      vetField: params.vetField || null,
      iscedCode: params.iscedCode || null,
      venueCity: params.venueCity || null,
      languages: params.languages || [],
      logisticsRequired: params.logisticsRequired || {},
      specialNeeds: params.specialNeeds || {},
    },
  };
}

/**
 * Converts active /directory filters into a Demand Pool prefill draft.
 */
export function buildDemandSnapshotFromDirectory(params: {
  activeCategory: string;
  searchTerm?: string;
  selectedCity?: string;
  selectedDistrict?: string;
  selectedType?: string;
  selectedSector?: 'ALL' | SectorCode;
  selectedRole?: string;
  selectedDirection?: string;
  sendingCountry?: string;
}): DemandPoolPrefillDraft {
  const sectorCode: SectorCode =
    params.selectedSector && params.selectedSector !== 'ALL'
      ? params.selectedSector
      : params.activeCategory === 'HALK_EGITIM' || params.activeCategory === 'OLGUNLASMA'
        ? 'ADU'
        : 'VET';
  const actionCode = DEFAULT_ACTION_BY_SECTOR[sectorCode];

  return {
    sourceContext: 'DIRECTORY',
    sectorCode,
    actionCode,
    sendingCountry: (params.sendingCountry || 'TR').toUpperCase(),
    preferredTargetCountries: [],
    participantType: sectorCode === 'ADU' ? 'adult_learner' : 'student',
    participantCount: 10,
    durationDays: 14,
    supportNeeds: {
      accommodation: true,
      meals: false,
      transfers: false,
    },
    filterSnapshot: {
      source: 'DIRECTORY',
      activeCategory: params.activeCategory,
      searchTerm: params.searchTerm || '',
      selectedCity: params.selectedCity || '',
      selectedDistrict: params.selectedDistrict || '',
      selectedType: params.selectedType || 'all',
      selectedSector: params.selectedSector || 'ALL',
      selectedRole: params.selectedRole || 'ALL',
      selectedDirection: params.selectedDirection || 'ALL',
    },
    notes: params.searchTerm
      ? `Kurum rehberi araması: "${params.searchTerm}"`
      : undefined,
  };
}

/**
 * Converts active /partner-search filters into a Demand Pool prefill draft.
 */
export function buildDemandSnapshotFromPartnerSearch(params: {
  sectorCode?: SectorCode | 'ALL';
  actionCode?: string;
  targetCountry?: string;
  posterRole?: string;
  callRound?: string;
  workingLanguage?: string;
  status?: string;
  search?: string;
  sendingCountry?: string;
}): DemandPoolPrefillDraft {
  let sectorCode: SectorCode =
    params.sectorCode && params.sectorCode !== 'ALL' ? params.sectorCode : 'VET';
  let actionCode =
    params.actionCode && params.actionCode !== 'ALL' ? params.actionCode : '';

  if (actionCode) {
    const suffix = actionCode.split('-')[1] as SectorCode | undefined;
    if (
      suffix === 'VET' ||
      suffix === 'SCH' ||
      suffix === 'ADU' ||
      suffix === 'YOU' ||
      suffix === 'HED'
    ) {
      sectorCode = suffix;
    }
  } else {
    actionCode = DEFAULT_ACTION_BY_SECTOR[sectorCode];
  }

  const preferredTargetCountries =
    params.targetCountry && params.targetCountry !== 'ALL'
      ? sanitizeCountryList([params.targetCountry])
      : [];

  return {
    sourceContext: 'PARTNER_SEARCH',
    sectorCode,
    actionCode,
    sendingCountry: (params.sendingCountry || 'TR').toUpperCase(),
    preferredTargetCountries,
    participantType: sectorCode === 'YOU' ? 'youth' : 'staff',
    participantCount: sectorCode === 'YOU' ? 20 : 6,
    startWindow: params.callRound || undefined,
    durationDays: sectorCode === 'YOU' ? 7 : 10,
    supportNeeds: {
      accommodation: true,
      meals: false,
      transfers: false,
    },
    filterSnapshot: {
      source: 'PARTNER_SEARCH',
      sectorCode: params.sectorCode || 'ALL',
      actionCode: params.actionCode || 'ALL',
      targetCountry: params.targetCountry || 'ALL',
      posterRole: params.posterRole || 'ALL',
      callRound: params.callRound || '',
      workingLanguage: params.workingLanguage || 'ALL',
      status: params.status || 'ALL',
      search: params.search || '',
    },
    notes: params.search ? `Ortak arama sorgusu: "${params.search}"` : undefined,
  };
}
