/**
 * ErasmusMobility - Comprehensive Erasmus+ Eligible Countries Reference
 * 
 * Official 33 Erasmus+ Programme Countries:
 * - 27 European Union Member States
 * - 6 Third Countries Associated to the Programme (Türkiye, Norveç, İzlanda, Lihtenştayn, Kuzey Makedonya, Sırbistan)
 * + İsviçre (CH) ve Birleşik Krallık (UK) ikili/özel ortaklık opsiyonları
 */

import type { ActionCode, MobilityDirection } from '@mobility-nexus/types';

export type ProgrammeCountryGroup = 'EU27' | 'ASSOCIATED_THIRD' | 'PARTNER_REGION';

export interface ErasmusCountry {
  code: string;
  nameTr: string;
  nameEn: string;
  flagEmoji: string;
  isEuMember: boolean;
  programmeCountryGroup: ProgrammeCountryGroup;
  grantGroup: 1 | 2 | 3;
}

export const ERASMUS_COUNTRIES: ErasmusCountry[] = [
  // European Union (27)
  { code: 'DE', nameTr: 'Almanya', nameEn: 'Germany', flagEmoji: '🇩🇪', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'AT', nameTr: 'Avusturya', nameEn: 'Austria', flagEmoji: '🇦🇹', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'BE', nameTr: 'Belçika', nameEn: 'Belgium', flagEmoji: '🇧🇪', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'BG', nameTr: 'Bulgaristan', nameEn: 'Bulgaria', flagEmoji: '🇧🇬', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'CZ', nameTr: 'Çekya', nameEn: 'Czechia', flagEmoji: '🇨🇿', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'DK', nameTr: 'Danimarka', nameEn: 'Denmark', flagEmoji: '🇩🇰', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 1 },
  { code: 'EE', nameTr: 'Estonya', nameEn: 'Estonia', flagEmoji: '🇪🇪', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'FI', nameTr: 'Finlandiya', nameEn: 'Finland', flagEmoji: '🇫🇮', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 1 },
  { code: 'FR', nameTr: 'Fransa', nameEn: 'France', flagEmoji: '🇫🇷', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'HR', nameTr: 'Hırvatistan', nameEn: 'Croatia', flagEmoji: '🇭🇷', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'NL', nameTr: 'Hollanda', nameEn: 'Netherlands', flagEmoji: '🇳🇱', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'IE', nameTr: 'İrlanda', nameEn: 'Ireland', flagEmoji: '🇮🇪', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 1 },
  { code: 'ES', nameTr: 'İspanya', nameEn: 'Spain', flagEmoji: '🇪🇸', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'SE', nameTr: 'İsveç', nameEn: 'Sweden', flagEmoji: '🇸🇪', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 1 },
  { code: 'IT', nameTr: 'İtalya', nameEn: 'Italy', flagEmoji: '🇮🇹', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'CY', nameTr: 'Kıbrıs', nameEn: 'Cyprus', flagEmoji: '🇨🇾', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'LV', nameTr: 'Letonya', nameEn: 'Latvia', flagEmoji: '🇱🇻', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'LT', nameTr: 'Litvanya', nameEn: 'Lithuania', flagEmoji: '🇱🇹', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'LU', nameTr: 'Lüksemburg', nameEn: 'Luxembourg', flagEmoji: '🇱🇺', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 1 },
  { code: 'HU', nameTr: 'Macaristan', nameEn: 'Hungary', flagEmoji: '🇭🇺', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'MT', nameTr: 'Malta', nameEn: 'Malta', flagEmoji: '🇲🇹', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'PL', nameTr: 'Polonya', nameEn: 'Poland', flagEmoji: '🇵🇱', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'PT', nameTr: 'Portekiz', nameEn: 'Portugal', flagEmoji: '🇵🇹', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },
  { code: 'RO', nameTr: 'Romanya', nameEn: 'Romania', flagEmoji: '🇷🇴', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'SK', nameTr: 'Slovakya', nameEn: 'Slovakia', flagEmoji: '🇸🇰', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'SI', nameTr: 'Slovenya', nameEn: 'Slovenia', flagEmoji: '🇸🇮', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 3 },
  { code: 'GR', nameTr: 'Yunanistan', nameEn: 'Greece', flagEmoji: '🇬🇷', isEuMember: true, programmeCountryGroup: 'EU27', grantGroup: 2 },

  // Third Countries Associated to the Programme (6)
  { code: 'TR', nameTr: 'Türkiye', nameEn: 'Türkiye', flagEmoji: '🇹🇷', isEuMember: false, programmeCountryGroup: 'ASSOCIATED_THIRD', grantGroup: 3 },
  { code: 'NO', nameTr: 'Norveç', nameEn: 'Norway', flagEmoji: '🇳🇴', isEuMember: false, programmeCountryGroup: 'ASSOCIATED_THIRD', grantGroup: 1 },
  { code: 'IS', nameTr: 'İzlanda', nameEn: 'Iceland', flagEmoji: '🇮🇸', isEuMember: false, programmeCountryGroup: 'ASSOCIATED_THIRD', grantGroup: 1 },
  { code: 'LI', nameTr: 'Lihtenştayn', nameEn: 'Liechtenstein', flagEmoji: '🇱🇮', isEuMember: false, programmeCountryGroup: 'ASSOCIATED_THIRD', grantGroup: 1 },
  { code: 'MK', nameTr: 'Kuzey Makedonya', nameEn: 'North Macedonia', flagEmoji: '🇲🇰', isEuMember: false, programmeCountryGroup: 'ASSOCIATED_THIRD', grantGroup: 3 },
  { code: 'RS', nameTr: 'Sırbistan', nameEn: 'Serbia', flagEmoji: '🇷🇸', isEuMember: false, programmeCountryGroup: 'ASSOCIATED_THIRD', grantGroup: 3 },

  // Bilateral & Partner Countries
  { code: 'CH', nameTr: 'İsviçre', nameEn: 'Switzerland', flagEmoji: '🇨🇭', isEuMember: false, programmeCountryGroup: 'PARTNER_REGION', grantGroup: 1 },
  { code: 'UK', nameTr: 'Birleşik Krallık', nameEn: 'United Kingdom', flagEmoji: '🇬🇧', isEuMember: false, programmeCountryGroup: 'PARTNER_REGION', grantGroup: 1 },
];

