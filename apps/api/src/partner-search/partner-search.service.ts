import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import type {
  PartnerSearchApplication,
  PartnerSearchListing,
  PartnerSearchProposedRole,
  SectorCode,
} from '@mobility-nexus/types';
import { DatabaseService } from '../database/database.service';
import { AuditService } from '../audit/audit.service';
import {
  ApplyPartnerSearchDto,
  CreatePartnerSearchListingDto,
  QueryPartnerSearchDto,
  UpdatePartnerSearchApplicationStatusDto,
  UpdatePartnerSearchListingDto,
} from './dto/partner-search.dto';

const OID_REGEX = /^E\d{8}$/i;
const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ROLE_COMPATIBILITY_MAP: Record<PartnerSearchProposedRole, string[]> = {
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

function sanitizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function sanitizeStringArray(values?: string[], uppercase = false): string[] {
  if (!Array.isArray(values)) return [];
  const cleaned = values
    .map((item) => sanitizeText(item))
    .filter((item) => item.length > 0)
    .map((item) => (uppercase ? item.toUpperCase() : item));
  return Array.from(new Set(cleaned));
}

function sanitizeObject(value?: Record<string, unknown>): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    const cleanKey = sanitizeText(k);
    if (!cleanKey) continue;
    if (typeof v === 'string') {
      result[cleanKey] = sanitizeText(v);
    } else if (Array.isArray(v)) {
      result[cleanKey] = v.map((entry) => (typeof entry === 'string' ? sanitizeText(entry) : entry));
    } else if (v && typeof v === 'object') {
      result[cleanKey] = sanitizeObject(v as Record<string, unknown>);
    } else {
      result[cleanKey] = v;
    }
  }
  return result;
}

function inferSectorFromAction(actionCode: string): SectorCode | null {
  const parts = actionCode.toUpperCase().split('-');
  const suffix = parts[1];
  if (suffix === 'VET' || suffix === 'SCH' || suffix === 'ADU' || suffix === 'YOU' || suffix === 'HED') {
    return suffix;
  }
  return null;
}

@Injectable()
export class PartnerSearchService {
  private readonly logger = new Logger(PartnerSearchService.name);
  // Zero dummy/synthetic data: in-memory fallback always initializes empty
  private readonly listingsMemory = new Map<string, PartnerSearchListing>();
  private readonly applicationsMemory = new Map<string, PartnerSearchApplication[]>();

