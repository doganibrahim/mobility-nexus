import {
  ActionCode,
  SectorCode,
  YouthMarketplaceAccommodationType,
  YouthMarketplaceMetadata,
} from '@mobility-nexus/types';

export interface MarketplaceSectorMeta {
  sector: SectorCode;
  labelTr: string;
  labelEn: string;
  shortLabel: string;
  actionPairLabel: string;
  actions: ActionCode[];
  badgeClassName: string;
  actionBadgeClassName: string;
}

const VALID_MARKETPLACE_SECTORS: SectorCode[] = ['VET', 'SCH', 'ADU', 'YOU', 'HED'];

export const MARKETPLACE_SECTOR_META: Record<SectorCode, MarketplaceSectorMeta> = {
  VET: {
    sector: 'VET',
    labelTr: 'Mesleki Eğitim (VET)',
    labelEn: 'Vocational Education (VET)',
    shortLabel: 'VET',
    actionPairLabel: 'KA121/KA122-VET',
    actions: ['KA121-VET', 'KA122-VET'],
    badgeClassName: 'bg-blue-50 text-blue-800 border-blue-200',
    actionBadgeClassName: 'bg-blue-50/70 text-blue-700 border-blue-200/80',
  },
  SCH: {
    sector: 'SCH',
    labelTr: 'Okul Eğitimi (SCH)',
    labelEn: 'School Education (SCH)',
    shortLabel: 'Okul Eğitimi',
    actionPairLabel: 'KA121/KA122-SCH',
    actions: ['KA121-SCH', 'KA122-SCH'],
    badgeClassName: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    actionBadgeClassName: 'bg-indigo-50/70 text-indigo-700 border-indigo-200/80',
  },
  ADU: {
    sector: 'ADU',
    labelTr: 'Yetişkin Eğitimi (ADU)',
    labelEn: 'Adult Education (ADU)',
    shortLabel: 'Yetişkin Eğitimi',
    actionPairLabel: 'KA121/KA122-ADU',
    actions: ['KA121-ADU', 'KA122-ADU'],
    badgeClassName: 'bg-teal-50 text-teal-800 border-teal-200',
    actionBadgeClassName: 'bg-teal-50/70 text-teal-800 border-teal-200/80',
  },
  YOU: {
    sector: 'YOU',
    labelTr: 'Gençlik (YOU)',
    labelEn: 'Youth (YOU)',
    shortLabel: 'Gençlik',
    actionPairLabel: 'KA151/152/153-YOU',
    actions: ['KA151-YOU', 'KA152-YOU', 'KA153-YOU'],
    badgeClassName: 'bg-amber-50 text-amber-800 border-amber-200',
    actionBadgeClassName: 'bg-amber-50/70 text-amber-800 border-amber-200/80',
  },
  HED: {
    sector: 'HED',
    labelTr: 'Yükseköğretim (HED)',
    labelEn: 'Higher Education (HED)',
    shortLabel: 'Yükseköğretim',
    actionPairLabel: 'KA131-HED',
    actions: ['KA131-HED'],
    badgeClassName: 'bg-purple-50 text-purple-800 border-purple-200',
    actionBadgeClassName: 'bg-purple-50/70 text-purple-800 border-purple-200/80',
  },
};

export const HOST_SELECTABLE_SECTORS: SectorCode[] = ['VET', 'SCH', 'ADU', 'YOU', 'HED'];

/**
 * Normalizes listing sectors and defaults legacy listings without sector metadata to ['VET'].
 */
export function normalizeMarketplaceSectors(
  sectors?: SectorCode[] | null,
  fallbackSector: SectorCode = 'VET',
): SectorCode[] {
  const cleaned = Array.isArray(sectors)
    ? Array.from(
        new Set(
          sectors.filter((s): s is SectorCode =>
            VALID_MARKETPLACE_SECTORS.includes(s),
          ),
        ),
      )
    : [];
  if (cleaned.length > 0) return cleaned;
  return [VALID_MARKETPLACE_SECTORS.includes(fallbackSector) ? fallbackSector : 'VET'];
}

/**
 * Derives canonical Erasmus+ action codes (KA121/KA122 per sector) when not explicitly passed.
 */
