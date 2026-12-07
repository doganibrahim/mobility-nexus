import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import type {
  PartnerSearchApplication,
  PartnerSearchApplicationStatus,
  PartnerSearchFilterQuery,
  PartnerSearchListing,
  PartnerSearchListingDto,
  PartnerSearchListingStatus,
  PartnerSearchPosterRole,
  PartnerSearchProposedRole,
  SectorCode,
  UpdatePartnerSearchListingDto,
} from '@mobility-nexus/types';
import { isValidOid, sanitizeInput } from './sanitize';

export const VALID_PARTNER_SEARCH_SECTORS: readonly SectorCode[] = [
  'VET',
  'SCH',
  'ADU',
  'YOU',
  'HED',
] as const;

export const VALID_PARTNER_SEARCH_ACTIONS: readonly string[] = [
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

export const VALID_POSTER_ROLES: readonly PartnerSearchPosterRole[] = [
  'COORDINATOR',
  'HOST',
  'SENDING_PARTNER',
] as const;

export const VALID_PROPOSED_ROLES: readonly PartnerSearchProposedRole[] = [
  'COORDINATOR',
  'HOST',
  'SENDING_PARTNER',
  'PARTNER',
] as const;

export const VALID_LISTING_STATUSES: readonly PartnerSearchListingStatus[] = [
  'OPEN',
  'PAUSED',
  'FILLED',
  'CLOSED',
  'EXPIRED',
] as const;

export const VALID_APPLICATION_STATUSES: readonly PartnerSearchApplicationStatus[] = [
  'PENDING',
  'ACCEPTED',
  'DECLINED',
  'WITHDRAWN',
] as const;

const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ROLE_COMPATIBILITY_MAP: Record<PartnerSearchProposedRole, readonly string[]> = {
  HOST: ['HOST', 'HOST_ORGANISATION', 'RECEIVING', 'RECEIVING_ORGANISATION', 'BOTH', 'PROVIDER'],
  SENDING_PARTNER: [
    'SENDING',
    'SENDING_PARTNER',
    'SENDING_ORGANISATION',
    'SCHOOL',
    'BENEFICIARY',
    'YOUTH_ORG',
    'YOUTH_ORGANISATION',
    'COORDINATOR',
    'BOTH',
  ],
  COORDINATOR: [
    'COORDINATOR',
    'SENDING',
    'SENDING_PARTNER',
    'SENDING_ORGANISATION',
    'SCHOOL',
    'BENEFICIARY',
    'YOUTH_ORG',
    'YOUTH_ORGANISATION',
    'BOTH',
  ],
  PARTNER: [
    'PARTNER',
    'HOST',
    'HOST_ORGANISATION',
    'RECEIVING',
    'RECEIVING_ORGANISATION',
    'SENDING',
    'SENDING_PARTNER',
    'SENDING_ORGANISATION',
    'SCHOOL',
    'BENEFICIARY',
    'YOUTH_ORG',
    'YOUTH_ORGANISATION',
    'COORDINATOR',
    'BOTH',
    'PROVIDER',
  ],
};

export interface PartnerSearchExtendedFilterQuery extends PartnerSearchFilterQuery {
  organisationId?: string;
}

export interface PartnerSearchApplicationInput {
  applicantOrgId: string;
  applicantOrgName?: string;
  applicantCountry: string;
  applicantActiveRoles: string[];
  proposedRole: PartnerSearchProposedRole;
  message: string;
  oidSnapshot: string;
  pifSummary?: Record<string, unknown>;
}

export interface ValidationOutcome<T> {
  ok: boolean;
  statusCode?: number;
  error?: string;
  data?: T;
}

interface LocalPartnerSearchStore {
  listings: PartnerSearchListing[];
  applications: PartnerSearchApplication[];
}

// Configurable local JSON file path (allows isolated testing without polluting repo data/)
let dataFilePath = path.join(process.cwd(), 'data', 'partner-search.json');

export function setPartnerSearchDataFilePathForTest(customPath: string | null): void {
  dataFilePath = customPath || path.join(process.cwd(), 'data', 'partner-search.json');
}

// Optional dynamic pg pool
let pgPool: any = null;
let pgChecked = false;

async function getPgPool(): Promise<any> {
  if (pgPool) return pgPool;
  if (pgChecked) return null;
  pgChecked = true;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  try {
    const pgPackage = 'pg';
    // @ts-ignore
    const { Pool } = await import(/* webpackIgnore: true */ pgPackage);
    const isSsl =
      process.env.DATABASE_SSL === 'true' ||
      connectionString.includes('sslmode=require') ||
      connectionString.includes('railway');

    pgPool = new Pool({
      connectionString,
      ssl: isSsl ? { rejectUnauthorized: false } : undefined,
      max: 5,
      connectionTimeoutMillis: 3000,
    });
    return pgPool;
  } catch {
    return null;
  }
}

export function buildPartnerSearchCorsHeaders(origin?: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && origin.trim() ? origin.trim() : '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Authorization, X-Organisation-Id, X-Correlation-Id',
    Vary: 'Origin',
  };
}

