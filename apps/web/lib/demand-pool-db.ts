import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import type {
  DemandPoolFilterQuery,
  DemandPoolOffer,
  DemandPoolOfferStatus,
  DemandPoolRequest,
  DemandPoolRequestDto,
  DemandPoolRequestStatus,
  DemandPoolSourceContext,
  DemandPoolSupportNeeds,
  SectorCode,
} from '@mobility-nexus/types';
import type { MobilityInquiry } from './store';
import { isValidOid, sanitizeInput } from './sanitize';

export const VALID_DEMAND_POOL_SECTORS: readonly SectorCode[] = [
  'VET',
  'SCH',
  'ADU',
  'YOU',
  'HED',
] as const;

export const VALID_DEMAND_POOL_ACTIONS: readonly string[] = [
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

export const VALID_DEMAND_POOL_SOURCE_CONTEXTS: readonly DemandPoolSourceContext[] = [
  'MATCHING_ENGINE',
  'DIRECTORY',
  'PARTNER_SEARCH',
  'MARKETPLACE',
  'MANUAL',
] as const;

export const VALID_DEMAND_POOL_STATUSES: readonly DemandPoolRequestStatus[] = [
  'OPEN',
  'MATCHED',
  'CLOSED',
] as const;

export const VALID_DEMAND_POOL_RESPONDER_ROLES = [
  'HOST',
  'HOSTING',
  'HOST_ORGANISATION',
  'PARTNER',
  'COORDINATOR',
] as const;

export const VALID_DEMAND_POOL_OFFER_DECISIONS: readonly Exclude<
  DemandPoolOfferStatus,
  'SENT'
>[] = ['ACCEPTED', 'REJECTED', 'WITHDRAWN'] as const;

export interface DemandPoolOfferCreateInput {
  responderOrgId: string;
  responderOrgName?: string;
  responderCountry: string;
  responderRole: string;
  responderSectors?: string[];
  hostId?: string;
  offerMessage: string;
  proposedDates?: string;
  proposedCapacity?: number;
}

const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface DemandPoolExtendedFilterQuery extends DemandPoolFilterQuery {
  sourceContext?: DemandPoolSourceContext | 'ALL';
  requesterOrgId?: string;
  trackingCode?: string;
}

export interface DemandPoolValidationOutcome<T> {
  ok: boolean;
  statusCode?: number;
  error?: string;
  data?: T;
}

interface LocalDemandPoolStore {
  requests: DemandPoolRequest[];
  offers: DemandPoolOffer[];
}

// Configurable local JSON path (allows isolated testing without touching repo data/)
let dataFilePath = path.join(process.cwd(), 'data', 'demand-pool.json');

export function setDemandPoolDataFilePathForTest(customPath: string | null): void {
  dataFilePath = customPath || path.join(process.cwd(), 'data', 'demand-pool.json');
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

export function buildDemandPoolCorsHeaders(origin?: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && origin.trim() ? origin.trim() : '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Authorization, X-Organisation-Id, X-Correlation-Id',
    Vary: 'Origin',
  };
}

export function generateDemandTrackingCode(referenceDate: Date = new Date()): string {
  const year = referenceDate.getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DP-${year}-${suffix}`;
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
      result[key] = rawVal.map((entry) =>
        typeof entry === 'string' ? sanitizeInput(entry) : entry,
      );
    } else if (rawVal && typeof rawVal === 'object') {
      result[key] = sanitizePlainObject(rawVal);
    } else if (rawVal !== undefined) {
      result[key] = rawVal;
    }
  }
  return result;
}

function sanitizeSupportNeeds(raw: unknown): DemandPoolSupportNeeds {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  return {
    accommodation: Boolean(obj.accommodation),
    meals: Boolean(obj.meals),
    transfers: Boolean(obj.transfers),
    inclusionSupport: Boolean(obj.inclusionSupport),
    greenTravel: Boolean(obj.greenTravel),
    apvNeeded: Boolean(obj.apvNeeded),
    notes: obj.notes ? sanitizeInput(obj.notes) : undefined,
  };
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

export function validateDemandPoolCreateInput(
  raw: Record<string, unknown>,
): DemandPoolValidationOutcome<DemandPoolRequestDto> {
  const requesterOrgId = sanitizeInput(raw.requesterOrgId);
  if (!requesterOrgId) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Talebi oluşturan kurum kimliği (requesterOrgId) zorunludur.',
    };
  }

  const requesterOid = raw.requesterOid
    ? sanitizeInput(raw.requesterOid).toUpperCase()
    : undefined;
  if (requesterOid && !isValidOid(requesterOid)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Geçersiz OID formatı: E harfi ve 8 rakam olmalıdır.',
    };
  }

  const actionCode = sanitizeInput(raw.actionCode).toUpperCase();
  if (!VALID_DEMAND_POOL_ACTIONS.includes(actionCode)) {
    return { ok: false, statusCode: 400, error: 'Geçersiz Erasmus+ eylem kodu.' };
  }

  const sectorCode = sanitizeInput(raw.sectorCode).toUpperCase() as SectorCode;
  if (!VALID_DEMAND_POOL_SECTORS.includes(sectorCode)) {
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

  const sendingCountry = sanitizeInput(raw.sendingCountry || 'TR').toUpperCase();
  if (!COUNTRY_CODE_REGEX.test(sendingCountry)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Gönderen ülke kodu 2 harfli ISO formatında olmalıdır.',
    };
  }

  const preferredTargetCountries = sanitizeStringArray(
    raw.preferredTargetCountries,
    true,
  ).filter((c) => COUNTRY_CODE_REGEX.test(c));

  const participantType = sanitizeInput(raw.participantType || 'student');
  if (!participantType) {
    return { ok: false, statusCode: 400, error: 'Katılımcı türü zorunludur.' };
  }

  const participantCount = Math.round(Number(raw.participantCount));
  if (!Number.isFinite(participantCount) || participantCount < 1 || participantCount > 200) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Katılımcı sayısı 1 ile 200 arasında olmalıdır.',
    };
  }

  const durationDays = Math.round(Number(raw.durationDays));
  if (!Number.isFinite(durationDays) || durationDays < 1 || durationDays > 365) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Faaliyet süresi 1 ile 365 gün arasında olmalıdır.',
    };
  }

  const sourceRaw = sanitizeInput(raw.sourceContext || 'DIRECTORY').toUpperCase();
  const sourceContext = VALID_DEMAND_POOL_SOURCE_CONTEXTS.includes(
    sourceRaw as DemandPoolSourceContext,
  )
    ? (sourceRaw as DemandPoolSourceContext)
    : 'DIRECTORY';

  return {
    ok: true,
    data: {
      requesterOrgId,
      requesterOrgName: raw.requesterOrgName ? sanitizeInput(raw.requesterOrgName) : undefined,
      requesterOid,
      actionCode,
      sectorCode,
      sendingCountry,
      preferredTargetCountries,
      participantType,
      participantCount,
      startWindow: raw.startWindow ? sanitizeInput(raw.startWindow) : undefined,
      durationDays,
      supportNeeds: sanitizeSupportNeeds(raw.supportNeeds),
      filterSnapshot: sanitizePlainObject(raw.filterSnapshot),
      sourceContext,
      notes: raw.notes ? sanitizeInput(raw.notes) : undefined,
      status: 'OPEN',
    },
  };
}

export function filterDemandPoolRequests(
  requests: DemandPoolRequest[],
  query: DemandPoolExtendedFilterQuery = {},
): DemandPoolRequest[] {
  const sector = sanitizeInput(query.sectorCode).toUpperCase();
  const action = sanitizeInput(query.actionCode).toUpperCase();
  const sendingCountry = sanitizeInput(query.sendingCountry).toUpperCase();
  const targetCountry = sanitizeInput(query.targetCountry).toUpperCase();
  const status = sanitizeInput(query.status).toUpperCase();
  const sourceContext = sanitizeInput(query.sourceContext).toUpperCase();
  const requesterOrgId = sanitizeInput(query.requesterOrgId);
  const trackingCode = sanitizeInput(query.trackingCode).toUpperCase();
  const search = sanitizeInput(query.search).toLowerCase();

  return requests
    .filter((item) => {
      if (sector && sector !== 'ALL' && item.sectorCode.toUpperCase() !== sector) {
        return false;
      }
      if (action && action !== 'ALL' && String(item.actionCode).toUpperCase() !== action) {
        return false;
      }
      if (
        sendingCountry &&
        sendingCountry !== 'ALL' &&
        item.sendingCountry.toUpperCase() !== sendingCountry
      ) {
        return false;
      }
      if (
        targetCountry &&
        targetCountry !== 'ALL' &&
        !item.preferredTargetCountries.some((c) => c.toUpperCase() === targetCountry)
      ) {
        return false;
      }
      if (status && status !== 'ALL' && item.status.toUpperCase() !== status) {
        return false;
      }
      if (
        sourceContext &&
        sourceContext !== 'ALL' &&
        item.sourceContext.toUpperCase() !== sourceContext
      ) {
        return false;
      }
      if (requesterOrgId && item.requesterOrgId !== requesterOrgId) {
        return false;
      }
      if (trackingCode && (item.trackingCode || '').toUpperCase() !== trackingCode) {
        return false;
      }
      if (search) {
        const haystack = [
          item.trackingCode || '',
          item.requesterOrgName || '',
          item.actionCode,
          item.sectorCode,
          item.participantType,
          item.startWindow || '',
          item.notes || '',
          JSON.stringify(item.filterSnapshot || {}),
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

async function readStoreFromFile(): Promise<LocalDemandPoolStore> {
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ dataFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      requests: Array.isArray(parsed?.requests) ? parsed.requests : [],
      offers: Array.isArray(parsed?.offers) ? parsed.offers : [],
    };
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      // Zero dummy data: initialize strictly empty store
      const emptyStore: LocalDemandPoolStore = { requests: [], offers: [] };
      await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(dataFilePath), { recursive: true });
      await fs.writeFile(
        /*turbopackIgnore: true*/ dataFilePath,
        JSON.stringify(emptyStore, null, 2),
        'utf-8',
      );
      return emptyStore;
    }
    return { requests: [], offers: [] };
  }
}

async function writeStoreToFile(store: LocalDemandPoolStore): Promise<void> {
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(dataFilePath), { recursive: true });
  await fs.writeFile(
    /*turbopackIgnore: true*/ dataFilePath,
    JSON.stringify(store, null, 2),
    'utf-8',
  );
}

function mapPgRequestRow(row: Record<string, any>): DemandPoolRequest {
  return {
    id: row.id,
    trackingCode: row.tracking_code ?? null,
    requesterOrgId: row.requester_org_id,
    requesterOrgName: row.requester_org_name || undefined,
    requesterOid: row.requester_oid ?? null,
    actionCode: row.action_code,
    sectorCode: row.sector_code,
    sendingCountry: row.sending_country,
    preferredTargetCountries: Array.isArray(row.preferred_target_countries)
      ? row.preferred_target_countries
      : [],
    participantType: row.participant_type,
    participantCount: Number(row.participant_count),
    startWindow: row.start_window ?? null,
    durationDays: Number(row.duration_days),
    supportNeeds: row.support_needs || {},
    filterSnapshot: row.filter_snapshot || {},
    sourceContext: row.source_context || 'DIRECTORY',
    notes: row.notes ?? null,
    status: row.status,
    offersCount: Number(row.offers_count ?? 0),
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

export const DemandPoolDb = {
  async list(query: DemandPoolExtendedFilterQuery = {}): Promise<DemandPoolRequest[]> {
    try {
      const pool = await getPgPool();
      if (pool) {
        const res = await pool.query(
          `SELECT
            r.*,
            o.legal_name AS requester_org_name,
            o.oid AS requester_oid,
            (SELECT COUNT(*)::int FROM demand_pool_offers f WHERE f.request_id = r.id) AS offers_count
          FROM demand_pool_requests r
          LEFT JOIN organisation o ON o.id = r.requester_org_id
          ORDER BY r.created_at DESC`,
        );
        if (Array.isArray(res.rows)) {
          return filterDemandPoolRequests(res.rows.map(mapPgRequestRow), query);
        }
      }
    } catch {
      // Resilient fallback to local JSON storage
    }

    const store = await readStoreFromFile();
    const enriched = store.requests.map((req) => ({
      ...req,
      offersCount: store.offers.filter((offer) => offer.requestId === req.id).length,
    }));
    return filterDemandPoolRequests(enriched, query);
  },

  async getById(id: string): Promise<DemandPoolRequest | null> {
    const cleanId = sanitizeInput(id);
    if (!cleanId) return null;

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(cleanId)) {
        const res = await pool.query(
          `SELECT
            r.*,
            o.legal_name AS requester_org_name,
            o.oid AS requester_oid,
            (SELECT COUNT(*)::int FROM demand_pool_offers f WHERE f.request_id = r.id) AS offers_count
          FROM demand_pool_requests r
          LEFT JOIN organisation o ON o.id = r.requester_org_id
          WHERE r.id = $1`,
          [cleanId],
        );
        if (res.rows && res.rows.length > 0) {
          return mapPgRequestRow(res.rows[0]);
        }
      }
    } catch {
      // Fallback to local file
    }

    const store = await readStoreFromFile();
    const found = store.requests.find((item) => item.id === cleanId);
    if (!found) return null;
    return {
      ...found,
      offersCount: store.offers.filter((offer) => offer.requestId === found.id).length,
    };
  },

  async createRequest(input: DemandPoolRequestDto): Promise<DemandPoolRequest> {
    const now = new Date().toISOString();
    const store = await readStoreFromFile();

    let trackingCode = generateDemandTrackingCode();
    while (store.requests.some((r) => r.trackingCode === trackingCode)) {
      trackingCode = generateDemandTrackingCode();
    }

    const record: DemandPoolRequest = {
      id: crypto.randomUUID(),
      trackingCode,
      requesterOrgId: input.requesterOrgId,
      requesterOrgName: input.requesterOrgName,
      requesterOid: input.requesterOid ?? null,
      actionCode: input.actionCode,
      sectorCode: input.sectorCode,
      sendingCountry: input.sendingCountry,
      preferredTargetCountries: input.preferredTargetCountries || [],
      participantType: input.participantType,
      participantCount: input.participantCount,
      startWindow: input.startWindow ?? null,
      durationDays: input.durationDays,
      supportNeeds: input.supportNeeds || {},
      filterSnapshot: input.filterSnapshot || {},
      sourceContext: input.sourceContext || 'DIRECTORY',
      notes: input.notes ?? null,
      status: 'OPEN',
      offersCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    store.requests = [record, ...store.requests];
    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(record.requesterOrgId)) {
        await pool.query(
          `INSERT INTO demand_pool_requests (
            id, tracking_code, requester_org_id, action_code, sector_code,
            sending_country, preferred_target_countries, participant_type,
            participant_count, start_window, duration_days, support_needs,
            filter_snapshot, source_context, notes, status
          ) VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8,
            $9, $10, $11, $12,
            $13, $14, $15, $16
          )`,
          [
            record.id,
            record.trackingCode,
            record.requesterOrgId,
            record.actionCode,
            record.sectorCode,
            record.sendingCountry,
            record.preferredTargetCountries,
            record.participantType,
            record.participantCount,
            record.startWindow,
            record.durationDays,
            JSON.stringify(record.supportNeeds || {}),
            JSON.stringify(record.filterSnapshot || {}),
            record.sourceContext,
            record.notes,
            record.status,
          ],
        );
      }
    } catch {
      // Local JSON persistence succeeded
    }

    return record;
  },

  async listOffers(requestId: string): Promise<DemandPoolOffer[]> {
    const cleanId = sanitizeInput(requestId);
    if (!cleanId) return [];

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(cleanId)) {
        const res = await pool.query(
          `SELECT
            f.*,
            o.legal_name AS responder_org_name,
            o.country_code AS responder_country
          FROM demand_pool_offers f
          LEFT JOIN organisation o ON o.id = f.responder_org_id
          WHERE f.request_id = $1
          ORDER BY f.created_at DESC`,
          [cleanId],
        );
        if (Array.isArray(res.rows) && res.rows.length > 0) {
          return res.rows.map((row: Record<string, any>) => ({
            id: row.id,
            requestId: row.request_id,
            responderOrgId: row.responder_org_id,
            responderOrgName: row.responder_org_name || undefined,
            responderCountry: row.responder_country || undefined,
            hostId: row.host_id ?? null,
            offerMessage: row.offer_message,
            proposedDates: row.proposed_dates ?? null,
            proposedCapacity:
              row.proposed_capacity !== null && row.proposed_capacity !== undefined
                ? Number(row.proposed_capacity)
                : null,
            status: row.status,
            decisionNote: row.decision_note ?? null,
            createdAt:
              row.created_at instanceof Date
                ? row.created_at.toISOString()
                : String(row.created_at),
            updatedAt:
              row.updated_at instanceof Date
                ? row.updated_at.toISOString()
                : String(row.updated_at),
          }));
        }
      }
    } catch {
      // Fallback to local file
    }

    const store = await readStoreFromFile();
    return store.offers
      .filter((offer) => offer.requestId === cleanId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getOfferById(offerId: string): Promise<DemandPoolOffer | null> {
    const cleanId = sanitizeInput(offerId);
    if (!cleanId) return null;
    const store = await readStoreFromFile();
    return store.offers.find((offer) => offer.id === cleanId) || null;
  },

  async createOffer(
    requestId: string,
    input: DemandPoolOfferCreateInput,
  ): Promise<DemandPoolOffer> {
    const now = new Date().toISOString();
    const offer: DemandPoolOffer = {
      id: crypto.randomUUID(),
      requestId,
      responderOrgId: input.responderOrgId,
      responderOrgName: input.responderOrgName,
      responderCountry: input.responderCountry,
      hostId: input.hostId ?? null,
      offerMessage: input.offerMessage,
      proposedDates: input.proposedDates ?? null,
      proposedCapacity:
        input.proposedCapacity !== undefined ? Number(input.proposedCapacity) : null,
      status: 'SENT',
      decisionNote: null,
      createdAt: now,
      updatedAt: now,
    };

    const store = await readStoreFromFile();
    store.offers = [offer, ...store.offers];
    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(requestId) && UUID_REGEX.test(input.responderOrgId)) {
        const hostIdParam =
          offer.hostId && UUID_REGEX.test(offer.hostId) ? offer.hostId : null;
        await pool.query(
          `INSERT INTO demand_pool_offers (
            id, request_id, responder_org_id, host_id, offer_message,
            proposed_dates, proposed_capacity, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            offer.id,
            offer.requestId,
            offer.responderOrgId,
            hostIdParam,
            offer.offerMessage,
            offer.proposedDates,
            offer.proposedCapacity,
            offer.status,
          ],
        );
      }
    } catch {
      // Local JSON persistence succeeded
    }

    return offer;
  },

  async decideOffer(
    offerId: string,
    status: Exclude<DemandPoolOfferStatus, 'SENT'>,
    decisionNote?: string,
  ): Promise<{ offer: DemandPoolOffer; request: DemandPoolRequest | null } | null> {
    const store = await readStoreFromFile();
    const offerIdx = store.offers.findIndex((o) => o.id === offerId);
    if (offerIdx === -1) return null;

    const cleanNote = decisionNote !== undefined ? sanitizeInput(decisionNote) || null : undefined;
    const now = new Date().toISOString();
    const existingOffer = store.offers[offerIdx];
    const updatedOffer: DemandPoolOffer = {
      ...existingOffer,
      status,
      decisionNote: cleanNote !== undefined ? cleanNote : existingOffer.decisionNote,
      updatedAt: now,
    };
    store.offers[offerIdx] = updatedOffer;

    let updatedRequest: DemandPoolRequest | null = null;
    const reqIdx = store.requests.findIndex((r) => r.id === updatedOffer.requestId);
    if (reqIdx !== -1) {
      if (status === 'ACCEPTED') {
        store.requests[reqIdx] = {
          ...store.requests[reqIdx],
          status: 'MATCHED',
          updatedAt: now,
        };
      }
      updatedRequest = {
        ...store.requests[reqIdx],
        offersCount: store.offers.filter((o) => o.requestId === updatedOffer.requestId).length,
      };
    }

    await writeStoreToFile(store);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(offerId)) {
        await pool.query(
          `UPDATE demand_pool_offers
          SET status = $2, decision_note = COALESCE($3, decision_note)
          WHERE id = $1`,
          [offerId, status, cleanNote ?? null],
        );
        if (status === 'ACCEPTED' && UUID_REGEX.test(updatedOffer.requestId)) {
          await pool.query(
            `UPDATE demand_pool_requests SET status = 'MATCHED' WHERE id = $1`,
            [updatedOffer.requestId],
          );
        }
      }
    } catch {
      // Local JSON persistence succeeded
    }

    return { offer: updatedOffer, request: updatedRequest };
  },
};