export function deriveMarketplaceActions(
  sectors?: SectorCode[] | null,
  explicitActions?: ActionCode[] | null,
): ActionCode[] {
  if (Array.isArray(explicitActions) && explicitActions.length > 0) {
    return Array.from(new Set(explicitActions));
  }
  const normalizedSectors = normalizeMarketplaceSectors(sectors);
  const derived = normalizedSectors.flatMap(
    (sector) => MARKETPLACE_SECTOR_META[sector]?.actions || [],
  );
  return Array.from(new Set(derived));
}

export function getMarketplaceSectorMeta(sector: SectorCode): MarketplaceSectorMeta {
  return MARKETPLACE_SECTOR_META[sector] || MARKETPLACE_SECTOR_META.VET;
}

/**
 * Formats compact KA121/KA122 action-pair badges per supported sector for Course/JobShadowing cards.
 */
export function formatActionPairBadges(
  sectors?: SectorCode[] | null,
  actions?: ActionCode[] | null,
): string[] {
  const normalizedSectors = normalizeMarketplaceSectors(sectors);
  const resolvedActions = deriveMarketplaceActions(normalizedSectors, actions);
  const badges: string[] = [];

  for (const sector of normalizedSectors) {
    const meta = MARKETPLACE_SECTOR_META[sector];
    if (!meta) continue;
    if (sector === 'VET' || sector === 'SCH' || sector === 'ADU') {
      const hasKa121 = resolvedActions.includes(`KA121-${sector}` as ActionCode);
      const hasKa122 = resolvedActions.includes(`KA122-${sector}` as ActionCode);
      if (hasKa121 && hasKa122) {
        badges.push(`KA121/KA122-${sector}`);
      } else if (hasKa121) {
        badges.push(`KA121-${sector}`);
      } else if (hasKa122) {
        badges.push(`KA122-${sector}`);
      } else {
        badges.push(meta.actionPairLabel);
      }
    } else {
      badges.push(meta.actionPairLabel);
    }
  }

  return Array.from(new Set(badges));
}

export interface MarketplaceSectorFilterable {
  supportedSectors?: SectorCode[];
  supportedActions?: ActionCode[];
  sector?: SectorCode;
  actionCode?: string;
}

export function matchesMarketplaceSectorFilter(
  item: MarketplaceSectorFilterable,
  selectedSector: string,
): boolean {
  if (!selectedSector || selectedSector === 'ALL') return true;
  const sectors = normalizeMarketplaceSectors(
    item.supportedSectors,
    item.sector || 'VET',
  );
  return sectors.includes(selectedSector as SectorCode);
}

export function matchesMarketplaceActionFilter(
  item: MarketplaceSectorFilterable,
  selectedActionCode: string,
): boolean {
  if (!selectedActionCode || selectedActionCode === 'ALL') return true;
  const sectors = normalizeMarketplaceSectors(
    item.supportedSectors,
    item.sector || 'VET',
  );
  const actions = deriveMarketplaceActions(sectors, item.supportedActions);
  if (actions.some((code) => code.includes(selectedActionCode))) {
    return true;
  }
  if (item.actionCode && item.actionCode.includes(selectedActionCode)) {
    return true;
  }
  return false;
}

export const YOUTH_ACCOMMODATION_LABELS: Record<
  YouthMarketplaceAccommodationType,
  { tr: string; en: string }
> = {
  YOUTH_HOSTEL: { tr: 'Gençlik Hosteli', en: 'Youth Hostel' },
  YOUTH_CENTER: { tr: 'Gençlik Merkezi', en: 'Youth Centre' },
  HOTEL: { tr: 'Otel / Pansiyon', en: 'Hotel / Guesthouse' },
  HOST_FAMILY: { tr: 'Ev Sahibi Aile', en: 'Host Family' },
  CAMPUS: { tr: 'Kampüs / Yurt', en: 'Campus / Residence' },
};

export interface YouthListingBadge {
  key: 'age' | 'apv' | 'accommodation' | 'youthpass' | 'quota';
  label: string;
  className: string;
}

/**
 * Generates Youth (KA151/152/153-YOU) metadata badges for CourseCard and JobShadowingCard:
 * participant age group, APV support, accommodation type, Youthpass certificate, and exchange quota.
 */