function sanitizeStringArray(values: unknown, uppercase = false): string[] {
  if (!Array.isArray(values)) return [];
  const cleaned = values
    .map((item) => sanitizeInput(item))
    .filter((item) => item.length > 0)
    .map((item) => (uppercase ? item.toUpperCase() : item));
  return Array.from(new Set(cleaned));
}

function sanitizePlainObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, unknown> = {};
  for (const [rawKey, rawVal] of Object.entries(value as Record<string, unknown>)) {
    const key = sanitizeInput(rawKey);
    if (!key) continue;
    if (typeof rawVal === 'string') {
      result[key] = sanitizeInput(rawVal);
    } else if (Array.isArray(rawVal)) {
      result[key] = rawVal.map((entry) => (typeof entry === 'string' ? sanitizeInput(entry) : entry));
    } else if (rawVal && typeof rawVal === 'object') {
      result[key] = sanitizePlainObject(rawVal);
    } else {
      result[key] = rawVal;
    }
  }
  return result;
}

function inferSectorFromAction(actionCode: string): SectorCode | null {
  const parts = actionCode.toUpperCase().split('-');
  const suffix = parts[1];
  if (
    suffix === 'VET' ||
    suffix === 'SCH' ||
    suffix === 'ADU' ||
    suffix === 'YOU' ||
    suffix === 'HED'
  ) {
    return suffix;
  }
  return null;
}

