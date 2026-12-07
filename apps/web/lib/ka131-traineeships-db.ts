import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import type {
  CreateKa131TraineeshipOfferDto,
  Ka131StudyCycle,
  Ka131TraineeshipOffer,
} from '@mobility-nexus/types';
import { sanitizeInput } from './sanitize';
import {
  Ka131OfferMatchCriteria,
  matchKa131TraineeshipOffers,
} from './ka131-hed-helpers';

const VALID_CYCLES: readonly Ka131StudyCycle[] = [
  'SHORT_CYCLE',
  'BACHELOR',
  'MASTER',
  'DOCTORAL',
  'RECENT_GRADUATE',
] as const;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let dataFilePath = path.join(process.cwd(), 'data', 'ka131-traineeships.json');

export function setKa131DataFilePathForTest(customPath: string | null): void {
  dataFilePath = customPath || path.join(process.cwd(), 'data', 'ka131-traineeships.json');
}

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

export function buildKa131CorsHeaders(origin?: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && origin.trim() ? origin.trim() : '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Organisation-Id',
    Vary: 'Origin',
  };
}

function sanitizeArray(values: unknown, uppercase = false): string[] {
  if (!Array.isArray(values)) return [];
  return Array.from(
    new Set(
      values
        .map((v) => sanitizeInput(v))
        .filter(Boolean)
        .map((v) => (uppercase ? v.toUpperCase() : v)),
    ),
  );
}

export interface Ka131OfferCreatePayload extends CreateKa131TraineeshipOfferDto {
  hostName?: string;
  hostCountry?: string;
  hostCity?: string;
}

export function validateKa131OfferCreateInput(raw: Record<string, unknown>): {
  ok: boolean;
  error?: string;
  data?: Ka131OfferCreatePayload;
} {
  const hostId = sanitizeInput(raw.hostId);
  if (!hostId) {
    return { ok: false, error: 'Ev sahibi işletme kimliği (hostId) zorunludur.' };
  }

  const titleTr = sanitizeInput(raw.titleTr);
  const titleEn = sanitizeInput(raw.titleEn);
  if (titleTr.length < 5 || titleEn.length < 5) {
    return {
      ok: false,
      error: 'Türkçe ve İngilizce staj ilanı başlıkları en az 5 karakter olmalıdır.',
    };
  }

  const iscedFCodes = sanitizeArray(raw.iscedFCodes).filter((c) => /^\d{3,4}$/.test(c));
  if (iscedFCodes.length === 0) {
    return { ok: false, error: 'En az bir geçerli ISCED-F alanı kodu (örn. 0613) seçilmelidir.' };
  }

  const escoSkills = sanitizeArray(raw.escoSkills);
  const eligibleStudyCycles = sanitizeArray(raw.eligibleStudyCycles, true).filter((c) =>
    VALID_CYCLES.includes(c as Ka131StudyCycle),
  ) as Ka131StudyCycle[];

  const durationMinMonths = Math.round(Number(raw.durationMinMonths ?? 2));
  const durationMaxMonths = Math.round(Number(raw.durationMaxMonths ?? 12));
  if (
    !Number.isFinite(durationMinMonths) ||
    !Number.isFinite(durationMaxMonths) ||
    durationMinMonths < 1 ||
    durationMaxMonths > 12 ||
    durationMaxMonths < durationMinMonths
  ) {
    return {
      ok: false,
      error: 'Staj süresi 1–12 ay arasında ve maksimum süre minimum süreden büyük/eşit olmalıdır.',
    };
  }

  let weeklyHours: number | undefined = undefined;
  if (raw.weeklyHours !== undefined && raw.weeklyHours !== null && String(raw.weeklyHours) !== '') {
    const wh = Math.round(Number(raw.weeklyHours));
    if (!Number.isFinite(wh) || wh < 15 || wh > 45) {
      return { ok: false, error: 'Haftalık çalışma saati 15 ile 45 arasında olmalıdır.' };
    }
    weeklyHours = wh;
  }

  const availableSlots = Math.round(Number(raw.availableSlots ?? 2));
  if (!Number.isFinite(availableSlots) || availableSlots < 1 || availableSlots > 100) {
    return { ok: false, error: 'Kontenjan sayısı 1 ile 100 arasında olmalıdır.' };
  }

  const workingLanguages = sanitizeArray(raw.workingLanguages, true);

  return {
    ok: true,
    data: {
      hostId,
      hostName: raw.hostName ? sanitizeInput(raw.hostName) : undefined,
      hostCountry: raw.hostCountry ? sanitizeInput(raw.hostCountry).toUpperCase() : undefined,
      hostCity: raw.hostCity ? sanitizeInput(raw.hostCity) : undefined,
      titleTr,
      titleEn,
      descriptionTr: raw.descriptionTr ? sanitizeInput(raw.descriptionTr) : undefined,
      descriptionEn: raw.descriptionEn ? sanitizeInput(raw.descriptionEn) : undefined,
      iscedFCodes,
      escoSkills,
      eligibleStudyCycles:
        eligibleStudyCycles.length > 0
          ? eligibleStudyCycles
          : ['BACHELOR', 'MASTER', 'RECENT_GRADUATE'],
      durationMinMonths,
      durationMaxMonths,
      acceptsShortTermDoctoral: Boolean(raw.acceptsShortTermDoctoral),
      acceptsBip: Boolean(raw.acceptsBip),
      acceptsRecentGraduates: raw.acceptsRecentGraduates !== false,
      olaReady: raw.olaReady !== false,
      stipendAvailable: Boolean(raw.stipendAvailable),
      stipendDetails: raw.stipendDetails ? sanitizeInput(raw.stipendDetails) : undefined,
      weeklyHours,
      mentorTitle: raw.mentorTitle ? sanitizeInput(raw.mentorTitle) : undefined,
      workingLanguages: workingLanguages.length > 0 ? workingLanguages : ['EN'],
      availableSlots,
      status: 'OPEN',
    },
  };
}