export function getYouthListingBadges(
  youthMetadata: YouthMarketplaceMetadata | undefined,
  sectors?: SectorCode[] | null,
  actions?: ActionCode[] | null,
  locale: 'tr' | 'en' = 'tr',
): YouthListingBadge[] {
  const normalizedSectors = normalizeMarketplaceSectors(sectors);
  const resolvedActions = deriveMarketplaceActions(normalizedSectors, actions);
  const isYouthListing =
    Boolean(youthMetadata) ||
    normalizedSectors.includes('YOU') ||
    resolvedActions.some((a) => a.endsWith('-YOU'));

  if (!isYouthListing) return [];

  const isTr = locale === 'tr';
  const badges: YouthListingBadge[] = [];

  const programType =
    youthMetadata?.youthProgramType ||
    (resolvedActions.includes('KA152-YOU')
      ? 'KA152-YOU'
      : resolvedActions.includes('KA153-YOU')
        ? 'KA153-YOU'
        : 'KA151-YOU');

  const ageRaw = youthMetadata?.ageRangeLabel;
  const ageLabel =
    ageRaw === 'NO_AGE_LIMIT' || (!ageRaw && programType === 'KA153-YOU')
      ? isTr
        ? 'Yaş Sınırı Yok (KA153-YOU)'
        : 'No Upper Age Limit (KA153-YOU)'
      : isTr
        ? `${ageRaw || '13–30'} Yaş`
        : `Ages ${ageRaw || '13–30'}`;

  badges.push({
    key: 'age',
    label: ageLabel,
    className: 'bg-amber-50 text-amber-900 border-amber-200',
  });

  if (youthMetadata?.apvSupported) {
    badges.push({
      key: 'apv',
      label: isTr ? 'APV Destekli (1–2 Gün)' : 'APV Supported (1–2 Days)',
      className: 'bg-sky-50 text-sky-900 border-sky-200',
    });
  }

  if (youthMetadata?.accommodationType) {
    const accCfg = YOUTH_ACCOMMODATION_LABELS[youthMetadata.accommodationType];
    if (accCfg) {
      badges.push({
        key: 'accommodation',
        label: isTr ? `Konaklama: ${accCfg.tr}` : `Stay: ${accCfg.en}`,
        className: 'bg-slate-100 text-slate-800 border-slate-200',
      });
    }
  }

  if (youthMetadata?.youthpassCertified !== false) {
    badges.push({
      key: 'youthpass',
      label: isTr ? 'Youthpass Sertifikalı' : 'Youthpass Certified',
      className: 'bg-purple-50 text-purple-900 border-purple-200',
    });
  }

  if (youthMetadata?.exchangeGroupQuota && youthMetadata.exchangeGroupQuota > 0) {
    badges.push({
      key: 'quota',
      label: isTr
        ? `Grup Kontenjanı: ${youthMetadata.exchangeGroupQuota} Genç`
        : `Group Quota: ${youthMetadata.exchangeGroupQuota} Youth`,
      className: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    });
  }

  return badges;
}

export function validateYouthApplicationOrInquiry(params: {
  projectType: string;
  groupSize: number;
  groupLeaderName?: string;
  groupLeaderAge?: number;
  locale?: 'tr' | 'en';
}): { isValid: boolean; error?: string } {
  const isTr = (params.locale || 'tr') === 'tr';
  const type = (params.projectType || '').toUpperCase();
  if (!type.endsWith('-YOU')) {
    return { isValid: true };
  }

  if (!params.groupSize || params.groupSize < 1) {
    return {
      isValid: false,
      error: isTr
        ? 'Gençlik grubu katılımcı sayısı en az 1 olmalıdır.'
        : 'Youth group size must be at least 1.',
    };
  }

  if (type === 'KA152-YOU') {
    if (!params.groupLeaderName?.trim()) {
      return {
        isValid: false,
        error: isTr
          ? 'KA152-YOU Gençlik Değişimi talebi için 18+ Grup Lideri adı zorunludur.'
          : '18+ Group Leader name is required for KA152-YOU Youth Exchange requests.',
      };
    }
    if (!params.groupLeaderAge || params.groupLeaderAge < 18) {
      return {
        isValid: false,
        error: isTr
          ? 'KA152-YOU Grup Lideri en az 18 yaşında olmalıdır.'
          : 'KA152-YOU Group Leader must be at least 18 years old.',
      };
    }
  }

  if (type === 'KA153-YOU' && params.groupSize > 50) {
    return {
      isValid: false,
      error: isTr
        ? 'KA153-YOU Gençlik Çalışanı faaliyetlerinde en fazla 50 katılımcı talep edilebilir.'
        : 'KA153-YOU Mobility of Youth Workers allows up to 50 participants.',
    };
  }

  return { isValid: true };
}