export function validateListingCreateInput(
  raw: Record<string, unknown>,
): ValidationOutcome<PartnerSearchListingDto> {
  const organisationId = sanitizeInput(raw.organisationId);
  if (!organisationId) {
    return { ok: false, statusCode: 400, error: 'Kurum kimliği (organisationId) zorunludur.' };
  }

  const actionCode = sanitizeInput(raw.actionCode).toUpperCase();
  if (!VALID_PARTNER_SEARCH_ACTIONS.includes(actionCode)) {
    return { ok: false, statusCode: 400, error: 'Geçersiz Erasmus+ eylem kodu.' };
  }

  const sectorCode = sanitizeInput(raw.sectorCode).toUpperCase() as SectorCode;
  if (!VALID_PARTNER_SEARCH_SECTORS.includes(sectorCode)) {
    return { ok: false, statusCode: 400, error: 'Geçersiz sektör kodu.' };
  }

  const inferredSector = inferSectorFromAction(actionCode);
  if (inferredSector && inferredSector !== sectorCode) {
    return {
      ok: false,
      statusCode: 400,
      error: `Eylem kodu (${actionCode}) ile sektör kodu (${sectorCode}) uyuşmuyor.`,
    };
  }

  const posterRole = sanitizeInput(raw.posterRole).toUpperCase() as PartnerSearchPosterRole;
  if (!VALID_POSTER_ROLES.includes(posterRole)) {
    return { ok: false, statusCode: 400, error: 'Geçersiz ilan sahibi rolü.' };
  }

  const titleTr = sanitizeInput(raw.titleTr);
  const titleEn = sanitizeInput(raw.titleEn);
  if (titleTr.length < 5 || titleEn.length < 5) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Türkçe ve İngilizce ilan başlıkları en az 5 karakter olmalıdır.',
    };
  }

  const descriptionTr = sanitizeInput(raw.descriptionTr);
  const descriptionEn = sanitizeInput(raw.descriptionEn);
  if (descriptionTr.length < 15 || descriptionEn.length < 15) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Türkçe ve İngilizce ilan açıklamaları en az 15 karakter olmalıdır.',
    };
  }

  const targetCountries = sanitizeStringArray(raw.targetCountries, true).filter((code) =>
    COUNTRY_CODE_REGEX.test(code),
  );
  if (targetCountries.length === 0) {
    return {
      ok: false,
      statusCode: 400,
      error: 'En az bir geçerli 2 harfli hedef ülke kodu belirtilmelidir.',
    };
  }

  const organisationOid = raw.organisationOid
    ? sanitizeInput(raw.organisationOid).toUpperCase()
    : undefined;
  if (organisationOid && !isValidOid(organisationOid)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'İlan sahibi kurum OID numarası geçersiz formatta (E + 8 rakam olmalıdır).',
    };
  }

  const organisationCountry = raw.organisationCountry
    ? sanitizeInput(raw.organisationCountry).toUpperCase()
    : undefined;
  if (organisationCountry && !COUNTRY_CODE_REGEX.test(organisationCountry)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'İlan sahibi kurum ülke kodu 2 harfli ISO formatında olmalıdır.',
    };
  }

  const applicationDeadline = raw.applicationDeadline
    ? sanitizeInput(raw.applicationDeadline)
    : undefined;
  if (applicationDeadline && !ISO_DATE_REGEX.test(applicationDeadline)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Son başvuru tarihi YYYY-MM-DD formatında olmalıdır.',
    };
  }

  const statusRaw = raw.status ? sanitizeInput(raw.status).toUpperCase() : 'OPEN';
  if (!VALID_LISTING_STATUSES.includes(statusRaw as PartnerSearchListingStatus)) {
    return { ok: false, statusCode: 400, error: 'Geçersiz ilan durumu.' };
  }

  const workingLanguages = sanitizeStringArray(raw.workingLanguages, true);

  return {
    ok: true,
    data: {
      organisationId,
      organisationName: raw.organisationName ? sanitizeInput(raw.organisationName) : undefined,
      organisationCountry,
      organisationOid,
      actionCode,
      sectorCode,
      posterRole,
      titleTr,
      titleEn,
      descriptionTr,
      descriptionEn,
      targetCountries,
      requiredPartnerTypes: sanitizeStringArray(raw.requiredPartnerTypes),
      priorityTags: sanitizeStringArray(raw.priorityTags),
      callRound: raw.callRound ? sanitizeInput(raw.callRound) : undefined,
      applicationDeadline,
      workingLanguages: workingLanguages.length > 0 ? workingLanguages : ['EN'],
      status: statusRaw as PartnerSearchListingStatus,
    },
  };
}