export function validateDemandPoolOfferInput(
  request: DemandPoolRequest,
  raw: Record<string, unknown>,
  existingOffers: DemandPoolOffer[],
): DemandPoolValidationOutcome<DemandPoolOfferCreateInput> {
  if (request.status !== 'OPEN') {
    return {
      ok: false,
      statusCode: 400,
      error: `Bu talep yeni tekliflere açık değil (mevcut durum: ${request.status}).`,
    };
  }

  const responderOrgId = sanitizeInput(raw.responderOrgId);
  if (!responderOrgId) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Teklif gönderen kurum kimliği (responderOrgId) zorunludur.',
    };
  }

  if (responderOrgId === request.requesterOrgId) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Kurum kendi oluşturduğu açık talebe teklif gönderemez.',
    };
  }

  const responderRole = sanitizeInput(raw.responderRole).toUpperCase();
  if (
    !VALID_DEMAND_POOL_RESPONDER_ROLES.includes(
      responderRole as (typeof VALID_DEMAND_POOL_RESPONDER_ROLES)[number],
    )
  ) {
    return {
      ok: false,
      statusCode: 400,
      error:
        'Yalnızca Ev Sahibi (HOST) veya Proje Ortağı (PARTNER) rolündeki kurumlar açık taleplere teklif gönderebilir.',
    };
  }

  const responderCountry = sanitizeInput(raw.responderCountry).toUpperCase();
  if (!COUNTRY_CODE_REGEX.test(responderCountry)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Teklif gönderen kurumun 2 harfli geçerli ülke kodu zorunludur.',
    };
  }

  if (
    request.preferredTargetCountries.length > 0 &&
    !request.preferredTargetCountries.some((c) => c.toUpperCase() === responderCountry)
  ) {
    return {
      ok: false,
      statusCode: 400,
      error: `Ülkeniz (${responderCountry}) talebin tercih ettiği hedef ülkelerle (${request.preferredTargetCountries.join(', ')}) uyuşmuyor.`,
    };
  }

  const responderSectors = sanitizeStringArray(raw.responderSectors, true);
  if (
    responderSectors.length > 0 &&
    !responderSectors.includes(request.sectorCode.toUpperCase())
  ) {
    return {
      ok: false,
      statusCode: 400,
      error: `Kurumunuzun sektör kapsamı (${responderSectors.join(', ')}) talep sektörü (${request.sectorCode}) ile uyuşmuyor.`,
    };
  }

  const offerMessage = sanitizeInput(raw.offerMessage);
  if (offerMessage.length < 10) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Teklif / davet mesajı en az 10 karakter olmalıdır.',
    };
  }

  let proposedCapacity: number | undefined = undefined;
  if (
    raw.proposedCapacity !== undefined &&
    raw.proposedCapacity !== null &&
    String(raw.proposedCapacity).trim() !== ''
  ) {
    const cap = Math.round(Number(raw.proposedCapacity));
    if (!Number.isFinite(cap) || cap < 1 || cap > 200) {
      return {
        ok: false,
        statusCode: 400,
        error: 'Önerilen kapasite 1 ile 200 arasında olmalıdır.',
      };
    }
    proposedCapacity = cap;
  }

  const duplicate = existingOffers.some(
    (offer) =>
      offer.requestId === request.id &&
      offer.responderOrgId === responderOrgId &&
      offer.status !== 'WITHDRAWN',
  );
  if (duplicate) {
    return {
      ok: false,
      statusCode: 409,
      error: 'Bu kurum söz konusu açık talebe daha önce teklif göndermiştir.',
    };
  }

  return {
    ok: true,
    data: {
      responderOrgId,
      responderOrgName: raw.responderOrgName ? sanitizeInput(raw.responderOrgName) : undefined,
      responderCountry,
      responderRole,
      responderSectors,
      hostId: raw.hostId ? sanitizeInput(raw.hostId) : undefined,
      offerMessage,
      proposedDates: raw.proposedDates ? sanitizeInput(raw.proposedDates) : undefined,
      proposedCapacity,
    },
  };
}