export interface EligibleReceivingCountriesOptions {
  allowNational?: boolean;
  includePartnerRegions?: boolean;
}

/**
 * Returns eligible receiving/host countries for a given sending country and action code.
 * Supports TR -> EU, EU -> TR, EU -> EU and National (KA154-YOU) routes.
 */
export function getEligibleReceivingCountries(
  sendingCountryCode: string | null | undefined = 'TR',
  actionCode?: ActionCode | string | null,
  options?: EligibleReceivingCountriesOptions,
): ErasmusCountry[] {
  const normalizedSending = (sendingCountryCode || 'TR').trim().toUpperCase();
  const normalizedAction = (actionCode || '').trim().toUpperCase();
  const allowNational =
    options?.allowNational === true ||
    (normalizedAction === 'KA154-YOU' && options?.allowNational !== false);
  const includePartnerRegions = options?.includePartnerRegions !== false;

  return ERASMUS_COUNTRIES.filter((country) => {
    if (!includePartnerRegions && country.programmeCountryGroup === 'PARTNER_REGION') {
      return false;
    }
    if (!allowNational && country.code === normalizedSending) {
      return false;
    }
    return true;
  });
}

/**
 * Resolves international mobility direction between sending and receiving countries.
 */
export function resolveMobilityDirection(
  sendingCountryCode?: string | null,
  receivingCountryCode?: string | null,
): MobilityDirection {
  const sending = (sendingCountryCode || 'TR').trim().toUpperCase();
  const receiving = (receivingCountryCode || '').trim().toUpperCase();

  if (!receiving || sending === receiving) {
    return 'NATIONAL';
  }
  if (sending === 'TR' && receiving !== 'TR') {
    return 'TR_TO_EU';
  }
  if (sending !== 'TR' && receiving === 'TR') {
    return 'EU_TO_TR';
  }
  return 'EU_TO_EU';
}