export function validateListingUpdateInput(
  existing: PartnerSearchListing,
  raw: Record<string, unknown>,
): ValidationOutcome<UpdatePartnerSearchListingDto> {
  const patch: UpdatePartnerSearchListingDto = {};

  if (raw.actionCode !== undefined) {
    const actionCode = sanitizeInput(raw.actionCode).toUpperCase();
    if (!VALID_PARTNER_SEARCH_ACTIONS.includes(actionCode)) {
      return { ok: false, statusCode: 400, error: 'Geçersiz Erasmus+ eylem kodu.' };
    }
    patch.actionCode = actionCode;
  }

  if (raw.sectorCode !== undefined) {
    const sectorCode = sanitizeInput(raw.sectorCode).toUpperCase() as SectorCode;
    if (!VALID_PARTNER_SEARCH_SECTORS.includes(sectorCode)) {
      return { ok: false, statusCode: 400, error: 'Geçersiz sektör kodu.' };
    }
    patch.sectorCode = sectorCode;
  }

  const finalAction = String(patch.actionCode || existing.actionCode);
  const finalSector = (patch.sectorCode || existing.sectorCode) as SectorCode;
  const inferred = inferSectorFromAction(finalAction);
  if (inferred && inferred !== finalSector) {
    return {
      ok: false,
      statusCode: 400,
      error: `Eylem kodu (${finalAction}) ile sektör kodu (${finalSector}) uyuşmuyor.`,
    };
  }

  if (raw.posterRole !== undefined) {
    const posterRole = sanitizeInput(raw.posterRole).toUpperCase() as PartnerSearchPosterRole;
    if (!VALID_POSTER_ROLES.includes(posterRole)) {
      return { ok: false, statusCode: 400, error: 'Geçersiz ilan sahibi rolü.' };
    }
    patch.posterRole = posterRole;
  }

  if (raw.titleTr !== undefined) {
    const titleTr = sanitizeInput(raw.titleTr);
    if (titleTr.length < 5) {
      return { ok: false, statusCode: 400, error: 'Türkçe başlık en az 5 karakter olmalıdır.' };
    }
    patch.titleTr = titleTr;
  }

  if (raw.titleEn !== undefined) {
    const titleEn = sanitizeInput(raw.titleEn);
    if (titleEn.length < 5) {
      return { ok: false, statusCode: 400, error: 'İngilizce başlık en az 5 karakter olmalıdır.' };
    }
    patch.titleEn = titleEn;
  }

  if (raw.descriptionTr !== undefined) {
    const descriptionTr = sanitizeInput(raw.descriptionTr);
    if (descriptionTr.length < 15) {
      return { ok: false, statusCode: 400, error: 'Türkçe açıklama en az 15 karakter olmalıdır.' };
    }
    patch.descriptionTr = descriptionTr;
  }

  if (raw.descriptionEn !== undefined) {
    const descriptionEn = sanitizeInput(raw.descriptionEn);
    if (descriptionEn.length < 15) {
      return {
        ok: false,
        statusCode: 400,
        error: 'İngilizce açıklama en az 15 karakter olmalıdır.',
      };
    }
    patch.descriptionEn = descriptionEn;
  }

  if (raw.targetCountries !== undefined) {
    const targetCountries = sanitizeStringArray(raw.targetCountries, true).filter((c) =>
      COUNTRY_CODE_REGEX.test(c),
    );
    if (targetCountries.length === 0) {
      return {
        ok: false,
        statusCode: 400,
        error: 'En az bir geçerli 2 harfli hedef ülke kodu belirtilmelidir.',
      };
    }
    patch.targetCountries = targetCountries;
  }

  if (raw.requiredPartnerTypes !== undefined) {
    patch.requiredPartnerTypes = sanitizeStringArray(raw.requiredPartnerTypes);
  }

  if (raw.priorityTags !== undefined) {
    patch.priorityTags = sanitizeStringArray(raw.priorityTags);
  }

  if (raw.callRound !== undefined) {
    patch.callRound = sanitizeInput(raw.callRound);
  }

  if (raw.applicationDeadline !== undefined) {
    const deadline = sanitizeInput(raw.applicationDeadline);
    if (deadline && !ISO_DATE_REGEX.test(deadline)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'Son başvuru tarihi YYYY-MM-DD formatında olmalıdır.',
      };
    }
    patch.applicationDeadline = deadline;
  }

  if (raw.workingLanguages !== undefined) {
    const langs = sanitizeStringArray(raw.workingLanguages, true);
    patch.workingLanguages = langs.length > 0 ? langs : ['EN'];
  }

  if (raw.status !== undefined) {
    const status = sanitizeInput(raw.status).toUpperCase() as PartnerSearchListingStatus;
    if (!VALID_LISTING_STATUSES.includes(status)) {
      return { ok: false, statusCode: 400, error: 'Geçersiz ilan durumu.' };
    }
    patch.status = status;
  }

  return { ok: true, data: patch };
}

