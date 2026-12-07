import type {
  PartnerSearchListingStatus,
  PartnerSearchPosterRole,
  PartnerSearchProposedRole,
  SectorCode,
} from '@mobility-nexus/types';

export const PARTNER_SEARCH_UI_ACTIONS: readonly string[] = [
  'KA121-VET',
  'KA122-VET',
  'KA121-SCH',
  'KA122-SCH',
  'KA121-ADU',
  'KA122-ADU',
  'KA131-HED',
  'KA151-YOU',
  'KA152-YOU',
  'KA153-YOU',
  'KA154-YOU',
  'KA210-VET',
  'KA210-SCH',
  'KA210-ADU',
  'KA210-YOU',
  'KA220-VET',
  'KA220-SCH',
  'KA220-ADU',
  'KA220-YOU',
  'KA220-HED',
] as const;

export const PARTNER_SEARCH_SECTOR_META: Record<
  SectorCode,
  {
    code: SectorCode;
    labelTr: string;
    labelEn: string;
    badgeClass: string;
  }
> = {
  VET: {
    code: 'VET',
    labelTr: 'Mesleki Eğitim (VET)',
    labelEn: 'Vocational Education (VET)',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  SCH: {
    code: 'SCH',
    labelTr: 'Okul Eğitimi (SCH)',
    labelEn: 'School Education (SCH)',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  ADU: {
    code: 'ADU',
    labelTr: 'Yetişkin Eğitimi (ADU)',
    labelEn: 'Adult Education (ADU)',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  YOU: {
    code: 'YOU',
    labelTr: 'Gençlik (YOU)',
    labelEn: 'Youth (YOU)',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  HED: {
    code: 'HED',
    labelTr: 'Yükseköğretim (HED)',
    labelEn: 'Higher Education (HED)',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
};

export const PARTNER_SEARCH_POSTER_ROLE_META: Record<
  PartnerSearchPosterRole,
  {
    code: PartnerSearchPosterRole;
    labelTr: string;
    labelEn: string;
    descTr: string;
    descEn: string;
    badgeClass: string;
  }
> = {
  COORDINATOR: {
    code: 'COORDINATOR',
    labelTr: 'Koordinatör Kurum',
    labelEn: 'Coordinator Organisation',
    descTr: 'Proje başvurusunu yürüten ve uluslararası ortak arayan kurum',
    descEn: 'Lead applicant seeking international consortium partners',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  HOST: {
    code: 'HOST',
    labelTr: 'Ev Sahibi Kurum',
    labelEn: 'Host / Receiving Organisation',
    descTr: 'Yurt dışından katılımcı veya ortak proje ekibi ağırlamaya hazır kurum',
    descEn: 'Receiving organisation ready to host international learners or staff',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  SENDING_PARTNER: {
    code: 'SENDING_PARTNER',
    labelTr: 'Gönderici Ortak',
    labelEn: 'Sending Partner',
    descTr: 'Katılımcı göndermek veya konsorsiyuma ortak olmak isteyen kurum',
    descEn: 'Sending organisation looking to join a mobility or KA2 consortium',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
};

export const PARTNER_SEARCH_PROPOSED_ROLE_META: Record<
  PartnerSearchProposedRole,
  {
    code: PartnerSearchProposedRole;
    labelTr: string;
    labelEn: string;
  }
> = {
  HOST: {
    code: 'HOST',
    labelTr: 'Ev Sahibi (Host) Kurum',
    labelEn: 'Host / Receiving Organisation',
  },
  SENDING_PARTNER: {
    code: 'SENDING_PARTNER',
    labelTr: 'Gönderici Ortak',
    labelEn: 'Sending Partner',
  },
  COORDINATOR: {
    code: 'COORDINATOR',
    labelTr: 'Proje Koordinatörü',
    labelEn: 'Project Coordinator',
  },
  PARTNER: {
    code: 'PARTNER',
    labelTr: 'Proje Ortağı (KA2 / Genel)',
    labelEn: 'Project Partner (KA2 / General)',
  },
};

export const PARTNER_SEARCH_STATUS_META: Record<
  PartnerSearchListingStatus,
  {
    labelTr: string;
    labelEn: string;
    badgeClass: string;
  }
> = {
  OPEN: {
    labelTr: 'Başvurulara Açık',
    labelEn: 'Open',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  PAUSED: {
    labelTr: 'Duraklatıldı',
    labelEn: 'Paused',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  FILLED: {
    labelTr: 'Ortaklık Doldu',
    labelEn: 'Filled',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  CLOSED: {
    labelTr: 'Kapatıldı',
    labelEn: 'Closed',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  EXPIRED: {
    labelTr: 'Süresi Doldu',
    labelEn: 'Expired',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const PARTNER_SEARCH_PRIORITY_TAGS = [
  {
    id: 'Inclusion & Diversity',
    labelTr: 'Kapsayıcılık ve Çeşitlilik',
    labelEn: 'Inclusion & Diversity',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  {
    id: 'Green Transition',
    labelTr: 'Yeşil Dönüşüm & Çevre',
    labelEn: 'Green Transition & Environment',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    id: 'Digital Transformation',
    labelTr: 'Dijital Dönüşüm',
    labelEn: 'Digital Transformation',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  {
    id: 'Civic Participation',
    labelTr: 'Demokratik Katılım',
    labelEn: 'Democratic Participation',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
] as const;

export const PARTNER_SEARCH_PARTNER_TYPES = [
  { id: 'VET_SCHOOL', labelTr: 'Mesleki ve Teknik Okul', labelEn: 'VET School / College' },
  { id: 'GENERAL_SCHOOL', labelTr: 'Genel Eğitim Okulu', labelEn: 'General Education School' },
  { id: 'ADULT_EDUCATION', labelTr: 'Yetişkin Eğitim Merkezi', labelEn: 'Adult Education Centre' },
  { id: 'YOUTH_NGO', labelTr: 'Gençlik Derneği / STK', labelEn: 'Youth NGO / Association' },
  { id: 'UNIVERSITY', labelTr: 'Üniversite / Yükseköğretim', labelEn: 'University / HEI' },
  { id: 'HOST_ENTERPRISE', labelTr: 'Ev Sahibi Kurum / İşletme', labelEn: 'Host Enterprise / Provider' },
  { id: 'PUBLIC_BODY', labelTr: 'Kamu Kurumu / Belediye', labelEn: 'Public Authority / Municipality' },
] as const;

export const PARTNER_SEARCH_WORKING_LANGUAGES = [
  { code: 'EN', labelTr: 'İngilizce (EN)', labelEn: 'English (EN)' },
  { code: 'DE', labelTr: 'Almanca (DE)', labelEn: 'German (DE)' },
  { code: 'FR', labelTr: 'Fransızca (FR)', labelEn: 'French (FR)' },
  { code: 'ES', labelTr: 'İspanyolca (ES)', labelEn: 'Spanish (ES)' },
  { code: 'IT', labelTr: 'İtalyanca (IT)', labelEn: 'Italian (IT)' },
  { code: 'TR', labelTr: 'Türkçe (TR)', labelEn: 'Turkish (TR)' },
  { code: 'PL', labelTr: 'Lehçe (PL)', labelEn: 'Polish (PL)' },
  { code: 'NL', labelTr: 'Felemenkçe (NL)', labelEn: 'Dutch (NL)' },
  { code: 'PT', labelTr: 'Portekizce (PT)', labelEn: 'Portuguese (PT)' },
  { code: 'EL', labelTr: 'Yunanca (EL)', labelEn: 'Greek (EL)' },
] as const;

export const PARTNER_SEARCH_CALL_ROUNDS = [
  '2026-R1',
  '2026-R2',
  '2026-R3',
  '2027-R1',
] as const;

export const INSTITUTIONAL_ROLE_OPTIONS = [
  { code: 'SENDING_PARTNER', labelTr: 'Gönderici Kurum', labelEn: 'Sending Organisation' },
  { code: 'HOST', labelTr: 'Ev Sahibi (Host) Kurum', labelEn: 'Host / Receiving Organisation' },
  { code: 'COORDINATOR', labelTr: 'Koordinatör Kurum', labelEn: 'Coordinator Organisation' },
  { code: 'PARTNER', labelTr: 'Proje Ortağı', labelEn: 'Project Partner' },
] as const;

export interface PartnerSearchUiFilters {
  search: string;
  sectorCode: SectorCode | 'ALL';
  actionCode: string;
  posterRole: PartnerSearchPosterRole | 'ALL';
  targetCountry: string;
  callRound: string;
  workingLanguage: string;
  status: PartnerSearchListingStatus | 'ALL';
}

export const DEFAULT_PARTNER_SEARCH_FILTERS: PartnerSearchUiFilters = {
  search: '',
  sectorCode: 'ALL',
  actionCode: 'ALL',
  posterRole: 'ALL',
  targetCountry: 'ALL',
  callRound: '',
  workingLanguage: 'ALL',
  status: 'ALL',
};

export interface DeadlineCountdownInfo {
  daysRemaining: number | null;
  state: 'UPCOMING' | 'URGENT' | 'TODAY' | 'EXPIRED' | 'UNSPECIFIED';
  labelTr: string;
  labelEn: string;
  badgeClass: string;
}

export function getActionsForSector(sectorCode: SectorCode | 'ALL' | string): string[] {
  const normalized = (sectorCode || 'ALL').toUpperCase();
  if (!normalized || normalized === 'ALL') {
    return [...PARTNER_SEARCH_UI_ACTIONS];
  }
  return PARTNER_SEARCH_UI_ACTIONS.filter((action) => action.endsWith(`-${normalized}`));
}

export function getDeadlineCountdown(
  applicationDeadline?: string | null,
  referenceDate: Date = new Date(),
): DeadlineCountdownInfo {
  if (!applicationDeadline || !/^\d{4}-\d{2}-\d{2}$/.test(applicationDeadline.trim())) {
    return {
      daysRemaining: null,
      state: 'UNSPECIFIED',
      labelTr: 'Son tarih belirtilmedi',
      labelEn: 'No deadline set',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }

  const [year, month, day] = applicationDeadline.trim().split('-').map(Number);
  const deadlineUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate(),
  );
  const diffDays = Math.round((deadlineUtc - todayUtc) / (24 * 60 * 60 * 1000));

  if (diffDays < 0) {
    return {
      daysRemaining: diffDays,
      state: 'EXPIRED',
      labelTr: `${Math.abs(diffDays)} gün önce doldu`,
      labelEn: `Expired ${Math.abs(diffDays)}d ago`,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }

  if (diffDays === 0) {
    return {
      daysRemaining: 0,
      state: 'TODAY',
      labelTr: 'Son başvuru günü!',
      labelEn: 'Due today!',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }

  if (diffDays <= 14) {
    return {
      daysRemaining: diffDays,
      state: 'URGENT',
      labelTr: `${diffDays} gün kaldı`,
      labelEn: `${diffDays} days left`,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }

  return {
    daysRemaining: diffDays,
    state: 'UPCOMING',
    labelTr: `${diffDays} gün kaldı`,
    labelEn: `${diffDays} days left`,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}

export function deriveActiveInstitutionalRoles(
  currentOrg: any,
  currentHost: any,
  orgType: 'SCHOOL' | 'HOST' | null,
): string[] {
  const roles = new Set<string>();

  if (Array.isArray(currentOrg?.capabilities)) {
    for (const cap of currentOrg.capabilities) {
      const upper = String(cap).toUpperCase();
      if (upper === 'HOSTING' || upper === 'HOST') roles.add('HOST');
      if (upper === 'SENDING') {
        roles.add('SENDING_PARTNER');
        roles.add('COORDINATOR');
      }
      if (upper === 'COORDINATOR') roles.add('COORDINATOR');
    }
  }

  if (currentHost || orgType === 'HOST') {
    roles.add('HOST');
  }

  if (currentOrg || orgType === 'SCHOOL') {
    roles.add('SENDING_PARTNER');
    roles.add('COORDINATOR');
  }

  if (roles.size > 0) {
    roles.add('PARTNER');
  }

  return Array.from(roles);
}

export function buildPartnerSearchQueryString(
  filters: PartnerSearchUiFilters,
  organisationId?: string,
): string {
  const params = new URLSearchParams();

  if (filters.sectorCode && filters.sectorCode !== 'ALL') {
    params.set('sectorCode', filters.sectorCode);
  }
  if (filters.actionCode && filters.actionCode !== 'ALL') {
    params.set('actionCode', filters.actionCode);
  }
  if (filters.posterRole && filters.posterRole !== 'ALL') {
    params.set('posterRole', filters.posterRole);
  }
  if (filters.targetCountry && filters.targetCountry !== 'ALL') {
    params.set('targetCountry', filters.targetCountry);
  }
  if (filters.callRound && filters.callRound.trim()) {
    params.set('callRound', filters.callRound.trim());
  }
  if (filters.workingLanguage && filters.workingLanguage !== 'ALL') {
    params.set('workingLanguage', filters.workingLanguage);
  }
  if (filters.status && filters.status !== 'ALL') {
    params.set('status', filters.status);
  }
  if (filters.search && filters.search.trim()) {
    params.set('search', filters.search.trim());
  }
  if (organisationId && organisationId.trim()) {
    params.set('organisationId', organisationId.trim());
  }

  return params.toString();
}

export function countActivePartnerSearchFilters(filters: PartnerSearchUiFilters): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.sectorCode !== 'ALL') count += 1;
  if (filters.actionCode !== 'ALL') count += 1;
  if (filters.posterRole !== 'ALL') count += 1;
  if (filters.targetCountry !== 'ALL') count += 1;
  if (filters.callRound.trim()) count += 1;
  if (filters.workingLanguage !== 'ALL') count += 1;
  if (filters.status !== 'ALL') count += 1;
  return count;
}