  constructor(
    private readonly db: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  private mapListingRow(row: Record<string, any>): PartnerSearchListing {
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

  private mapApplicationRow(row: Record<string, any>): PartnerSearchApplication {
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

  private filterListingsInMemory(
    listings: PartnerSearchListing[],
    query: QueryPartnerSearchDto,
  ): PartnerSearchListing[] {
    const sector = sanitizeText(query.sectorCode).toUpperCase();
    const action = sanitizeText(query.actionCode).toUpperCase();
    const targetCountry = sanitizeText(query.targetCountry).toUpperCase();
    const posterRole = sanitizeText(query.posterRole).toUpperCase();
    const callRound = sanitizeText(query.callRound).toLowerCase();
    const workingLanguage = sanitizeText(query.workingLanguage).toUpperCase();
    const status = sanitizeText(query.status).toUpperCase();
    const organisationId = sanitizeText(query.organisationId);
    const search = sanitizeText(query.search).toLowerCase();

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
          !item.targetCountries.some((c) => c.toUpperCase() === targetCountry)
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

  async findAll(query: QueryPartnerSearchDto): Promise<PartnerSearchListing[]> {
    if (this.db.isConnected) {
      try {
        const conditions: string[] = [];
        const params: unknown[] = [];

        const sector = sanitizeText(query.sectorCode).toUpperCase();
        if (sector && sector !== 'ALL') {
          params.push(sector);
          conditions.push(`l.sector_code = $${params.length}`);
        }

        const action = sanitizeText(query.actionCode).toUpperCase();
        if (action && action !== 'ALL') {
          params.push(action);
          conditions.push(`l.action_code = $${params.length}`);
        }

        const targetCountry = sanitizeText(query.targetCountry).toUpperCase();
        if (targetCountry && targetCountry !== 'ALL') {
          params.push(targetCountry);
          conditions.push(`$${params.length} = ANY(l.target_countries)`);
        }

        const posterRole = sanitizeText(query.posterRole).toUpperCase();
        if (posterRole && posterRole !== 'ALL') {
          params.push(posterRole);
          conditions.push(`l.poster_role = $${params.length}`);
        }

        const callRound = sanitizeText(query.callRound);
        if (callRound) {
          params.push(`%${callRound}%`);
          conditions.push(`l.call_round ILIKE $${params.length}`);
        }

        const workingLanguage = sanitizeText(query.workingLanguage).toUpperCase();
        if (workingLanguage && workingLanguage !== 'ALL') {
          params.push(workingLanguage);
          conditions.push(`$${params.length} = ANY(l.working_languages)`);
        }

        const status = sanitizeText(query.status).toUpperCase();
        if (status && status !== 'ALL') {
          params.push(status);
          conditions.push(`l.status = $${params.length}`);
        }

        const organisationId = sanitizeText(query.organisationId);
        if (organisationId && UUID_REGEX.test(organisationId)) {
          params.push(organisationId);
          conditions.push(`l.organisation_id = $${params.length}`);
        }

        const search = sanitizeText(query.search);
        if (search) {
          params.push(`%${search}%`);
          const idx = params.length;
          conditions.push(
            `(l.title_tr ILIKE $${idx} OR l.title_en ILIKE $${idx} OR l.description_tr ILIKE $${idx} OR l.description_en ILIKE $${idx} OR COALESCE(l.call_round, '') ILIKE $${idx} OR COALESCE(o.legal_name, '') ILIKE $${idx})`,
          );
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const rows = await this.db.query(
          `SELECT
            l.*,
            o.legal_name AS organisation_name,
            o.country_code AS organisation_country,
            o.oid AS organisation_oid,
            (SELECT COUNT(*)::int FROM partner_search_applications a WHERE a.listing_id = l.id) AS applications_count
          FROM partner_search_listings l
          LEFT JOIN organisation o ON o.id = l.organisation_id
          ${whereClause}
          ORDER BY l.created_at DESC`,
          params,
        );

        return rows.map((row) => this.mapListingRow(row));
      } catch (err: any) {
        this.logger.warn(`Partner search DB query fallback triggered: ${err.message}`);
      }
    }

    const memoryList = Array.from(this.listingsMemory.values()).map((listing) => ({
      ...listing,
      applicationsCount: (this.applicationsMemory.get(listing.id) || []).length,
    }));
    return this.filterListingsInMemory(memoryList, query);
  }

  async findOne(id: string): Promise<PartnerSearchListing> {
    const cleanId = sanitizeText(id);
    if (!cleanId) {
      throw new BadRequestException('Geçersiz ilan kimliği.');
    }

    if (this.db.isConnected && UUID_REGEX.test(cleanId)) {
      try {
        const rows = await this.db.query(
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
        if (rows.length > 0) {
          return this.mapListingRow(rows[0]);
        }
      } catch (err: any) {
        this.logger.warn(`Partner search findOne DB fallback: ${err.message}`);
      }
    }

    const found = this.listingsMemory.get(cleanId);
    if (!found) {
      throw new NotFoundException(`Proje ortağı arama ilanı bulunamadı: ${cleanId}`);
    }
    return {
      ...found,
      applicationsCount: (this.applicationsMemory.get(cleanId) || []).length,
    };
  }

  async create(
    dto: CreatePartnerSearchListingDto,
    correlationId: string,
  ): Promise<PartnerSearchListing> {
    const expectedSector = inferSectorFromAction(dto.actionCode);
    if (expectedSector && expectedSector !== dto.sectorCode) {
      throw new BadRequestException(
        `Eylem kodu (${dto.actionCode}) ile sektör kodu (${dto.sectorCode}) uyuşmuyor.`,
      );
    }

    const targetCountries = sanitizeStringArray(dto.targetCountries, true).filter((c) =>
      COUNTRY_CODE_REGEX.test(c),
    );
    if (targetCountries.length === 0) {
      throw new BadRequestException(
        'En az bir geçerli 2 harfli hedef ülke kodu belirtilmelidir.',
      );
    }

    const workingLanguages = sanitizeStringArray(dto.workingLanguages, true);
    const now = new Date().toISOString();
    const id = uuidv4();

    const listing: PartnerSearchListing = {
      id,
      organisationId: sanitizeText(dto.organisationId),
      organisationName: dto.organisationName ? sanitizeText(dto.organisationName) : undefined,
      organisationCountry: dto.organisationCountry
        ? sanitizeText(dto.organisationCountry).toUpperCase()
        : undefined,
      organisationOid: dto.organisationOid ? sanitizeText(dto.organisationOid).toUpperCase() : null,
      actionCode: dto.actionCode,
      sectorCode: dto.sectorCode,
      posterRole: dto.posterRole,
      titleTr: sanitizeText(dto.titleTr),
      titleEn: sanitizeText(dto.titleEn),
      descriptionTr: sanitizeText(dto.descriptionTr),
      descriptionEn: sanitizeText(dto.descriptionEn),
      targetCountries,
      requiredPartnerTypes: sanitizeStringArray(dto.requiredPartnerTypes),
      priorityTags: sanitizeStringArray(dto.priorityTags),
      callRound: dto.callRound ? sanitizeText(dto.callRound) : null,
      applicationDeadline: dto.applicationDeadline ? sanitizeText(dto.applicationDeadline) : null,
      workingLanguages: workingLanguages.length > 0 ? workingLanguages : ['EN'],
      status: dto.status || 'OPEN',
      applicationsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    if (this.db.isConnected && UUID_REGEX.test(listing.organisationId)) {
      try {
        const rows = await this.db.query(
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
          )
          RETURNING *`,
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

        const saved = this.mapListingRow({
          ...rows[0],
          organisation_name: listing.organisationName,
          organisation_country: listing.organisationCountry,
          organisation_oid: listing.organisationOid,
          applications_count: 0,
        });

        await this.auditService.logEvent({
          organisationId: listing.organisationId,
          action: 'PARTNER_SEARCH_LISTING_CREATED',
          resourceType: 'partner_search_listing',
          resourceId: saved.id,
          payloadAfter: saved as unknown as Record<string, unknown>,
          correlationId,
        });

        return saved;
      } catch (err: any) {
        this.logger.warn(`Partner search create DB fallback: ${err.message}`);
      }
    }

    this.listingsMemory.set(listing.id, listing);
    this.applicationsMemory.set(listing.id, []);

    await this.auditService.logEvent({
      organisationId: listing.organisationId,
      action: 'PARTNER_SEARCH_LISTING_CREATED',
      resourceType: 'partner_search_listing',
      resourceId: listing.id,
      payloadAfter: listing as unknown as Record<string, unknown>,
      correlationId,
    });

    return listing;
  }

  async update(
    id: string,
    dto: UpdatePartnerSearchListingDto,
    correlationId: string,
  ): Promise<PartnerSearchListing> {
    const existing = await this.findOne(id);

    const nextAction = dto.actionCode || existing.actionCode;
    const nextSector = dto.sectorCode || existing.sectorCode;
    const inferred = inferSectorFromAction(String(nextAction));
    if (inferred && inferred !== nextSector) {
      throw new BadRequestException(
        `Eylem kodu (${nextAction}) ile sektör kodu (${nextSector}) uyuşmuyor.`,
      );
    }

    let nextTargetCountries = existing.targetCountries;
    if (dto.targetCountries !== undefined) {
      nextTargetCountries = sanitizeStringArray(dto.targetCountries, true).filter((c) =>
        COUNTRY_CODE_REGEX.test(c),
      );
      if (nextTargetCountries.length === 0) {
        throw new BadRequestException(
          'En az bir geçerli 2 harfli hedef ülke kodu belirtilmelidir.',
        );
      }
    }

    const updated: PartnerSearchListing = {
      ...existing,
      actionCode: nextAction,
      sectorCode: nextSector,
      posterRole: dto.posterRole || existing.posterRole,
      titleTr: dto.titleTr !== undefined ? sanitizeText(dto.titleTr) : existing.titleTr,
      titleEn: dto.titleEn !== undefined ? sanitizeText(dto.titleEn) : existing.titleEn,
      descriptionTr:
        dto.descriptionTr !== undefined ? sanitizeText(dto.descriptionTr) : existing.descriptionTr,
      descriptionEn:
        dto.descriptionEn !== undefined ? sanitizeText(dto.descriptionEn) : existing.descriptionEn,
      targetCountries: nextTargetCountries,
      requiredPartnerTypes:
        dto.requiredPartnerTypes !== undefined
          ? sanitizeStringArray(dto.requiredPartnerTypes)
          : existing.requiredPartnerTypes,
      priorityTags:
        dto.priorityTags !== undefined
          ? sanitizeStringArray(dto.priorityTags)
          : existing.priorityTags || [],
      callRound:
        dto.callRound !== undefined ? sanitizeText(dto.callRound) || null : existing.callRound,
      applicationDeadline:
        dto.applicationDeadline !== undefined
          ? sanitizeText(dto.applicationDeadline) || null
          : existing.applicationDeadline,
      workingLanguages:
        dto.workingLanguages !== undefined
          ? sanitizeStringArray(dto.workingLanguages, true)
          : existing.workingLanguages,
      status: dto.status || existing.status,
      updatedAt: new Date().toISOString(),
    };

    if (this.db.isConnected && UUID_REGEX.test(existing.id)) {
      try {
        const rows = await this.db.query(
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
          WHERE id = $1
          RETURNING *`,
          [
            existing.id,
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
            updated.workingLanguages.length > 0 ? updated.workingLanguages : ['EN'],
            updated.status,
          ],
        );

        if (rows.length > 0) {
          const saved = this.mapListingRow({
            ...rows[0],
            organisation_name: existing.organisationName,
            organisation_country: existing.organisationCountry,
            organisation_oid: existing.organisationOid,
            applications_count: existing.applicationsCount ?? 0,
          });

          await this.auditService.logEvent({
            organisationId: existing.organisationId,
            action: 'PARTNER_SEARCH_LISTING_UPDATED',
            resourceType: 'partner_search_listing',
            resourceId: existing.id,
            payloadBefore: existing as unknown as Record<string, unknown>,
            payloadAfter: saved as unknown as Record<string, unknown>,
            correlationId,
          });

          return saved;
        }
      } catch (err: any) {
        this.logger.warn(`Partner search update DB fallback: ${err.message}`);
      }
    }

    this.listingsMemory.set(existing.id, updated);

    await this.auditService.logEvent({
      organisationId: existing.organisationId,
      action: 'PARTNER_SEARCH_LISTING_UPDATED',
      resourceType: 'partner_search_listing',
      resourceId: existing.id,
      payloadBefore: existing as unknown as Record<string, unknown>,
      payloadAfter: updated as unknown as Record<string, unknown>,
      correlationId,
    });

    return updated;
  }

  private async verifyApplicantOrganisation(dto: ApplyPartnerSearchDto): Promise<{
    oid: string;
    country: string;
    activeRoles: string[];
    orgName?: string;
  }> {
    let oid = sanitizeText(dto.oidSnapshot).toUpperCase();
    let country = sanitizeText(dto.applicantCountry).toUpperCase();
    let activeRoles = sanitizeStringArray(dto.applicantActiveRoles, true);
    let orgName = dto.applicantOrgName ? sanitizeText(dto.applicantOrgName) : undefined;

    // Cross-check with organisation table if DB is connected and applicantOrgId is a UUID
    if (this.db.isConnected && UUID_REGEX.test(dto.applicantOrgId)) {
      try {
        const rows = await this.db.query<{ org: Record<string, any> }>(
          `SELECT row_to_json(o) AS org FROM organisation o WHERE o.id = $1`,
          [dto.applicantOrgId],
        );
        if (rows.length > 0 && rows[0].org) {
          const dbOrg = rows[0].org;
          if (dbOrg.oid) {
            const dbOid = String(dbOrg.oid).trim().toUpperCase();
            if (oid && dbOid !== oid) {
              throw new BadRequestException(
                'Gönderilen OID numarası kayıtlı kurum profili ile eşleşmiyor.',
              );
            }
            oid = dbOid;
          }
          if (dbOrg.country_code) {
            const dbCountry = String(dbOrg.country_code).trim().toUpperCase();
            if (country && dbCountry !== country) {
              throw new BadRequestException(
                'Gönderilen ülke kodu kayıtlı kurum profili ile eşleşmiyor.',
              );
            }
            country = dbCountry;
          }
          if (!orgName && dbOrg.legal_name) {
            orgName = sanitizeText(String(dbOrg.legal_name));
          }
          if (Array.isArray(dbOrg.active_roles) && dbOrg.active_roles.length > 0) {
            activeRoles = sanitizeStringArray(dbOrg.active_roles, true);
          } else if (Array.isArray(dbOrg.capabilities) && dbOrg.capabilities.length > 0) {
            activeRoles = sanitizeStringArray(dbOrg.capabilities, true);
          }
        }
      } catch (err) {
        if (err instanceof BadRequestException) {
          throw err;
        }
        this.logger.warn(`Applicant organisation cross-check skipped: ${(err as Error).message}`);
      }
    }

    if (!oid || !OID_REGEX.test(oid)) {
      throw new BadRequestException(
        'Geçerli bir Erasmus+ OID numarası (E + 8 rakam) olmadan ortaklık başvurusu yapılamaz.',
      );
    }

    if (!country || !COUNTRY_CODE_REGEX.test(country)) {
      throw new BadRequestException(
        'Başvuran kurumun 2 harfli geçerli ülke kodu zorunludur.',
      );
    }

    if (activeRoles.length === 0) {
      throw new BadRequestException(
        'Başvuran kurumun en az bir aktif kurumsal rolü tanımlı olmalıdır.',
      );
    }

    const allowedForProposed = ROLE_COMPATIBILITY_MAP[dto.proposedRole] || [];
    const hasCompatibleRole = activeRoles.some((role) => allowedForProposed.includes(role));
    if (!hasCompatibleRole) {
      throw new BadRequestException(
        `Kurumun aktif rolleri (${activeRoles.join(', ')}) önerilen ortaklık rolü (${dto.proposedRole}) ile uyumlu değil.`,
      );
    }

    return { oid, country, activeRoles, orgName };
  }

  async apply(
    listingId: string,
    dto: ApplyPartnerSearchDto,
    correlationId: string,
  ): Promise<PartnerSearchApplication> {
    const listing = await this.findOne(listingId);

    if (listing.status !== 'OPEN') {
      throw new BadRequestException(
        `Bu ilan şu anda başvurulara açık değil (mevcut durum: ${listing.status}).`,
      );
    }

    const applicantOrgId = sanitizeText(dto.applicantOrgId);
    if (applicantOrgId === listing.organisationId) {
      throw new BadRequestException('Kurum kendi açtığı proje ortağı ilanına başvuramaz.');
    }

    const verifiedOrg = await this.verifyApplicantOrganisation(dto);
    const now = new Date().toISOString();
    const id = uuidv4();

    const pifSummary = {
      ...sanitizeObject(dto.pifSummary),
      verifiedCountry: verifiedOrg.country,
      verifiedActiveRoles: verifiedOrg.activeRoles,
    };

    const application: PartnerSearchApplication = {
      id,
      listingId: listing.id,
      applicantOrgId,
      applicantOrgName: verifiedOrg.orgName,
      applicantCountry: verifiedOrg.country,
      proposedRole: dto.proposedRole,
      message: sanitizeText(dto.message),
      oidSnapshot: verifiedOrg.oid,
      pifSummary,
      status: 'PENDING',
      decisionNote: null,
      createdAt: now,
      updatedAt: now,
    };

    if (this.db.isConnected && UUID_REGEX.test(listing.id) && UUID_REGEX.test(applicantOrgId)) {
      try {
        const existingRows = await this.db.query(
          `SELECT id FROM partner_search_applications
          WHERE listing_id = $1 AND applicant_org_id = $2`,
          [listing.id, applicantOrgId],
        );
        if (existingRows.length > 0) {
          throw new ConflictException(
            'Bu kurum söz konusu proje ortağı ilanına daha önce başvuru yapmıştır.',
          );
        }

        const rows = await this.db.query(
          `INSERT INTO partner_search_applications (
            id, listing_id, applicant_org_id, proposed_role, message,
            oid_snapshot, pif_summary, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *`,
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

        const saved = this.mapApplicationRow({
          ...rows[0],
          applicant_org_name: verifiedOrg.orgName,
          applicant_country: verifiedOrg.country,
        });

        await this.auditService.logEvent({
          organisationId: applicantOrgId,
          action: 'PARTNER_SEARCH_APPLICATION_SUBMITTED',
          resourceType: 'partner_search_application',
          resourceId: saved.id,
          payloadAfter: saved as unknown as Record<string, unknown>,
          correlationId,
        });

        return saved;
      } catch (err) {
        if (err instanceof ConflictException || err instanceof BadRequestException) {
          throw err;
        }
        this.logger.warn(`Partner search apply DB fallback: ${(err as Error).message}`);
      }
    }

    const existingApps = this.applicationsMemory.get(listing.id) || [];
    if (existingApps.some((app) => app.applicantOrgId === applicantOrgId)) {
      throw new ConflictException(
        'Bu kurum söz konusu proje ortağı ilanına daha önce başvuru yapmıştır.',
      );
    }

    this.applicationsMemory.set(listing.id, [application, ...existingApps]);

    await this.auditService.logEvent({
      organisationId: applicantOrgId,
      action: 'PARTNER_SEARCH_APPLICATION_SUBMITTED',
      resourceType: 'partner_search_application',
      resourceId: application.id,
      payloadAfter: application as unknown as Record<string, unknown>,
      correlationId,
    });

    return application;
  }

  async listApplications(listingId: string): Promise<PartnerSearchApplication[]> {
    const listing = await this.findOne(listingId);

    if (this.db.isConnected && UUID_REGEX.test(listing.id)) {
      try {
        const rows = await this.db.query(
          `SELECT
            a.*,
            o.legal_name AS applicant_org_name,
            o.country_code AS applicant_country
          FROM partner_search_applications a
          LEFT JOIN organisation o ON o.id = a.applicant_org_id
          WHERE a.listing_id = $1
          ORDER BY a.created_at DESC`,
          [listing.id],
        );
        return rows.map((row) => this.mapApplicationRow(row));
      } catch (err: any) {
        this.logger.warn(`Partner search listApplications DB fallback: ${err.message}`);
      }
    }

    return this.applicationsMemory.get(listing.id) || [];
  }

  async updateApplicationStatus(
    listingId: string,
    applicationId: string,
    dto: UpdatePartnerSearchApplicationStatusDto,
    correlationId: string,
  ): Promise<PartnerSearchApplication> {
    const listing = await this.findOne(listingId);
    const cleanAppId = sanitizeText(applicationId);
    const decisionNote = dto.decisionNote ? sanitizeText(dto.decisionNote) : null;

    if (this.db.isConnected && UUID_REGEX.test(listing.id) && UUID_REGEX.test(cleanAppId)) {
      try {
        const rows = await this.db.query(
          `UPDATE partner_search_applications
          SET status = $3, decision_note = COALESCE($4, decision_note)
          WHERE id = $1 AND listing_id = $2
          RETURNING *`,
          [cleanAppId, listing.id, dto.status, decisionNote],
        );
        if (rows.length > 0) {
          const saved = this.mapApplicationRow(rows[0]);
          await this.auditService.logEvent({
            organisationId: listing.organisationId,
            action: 'PARTNER_SEARCH_APPLICATION_DECIDED',
            resourceType: 'partner_search_application',
            resourceId: saved.id,
            payloadAfter: saved as unknown as Record<string, unknown>,
            correlationId,
          });
          return saved;
        }
      } catch (err: any) {
        this.logger.warn(`Partner search updateApplicationStatus DB fallback: ${err.message}`);
      }
    }

    const apps = this.applicationsMemory.get(listing.id) || [];
    const targetIdx = apps.findIndex((a) => a.id === cleanAppId);
    if (targetIdx === -1) {
      throw new NotFoundException(`Ortaklık başvurusu bulunamadı: ${cleanAppId}`);
    }

    const before = apps[targetIdx];
    const updated: PartnerSearchApplication = {
      ...before,
      status: dto.status,
      decisionNote: decisionNote !== null ? decisionNote : before.decisionNote,
      updatedAt: new Date().toISOString(),
    };

    const nextApps = [...apps];
    nextApps[targetIdx] = updated;
    this.applicationsMemory.set(listing.id, nextApps);

    await this.auditService.logEvent({
      organisationId: listing.organisationId,
      action: 'PARTNER_SEARCH_APPLICATION_DECIDED',
      resourceType: 'partner_search_application',
      resourceId: updated.id,
      payloadBefore: before as unknown as Record<string, unknown>,
      payloadAfter: updated as unknown as Record<string, unknown>,
      correlationId,
    });

    return updated;
  }
}