export function validatePartnerSearchApplicationInput(
  listing: PartnerSearchListing,
  raw: Record<string, unknown>,
  existingApplications: PartnerSearchApplication[],
): ValidationOutcome<PartnerSearchApplicationInput> {
  if (listing.status !== 'OPEN') {
    return {
      ok: false,
      statusCode: 400,
      error: `Bu ilan şu anda başvurulara açık değil (mevcut durum: ${listing.status}).`,
    };
  }

  const applicantOrgId = sanitizeInput(raw.applicantOrgId);
  if (!applicantOrgId) {
    return { ok: false, statusCode: 400, error: 'Başvuran kurum kimliği zorunludur.' };
  }

  if (applicantOrgId === listing.organisationId) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Kurum kendi açtığı proje ortağı ilanına başvuramaz.',
    };
  }

  const oidSnapshot = sanitizeInput(raw.oidSnapshot).toUpperCase();
  if (!oidSnapshot || !isValidOid(oidSnapshot)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Geçerli bir Erasmus+ OID numarası (E + 8 rakam) zorunludur.',
    };
  }

  const applicantCountry = sanitizeInput(raw.applicantCountry).toUpperCase();
  if (!applicantCountry || !COUNTRY_CODE_REGEX.test(applicantCountry)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Başvuran kurum için 2 harfli geçerli ülke kodu zorunludur.',
    };
  }

  const proposedRole = sanitizeInput(raw.proposedRole).toUpperCase() as PartnerSearchProposedRole;
  if (!VALID_PROPOSED_ROLES.includes(proposedRole)) {
    return { ok: false, statusCode: 400, error: 'Geçersiz önerilen ortaklık rolü.' };
  }

  const applicantActiveRoles = sanitizeStringArray(raw.applicantActiveRoles, true);
  if (applicantActiveRoles.length === 0) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Başvuran kurumun en az bir aktif kurumsal rolü doğrulanmalıdır.',
    };
  }

  const compatibleRoles = ROLE_COMPATIBILITY_MAP[proposedRole] || [];
  if (!applicantActiveRoles.some((role) => compatibleRoles.includes(role))) {
    return {
      ok: false,
      statusCode: 400,
      error: `Kurumun aktif rolleri (${applicantActiveRoles.join(', ')}) önerilen ortaklık rolü (${proposedRole}) ile uyumlu değil.`,
    };
  }

  const message = sanitizeInput(raw.message);
  if (message.length < 10) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Ortaklık başvuru mesajı en az 10 karakter olmalıdır.',
    };
  }

  const alreadyApplied = existingApplications.some(
    (app) => app.listingId === listing.id && app.applicantOrgId === applicantOrgId,
  );
  if (alreadyApplied) {
    return {
      ok: false,
      statusCode: 409,
      error: 'Bu kurum söz konusu proje ortağı ilanına daha önce başvuru yapmıştır.',
    };
  }

  return {
    ok: true,
    data: {
      applicantOrgId,
      applicantOrgName: raw.applicantOrgName ? sanitizeInput(raw.applicantOrgName) : undefined,
      applicantCountry,
      applicantActiveRoles,
      proposedRole,
      message,
      oidSnapshot,
      pifSummary: sanitizePlainObject(raw.pifSummary),
    },
  };
}

