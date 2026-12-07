import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import type {
  DemandPoolOffer,
  DemandPoolRequest,
  DemandPoolRequestStatus,
  DemandPoolSupportNeeds,
  SectorCode,
} from '@mobility-nexus/types';
import { DatabaseService } from '../database/database.service';
import { AuditService } from '../audit/audit.service';
import {
  CreateDemandPoolOfferDto,
  CreateDemandPoolRequestDto,
  QueryDemandPoolDto,
  UpdateDemandPoolOfferStatusDto,
} from './dto/demand-pool.dto';

const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

function sanitizeObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, unknown> = {};
  for (const [rawKey, rawVal] of Object.entries(value as Record<string, unknown>)) {
    const cleanKey = sanitizeText(rawKey);
    if (!cleanKey) continue;
    if (typeof rawVal === 'string') {
      result[cleanKey] = sanitizeText(rawVal);
    } else if (Array.isArray(rawVal)) {
      result[cleanKey] = rawVal.map((entry) =>
        typeof entry === 'string' ? sanitizeText(entry) : entry,
      );
    } else if (rawVal && typeof rawVal === 'object') {
      result[cleanKey] = sanitizeObject(rawVal);
    } else {
      result[cleanKey] = rawVal;
    }
  }
  return result;
}

function sanitizeSupportNeeds(raw?: DemandPoolSupportNeeds): DemandPoolSupportNeeds {
  if (!raw || typeof raw !== 'object') return {};
  return {
    accommodation: Boolean(raw.accommodation),
    meals: Boolean(raw.meals),
    transfers: Boolean(raw.transfers),
    inclusionSupport: Boolean(raw.inclusionSupport),
    greenTravel: Boolean(raw.greenTravel),
    apvNeeded: Boolean(raw.apvNeeded),
    notes: raw.notes ? sanitizeText(raw.notes) : undefined,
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

function generateTrackingCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DP-${year}-${suffix}`;
}

@Injectable()
export class DemandPoolService {
  private readonly logger = new Logger(DemandPoolService.name);
  // Zero dummy/synthetic data: in-memory fallback always initializes strictly empty
  private readonly requestsMemory = new Map<string, DemandPoolRequest>();
  private readonly offersMemory = new Map<string, DemandPoolOffer>();

  constructor(
    private readonly db: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  private mapOfferRow(row: Record<string, any>): DemandPoolOffer {
    return {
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
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
      updatedAt:
        row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
    };
  }

  private mapRow(row: Record<string, any>): DemandPoolRequest {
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

  private filterInMemory(
    items: DemandPoolRequest[],
    query: QueryDemandPoolDto,
  ): DemandPoolRequest[] {
    const sector = sanitizeText(query.sectorCode).toUpperCase();
    const action = sanitizeText(query.actionCode).toUpperCase();
    const sendingCountry = sanitizeText(query.sendingCountry).toUpperCase();
    const targetCountry = sanitizeText(query.targetCountry).toUpperCase();
    const status = sanitizeText(query.status).toUpperCase();
    const sourceContext = sanitizeText(query.sourceContext).toUpperCase();
    const requesterOrgId = sanitizeText(query.requesterOrgId);
    const trackingCode = sanitizeText(query.trackingCode).toUpperCase();
    const search = sanitizeText(query.search).toLowerCase();

    return items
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

  async findAll(query: QueryDemandPoolDto): Promise<DemandPoolRequest[]> {
    if (this.db.isConnected) {
      try {
        const conditions: string[] = [];
        const params: unknown[] = [];

        const sector = sanitizeText(query.sectorCode).toUpperCase();
        if (sector && sector !== 'ALL') {
          params.push(sector);
          conditions.push(`r.sector_code = $${params.length}`);
        }

        const action = sanitizeText(query.actionCode).toUpperCase();
        if (action && action !== 'ALL') {
          params.push(action);
          conditions.push(`r.action_code = $${params.length}`);
        }

        const sendingCountry = sanitizeText(query.sendingCountry).toUpperCase();
        if (sendingCountry && sendingCountry !== 'ALL') {
          params.push(sendingCountry);
          conditions.push(`r.sending_country = $${params.length}`);
        }

        const targetCountry = sanitizeText(query.targetCountry).toUpperCase();
        if (targetCountry && targetCountry !== 'ALL') {
          params.push(targetCountry);
          conditions.push(`$${params.length} = ANY(r.preferred_target_countries)`);
        }

        const status = sanitizeText(query.status).toUpperCase();
        if (status && status !== 'ALL') {
          params.push(status);
          conditions.push(`r.status = $${params.length}`);
        }

        const sourceContext = sanitizeText(query.sourceContext).toUpperCase();
        if (sourceContext && sourceContext !== 'ALL') {
          params.push(sourceContext);
          conditions.push(`r.source_context = $${params.length}`);
        }

        const requesterOrgId = sanitizeText(query.requesterOrgId);
        if (requesterOrgId && UUID_REGEX.test(requesterOrgId)) {
          params.push(requesterOrgId);
          conditions.push(`r.requester_org_id = $${params.length}`);
        }

        const trackingCode = sanitizeText(query.trackingCode).toUpperCase();
        if (trackingCode) {
          params.push(trackingCode);
          conditions.push(`UPPER(r.tracking_code) = $${params.length}`);
        }

        const search = sanitizeText(query.search);
        if (search) {
          params.push(`%${search}%`);
          const idx = params.length;
          conditions.push(
            `(COALESCE(r.tracking_code, '') ILIKE $${idx} OR COALESCE(r.notes, '') ILIKE $${idx} OR r.action_code ILIKE $${idx} OR r.participant_type ILIKE $${idx} OR COALESCE(o.legal_name, '') ILIKE $${idx} OR r.filter_snapshot::text ILIKE $${idx})`,
          );
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const rows = await this.db.query(
          `SELECT
            r.*,
            o.legal_name AS requester_org_name,
            o.oid AS requester_oid,
            (SELECT COUNT(*)::int FROM demand_pool_offers f WHERE f.request_id = r.id) AS offers_count
          FROM demand_pool_requests r
          LEFT JOIN organisation o ON o.id = r.requester_org_id
          ${whereClause}
          ORDER BY r.created_at DESC`,
          params,
        );
        return rows.map((row) => this.mapRow(row));
      } catch (err: any) {
        this.logger.warn(`Demand pool findAll DB fallback: ${err.message}`);
      }
    }

    return this.filterInMemory(Array.from(this.requestsMemory.values()), query);
  }

  async findOne(id: string): Promise<DemandPoolRequest> {
    const cleanId = sanitizeText(id);
    if (!cleanId) {
      throw new BadRequestException('Geçersiz talep kimliği.');
    }

    if (this.db.isConnected && UUID_REGEX.test(cleanId)) {
      try {
        const rows = await this.db.query(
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
        if (rows.length > 0) {
          return this.mapRow(rows[0]);
        }
      } catch (err: any) {
        this.logger.warn(`Demand pool findOne DB fallback: ${err.message}`);
      }
    }

    const found = this.requestsMemory.get(cleanId);
    if (!found) {
      throw new NotFoundException(`Talep havuzu kaydı bulunamadı: ${cleanId}`);
    }
    return found;
  }

  async create(
    dto: CreateDemandPoolRequestDto,
    correlationId: string,
  ): Promise<DemandPoolRequest> {
    const inferredSector = inferSectorFromAction(dto.actionCode);
    if (inferredSector && inferredSector !== dto.sectorCode) {
      throw new BadRequestException(
        `Eylem kodu (${dto.actionCode}) ile sektör kodu (${dto.sectorCode}) uyuşmuyor.`,
      );
    }

    const sendingCountry = sanitizeText(dto.sendingCountry).toUpperCase();
    if (!COUNTRY_CODE_REGEX.test(sendingCountry)) {
      throw new BadRequestException('Gönderen ülke kodu 2 harfli ISO formatında olmalıdır.');
    }

    const preferredTargetCountries = sanitizeStringArray(
      dto.preferredTargetCountries,
      true,
    ).filter((c) => COUNTRY_CODE_REGEX.test(c));

    const now = new Date().toISOString();
    const id = uuidv4();
    const trackingCode = generateTrackingCode();

    const record: DemandPoolRequest = {
      id,
      trackingCode,
      requesterOrgId: sanitizeText(dto.requesterOrgId),
      requesterOrgName: dto.requesterOrgName ? sanitizeText(dto.requesterOrgName) : undefined,
      requesterOid: dto.requesterOid ? sanitizeText(dto.requesterOid).toUpperCase() : null,
      actionCode: dto.actionCode,
      sectorCode: dto.sectorCode,
      sendingCountry,
      preferredTargetCountries,
      participantType: sanitizeText(dto.participantType),
      participantCount: Number(dto.participantCount),
      startWindow: dto.startWindow ? sanitizeText(dto.startWindow) : null,
      durationDays: Number(dto.durationDays),
      supportNeeds: sanitizeSupportNeeds(dto.supportNeeds),
      filterSnapshot: sanitizeObject(dto.filterSnapshot),
      sourceContext: dto.sourceContext || 'DIRECTORY',
      notes: dto.notes ? sanitizeText(dto.notes) : null,
      status: 'OPEN',
      offersCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    if (this.db.isConnected && UUID_REGEX.test(record.requesterOrgId)) {
      try {
        const rows = await this.db.query(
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
          )
          RETURNING *`,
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

        const saved = this.mapRow({
          ...rows[0],
          requester_org_name: record.requesterOrgName,
          requester_oid: record.requesterOid,
          offers_count: 0,
        });

        await this.auditService.logEvent({
          organisationId: record.requesterOrgId,
          action: 'DEMAND_POOL_REQUEST_CREATED',
          resourceType: 'demand_pool_request',
          resourceId: saved.id,
          payloadAfter: saved as unknown as Record<string, unknown>,
          correlationId,
        });

        return saved;
      } catch (err: any) {
        this.logger.warn(`Demand pool create DB fallback: ${err.message}`);
      }
    }

    this.requestsMemory.set(record.id, record);

    await this.auditService.logEvent({
      organisationId: record.requesterOrgId,
      action: 'DEMAND_POOL_REQUEST_CREATED',
      resourceType: 'demand_pool_request',
      resourceId: record.id,
      payloadAfter: record as unknown as Record<string, unknown>,
      correlationId,
    });

    return record;
  }

  async updateStatus(
    id: string,
    status: DemandPoolRequestStatus,
    correlationId: string,
  ): Promise<DemandPoolRequest> {
    const existing = await this.findOne(id);
    const updated: DemandPoolRequest = {
      ...existing,
      status,
      updatedAt: new Date().toISOString(),
    };

    if (this.db.isConnected && UUID_REGEX.test(existing.id)) {
      try {
        await this.db.query(
          `UPDATE demand_pool_requests SET status = $2 WHERE id = $1`,
          [existing.id, status],
        );
      } catch (err: any) {
        this.logger.warn(`Demand pool updateStatus DB fallback: ${err.message}`);
      }
    }

    this.requestsMemory.set(existing.id, updated);

    await this.auditService.logEvent({
      organisationId: existing.requesterOrgId,
      action: 'DEMAND_POOL_REQUEST_STATUS_UPDATED',
      resourceType: 'demand_pool_request',
      resourceId: existing.id,
      payloadBefore: existing as unknown as Record<string, unknown>,
      payloadAfter: updated as unknown as Record<string, unknown>,
      correlationId,
    });

    return updated;
  }

  async listOffers(requestId: string): Promise<DemandPoolOffer[]> {
    const request = await this.findOne(requestId);

    if (this.db.isConnected && UUID_REGEX.test(request.id)) {
      try {
        const rows = await this.db.query(
          `SELECT
            f.*,
            o.legal_name AS responder_org_name,
            o.country_code AS responder_country
          FROM demand_pool_offers f
          LEFT JOIN organisation o ON o.id = f.responder_org_id
          WHERE f.request_id = $1
          ORDER BY f.created_at DESC`,
          [request.id],
        );
        return rows.map((row) => this.mapOfferRow(row));
      } catch (err: any) {
        this.logger.warn(`Demand pool listOffers DB fallback: ${err.message}`);
      }
    }

    return Array.from(this.offersMemory.values())
      .filter((offer) => offer.requestId === request.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createOffer(
    requestId: string,
    dto: CreateDemandPoolOfferDto,
    correlationId: string,
  ): Promise<DemandPoolOffer> {
    const request = await this.findOne(requestId);

    if (request.status !== 'OPEN') {
      throw new BadRequestException(
        `Bu talep artık yeni tekliflere açık değil (mevcut durum: ${request.status}).`,
      );
    }

    const responderOrgId = sanitizeText(dto.responderOrgId);
    if (responderOrgId === request.requesterOrgId) {
      throw new BadRequestException('Kurum kendi oluşturduğu açık talebe teklif gönderemez.');
    }

    const responderCountry = sanitizeText(dto.responderCountry).toUpperCase();
    if (!COUNTRY_CODE_REGEX.test(responderCountry)) {
      throw new BadRequestException('Geçerli 2 harfli ülke kodu zorunludur.');
    }

    if (
      request.preferredTargetCountries.length > 0 &&
      !request.preferredTargetCountries.some((c) => c.toUpperCase() === responderCountry)
    ) {
      throw new BadRequestException(
        `Kurum ülkeniz (${responderCountry}) talebin tercih ettiği hedef ülkelerle (${request.preferredTargetCountries.join(', ')}) uyuşmuyor.`,
      );
    }

    const responderSectors = sanitizeStringArray(dto.responderSectors, true);
    if (
      responderSectors.length > 0 &&
      !responderSectors.includes(request.sectorCode.toUpperCase())
    ) {
      throw new BadRequestException(
        `Kurumunuzun desteklediği sektörler (${responderSectors.join(', ')}) talep sektörü (${request.sectorCode}) ile uyuşmuyor.`,
      );
    }

    const existingOffers = await this.listOffers(request.id);
    if (
      existingOffers.some(
        (offer) =>
          offer.responderOrgId === responderOrgId &&
          offer.status !== 'WITHDRAWN',
      )
    ) {
      throw new ConflictException(
        'Bu kurum söz konusu açık talebe daha önce teklif göndermiştir.',
      );
    }

    const now = new Date().toISOString();
    const offer: DemandPoolOffer = {
      id: uuidv4(),
      requestId: request.id,
      responderOrgId,
      responderOrgName: dto.responderOrgName ? sanitizeText(dto.responderOrgName) : undefined,
      responderCountry,
      hostId: dto.hostId ? sanitizeText(dto.hostId) : null,
      offerMessage: sanitizeText(dto.offerMessage),
      proposedDates: dto.proposedDates ? sanitizeText(dto.proposedDates) : null,
      proposedCapacity:
        dto.proposedCapacity !== undefined ? Number(dto.proposedCapacity) : null,
      status: 'SENT',
      decisionNote: null,
      createdAt: now,
      updatedAt: now,
    };

    if (
      this.db.isConnected &&
      UUID_REGEX.test(request.id) &&
      UUID_REGEX.test(responderOrgId)
    ) {
      try {
        const hostIdParam = offer.hostId && UUID_REGEX.test(offer.hostId) ? offer.hostId : null;
        const rows = await this.db.query(
          `INSERT INTO demand_pool_offers (
            id, request_id, responder_org_id, host_id, offer_message,
            proposed_dates, proposed_capacity, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *`,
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
        const saved = this.mapOfferRow({
          ...rows[0],
          responder_org_name: offer.responderOrgName,
          responder_country: offer.responderCountry,
        });

        await this.auditService.logEvent({
          organisationId: responderOrgId,
          action: 'DEMAND_POOL_OFFER_SENT',
          resourceType: 'demand_pool_offer',
          resourceId: saved.id,
          payloadAfter: saved as unknown as Record<string, unknown>,
          correlationId,
        });

        return saved;
      } catch (err: any) {
        this.logger.warn(`Demand pool createOffer DB fallback: ${err.message}`);
      }
    }

    this.offersMemory.set(offer.id, offer);
    const parentInMemory = this.requestsMemory.get(request.id);
    if (parentInMemory) {
      this.requestsMemory.set(request.id, {
        ...parentInMemory,
        offersCount: (parentInMemory.offersCount ?? 0) + 1,
      });
    }

    await this.auditService.logEvent({
      organisationId: responderOrgId,
      action: 'DEMAND_POOL_OFFER_SENT',
      resourceType: 'demand_pool_offer',
      resourceId: offer.id,
      payloadAfter: offer as unknown as Record<string, unknown>,
      correlationId,
    });

    return offer;
  }

  async updateOfferStatus(
    offerId: string,
    dto: UpdateDemandPoolOfferStatusDto,
    correlationId: string,
  ): Promise<{ offer: DemandPoolOffer; request: DemandPoolRequest | null }> {
    const cleanOfferId = sanitizeText(offerId);
    const decisionNote = dto.decisionNote ? sanitizeText(dto.decisionNote) : null;

    if (this.db.isConnected && UUID_REGEX.test(cleanOfferId)) {
      try {
        const rows = await this.db.query(
          `UPDATE demand_pool_offers
          SET status = $2, decision_note = COALESCE($3, decision_note)
          WHERE id = $1
          RETURNING *`,
          [cleanOfferId, dto.status, decisionNote],
        );
        if (rows.length > 0) {
          const updatedOffer = this.mapOfferRow(rows[0]);
          let updatedRequest: DemandPoolRequest | null = null;
          if (dto.status === 'ACCEPTED') {
            updatedRequest = await this.updateStatus(
              updatedOffer.requestId,
              'MATCHED',
              correlationId,
            );
          } else {
            updatedRequest = await this.findOne(updatedOffer.requestId);
          }

          await this.auditService.logEvent({
            organisationId: updatedRequest?.requesterOrgId || updatedOffer.responderOrgId,
            action: 'DEMAND_POOL_OFFER_DECIDED',
            resourceType: 'demand_pool_offer',
            resourceId: updatedOffer.id,
            payloadAfter: updatedOffer as unknown as Record<string, unknown>,
            correlationId,
          });

          return { offer: updatedOffer, request: updatedRequest };
        }
      } catch (err: any) {
        this.logger.warn(`Demand pool updateOfferStatus DB fallback: ${err.message}`);
      }
    }

    const existingOffer = this.offersMemory.get(cleanOfferId);
    if (!existingOffer) {
      throw new NotFoundException(`Talep havuzu teklifi bulunamadı: ${cleanOfferId}`);
    }

    const updatedOffer: DemandPoolOffer = {
      ...existingOffer,
      status: dto.status,
      decisionNote: decisionNote !== null ? decisionNote : existingOffer.decisionNote,
      updatedAt: new Date().toISOString(),
    };
    this.offersMemory.set(cleanOfferId, updatedOffer);

    let updatedRequest: DemandPoolRequest | null = null;
    if (dto.status === 'ACCEPTED') {
      updatedRequest = await this.updateStatus(
        updatedOffer.requestId,
        'MATCHED',
        correlationId,
      );
    } else if (this.requestsMemory.has(updatedOffer.requestId)) {
      updatedRequest = this.requestsMemory.get(updatedOffer.requestId) || null;
    }

    await this.auditService.logEvent({
      organisationId: updatedRequest?.requesterOrgId || updatedOffer.responderOrgId,
      action: 'DEMAND_POOL_OFFER_DECIDED',
      resourceType: 'demand_pool_offer',
      resourceId: updatedOffer.id,
      payloadBefore: existingOffer as unknown as Record<string, unknown>,
      payloadAfter: updatedOffer as unknown as Record<string, unknown>,
      correlationId,
    });

    return { offer: updatedOffer, request: updatedRequest };
  }
}