async function readOffersFromFile(): Promise<Ka131TraineeshipOffer[]> {
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ dataFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      // Zero dummy data: initialize strictly empty array
      await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(dataFilePath), { recursive: true });
      await fs.writeFile(/*turbopackIgnore: true*/ dataFilePath, '[]', 'utf-8');
      return [];
    }
    return [];
  }
}

async function writeOffersToFile(offers: Ka131TraineeshipOffer[]): Promise<void> {
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(dataFilePath), { recursive: true });
  await fs.writeFile(
    /*turbopackIgnore: true*/ dataFilePath,
    JSON.stringify(offers, null, 2),
    'utf-8',
  );
}

export const Ka131TraineeshipsDb = {
  async list(criteria: Ka131OfferMatchCriteria & { hostId?: string } = {}): Promise<
    Ka131TraineeshipOffer[]
  > {
    let allOffers: Ka131TraineeshipOffer[] = [];
    try {
      const pool = await getPgPool();
      if (pool) {
        const res = await pool.query(
          `SELECT
            t.*,
            h.name AS host_name,
            h.country_code AS host_country,
            h.city AS host_city
          FROM ka131_traineeship_offers t
          LEFT JOIN host_organisation h ON h.id = t.host_id
          ORDER BY t.created_at DESC`,
        );
        if (Array.isArray(res.rows)) {
          allOffers = res.rows.map((row: Record<string, any>) => ({
            id: row.id,
            hostId: row.host_id,
            hostName: row.host_name || undefined,
            hostCountry: row.host_country || undefined,
            hostCity: row.host_city || undefined,
            titleTr: row.title_tr,
            titleEn: row.title_en,
            descriptionTr: row.description_tr ?? null,
            descriptionEn: row.description_en ?? null,
            iscedFCodes: Array.isArray(row.isced_f_codes) ? row.isced_f_codes : [],
            escoSkills: Array.isArray(row.esco_skills) ? row.esco_skills : [],
            eligibleStudyCycles: Array.isArray(row.eligible_study_cycles)
              ? row.eligible_study_cycles
              : ['BACHELOR', 'MASTER'],
            durationMinMonths: Number(row.duration_min_months ?? 2),
            durationMaxMonths: Number(row.duration_max_months ?? 12),
            acceptsShortTermDoctoral: Boolean(row.accepts_short_term_doctoral),
            acceptsBip: Boolean(row.accepts_bip),
            acceptsRecentGraduates: Boolean(row.accepts_recent_graduates),
            olaReady: Boolean(row.ola_ready),
            stipendAvailable: Boolean(row.stipend_available),
            stipendDetails: row.stipend_details ?? null,
            weeklyHours: row.weekly_hours !== null ? Number(row.weekly_hours) : null,
            mentorTitle: row.mentor_title ?? null,
            workingLanguages: Array.isArray(row.working_languages)
              ? row.working_languages
              : ['EN'],
            availableSlots: Number(row.available_slots ?? 2),
            status: row.status,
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

    if (allOffers.length === 0) {
      allOffers = await readOffersFromFile();
    }

    if (criteria.hostId) {
      allOffers = allOffers.filter((o) => o.hostId === criteria.hostId);
    }

    const hasMatchFilters = Boolean(
      (criteria.iscedFCode && criteria.iscedFCode !== 'ALL') ||
        (criteria.countryCode && criteria.countryCode !== 'ALL') ||
        (criteria.studyCycle && criteria.studyCycle !== 'ALL') ||
        (criteria.traineeshipMode && criteria.traineeshipMode !== 'ALL') ||
        criteria.durationMonths ||
        criteria.olaOnly ||
        criteria.stipendOnly ||
        criteria.search,
    );

    if (!hasMatchFilters) {
      return allOffers.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    return matchKa131TraineeshipOffers(allOffers, criteria).map((m) => m.offer);
  },

  async create(input: Ka131OfferCreatePayload): Promise<Ka131TraineeshipOffer> {
    const now = new Date().toISOString();
    const offer: Ka131TraineeshipOffer = {
      id: crypto.randomUUID(),
      hostId: input.hostId,
      hostName: input.hostName,
      hostCountry: input.hostCountry,
      hostCity: input.hostCity,
      titleTr: input.titleTr,
      titleEn: input.titleEn,
      descriptionTr: input.descriptionTr ?? null,
      descriptionEn: input.descriptionEn ?? null,
      iscedFCodes: input.iscedFCodes,
      escoSkills: input.escoSkills,
      eligibleStudyCycles: input.eligibleStudyCycles || ['BACHELOR', 'MASTER'],
      durationMinMonths: input.durationMinMonths ?? 2,
      durationMaxMonths: input.durationMaxMonths ?? 12,
      acceptsShortTermDoctoral: Boolean(input.acceptsShortTermDoctoral),
      acceptsBip: Boolean(input.acceptsBip),
      acceptsRecentGraduates: input.acceptsRecentGraduates !== false,
      olaReady: input.olaReady !== false,
      stipendAvailable: Boolean(input.stipendAvailable),
      stipendDetails: input.stipendDetails ?? null,
      weeklyHours: input.weeklyHours ?? null,
      mentorTitle: input.mentorTitle ?? null,
      workingLanguages: input.workingLanguages || ['EN'],
      availableSlots: input.availableSlots ?? 2,
      status: 'OPEN',
      createdAt: now,
      updatedAt: now,
    };

    const current = await readOffersFromFile();
    await writeOffersToFile([offer, ...current]);

    try {
      const pool = await getPgPool();
      if (pool && UUID_REGEX.test(offer.hostId)) {
        await pool.query(
          `INSERT INTO ka131_traineeship_offers (
            id, host_id, title_tr, title_en, description_tr, description_en,
            isced_f_codes, esco_skills, eligible_study_cycles,
            duration_min_months, duration_max_months,
            accepts_short_term_doctoral, accepts_bip, accepts_recent_graduates,
            ola_ready, stipend_available, stipend_details,
            weekly_hours, mentor_title, working_languages, available_slots, status
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8, $9,
            $10, $11,
            $12, $13, $14,
            $15, $16, $17,
            $18, $19, $20, $21, $22
          )`,
          [
            offer.id,
            offer.hostId,
            offer.titleTr,
            offer.titleEn,
            offer.descriptionTr,
            offer.descriptionEn,
            offer.iscedFCodes,
            offer.escoSkills,
            offer.eligibleStudyCycles,
            offer.durationMinMonths,
            offer.durationMaxMonths,
            offer.acceptsShortTermDoctoral,
            offer.acceptsBip,
            offer.acceptsRecentGraduates,
            offer.olaReady,
            offer.stipendAvailable,
            offer.stipendDetails,
            offer.weeklyHours,
            offer.mentorTitle,
            offer.workingLanguages,
            offer.availableSlots,
            offer.status,
          ],
        );
      }
    } catch {
      // File persistence succeeded
    }

    return offer;
  },
};