/**
 * Converts an accepted Demand Pool offer + parent request into a standard MobilityInquiry record.
 */
export function buildMobilityInquiryFromAcceptedOffer(
  request: DemandPoolRequest,
  offer: DemandPoolOffer,
): MobilityInquiry {
  const actionUpper = String(request.actionCode || '').toUpperCase();
  let projectType: MobilityInquiry['projectType'] = 'KA122';
  if (actionUpper === 'KA151-YOU') projectType = 'KA151-YOU';
  else if (actionUpper === 'KA152-YOU') projectType = 'KA152-YOU';
  else if (actionUpper === 'KA153-YOU') projectType = 'KA153-YOU';
  else if (actionUpper.startsWith('KA121')) projectType = 'KA121';

  const snap = request.filterSnapshot || {};
  const vetField =
    (typeof snap.vetField === 'string' && snap.vetField.trim()) ||
    `${request.sectorCode} / ${request.actionCode}`;
  const iscedCode = typeof snap.iscedCode === 'string' ? snap.iscedCode : undefined;

  const dateTokens = (offer.proposedDates || request.startWindow || '').split('/');
  const targetStartDate = (dateTokens[0] || '').trim() || new Date().toISOString().slice(0, 10);
  const targetEndDate = (dateTokens[1] || '').trim() || targetStartDate;

  const isYouth =
    projectType === 'KA151-YOU' ||
    projectType === 'KA152-YOU' ||
    projectType === 'KA153-YOU';

  return {
    id: `inq-dp-${crypto.randomBytes(4).toString('hex')}`,
    createdAt: new Date().toISOString(),
    isMock: false,
    schoolName: request.requesterOrgName || request.requesterOrgId,
    schoolCity: typeof snap.selectedCity === 'string' ? snap.selectedCity : '',
    schoolOid: request.requesterOid || '',
    projectType,
    hostId: offer.hostId || offer.responderOrgId,
    hostName: offer.responderOrgName || offer.responderOrgId,
    hostCountry: offer.responderCountry || 'EU',
    vetField,
    iscedCode,
    participantCount: offer.proposedCapacity || request.participantCount,
    accompanyingPersonsCount: Number(snap.accompanyingPersonsCount) || 0,
    durationDays: request.durationDays,
    targetStartDate,
    targetEndDate,
    logisticsRequired: {
      accommodation: Boolean(request.supportNeeds?.accommodation),
      meals: Boolean(request.supportNeeds?.meals),
      transfers: Boolean(request.supportNeeds?.transfers),
    },
    youthGroupDetails: isYouth
      ? {
          youthActionCode: projectType as 'KA151-YOU' | 'KA152-YOU' | 'KA153-YOU',
          groupSize: offer.proposedCapacity || request.participantCount,
          apvRequested: Boolean(request.supportNeeds?.apvNeeded),
        }
      : undefined,
    notes: [
      `Talep Havuzu (${request.trackingCode || request.id}) üzerinden kabul edilen tekliften oluşturuldu.`,
      request.notes || '',
    ]
      .filter(Boolean)
      .join(' '),
    status: 'ACCEPTED',
    hostReplyNote: offer.offerMessage,
  };
}