/**
 * Legacy alias for default TR -> Abroad host destination countries.
 * Preserved for backwards compatibility with existing VET components.
 */
export const ERASMUS_HOSTING_COUNTRIES: ErasmusCountry[] = getEligibleReceivingCountries('TR');

// Quick Flag + Name Dictionary (e.g. 'DE' -> '🇩🇪 Almanya')
export const ERASMUS_COUNTRY_FLAGS_TR: Record<string, string> = ERASMUS_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.code] = `${c.flagEmoji} ${c.nameTr}`;
    return acc;
  },
  {} as Record<string, string>
);

export const ERASMUS_COUNTRY_FLAGS_EN: Record<string, string> = ERASMUS_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.code] = `${c.flagEmoji} ${c.nameEn}`;
    return acc;
  },
  {} as Record<string, string>
);

export const ERASMUS_COUNTRY_MAP_TR: Record<string, string> = ERASMUS_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.code] = c.nameTr;
    return acc;
  },
  {} as Record<string, string>
);

export const ERASMUS_COUNTRY_MAP_EN: Record<string, string> = ERASMUS_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.code] = c.nameEn;
    return acc;
  },
  {} as Record<string, string>
);

export function getCountryFlagLabel(code?: string | null, lang: 'tr' | 'en' = 'tr'): string {
  if (!code) return '';
  const upper = code.toUpperCase();
  const dict = lang === 'en' ? ERASMUS_COUNTRY_FLAGS_EN : ERASMUS_COUNTRY_FLAGS_TR;
  return dict[upper] || upper;
}

export function getCountryName(code?: string | null, lang: 'tr' | 'en' = 'tr'): string {
  if (!code) return '';
  const upper = code.toUpperCase();
  const dict = lang === 'en' ? ERASMUS_COUNTRY_MAP_EN : ERASMUS_COUNTRY_MAP_TR;
  return dict[upper] || upper;
}

export const MARKETPLACE_TAG_MAP_EN: Record<string, string> = {
  'Almanya': 'Germany',
  'İtalya': 'Italy',
  'İspanya': 'Spain',
  'Polonya': 'Poland',
  'Hollanda': 'Netherlands',
  'Çekya': 'Czechia',
  'Türkiye': 'Türkiye',
  'Endüstri 4.0': 'Industry 4.0',
  'Yeşil Beceriler': 'Green Skills',
  'Döngüsel Ekonomi': 'Circular Economy',
  'Dijital İkiz': 'Digital Twin',
  'Çıraklık Eğitimi': 'Apprenticeship Training',
  'Staj Mentörlüğü': 'Internship Mentoring',
  'Siber Güvenlik': 'Cybersecurity',
  'Bulut Bilişim': 'Cloud Computing',
  'Ağ Güvenliği': 'Network Security',
  'Yiyecek İçecek': 'Food and Beverage',
  'Mutfak Sanatları': 'Culinary Arts',
  'Yapay Zeka': 'Artificial Intelligence',
  'Akıllı Atölye': 'Smart Workshop',
  'Eko-Atölye': 'Eco-Workshop',
  'Robotik': 'Robotics',
  'Mekatronik': 'Mechatronics',
  'Gastronomi': 'Gastronomy',
  'Avusturya Modeli': 'Austrian Model',
  'Finlandiya VET': 'Finnish VET',
  'Siemens PLC': 'Siemens PLC',
  'Dual VET': 'Dual VET',
  'Cobot': 'Cobot',
  'CAD/CAM': 'CAD/CAM',
  'Linux': 'Linux',
  'HACCP': 'HACCP',
};

export function localizeMarketplaceTag(tag: string, lang: 'tr' | 'en' = 'tr'): string {
  if (lang === 'tr') return tag;
  return MARKETPLACE_TAG_MAP_EN[tag] || tag;
}