export function filterPartnerSearchListings(
  listings: PartnerSearchListing[],
  query: PartnerSearchExtendedFilterQuery = {},
): PartnerSearchListing[] {
  const sector = sanitizeInput(query.sectorCode).toUpperCase();
  const action = sanitizeInput(query.actionCode).toUpperCase();
  const targetCountry = sanitizeInput(query.targetCountry).toUpperCase();
  const posterRole = sanitizeInput(query.posterRole).toUpperCase();
  const callRound = sanitizeInput(query.callRound).toLowerCase();
  const workingLanguage = sanitizeInput(query.workingLanguage).toUpperCase();
  const status = sanitizeInput(query.status).toUpperCase();
  const organisationId = sanitizeInput(query.organisationId);
  const search = sanitizeInput(query.search).toLowerCase();

  return listings
    .filter((item) => {
      if (sector && sector !== 'ALL' && item.sectorCode.toUpperCase() !== sector) {
        return false;
      }
      if (action && action !== 'ALL' && String(item.actionCode).toUpperCase() !== action) {
        return false;
      }
      if (
        targetCountry &&
        targetCountry !== 'ALL' &&
        !item.targetCountries.some((country) => country.toUpperCase() === targetCountry)
      ) {
        return false;
      }
      if (posterRole && posterRole !== 'ALL' && item.posterRole.toUpperCase() !== posterRole) {
        return false;
      }
      if (callRound && !(item.callRound || '').toLowerCase().includes(callRound)) {
        return false;
      }
      if (
        workingLanguage &&
        workingLanguage !== 'ALL' &&
        !item.workingLanguages.some((lang) => lang.toUpperCase() === workingLanguage)
      ) {
        return false;
      }
      if (status && status !== 'ALL' && item.status.toUpperCase() !== status) {
        return false;
      }
      if (organisationId && item.organisationId !== organisationId) {
        return false;
      }
      if (search) {
        const haystack = [
          item.titleTr,
          item.titleEn,
          item.descriptionTr,
          item.descriptionEn,
          item.organisationName || '',
          item.callRound || '',
          item.actionCode,
          ...(item.priorityTags || []),
          ...(item.requiredPartnerTypes || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function readStoreFromFile(): Promise<LocalPartnerSearchStore> {
  try {
    const raw = await fs.readFile(dataFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      listings: Array.isArray(parsed?.listings) ? parsed.listings : [],
      applications: Array.isArray(parsed?.applications) ? parsed.applications : [],
    };
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      // Zero dummy data: initialize strictly empty store
      const emptyStore: LocalPartnerSearchStore = { listings: [], applications: [] };
      await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
      await fs.writeFile(dataFilePath, JSON.stringify(emptyStore, null, 2), 'utf-8');
      return emptyStore;
    }
    return { listings: [], applications: [] };
  }
}

async function writeStoreToFile(store: LocalPartnerSearchStore): Promise<void> {
  await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
  await fs.writeFile(dataFilePath, JSON.stringify(store, null, 2), 'utf-8');
}

function mapPgListingRow(row: Record<string, any>): PartnerSearchListing {
  return {
    id: row.id,
    organisationId: row.organisation_id,
    organisationName: row.organisation_name || undefined,
    organisationCountry: row.organisation_country || undefined,
    organisationOid: row.organisation_oid ?? null,
    actionCode: row.action_code,
    sectorCode: row.sector_code,
    posterRole: row.poster_role,
    titleTr: row.title_tr,
    titleEn: row.title_en,
    descriptionTr: row.description_tr,
    descriptionEn: row.description_en,
    targetCountries: Array.isArray(row.target_countries) ? row.target_countries : [],
    requiredPartnerTypes: Array.isArray(row.required_partner_types)
      ? row.required_partner_types
      : [],
    priorityTags: Array.isArray(row.priority_tags) ? row.priority_tags : [],
    callRound: row.call_round ?? null,
    applicationDeadline: row.application_deadline
      ? String(row.application_deadline).slice(0, 10)
      : null,
    workingLanguages: Array.isArray(row.working_languages) ? row.working_languages : ['EN'],
    status: row.status,
    applicationsCount: Number(row.applications_count ?? 0),
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

function mapPgApplicationRow(row: Record<string, any>): PartnerSearchApplication {
  return {
    id: row.id,
    listingId: row.listing_id,
    applicantOrgId: row.applicant_org_id,
    applicantOrgName: row.applicant_org_name || undefined,
    applicantCountry: row.applicant_country || undefined,
    proposedRole: row.proposed_role,
    message: row.message,
    oidSnapshot: row.oid_snapshot ?? null,
    pifSummary: row.pif_summary || {},
    status: row.status,
    decisionNote: row.decision_note ?? null,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

export const PartnerSearchDb = {
  async list(query: PartnerSearchExtendedFilterQuery = {}): Promise<PartnerSearchListing[]> {
    try {
      const pool = await getPgPool();
      if (pool) {
        const res = await pool.query(
          `SELECT
            l.*,
            o.legal_name AS organisation_name,
            o.country_code AS organisation_country,
            o.oid AS organisation_oid,
            (SELECT COUNT(*)::int FROM partner_search_applications a WHERE a.listing_id = l.id) AS applications_count
          FROM partner_search_listings l
          LEFT JOIN organisation o ON o.id = l.organisation_id
          ORDER BY l.created_at DESC`,
        );
        if (Array.isArray(res.rows)) {
          return filterPartnerSearchListings(res.rows.map(mapPgListingRow), query);
        }
      }
    } catch {
      // Resilient fallback to local JSON storage
    }

    const store = await readStoreFromFile();
    const enriched = store.listings.map((listing) => ({
      ...listing,
      applicationsCount: store.applications.filter((a) => a.listingId === listing.id).length,
    }));
    return filterPartnerSearchListings(enriched, query);
  },

  async getById(id: string): Promise<PartnerSearchListing | null> {
    const cleanId = sanitizeInput(id);
    if (!cleanId) return null;

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(cleanId)) {
        const res = await pool.query(
          `SELECT
            l.*,
            o.legal_name AS organisation_name,
            o.country_code AS organisation_country,
            o.oid AS organisation_oid,
            (SELECT COUNT(*)::int FROM partner_search_applications a WHERE a.listing_id = l.id) AS applications_count
          FROM partner_search_listings l
          LEFT JOIN organisation o ON o.id = l.organisation_id
          WHERE l.id = $1`,
          [cleanId],
        );
        if (res.rows && res.rows.length > 0) {
          return mapPgListingRow(res.rows[0]);
        }
      }
    } catch {
      // Fallback to file
    }

    const store = await readStoreFromFile();
    const found = store.listings.find((item) => item.id === cleanId);
    if (!found) return null;
    return {
      ...found,
      applicationsCount: store.applications.filter((a) => a.listingId === found.id).length,
    };
  },

  async createListing(input: PartnerSearchListingDto): Promise<PartnerSearchListing> {
    const now = new Date().toISOString();
    const listing: PartnerSearchListing = {
      id: crypto.randomUUID(),
      organisationId: input.organisationId,
      organisationName: input.organisationName,
      organisationCountry: input.organisationCountry,
      organisationOid: input.organisationOid ?? null,
      actionCode: input.actionCode,
      sectorCode: input.sectorCode,
      posterRole: input.posterRole,
      titleTr: input.titleTr,
      titleEn: input.titleEn,
      descriptionTr: input.descriptionTr,
      descriptionEn: input.descriptionEn,
      targetCountries: input.targetCountries,
      requiredPartnerTypes: input.requiredPartnerTypes || [],
      priorityTags: input.priorityTags || [],
      callRound: input.callRound ?? null,
      applicationDeadline: input.applicationDeadline ?? null,
      workingLanguages:
        input.workingLanguages && input.workingLanguages.length > 0
          ? input.workingLanguages
          : ['EN'],
      status: input.status || 'OPEN',
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    const store = await readStoreFromFile();
    store.listings = [listing, ...store.listings.filter((item) => item.id !== listing.id)];
    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(listing.organisationId)) {
        await pool.query(
          `INSERT INTO partner_search_listings (
            id, organisation_id, action_code, sector_code, poster_role,
            title_tr, title_en, description_tr, description_en,
            target_countries, required_partner_types, priority_tags,
            call_round, application_deadline, working_languages, status
          ) VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9,
            $10, $11, $12,
            $13, $14, $15, $16
          )`,
          [
            listing.id,
            listing.organisationId,
            listing.actionCode,
            listing.sectorCode,
            listing.posterRole,
            listing.titleTr,
            listing.titleEn,
            listing.descriptionTr,
            listing.descriptionEn,
            listing.targetCountries,
            listing.requiredPartnerTypes,
            listing.priorityTags || [],
            listing.callRound,
            listing.applicationDeadline,
            listing.workingLanguages,
            listing.status,
          ],
        );
      }
    } catch {
      // Local JSON persistence already succeeded
    }

    return listing;
  },

  async updateListing(
    id: string,
    patch: UpdatePartnerSearchListingDto,
  ): Promise<PartnerSearchListing | null> {
    const store = await readStoreFromFile();
    const index = store.listings.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const existing = store.listings[index];
    const updated: PartnerSearchListing = {
      ...existing,
      actionCode: patch.actionCode ?? existing.actionCode,
      sectorCode: patch.sectorCode ?? existing.sectorCode,
      posterRole: patch.posterRole ?? existing.posterRole,
      titleTr: patch.titleTr ?? existing.titleTr,
      titleEn: patch.titleEn ?? existing.titleEn,
      descriptionTr: patch.descriptionTr ?? existing.descriptionTr,
      descriptionEn: patch.descriptionEn ?? existing.descriptionEn,
      targetCountries: patch.targetCountries ?? existing.targetCountries,
      requiredPartnerTypes: patch.requiredPartnerTypes ?? existing.requiredPartnerTypes,
      priorityTags: patch.priorityTags ?? existing.priorityTags,
      callRound: patch.callRound !== undefined ? patch.callRound || null : existing.callRound,
      applicationDeadline:
        patch.applicationDeadline !== undefined
          ? patch.applicationDeadline || null
          : existing.applicationDeadline,
      workingLanguages: patch.workingLanguages ?? existing.workingLanguages,
      status: patch.status ?? existing.status,
      applicationsCount: store.applications.filter((a) => a.listingId === id).length,
      updatedAt: new Date().toISOString(),
    };

    store.listings[index] = updated;
    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(id)) {
        await pool.query(
          `UPDATE partner_search_listings
          SET
            action_code = $2,
            sector_code = $3,
            poster_role = $4,
            title_tr = $5,
            title_en = $6,
            description_tr = $7,
            description_en = $8,
            target_countries = $9,
            required_partner_types = $10,
            priority_tags = $11,
            call_round = $12,
            application_deadline = $13,
            working_languages = $14,
            status = $15
          WHERE id = $1`,
          [
            id,
            updated.actionCode,
            updated.sectorCode,
            updated.posterRole,
            updated.titleTr,
            updated.titleEn,
            updated.descriptionTr,
            updated.descriptionEn,
            updated.targetCountries,
            updated.requiredPartnerTypes,
            updated.priorityTags || [],
            updated.callRound,
            updated.applicationDeadline,
            updated.workingLanguages,
            updated.status,
          ],
        );
      }
    } catch {
      // Local JSON persistence already succeeded
    }

    return updated;
  },

  async listApplications(listingId: string): Promise<PartnerSearchApplication[]> {
    const cleanId = sanitizeInput(listingId);
    if (!cleanId) return [];

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(cleanId)) {
        const res = await pool.query(
          `SELECT
            a.*,
            o.legal_name AS applicant_org_name,
            o.country_code AS applicant_country
          FROM partner_search_applications a
          LEFT JOIN organisation o ON o.id = a.applicant_org_id
          WHERE a.listing_id = $1
          ORDER BY a.created_at DESC`,
          [cleanId],
        );
        if (Array.isArray(res.rows) && res.rows.length > 0) {
          return res.rows.map(mapPgApplicationRow);
        }
      }
    } catch {
      // Fallback to file
    }

    const store = await readStoreFromFile();
    return store.applications
      .filter((app) => app.listingId === cleanId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createApplication(
    listingId: string,
    input: PartnerSearchApplicationInput,
  ): Promise<PartnerSearchApplication> {
    const now = new Date().toISOString();
    const application: PartnerSearchApplication = {
      id: crypto.randomUUID(),
      listingId,
      applicantOrgId: input.applicantOrgId,
      applicantOrgName: input.applicantOrgName,
      applicantCountry: input.applicantCountry,
      proposedRole: input.proposedRole,
      message: input.message,
      oidSnapshot: input.oidSnapshot,
      pifSummary: {
        ...(input.pifSummary || {}),
        verifiedCountry: input.applicantCountry,
        verifiedActiveRoles: input.applicantActiveRoles,
      },
      status: 'PENDING',
      decisionNote: null,
      createdAt: now,
      updatedAt: now,
    };

    const store = await readStoreFromFile();
    store.applications = [application, ...store.applications];
    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(listingId) && UUID_REGEX.test(input.applicantOrgId)) {
        await pool.query(
          `INSERT INTO partner_search_applications (
            id, listing_id, applicant_org_id, proposed_role, message,
            oid_snapshot, pif_summary, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            application.id,
            application.listingId,
            application.applicantOrgId,
            application.proposedRole,
            application.message,
            application.oidSnapshot,
            JSON.stringify(application.pifSummary || {}),
            application.status,
          ],
        );
      }
    } catch {
      // Local JSON persistence already succeeded
    }

    return application;
  },

  async updateApplicationStatus(
    listingId: string,
    applicationId: string,
    status: Exclude<PartnerSearchApplicationStatus, 'PENDING'>,
    decisionNote?: string,
  ): Promise<PartnerSearchApplication | null> {
    const store = await readStoreFromFile();
    const index = store.applications.findIndex(
      (app) => app.id === applicationId && app.listingId === listingId,
    );
    if (index === -1) return null;

    const cleanNote = decisionNote !== undefined ? sanitizeInput(decisionNote) || null : undefined;
    const existing = store.applications[index];
    const updated: PartnerSearchApplication = {
      ...existing,
      status,
      decisionNote: cleanNote !== undefined ? cleanNote : existing.decisionNote,
      updatedAt: new Date().toISOString(),
    };

    store.applications[index] = updated;
    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(listingId) && UUID_REGEX.test(applicationId)) {
        await pool.query(
          `UPDATE partner_search_applications
          SET status = $3, decision_note = COALESCE($4, decision_note)
          WHERE id = $1 AND listing_id = $2`,
          [applicationId, listingId, status, cleanNote ?? null],
        );
      }
    } catch {
      // Local JSON persistence already succeeded
    }

    return updated;
  },
};
