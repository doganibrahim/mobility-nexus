import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { AuditService } from '../audit/audit.service';
import { RegisterHostDto } from './dto/register-host.dto';
import { UpdateHostPortfolioDto } from './dto/update-host-portfolio.dto';
import { SubmitHostVerificationDto } from './dto/submit-host-verification.dto';
import { ReviewHostVerificationDto } from './dto/review-host-verification.dto';
import { MatchHostsDto } from './dto/match-hosts.dto';
import { EvaluateCriteriaDto } from './dto/evaluate-criteria.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import {
  deriveEligibilityInputFromCriteria,
  evaluateEligibilityRules,
} from './eligibility-rules.helper';
import {
  HostMatchCandidate,
  MatchHostsResponseDto,
  HostVerificationStatus,
  SevenCriteriaDiagnostics,
  CriterionEvaluation,
  CriterionMatchStatus,
  EvaluateCriteriaResponseDto,
  EvaluateCriteriaItemResult,
  HostCancellationPolicy,
  HostReviewItem,
  HostReviewsBreakdownResponse,
  FiveDimensionalReviewMetrics,
  TargetGroupType,
  SectorCode,
  ActionCode,
  OrganisationCapability,
} from '@mobility-nexus/types';

export interface HostOrganisation {
  id: string;
  name: string;
  legalName?: string;
  tradingName?: string | null;
  organisationType: string;
  slug: string;
  countryCode: string;
  city: string;
  registeredAddress: string;
  operationalAddress?: string | null;
  yearEstablished: number;
  oid: string;
  picNumber?: string | null;
  websiteUrl: string;
  generalEmail: string;
  telephone: string;
  primarySector: string;
  supportedSectors?: SectorCode[];
  supportedActions?: ActionCode[];
  capabilities?: OrganisationCapability[];
  verificationStatus: string;
  profileCompletenessScore: number;

  // Contact
  contactPerson: string;
  contactTitle?: string | null;
  contactEmail: string;
  contactDirectPhone?: string | null;
  contactWhatsapp?: string | null;
  contactLinkedin?: string | null;
  contactLanguages?: string[];
  contactPhotoUrl?: string | null;
  consentPublicDisplay: boolean;
  turkeyContactPerson?: string | null;

  // Emergency (Admin Only)
  emergencyContactPerson?: string | null;
  emergencyContactPhone?: string | null;

  // Legal / KYC (Admin Only)
  registrationNumber?: string | null;
  registrationDocumentUrl?: string | null;
  taxVatNumber?: string | null;

  // Erasmus+ Experience (Portfolio)
  yearsOfExperience?: number;
  totalParticipantsHosted?: number;
  groupsHostedLast3Years?: number;
  sendingCountries?: string[];
  turkishGroupsHosted?: number;
  turkishParticipantsHosted?: number;
  hasKa121?: boolean;
  hasKa122?: boolean;
  hasVetLearner?: boolean;
  hasStaffMobility?: boolean;
  completedProjects?: any[];
  projectResultsLinks?: string[];
  nationalAgencyExperience?: string | null;
  sampleMobilityProgrammeUrl?: string | null;
  logoUrl?: string | null;
  shortDescription?: string | null;
  detailedProfileUrl?: string | null;

  // Evidence (Admin Only)
  participantEvidenceUrls?: string[];
  sampleDocumentsUrls?: string[];

  // General & Capacity
  languages: string[];
  maxLearnersPerTerm: number;
  totalAnnualCapacity: number;
  activities: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  // Logistics & Special Needs
  providesAccommodation?: boolean;
  accommodationDetails?: string | null;
  providesMeals?: boolean;
  mealsDetails?: string | null;
  providesTransfers?: boolean;
  transfersDetails?: string | null;
  acceptsUnder18?: boolean;
  minDurationDays?: number;
  maxDurationDays?: number;
  accessibilityFeatures?: {
    wheelchairAccessible?: boolean;
    specialDiet?: boolean;
    visualAid?: boolean;
    hearingAid?: boolean;
    specialNeedsDetailsTr?: string;
    specialNeedsDetailsEn?: string;
  };
  cancellationPolicy?: HostCancellationPolicy;
  targetGroups?: TargetGroupType[];
  reviewsBreakdown?: HostReviewsBreakdownResponse;
  lastUpdatedAt?: string;
}

@Injectable()
export class HostsService {
  private readonly logger = new Logger(HostsService.name);
  private hostsMemory = new Map<string, HostOrganisation>();
  private cancellationPoliciesMemory = new Map<string, HostCancellationPolicy>();
  private reviewsMemory = new Map<string, HostReviewItem[]>();

  constructor(
    private readonly db: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Helper: Calculates profile completeness score (0 - 100)
   */
  calculateCompleteness(host: Partial<HostOrganisation>): number {
    let score = 30; // Base: Tier 1 Onboarding completed
    if (host.oid && host.oid.length >= 8) score += 10;
    if (host.logoUrl) score += 10;
    if (host.shortDescription && host.shortDescription.length > 20) score += 10;
    if (host.yearsOfExperience && host.yearsOfExperience > 0) score += 10;
    if (host.sampleMobilityProgrammeUrl) score += 10;
    if (host.hasKa121 || host.hasKa122 || host.hasVetLearner || host.hasStaffMobility) score += 5;
    if (host.taxVatNumber && host.registrationNumber) score += 10;
    if (host.registrationDocumentUrl) score += 5;
    return Math.min(100, score);
  }

  /**
   * Tier 1: Post-Registration Quick Onboarding (Fast Setup ~2-3 mins)
   */
  async register(
    dto: RegisterHostDto,
    correlationId: string,
  ): Promise<HostOrganisation> {
    const slug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    // Duplicate check in DB
    if (this.db.isConnected) {
      try {
        const existing = await this.db.query(
          `SELECT id FROM host_organisation WHERE slug = $1 OR contact_email = $2 OR (oid IS NOT NULL AND oid = $3) LIMIT 1`,
          [slug, dto.contactEmail.trim().toLowerCase(), dto.oid.trim().toUpperCase()],
        );
        if (existing && existing.length > 0) {
          throw new ConflictException(
            'Bu kurum adı, e-posta adresi veya OID numarası ile kayıtlı bir ev sahibi kurum zaten mevcut.',
          );
        }
      } catch (err: any) {
        if (err instanceof ConflictException) throw err;
      }
    }

    const hostId = uuidv4();
    const workingLangs = dto.workingLanguages && dto.workingLanguages.length > 0 ? dto.workingLanguages : ['EN'];
    const maxLearners = dto.maxLearnersPerTerm || 4;
    const totalAnnual = dto.totalAnnualCapacity || (maxLearners * 3);
    const activities = dto.activities && dto.activities.length > 0
      ? dto.activities
      : ['VET_INTERNSHIP', 'JOB_SHADOWING'];
    const initialScore = 40;

    let actualUserId: string | null = null;

    if (this.db.isConnected) {
      try {
        // Resolve or create user
        if (dto.userId) {
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(dto.userId);
          const clerkEmail = `${dto.userId}@clerk.user`;
          const fullName = dto.userFullName || `${dto.name} Temsilcisi`;

          const existingUsers = await this.db.query(
            `SELECT id FROM user_account WHERE email = $1 OR id::text = $2 LIMIT 1`,
            [clerkEmail, dto.userId],
          );
          if (existingUsers && existingUsers.length > 0) {
            actualUserId = existingUsers[0].id;
          } else {
            const newId = isUuid ? dto.userId : uuidv4();
            await this.db.query(
              `INSERT INTO user_account (id, email, full_name, is_active, email_verified)
               VALUES ($1, $2, $3, TRUE, TRUE)
               ON CONFLICT (email) DO NOTHING`,
              [newId, clerkEmail, fullName],
            );
            actualUserId = newId;
          }
        }

        // Insert host_organisation
        const supportedSectors =
          dto.supportedSectors && dto.supportedSectors.length > 0
            ? dto.supportedSectors
            : ['VET'];
        const supportedActions =
          dto.supportedActions && dto.supportedActions.length > 0
            ? dto.supportedActions
            : ['KA121-VET', 'KA122-VET'];
        const capabilities =
          dto.capabilities && dto.capabilities.length > 0
            ? dto.capabilities
            : ['HOSTING'];

        await this.db.query(
          `INSERT INTO host_organisation (
            id, name, legal_name, trading_name, organisation_type, slug, country_code, city,
            registered_address, operational_address, year_established, oid, pic_number,
            website_url, general_email, telephone, primary_sector, verification_status,
            profile_completeness_score, contact_person, contact_title, contact_email,
            consent_public_display, languages, supported_sectors, supported_actions, capabilities,
            is_active, created_by_user_id, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8,
            $9, $10, $11, $12, $13,
            $14, $15, $16, $17, 'PENDING',
            $18, $19, $20, $21,
            $22, $23, $24, $25, $26,
            TRUE, $27, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          )`,
          [
            hostId,
            dto.name.trim(),
            dto.name.trim(),
            dto.tradingName?.trim() || null,
            dto.organisationType.trim(),
            slug,
            dto.countryCode.trim().toUpperCase(),
            dto.city.trim(),
            dto.registeredAddress.trim(),
            dto.operationalAddress?.trim() || null,
            dto.yearEstablished,
            dto.oid.trim().toUpperCase(),
            dto.picNumber?.trim() || null,
            dto.websiteUrl.trim(),
            dto.generalEmail.trim().toLowerCase(),
            dto.telephone.trim(),
            dto.primarySector.trim().toLowerCase(),
            initialScore,
            dto.contactPerson.trim(),
            dto.contactTitle.trim(),
            dto.contactEmail.trim().toLowerCase(),
            dto.consentPublicDisplay,
            workingLangs,
            supportedSectors,
            supportedActions,
            capabilities,
            actualUserId,
          ],
        );

        // Insert host_capacity
        await this.db.query(
          `INSERT INTO host_capacity (id, host_id, max_learners_per_term, total_annual_capacity)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (host_id) DO NOTHING`,
          [uuidv4(), hostId, maxLearners, totalAnnual],
        );

        // Insert initial host_verification record
        await this.db.query(
          `INSERT INTO host_verification (id, host_id, status)
           VALUES ($1, $2, 'PENDING')`,
          [uuidv4(), hostId],
        );

        this.logger.log(`[DB] Ev Sahibi Kurum (Host) kaydedildi: ${dto.name} (OID: ${dto.oid})`);
      } catch (err: any) {
        if (err instanceof ConflictException) throw err;
        this.logger.warn(`Host DB insert hatası (in-memory dev fallback): ${err.message}`);
      }
    }

    const hostOrg: HostOrganisation = {
      id: hostId,
      name: dto.name.trim(),
      legalName: dto.name.trim(),
      tradingName: dto.tradingName?.trim() || null,
      organisationType: dto.organisationType,
      slug,
      countryCode: dto.countryCode.trim().toUpperCase(),
      city: dto.city.trim(),
      registeredAddress: dto.registeredAddress.trim(),
      operationalAddress: dto.operationalAddress?.trim() || null,
      yearEstablished: dto.yearEstablished,
      oid: dto.oid.trim().toUpperCase(),
      picNumber: dto.picNumber?.trim() || null,
      websiteUrl: dto.websiteUrl.trim(),
      generalEmail: dto.generalEmail.trim().toLowerCase(),
      telephone: dto.telephone.trim(),
      primarySector: dto.primarySector,
      supportedSectors:
        dto.supportedSectors && dto.supportedSectors.length > 0
          ? dto.supportedSectors
          : ['VET'],
      supportedActions:
        dto.supportedActions && dto.supportedActions.length > 0
          ? dto.supportedActions
          : ['KA121-VET', 'KA122-VET'],
      capabilities:
        dto.capabilities && dto.capabilities.length > 0
          ? dto.capabilities
          : ['HOSTING'],
      verificationStatus: 'PENDING',
      profileCompletenessScore: initialScore,
      contactPerson: dto.contactPerson.trim(),
      contactTitle: dto.contactTitle.trim(),
      contactEmail: dto.contactEmail.trim().toLowerCase(),
      consentPublicDisplay: dto.consentPublicDisplay,
      languages: workingLangs,
      maxLearnersPerTerm: maxLearners,
      totalAnnualCapacity: totalAnnual,
      activities,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.hostsMemory.set(hostId, hostOrg);

    await this.auditService.logEvent({
      organisationId: undefined,
      userId: dto.userId,
      action: 'HOST_REGISTERED',
      resourceType: 'host_organisation',
      resourceId: hostId,
      payloadAfter: hostOrg as unknown as Record<string, unknown>,
      correlationId,
    });

    return hostOrg;
  }

  /**
   * Tier 2: Dashboard Profile & Erasmus+ Portfolio Update
   */
  async updatePortfolio(
    hostId: string,
    dto: UpdateHostPortfolioDto,
    correlationId: string,
  ): Promise<HostOrganisation> {
    const existing = await this.findOne(hostId);
    const updated: HostOrganisation = {
      ...existing,
      ...dto,
      targetGroups: (dto.targetGroups as TargetGroupType[]) || existing.targetGroups,
      cancellationPolicy: dto.cancellationPolicy || existing.cancellationPolicy,
      accessibilityFeatures: dto.accessibilityFeatures || existing.accessibilityFeatures,
      lastUpdatedAt: new Date().toISOString(),
    };
    if (dto.cancellationPolicy) {
      this.cancellationPoliciesMemory.set(hostId, dto.cancellationPolicy);
    }
    const newCompleteness = this.calculateCompleteness(updated);
    updated.profileCompletenessScore = newCompleteness;
    updated.updatedAt = new Date().toISOString();

    if (this.db.isConnected) {
      try {
        await this.db.query(
          `UPDATE host_organisation SET
            operational_address = COALESCE($1, operational_address),
            logo_url = COALESCE($2, logo_url),
            short_description = COALESCE($3, short_description),
            detailed_profile_url = COALESCE($4, detailed_profile_url),
            contact_linkedin = COALESCE($5, contact_linkedin),
            contact_languages = COALESCE($6, contact_languages),
            contact_photo_url = COALESCE($7, contact_photo_url),
            turkey_contact_person = COALESCE($8, turkey_contact_person),
            years_of_experience = COALESCE($9, years_of_experience),
            total_participants_hosted = COALESCE($10, total_participants_hosted),
            groups_hosted_last_3_years = COALESCE($11, groups_hosted_last_3_years),
            sending_countries = COALESCE($12, sending_countries),
            turkish_groups_hosted = COALESCE($13, turkish_groups_hosted),
            turkish_participants_hosted = COALESCE($14, turkish_participants_hosted),
            has_ka121 = COALESCE($15, has_ka121),
            has_ka122 = COALESCE($16, has_ka122),
            has_vet_learner = COALESCE($17, has_vet_learner),
            has_staff_mobility = COALESCE($18, has_staff_mobility),
            completed_projects = COALESCE($19, completed_projects),
            project_results_links = COALESCE($20, project_results_links),
            national_agency_experience = COALESCE($21, national_agency_experience),
            sample_mobility_programme_url = COALESCE($22, sample_mobility_programme_url),
            supported_sectors = COALESCE($23, supported_sectors),
            supported_actions = COALESCE($24, supported_actions),
            capabilities = COALESCE($25, capabilities),
            profile_completeness_score = $26,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $27`,
          [
            dto.operationalAddress || null,
            dto.logoUrl || null,
            dto.shortDescription || null,
            dto.detailedProfileUrl || null,
            dto.contactLinkedin || null,
            dto.contactLanguages || null,
            dto.contactPhotoUrl || null,
            dto.turkeyContactPerson || null,
            dto.yearsOfExperience ?? null,
            dto.totalParticipantsHosted ?? null,
            dto.groupsHostedLast3Years ?? null,
            dto.sendingCountries || null,
            dto.turkishGroupsHosted ?? null,
            dto.turkishParticipantsHosted ?? null,
            dto.hasKa121 ?? null,
            dto.hasKa122 ?? null,
            dto.hasVetLearner ?? null,
            dto.hasStaffMobility ?? null,
            dto.completedProjects ? JSON.stringify(dto.completedProjects) : null,
            dto.projectResultsLinks || null,
            dto.nationalAgencyExperience || null,
            dto.sampleMobilityProgrammeUrl || null,
            dto.supportedSectors || null,
            dto.supportedActions || null,
            dto.capabilities || null,
            newCompleteness,
            hostId,
          ],
        );
      } catch (err: any) {
        this.logger.warn(`updatePortfolio DB error: ${err.message}`);
      }
    }

    this.hostsMemory.set(hostId, updated);

    await this.auditService.logEvent({
      organisationId: undefined,
      action: 'HOST_PORTFOLIO_UPDATED',
      resourceType: 'host_organisation',
      resourceId: hostId,
      payloadAfter: updated as unknown as Record<string, unknown>,
      correlationId,
    });

    return updated;
  }

  /**
   * Tier 3: Submit Verification & KYC Documents (Admin Only)
   */
  async submitVerification(
    hostId: string,
    dto: SubmitHostVerificationDto,
    correlationId: string,
  ): Promise<HostOrganisation> {
    const existing = await this.findOne(hostId);
    const updated = {
      ...existing,
      ...dto,
      verificationStatus: 'UNDER_REVIEW',
      updatedAt: new Date().toISOString(),
    };
    const newCompleteness = this.calculateCompleteness(updated);
    updated.profileCompletenessScore = newCompleteness;

    if (this.db.isConnected) {
      try {
        await this.db.query(
          `UPDATE host_organisation SET
            registration_number = $1,
            registration_document_url = $2,
            tax_vat_number = $3,
            emergency_contact_person = $4,
            emergency_contact_phone = $5,
            contact_direct_phone = $6,
            contact_whatsapp = $7,
            participant_evidence_urls = $8,
            sample_documents_urls = $9,
            verification_status = 'UNDER_REVIEW',
            profile_completeness_score = $10,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $11`,
          [
            dto.registrationNumber.trim(),
            dto.registrationDocumentUrl.trim(),
            dto.taxVatNumber.trim(),
            dto.emergencyContactPerson.trim(),
            dto.emergencyContactPhone.trim(),
            dto.contactDirectPhone?.trim() || null,
            dto.contactWhatsapp?.trim() || null,
            dto.participantEvidenceUrls,
            dto.sampleDocumentsUrls || [],
            newCompleteness,
            hostId,
          ],
        );

        await this.db.query(
          `UPDATE host_verification SET
            status = 'UNDER_REVIEW',
            created_at = CURRENT_TIMESTAMP
          WHERE host_id = $1`,
          [hostId],
        );
      } catch (err: any) {
        this.logger.warn(`submitVerification DB error: ${err.message}`);
      }
    }

    this.hostsMemory.set(hostId, updated);

    await this.auditService.logEvent({
      organisationId: undefined,
      action: 'HOST_VERIFICATION_SUBMITTED',
      resourceType: 'host_organisation',
      resourceId: hostId,
      payloadAfter: { hostId, status: 'UNDER_REVIEW', registrationNumber: dto.registrationNumber },
      correlationId,
    });

    return updated;
  }

  /**
   * Admin: Review and verify/reject or request updates
   */
  async reviewVerification(
    hostId: string,
    dto: ReviewHostVerificationDto,
    reviewerId = 'admin',
    correlationId: string,
  ): Promise<HostOrganisation> {
    const existing = await this.findOne(hostId);
    existing.verificationStatus = dto.status;
    existing.updatedAt = new Date().toISOString();

    if (this.db.isConnected) {
      try {
        await this.db.query(
          `UPDATE host_organisation SET verification_status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [dto.status, hostId],
        );

        await this.db.query(
          `UPDATE host_verification SET
            status = $1,
            reviewer_notes = $2,
            criteria_checklist = COALESCE($3, criteria_checklist),
            reviewed_at = CURRENT_TIMESTAMP
          WHERE host_id = $4`,
          [
            dto.status,
            dto.reviewerNotes || null,
            dto.criteriaChecklist ? JSON.stringify(dto.criteriaChecklist) : null,
            hostId,
          ],
        );
      } catch (err: any) {
        this.logger.warn(`reviewVerification DB error: ${err.message}`);
      }
    }

    this.hostsMemory.set(hostId, existing);

    await this.auditService.logEvent({
      organisationId: undefined,
      userId: reviewerId,
      action: `HOST_VERIFICATION_${dto.status}`,
      resourceType: 'host_organisation',
      resourceId: hostId,
      payloadAfter: { status: dto.status, reviewerNotes: dto.reviewerNotes },
      correlationId,
    });

    return existing;
  }

  /**
   * Admin: Get all verification queue items
   */
  async getVerificationQueue(statusFilter?: string): Promise<any[]> {
    if (this.db.isConnected) {
      try {
        const queryText = statusFilter
          ? `SELECT 
              h.id, h.name, h.legal_name AS "legalName", h.organisation_type AS "organisationType",
              h.country_code AS "countryCode", h.city, h.oid, h.verification_status AS "verificationStatus",
              h.registration_number AS "registrationNumber", h.registration_document_url AS "registrationDocumentUrl",
              h.tax_vat_number AS "taxVatNumber", h.emergency_contact_person AS "emergencyContactPerson",
              h.emergency_contact_phone AS "emergencyContactPhone", h.contact_person AS "contactPerson",
              h.contact_email AS "contactEmail", h.contact_phone AS "contactPhone",
              h.participant_evidence_urls AS "participantEvidenceUrls", h.sample_documents_urls AS "sampleDocumentsUrls",
              h.created_at AS "createdAt", v.criteria_checklist AS "criteriaChecklist", v.reviewer_notes AS "reviewerNotes"
            FROM host_organisation h
            LEFT JOIN host_verification v ON v.host_id = h.id
            WHERE h.verification_status = $1
            ORDER BY h.updated_at DESC`
          : `SELECT 
              h.id, h.name, h.legal_name AS "legalName", h.organisation_type AS "organisationType",
              h.country_code AS "countryCode", h.city, h.oid, h.verification_status AS "verificationStatus",
              h.registration_number AS "registrationNumber", h.registration_document_url AS "registrationDocumentUrl",
              h.tax_vat_number AS "taxVatNumber", h.emergency_contact_person AS "emergencyContactPerson",
              h.emergency_contact_phone AS "emergencyContactPhone", h.contact_person AS "contactPerson",
              h.contact_email AS "contactEmail", h.contact_phone AS "contactPhone",
              h.participant_evidence_urls AS "participantEvidenceUrls", h.sample_documents_urls AS "sampleDocumentsUrls",
              h.created_at AS "createdAt", v.criteria_checklist AS "criteriaChecklist", v.reviewer_notes AS "reviewerNotes"
            FROM host_organisation h
            LEFT JOIN host_verification v ON v.host_id = h.id
            WHERE h.verification_status IN ('UNDER_REVIEW', 'PENDING', 'NEEDS_UPDATE', 'VERIFIED')
            ORDER BY CASE WHEN h.verification_status = 'UNDER_REVIEW' THEN 1 ELSE 2 END, h.updated_at DESC`;

        const rows = await this.db.query(queryText, statusFilter ? [statusFilter] : []);
        return rows || [];
      } catch (err: any) {
        this.logger.warn(`getVerificationQueue DB error: ${err.message}`);
      }
    }

    // Memory fallback
    return Array.from(this.hostsMemory.values()).filter((h) =>
      statusFilter ? h.verificationStatus === statusFilter : true,
    );
  }

  async findByUser(userId: string): Promise<HostOrganisation | null> {
    if (this.db.isConnected) {
      try {
        const clerkEmail = `${userId}@clerk.user`;
        const rows = await this.db.query(
          `SELECT 
            h.id, h.name, h.legal_name AS "legalName", h.trading_name AS "tradingName",
            h.organisation_type AS "organisationType", h.slug, h.country_code AS "countryCode",
            h.city, h.registered_address AS "registeredAddress", h.operational_address AS "operationalAddress",
            h.year_established AS "yearEstablished", h.oid, h.pic_number AS "picNumber",
            h.website_url AS "websiteUrl", h.general_email AS "generalEmail", h.telephone,
            h.primary_sector AS "primarySector", h.supported_sectors AS "supportedSectors",
            h.supported_actions AS "supportedActions", h.capabilities,
            h.verification_status AS "verificationStatus",
            h.profile_completeness_score AS "profileCompletenessScore",
            h.contact_person AS "contactPerson", h.contact_title AS "contactTitle",
            h.contact_email AS "contactEmail", h.contact_direct_phone AS "contactDirectPhone",
            h.contact_whatsapp AS "contactWhatsapp", h.contact_linkedin AS "contactLinkedin",
            h.contact_languages AS "contactLanguages", h.contact_photo_url AS "contactPhotoUrl",
            h.consent_public_display AS "consentPublicDisplay", h.turkey_contact_person AS "turkeyContactPerson",
            h.emergency_contact_person AS "emergencyContactPerson", h.emergency_contact_phone AS "emergencyContactPhone",
            h.registration_number AS "registrationNumber", h.registration_document_url AS "registrationDocumentUrl",
            h.tax_vat_number AS "taxVatNumber", h.years_of_experience AS "yearsOfExperience",
            h.total_participants_hosted AS "totalParticipantsHosted", h.groups_hosted_last_3_years AS "groupsHostedLast3Years",
            h.sending_countries AS "sendingCountries", h.turkish_groups_hosted AS "turkishGroupsHosted",
            h.turkish_participants_hosted AS "turkishParticipantsHosted", h.has_ka121 AS "hasKa121",
            h.has_ka122 AS "hasKa122", h.has_vet_learner AS "hasVetLearner", h.has_staff_mobility AS "hasStaffMobility",
            h.completed_projects AS "completedProjects", h.project_results_links AS "projectResultsLinks",
            h.national_agency_experience AS "nationalAgencyExperience", h.sample_mobility_programme_url AS "sampleMobilityProgrammeUrl",
            h.logo_url AS "logoUrl", h.short_description AS "shortDescription", h.detailed_profile_url AS "detailedProfileUrl",
            h.participant_evidence_urls AS "participantEvidenceUrls", h.sample_documents_urls AS "sampleDocumentsUrls",
            h.languages, h.is_active AS "isActive", h.created_at AS "createdAt", h.updated_at AS "updatedAt",
            c.max_learners_per_term AS "maxLearnersPerTerm", c.total_annual_capacity AS "totalAnnualCapacity"
          FROM host_organisation h
          LEFT JOIN host_capacity c ON c.host_id = h.id
          LEFT JOIN user_account u ON u.id = h.created_by_user_id
          WHERE u.email = $1 OR u.id::text = $2 OR h.created_by_user_id::text = $2
          ORDER BY h.created_at DESC
          LIMIT 1`,
          [clerkEmail, userId],
        );
        if (rows && rows.length > 0) {
          const row = rows[0];
          return {
            ...row,
            maxLearnersPerTerm: row.maxLearnersPerTerm || 4,
            totalAnnualCapacity: row.totalAnnualCapacity || 12,
            activities: ['VET_INTERNSHIP', 'JOB_SHADOWING'],
          };
        }
      } catch (err: any) {
        this.logger.warn(`findByUser Host error: ${err.message}`);
      }
    }
    return null;
  }

  async findOne(id: string): Promise<HostOrganisation> {
    let hostResult: HostOrganisation | null = null;
    if (this.db.isConnected) {
      try {
        const rows = await this.db.query(
          `SELECT 
            h.id, h.name, h.legal_name AS "legalName", h.trading_name AS "tradingName",
            h.organisation_type AS "organisationType", h.slug, h.country_code AS "countryCode",
            h.city, h.registered_address AS "registeredAddress", h.operational_address AS "operationalAddress",
            h.year_established AS "yearEstablished", h.oid, h.pic_number AS "picNumber",
            h.website_url AS "websiteUrl", h.general_email AS "generalEmail", h.telephone,
            h.primary_sector AS "primarySector", h.supported_sectors AS "supportedSectors",
            h.supported_actions AS "supportedActions", h.capabilities,
            h.verification_status AS "verificationStatus",
            h.profile_completeness_score AS "profileCompletenessScore",
            h.contact_person AS "contactPerson", h.contact_title AS "contactTitle",
            h.contact_email AS "contactEmail", h.contact_direct_phone AS "contactDirectPhone",
            h.contact_whatsapp AS "contactWhatsapp", h.contact_linkedin AS "contactLinkedin",
            h.contact_languages AS "contactLanguages", h.contact_photo_url AS "contactPhotoUrl",
            h.consent_public_display AS "consentPublicDisplay", h.turkey_contact_person AS "turkeyContactPerson",
            h.emergency_contact_person AS "emergencyContactPerson", h.emergency_contact_phone AS "emergencyContactPhone",
            h.registration_number AS "registrationNumber", h.registration_document_url AS "registrationDocumentUrl",
            h.tax_vat_number AS "taxVatNumber", h.years_of_experience AS "yearsOfExperience",
            h.total_participants_hosted AS "totalParticipantsHosted", h.groups_hosted_last_3_years AS "groupsHostedLast3Years",
            h.sending_countries AS "sendingCountries", h.turkish_groups_hosted AS "turkishGroupsHosted",
            h.turkish_participants_hosted AS "turkishParticipantsHosted", h.has_ka121 AS "hasKa121",
            h.has_ka122 AS "hasKa122", h.has_vet_learner AS "hasVetLearner", h.has_staff_mobility AS "hasStaffMobility",
            h.completed_projects AS "completedProjects", h.project_results_links AS "projectResultsLinks",
            h.national_agency_experience AS "nationalAgencyExperience", h.sample_mobility_programme_url AS "sampleMobilityProgrammeUrl",
            h.logo_url AS "logoUrl", h.short_description AS "shortDescription", h.detailed_profile_url AS "detailedProfileUrl",
            h.participant_evidence_urls AS "participantEvidenceUrls", h.sample_documents_urls AS "sampleDocumentsUrls",
            h.languages, h.is_active AS "isActive", h.created_at AS "createdAt", h.updated_at AS "updatedAt",
            c.max_learners_per_term AS "maxLearnersPerTerm", c.total_annual_capacity AS "totalAnnualCapacity"
          FROM host_organisation h
          LEFT JOIN host_capacity c ON c.host_id = h.id
          WHERE h.id = $1`,
          [id],
        );
        if (rows && rows.length > 0) {
          const row = rows[0];
          hostResult = {
            ...row,
            maxLearnersPerTerm: row.maxLearnersPerTerm || 4,
            totalAnnualCapacity: row.totalAnnualCapacity || 12,
            activities: ['VET_INTERNSHIP', 'JOB_SHADOWING'],
          };
        }
      } catch (err: any) {
        this.logger.warn(`findOne Host error: ${err.message}`);
      }
    }

    if (!hostResult) {
      hostResult = this.hostsMemory.get(id) || null;
    }

    if (!hostResult) {
      throw new NotFoundException(`Ev sahibi kurum bulunamadı (ID: ${id})`);
    }

    const cancellationPolicy =
      this.cancellationPoliciesMemory.get(id) ||
      hostResult.cancellationPolicy || {
        policyType: 'FLEXIBLE',
        refundPercentageFull: 100,
        daysBeforeFullRefund: 30,
        refundPercentagePartial: 50,
        daysBeforePartialRefund: 14,
        forceMajeureCovered: true,
        policyDetailsTr:
          'Hareketlilik başlangıcından 30 gün öncesine kadar %100 kesintisiz iade. 14 güne kadar %50 iade. Ulusal Ajans mücbir sebep garantisi dahildir.',
        policyDetailsEn:
          '100% full refund up to 30 days before mobility. 50% refund up to 14 days. National Agency force majeure protection included.',
      };

    const targetGroups: TargetGroupType[] =
      hostResult.targetGroups || ['STUDENT', 'APPRENTICE', 'STAFF', 'TEACHER'];

    const accessibilityFeatures = hostResult.accessibilityFeatures || {
      wheelchairAccessible: true,
      specialDiet: true,
      visualAid: false,
      hearingAid: false,
    };

    return {
      ...hostResult,
      cancellationPolicy,
      targetGroups,
      accessibilityFeatures,
      lastUpdatedAt: hostResult.updatedAt || hostResult.lastUpdatedAt || '2026-03-01T10:00:00Z',
    };
  }

  private normalizeCountryCode(code?: string): string {
    const upper = (code || '').trim().toUpperCase();
    return upper === 'EL' ? 'GR' : upper;
  }

  private getEffectiveSupportedSectors(host: HostOrganisation): SectorCode[] {
    return host.supportedSectors && host.supportedSectors.length > 0
      ? host.supportedSectors
      : ['VET'];
  }

  private getEffectiveSupportedActions(host: HostOrganisation): ActionCode[] {
    if (host.supportedActions && host.supportedActions.length > 0) {
      return host.supportedActions;
    }
    const derived: ActionCode[] = [];
    if (host.hasKa121 !== false) derived.push('KA121-VET');
    if (host.hasKa122 !== false) derived.push('KA122-VET');
    return derived;
  }

  /**
   * Evaluates mandatory eligibility criteria (Hard Filters).
   * If any filter fails, the host is disqualified.
   */
  evaluateHardFilters(
    host: HostOrganisation,
    dto: MatchHostsDto,
  ): { isEligible: boolean; disqualificationReasons: string[]; passedFilters: string[] } {
    const passedFilters: string[] = [];
    const disqualificationReasons: string[] = [];

    // 1. Project Type Match
    if (dto.projectType === 'KA121' && host.hasKa121 === false) {
      disqualificationReasons.push('Ev sahibi KA121 (Akredite) hareketlilik kabul etmemektedir.');
    } else if (dto.projectType === 'KA122' && host.hasKa122 === false) {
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
      ...(dto.targetCountries || []),
      ...(dto.receivingCountryCode ? [dto.receivingCountryCode] : []),
    ]
      .map((c) => this.normalizeCountryCode(c))
      .filter(Boolean);
    const isAnyCountry =
      requestedCountries.length === 0 ||
      requestedCountries.includes('ANY') ||
      requestedCountries.includes('TÜMÜ') ||
      requestedCountries.includes('ALL');

    const hostCountry = this.normalizeCountryCode(host.countryCode);
    const sendingCountry = this.normalizeCountryCode(dto.sendingCountryCode);
    const allowsNational = dto.actionCode === 'KA154-YOU';

    if (sendingCountry && hostCountry === sendingCountry && !allowsNational) {
      disqualificationReasons.push(
        `Çift yönlü rota uyuşmazlığı: Gönderen ülke (${sendingCountry}) ile ev sahibi ülke (${hostCountry}) aynı olamaz (KA154-YOU hariç).`,
      );
    } else if (!isAnyCountry && !requestedCountries.includes(hostCountry)) {
      disqualificationReasons.push(
        `Hedef ülke uyuşmazlığı: Ev sahibi ${host.countryCode} ülkesindedir. Tercih edilen: [${requestedCountries.join(', ')}].`,
      );
    } else {
      passedFilters.push('country');
    }

    // 2b. 5-Sector & Action Code Match
    if (dto.targetSector) {
      const hostSectors = this.getEffectiveSupportedSectors(host);
      if (!hostSectors.includes(dto.targetSector)) {
        disqualificationReasons.push(
          `Sektör uyuşmazlığı: Ev sahibi ${dto.targetSector} sektörünü desteklememektedir (Desteklenen: [${hostSectors.join(', ')}]).`,
        );
      } else {
        passedFilters.push('target_sector');
      }
    }

    if (dto.actionCode) {
      const hostActions = this.getEffectiveSupportedActions(host);
      if (!hostActions.includes(dto.actionCode)) {
        disqualificationReasons.push(
          `Eylem kodu uyuşmazlığı: Ev sahibi ${dto.actionCode} eylemini desteklememektedir.`,
        );
      } else {
        passedFilters.push('action_code');
      }
    }

    // 3. Activity Type Match (10 official VET activities)
    const hostActivities = host.activities || [];
    if (!hostActivities.includes(dto.mobilityGoal)) {
      disqualificationReasons.push(
        `Faaliyet türü uyuşmazlığı: Ev sahibi seçilen faaliyeti (${dto.mobilityGoal}) sunmamaktadır.`,
      );
    } else {
      passedFilters.push('activity_type');
    }

    // 4. Participant Profile Match
    if (dto.participantType === 'student' && host.hasVetLearner === false) {
      disqualificationReasons.push('Ev sahibi meslek lisesi öğrencisi (stajyer) kabul etmemektedir.');
    } else if (
      (dto.participantType === 'teacher' || dto.participantType === 'staff') &&
      host.hasStaffMobility === false
    ) {
      disqualificationReasons.push('Ev sahibi öğretmen/eğitici personel hareketliliği kabul etmemektedir.');
    } else {
      passedFilters.push('participant_profile');
    }

    // 5. Capacity Check
    const totalNeeded = (dto.participantCount || 0) + (dto.accompanyingPersonsCount || 0);
    const maxCapacity = host.maxLearnersPerTerm || 4;
    if (totalNeeded > maxCapacity) {
      disqualificationReasons.push(
        `Kontenjan yetersizliği: Talep edilen ${totalNeeded} kişi (${dto.participantCount} asil + ${dto.accompanyingPersonsCount || 0} refakatçi), ev sahibi dönemlik azami kontenjanı ${maxCapacity} kişi.`,
      );
    } else {
      passedFilters.push('capacity');
    }

    // 6. Age Group (Under 18)
    if ((dto.ageGroup === 'under_18' || dto.ageGroup === 'mixed') && host.acceptsUnder18 === false) {
      disqualificationReasons.push('Ev sahibi yasal/kurumsal olarak 18 yaş altı (reşit olmayan) stajyer kabul etmemektedir.');
    } else {
      passedFilters.push('age_group');
    }

    // 7. Duration Check
    if (dto.durationDays && dto.durationDays > 0) {
      const minDays = host.minDurationDays || 2;
      const maxDays = host.maxDurationDays || 365;
      if (dto.durationDays < minDays || dto.durationDays > maxDays) {
        disqualificationReasons.push(
          `Süre uyuşmazlığı: Talep edilen ${dto.durationDays} gün, ev sahibi kabul sınırları [${minDays}–${maxDays}] gün.`,
        );
      } else {
        passedFilters.push('duration');
      }
    } else {
      passedFilters.push('duration');
    }

    // 8. Language Compatibility
    const hostLangs = (host.languages || ['EN']).map((l) => l.toUpperCase());
    const reqLangs = (dto.languages && dto.languages.length > 0 ? dto.languages : ['EN']).map((l) => l.toUpperCase());
    const hasLangOverlap = reqLangs.some((l) => hostLangs.includes(l)) || hostLangs.includes('EN');
    if (!hasLangOverlap) {
      disqualificationReasons.push(
        `Dil uyuşmazlığı: Ev sahibi dilleri [${hostLangs.join(', ')}], talep edilen [${reqLangs.join(', ')}].`,
      );
    } else {
      passedFilters.push('language');
    }

    // 9. Special Needs
    if (dto.specialNeeds?.wheelchairAccessible && !host.accessibilityFeatures?.wheelchairAccessible) {
      disqualificationReasons.push('Erişilebilirlik uyuşmazlığı: Ev sahibi tekerlekli sandalye erişimine uygun değildir.');
    } else if (dto.specialNeeds?.specialDiet && !host.accessibilityFeatures?.specialDiet) {
      disqualificationReasons.push('Özel diyet uyuşmazlığı: Ev sahibi talep edilen özel diyet/beslenme desteğini sağlayamamaktadır.');
    } else {
      passedFilters.push('special_needs');
    }

    // 10. Mandatory Logistics Requirements (Strict Hard Filter)
    if (dto.logisticsRequired?.accommodation && !host.providesAccommodation) {
      disqualificationReasons.push('Zorunlu konaklama şartı karşılanmıyor: Ev sahibi konaklama hizmeti sunmamaktadır.');
    } else {
      passedFilters.push('logistics_accommodation');
    }

    if (dto.logisticsRequired?.meals && !host.providesMeals) {
      disqualificationReasons.push('Zorunlu yemek şartı karşılanmıyor: Ev sahibi yemek hizmeti sunmamaktadır.');
    } else {
      passedFilters.push('logistics_meals');
    }

    if (dto.logisticsRequired?.transfers && !host.providesTransfers) {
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

  /**
   * Tier 1: Calculates Education & Placement Quality Score (0 - 100)
   */
  calculateEducationQualityScore(
    host: HostOrganisation,
    dto: MatchHostsDto,
  ): { score: number; label: string; breakdown: any } {
    let sectorScore = 15;
    if (dto.vetField) {
      const vField = dto.vetField.toLowerCase();
      const pSector = (host.primarySector || '').toLowerCase();
      if (vField === pSector || pSector.includes(vField) || vField.includes(pSector)) {
        sectorScore = 25; // Exact sector match
      } else if (
        (vField.includes('software') && pSector.includes('automation')) ||
        (vField.includes('electric') && pSector.includes('energy')) ||
        (vField.includes('machinery') && pSector.includes('robotics'))
      ) {
        sectorScore = 20; // Cross-disciplinary STEM match
      }
    } else {
      sectorScore = 20;
    }

    if (dto.targetSector && this.getEffectiveSupportedSectors(host).includes(dto.targetSector)) {
      sectorScore = Math.max(sectorScore, 22);
      if (!dto.vetField) sectorScore = 25;
    }

    let activityScore = 15;
    const hasGoal = Boolean(host.activities && host.activities.includes(dto.mobilityGoal));
    const hasAction = !dto.actionCode || this.getEffectiveSupportedActions(host).includes(dto.actionCode);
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
    const sendingCode = this.normalizeCountryCode(dto.sendingCountryCode);
    const hasBidirectionalExp =
      (sendingCode && (host.sendingCountries || []).map((c) => this.normalizeCountryCode(c)).includes(sendingCode)) ||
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

  /**
   * Tier 2: Calculates Logistics Services Score (0 - 100)
   */
  calculateLogisticsScore(
    host: HostOrganisation,
    dto: MatchHostsDto,
  ): { score: number; label: string; breakdown: any } {
    const reqAccom = dto.logisticsRequired?.accommodation;
    const reqMeals = dto.logisticsRequired?.meals;
    const reqTransfers = dto.logisticsRequired?.transfers;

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
    const totalCount = (dto.participantCount || 0) + (dto.accompanyingPersonsCount || 0);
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
   * Main Matching Engine Endpoint: Hard Filters + Two-Tier Scoring
   */
  async matchHosts(
    dto: MatchHostsDto,
    correlationId = 'match-req',
  ): Promise<MatchHostsResponseDto> {
    let allHosts: HostOrganisation[] = [];

    if (this.db.isConnected) {
      try {
        const rows = await this.db.query(
          `SELECT 
            h.id, h.name, h.legal_name AS "legalName", h.trading_name AS "tradingName",
            h.organisation_type AS "organisationType", h.slug, h.country_code AS "countryCode",
            h.city, h.registered_address AS "registeredAddress", h.operational_address AS "operationalAddress",
            h.year_established AS "yearEstablished", h.oid, h.pic_number AS "picNumber",
            h.website_url AS "websiteUrl", h.general_email AS "generalEmail", h.telephone,
            h.primary_sector AS "primarySector", h.supported_sectors AS "supportedSectors",
            h.supported_actions AS "supportedActions", h.capabilities,
            h.verification_status AS "verificationStatus",
            h.profile_completeness_score AS "profileCompletenessScore",
            h.contact_person AS "contactPerson", h.contact_email AS "contactEmail",
            h.languages, h.is_active AS "isActive",
            h.provides_accommodation AS "providesAccommodation",
            h.accommodation_details AS "accommodationDetails",
            h.provides_meals AS "providesMeals",
            h.meals_details AS "mealsDetails",
            h.provides_transfers AS "providesTransfers",
            h.transfers_details AS "transfersDetails",
            h.accepts_under_18 AS "acceptsUnder18",
            h.accessibility_features AS "accessibilityFeatures",
            h.has_ka121 AS "hasKa121", h.has_ka122 AS "hasKa122",
            h.has_vet_learner AS "hasVetLearner", h.has_staff_mobility AS "hasStaffMobility",
            h.years_of_experience AS "yearsOfExperience",
            h.total_participants_hosted AS "totalParticipantsHosted",
            h.sending_countries AS "sendingCountries",
            h.turkish_groups_hosted AS "turkishGroupsHosted",
            h.turkish_participants_hosted AS "turkishParticipantsHosted",
            h.emergency_contact_person AS "emergencyContactPerson",
            h.emergency_contact_phone AS "emergencyContactPhone",
            c.max_learners_per_term AS "maxLearnersPerTerm",
            c.total_annual_capacity AS "totalAnnualCapacity"
          FROM host_organisation h
          LEFT JOIN host_capacity c ON c.host_id = h.id
          WHERE h.is_active = TRUE`,
        );
        if (rows && rows.length > 0) {
          allHosts = rows.map((r: any) => ({
            ...r,
            maxLearnersPerTerm: r.maxLearnersPerTerm || 6,
            totalAnnualCapacity: r.totalAnnualCapacity || 18,
            activities: [
              'VET_SHORT_TERM',
              'JOB_SHADOWING',
              'VET_LONG_TERM_PRO',
              'TEACHING_ASSIGNMENT',
              'VET_SKILLS_COMPETITION',
              'VET_GROUP_MOBILITY',
              'STAFF_COURSE_TRAINING',
              'INVITED_EXPERT',
              'HOSTING_TEACHERS',
              'PREPARATORY_VISIT',
            ],
          }));
        }
      } catch (err: any) {
        this.logger.warn(`matchHosts DB error: ${err.message}. Memory fallback is being used.`);
      }
    }

    if (allHosts.length === 0) {
      allHosts = Array.from(this.hostsMemory.values()).filter((h) => h.isActive);
    }

    const matches: HostMatchCandidate[] = [];
    const disqualified: HostMatchCandidate[] = [];

    for (const host of allHosts) {
      const { isEligible, disqualificationReasons, passedFilters } = this.evaluateHardFilters(host, dto);
      const { score: educationScore, label: educationScoreLabel, breakdown: eduBreakdown } = this.calculateEducationQualityScore(host, dto);
      const { score: logisticsScore, label: logisticsScoreLabel, breakdown: logBreakdown } = this.calculateLogisticsScore(host, dto);

      const hasLogisticsRequest = Boolean(
        dto.logisticsRequired?.accommodation ||
        dto.logisticsRequired?.meals ||
        dto.logisticsRequired?.transfers,
      );

      const compositeScore = hasLogisticsRequest
        ? Math.round(educationScore * 0.7 + logisticsScore * 0.3)
        : educationScore;

      let matchGrade: 'EXCELLENT' | 'HIGH' | 'MODERATE' | 'LOW' = 'LOW';
      if (compositeScore >= 85) matchGrade = 'EXCELLENT';
      else if (compositeScore >= 70) matchGrade = 'HIGH';
      else if (compositeScore >= 55) matchGrade = 'MODERATE';

      const sevenCriteria = this.evaluateSevenCriteria(host, dto);

      const candidate: HostMatchCandidate = {
        hostId: host.id,
        hostName: host.name,
        legalName: host.legalName,
        countryCode: host.countryCode,
        city: host.city,
        oid: host.oid,
        primarySector: host.primarySector,
        supportedSectors: this.getEffectiveSupportedSectors(host),
        supportedActions: this.getEffectiveSupportedActions(host),
        capabilities: host.capabilities || ['HOSTING'],
        organisationType: host.organisationType,
        verificationStatus: (host.verificationStatus as HostVerificationStatus) || 'PENDING',
        profileCompletenessScore: host.profileCompletenessScore || 50,
        logoUrl: host.logoUrl,
        shortDescription: host.shortDescription,
        websiteUrl: host.websiteUrl,
        providesAccommodation: host.providesAccommodation ?? false,
        accommodationDetails: host.accommodationDetails,
        providesMeals: host.providesMeals ?? false,
        mealsDetails: host.mealsDetails,
        providesTransfers: host.providesTransfers ?? false,
        transfersDetails: host.transfersDetails,
        acceptsUnder18: host.acceptsUnder18 ?? true,
        maxLearnersPerTerm: host.maxLearnersPerTerm || 4,
        supportedActivities: host.activities || [],
        workingLanguages: host.languages || ['EN'],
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

    await this.auditService.logEvent({
      organisationId: undefined,
      action: 'HOST_MATCH_QUERY',
      resourceType: 'host_matching',
      resourceId: dto.projectType,
      payloadAfter: {
        totalEvaluated: allHosts.length,
        eligibleCount: matches.length,
        disqualifiedCount: disqualified.length,
        query: dto as unknown as Record<string, unknown>,
      },
      correlationId,
    });

    const totalParticipants = (dto.participantCount || 0) + (dto.accompanyingPersonsCount || 0);

    return {
      totalEvaluated: allHosts.length,
      eligibleCount: matches.length,
      disqualifiedCount: disqualified.length,
      matches,
      disqualified,
      queryCriteria: {
        projectType: dto.projectType,
        targetCountries: dto.targetCountries || [],
        mobilityGoal: dto.mobilityGoal,
        participantType: dto.participantType,
        totalParticipants,
        ageGroup: dto.ageGroup,
        vetField: dto.vetField,
      },
    };
  }

  /**
   * 7 Core Matching Criteria Evaluator (PKG-IMP-03)
   */
  evaluateSevenCriteria(
    host: HostOrganisation,
    dto: MatchHostsDto,
  ): SevenCriteriaDiagnostics {
    const criteria: CriterionEvaluation[] = [];
    const primaryBlockersTr: string[] = [];
    const primaryBlockersEn: string[] = [];
    const actionableRecommendationsTr: string[] = [];
    const actionableRecommendationsEn: string[] = [];

    // 1. Country & Bidirectional Route Match (15%)
    const requestedCountries = [
      ...(dto.targetCountries || []),
      ...(dto.receivingCountryCode ? [dto.receivingCountryCode] : []),
    ]
      .map((c) => this.normalizeCountryCode(c))
      .filter(Boolean);
    const isAnyCountry =
      requestedCountries.length === 0 ||
      requestedCountries.includes('ANY') ||
      requestedCountries.includes('TÜMÜ') ||
      requestedCountries.includes('ALL');

    const hostCountry = this.normalizeCountryCode(host.countryCode);
    const sendingCountry = this.normalizeCountryCode(dto.sendingCountryCode);
    const sameCountryDisqualified = Boolean(sendingCountry && hostCountry === sendingCountry && dto.actionCode !== 'KA154-YOU');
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
      hostProvided: `${host.countryCode} (${host.city})`,
      messageTr: sameCountryDisqualified
        ? `Ulusal rota kısıtı: Gönderen ülke (${sendingCountry}) ile ev sahibi ülke (${hostCountry}) aynı olamaz (KA154-YOU hariç).`
        : countryMatch
          ? `Ev sahibi (${host.countryCode} - ${host.city}), seçilen uluslararası rota ve ülke tercihi ile uyumludur.`
          : `Hedef ülke uyuşmazlığı: Ev sahibi ${host.countryCode} ülkesindedir. Tercih edilen: [${requestedCountries.join(', ')}].`,
      messageEn: sameCountryDisqualified
        ? `National route restriction: Sending (${sendingCountry}) and host (${hostCountry}) country cannot match (except KA154-YOU).`
        : countryMatch
          ? `Host location (${host.countryCode} - ${host.city}) matches the requested international route.`
          : `Country mismatch: Host is in ${host.countryCode}. Requested: [${requestedCountries.join(', ')}].`,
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

    // 2. Activity Type, Sector & Action (20%)
    const hostActivities = host.activities || [];
    const hostSectors = this.getEffectiveSupportedSectors(host);
    const hostActions = this.getEffectiveSupportedActions(host);
    const sectorOk = !dto.targetSector || hostSectors.includes(dto.targetSector);
    const actionOk = !dto.actionCode || hostActions.includes(dto.actionCode);
    const activityOk = hostActivities.includes(dto.mobilityGoal);
    const activityMatch = activityOk && sectorOk && actionOk;

    const activityEval: CriterionEvaluation = {
      key: 'activityType',
      labelTr: 'Faaliyet, Sektör & Eylem Uyumu',
      labelEn: 'Activity, Sector & Action Match',
      weightPercent: 20,
      status: activityMatch ? 'MATCH' : 'MISMATCH',
      scoreContribution: activityMatch ? 100 : 0,
      weightedScore: activityMatch ? 20 : 0,
      schoolRequested: [dto.mobilityGoal, dto.targetSector, dto.actionCode].filter(Boolean).join(' • '),
      hostProvided: hostActivities.length > 0 ? hostActivities.join(', ') : 'Belirtilmedi',
      messageTr: !sectorOk
        ? `Sektör uyuşmazlığı: Ev sahibi ${dto.targetSector} sektörünü desteklememektedir (Desteklenen: [${hostSectors.join(', ')}]).`
        : !actionOk
          ? `Eylem kodu uyuşmazlığı: Ev sahibi ${dto.actionCode} eylemini desteklememektedir.`
          : activityOk
            ? `Ev sahibi seçilen faaliyeti (${dto.mobilityGoal})${dto.targetSector ? ` ve ${dto.targetSector} sektörünü` : ''} aktif olarak sunmaktadır.`
            : `Faaliyet uyuşmazlığı: Ev sahibi ${dto.mobilityGoal} faaliyetini sunmamaktadır.`,
      messageEn: !sectorOk
        ? `Sector mismatch: Host does not support ${dto.targetSector} (Supported: [${hostSectors.join(', ')}]).`
        : !actionOk
          ? `Action mismatch: Host does not support ${dto.actionCode}.`
          : activityOk
            ? `Host actively provides mentoring for ${dto.mobilityGoal}${dto.targetSector ? ` in ${dto.targetSector}` : ''}.`
            : `Activity mismatch: Host does not provide ${dto.mobilityGoal}.`,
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

    // 3. Target Group & Age Compatibility (15%)
    let targetStatus: CriterionMatchStatus = 'MATCH';
    let targetScoreContribution = 100;
    let targetMessageTr = '';
    let targetMessageEn = '';
    let targetHintTr: string | undefined;
    let targetHintEn: string | undefined;

    const isMinor = dto.ageGroup === 'under_18' || dto.ageGroup === 'mixed';
    if (dto.participantType === 'student' && host.hasVetLearner === false) {
      targetStatus = 'MISMATCH';
      targetScoreContribution = 0;
      targetMessageTr = 'Ev sahibi meslek lisesi öğrencisi (stajyer) kabul etmemektedir.';
      targetMessageEn = 'Host does not accept VET students/interns.';
      targetHintTr = 'Öğrenci stajı kabul eden ev sahipleri listesine göz atın.';
      targetHintEn = 'Filter for hosts accepting student mobility.';
    } else if (
      (dto.participantType === 'teacher' || dto.participantType === 'staff') &&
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
    } else if (dto.ageGroup === 'mixed' && host.acceptsUnder18) {
      targetStatus = 'PARTIAL';
      targetScoreContribution = 80;
      targetMessageTr = 'Karma yaş grubu: Ev sahibi reşit olmayanları kabul ediyor; refakatçi ve veli izin prosedürleri gereklidir.';
      targetMessageEn = 'Mixed age group: Host accepts minors; parental and accompanying person policies apply.';
      targetHintTr = 'Her reşit olmayan öğrenci için refakatçi oranını ve veli muvafakatnamelerini tamamlayın.';
      targetHintEn = 'Verify accompanying person ratio and parental consent forms.';
    } else {
      targetMessageTr = `Hedef profil (${dto.participantType === 'student' ? 'Meslek Lisesi Öğrencisi' : 'Öğretmen/Eğitici'}) ve yaş grubu (${dto.ageGroup === 'under_18' ? '18 Yaş Altı' : '18+'}) ev sahibi ile tam uyumludur.`;
      targetMessageEn = `Participant profile (${dto.participantType}) and age group (${dto.ageGroup}) fully compatible with host.`;
    }

    const targetEval: CriterionEvaluation = {
      key: 'targetGroup',
      labelTr: 'Hedef Grup & Yaş Uygunluğu',
      labelEn: 'Target Group & Age Compatibility',
      weightPercent: 15,
      status: targetStatus,
      scoreContribution: targetScoreContribution,
      weightedScore: Math.round((targetScoreContribution * 15) / 100),
      schoolRequested: `${dto.participantType === 'student' ? 'Öğrenci' : 'Öğretmen/Personel'} (${dto.ageGroup === 'under_18' ? '18 Yaş Altı' : dto.ageGroup === 'mixed' ? 'Karma Yaş' : '18+'})`,
      hostProvided: `${host.hasVetLearner ? 'Öğrenci ✓' : 'Öğrenci ✕'} • ${host.hasStaffMobility ? 'Personel ✓' : 'Personel ✕'} • ${host.acceptsUnder18 ? '18 Yaş Altı Uygun' : 'Yalnızca 18+'}`,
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

    // 4. Dates & Term Availability (10%)
    let datesStatus: CriterionMatchStatus = 'MATCH';
    let datesScore = 100;
    let datesMsgTr = '';
    let datesMsgEn = '';
    let datesHintTr: string | undefined;
    let datesHintEn: string | undefined;

    if (!host.isActive) {
      datesStatus = 'MISMATCH';
      datesScore = 0;
      datesMsgTr = 'Ev sahibi şu anda pasif durumda veya bu dönem için grup kabul etmemektedir.';
      datesMsgEn = 'Host is currently inactive or not accepting groups for this term.';
      datesHintTr = 'Aktif ve başvuruları açık ev sahiplerini listeleyin.';
      datesHintEn = 'Browse active hosts accepting mobility groups.';
    } else if ((host.totalAnnualCapacity || 36) < 15) {
      datesStatus = 'PARTIAL';
      datesScore = 70;
      datesMsgTr = `Sınırlı yıllık kontenjan: Ev sahibi yıllık toplam ${host.totalAnnualCapacity} katılımcı ağırlayabilmektedir. Dönem doluluk riski olabilir.`;
      datesMsgEn = `Limited annual capacity: Host accommodates up to ${host.totalAnnualCapacity} participants annually.`;
      datesHintTr = 'Tarihlerinizi erkenden rezerve etmek için ev sahibiyle derhal talep iletişimi başlatın.';
      datesHintEn = 'Initiate early inquiry to reserve target period.';
    } else {
      datesMsgTr = `Ev sahibi aktif ve yıllık ${host.totalAnnualCapacity || 36} kişilik kapasiteyle planlanan dönem için müsait durumdadır.`;
      datesMsgEn = `Host is active with annual capacity of ${host.totalAnnualCapacity || 36} for target mobility periods.`;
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
      hostProvided: `Yıllık Kapasite: ${host.totalAnnualCapacity || 36} kişi (${host.isActive ? 'Aktif' : 'Pasif'})`,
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

    // 5. Duration Limits (10%)
    const reqDuration = dto.durationDays || 14;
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
      hostProvided: `${minDays}–${maxDays} Gün`,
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

    // 6. Participant Capacity (15%)
    const totalCount = (dto.participantCount || 6) + (dto.accompanyingPersonsCount || 0);
    const maxCap = host.maxLearnersPerTerm || 4;

    let capStatus: CriterionMatchStatus = 'MATCH';
    let capScore = 100;
    let capMsgTr = '';
    let capMsgEn = '';
    let capHintTr: string | undefined;
    let capHintEn: string | undefined;

    if (totalCount < maxCap) {
      capMsgTr = `Kontenjan uygun: Talep edilen ${totalCount} kişi (${dto.participantCount} asil + ${dto.accompanyingPersonsCount || 0} refakatçi), ev sahibinin ${maxCap} kişilik azami kapasitesine rahatça sığmaktadır.`;
      capMsgEn = `Capacity suitable: Requested ${totalCount} participants fits comfortably in ${maxCap} host slots.`;
    } else if (totalCount === maxCap) {
      capStatus = 'PARTIAL';
      capScore = 80;
      capMsgTr = `Kontenjan tam sınırda: Talep edilen ${totalCount} kişi, ev sahibinin dönemlik azami ${maxCap} kişilik kontenjanını doldurmaktadır.`;
      capMsgEn = `Capacity at boundary: Requested ${totalCount} participants uses 100% of host capacity (${maxCap}).`;
      capHintTr = 'Refakatçi sayısında artış planlanıyorsa ev sahibi ile önceden teyit edin.';
      capHintEn = 'Confirm with host if additional accompanying persons might join.';
    } else {
      capStatus = 'MISMATCH';
      capScore = 0;
      capMsgTr = `Kontenjan yetersizliği: Talep edilen ${totalCount} kişi (${dto.participantCount} asil + ${dto.accompanyingPersonsCount || 0} refakatçi), ev sahibinin azami ${maxCap} kişilik dönem kontenjanını aşmaktadır.`;
      capMsgEn = `Capacity deficit: Requested ${totalCount} participants exceeds host maximum term capacity of ${maxCap}.`;
      capHintTr = `Katılımcı sayınızı ${maxCap} kişiye düşürün veya grubu iki farklı döneme bölerek iki ayrı hareketlilik akışı planlayın.`;
      capHintEn = `Reduce group size to ${maxCap} or split participants into two sequential mobility flows.`;
    }

    const capEval: CriterionEvaluation = {
      key: 'capacity',
      labelTr: 'Katılımcı Sayısı & Kontenjan',
      labelEn: 'Participant Capacity',
      weightPercent: 15,
      status: capStatus,
      scoreContribution: capScore,
      weightedScore: Math.round((capScore * 15) / 100),
      schoolRequested: `${totalCount} Kişi (${dto.participantCount || 6} Katılımcı + ${dto.accompanyingPersonsCount || 0} Refakatçi)`,
      hostProvided: `Azami ${maxCap} Kişi / Dönem`,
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

    // 7. Logistics & Special Needs (15%)
    const reqAccom = Boolean(dto.logisticsRequired?.accommodation);
    const reqMeals = Boolean(dto.logisticsRequired?.meals);
    const reqTransfers = Boolean(dto.logisticsRequired?.transfers);
    const reqWheelchair = Boolean(dto.specialNeeds?.wheelchairAccessible);
    const reqSpecialDiet = Boolean(dto.specialNeeds?.specialDiet);

    const hasAnyReq = reqAccom || reqMeals || reqTransfers || reqWheelchair || reqSpecialDiet;

    let logStatus: CriterionMatchStatus = 'MATCH';
    let logScore = 100;
    let logMsgTr = '';
    let logMsgEn = '';
    let logHintTr: string | undefined;
    let logHintEn: string | undefined;

    const failedItems: string[] = [];
    if (reqAccom && !host.providesAccommodation) failedItems.push('Konaklama');
    if (reqMeals && !host.providesMeals) failedItems.push('Yemek');
    if (reqTransfers && !host.providesTransfers) failedItems.push('Transfer');
    if (reqWheelchair && !host.accessibilityFeatures?.wheelchairAccessible) failedItems.push('Tekerlekli Sandalye');
    if (reqSpecialDiet && !host.accessibilityFeatures?.specialDiet) failedItems.push('Özel Diyet');

    const providedItems: string[] = [];
    if (host.providesAccommodation) providedItems.push('Konaklama');
    if (host.providesMeals) providedItems.push('Yemek');
    if (host.providesTransfers) providedItems.push('Transfer');
    if (host.accessibilityFeatures?.wheelchairAccessible) providedItems.push('Engelsiz Erişim');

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
      logMsgEn = `Logistics mismatch: Mandatory requirements (${failedItems.join(', ')}) cannot be provided by host.`;
      logHintTr = 'Konaklamayı Erasmus+ harcırah yöntemiyle okulun kendisinin organize etmesini seçebilir veya tam konaklama sunan ev sahiplerini inceleyebilirsiniz.';
      logHintEn = 'Consider self-managed accommodation via Erasmus daily allowances or select full-service hosts.';
    } else {
      logStatus = 'PARTIAL';
      logScore = 65;
      logMsgTr = `Kısmi lojistik: Ev sahibi temel hizmetleri karşılarken bazı kalemler (${failedItems.join(', ')}) eksiktir.`;
      logMsgEn = `Partial logistics: Host covers core services but misses (${failedItems.join(', ')}).`;
      logHintTr = `Eksik kalan ${failedItems.join(', ')} hizmetini harcırah bütçesi veya yerel tedarikçilerle planlayın.`;
      logHintEn = `Plan for (${failedItems.join(', ')}) using allowance or local service providers.`;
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
      hostProvided: providedItems.length > 0 ? providedItems.join(', ') : 'Hizmet Sağlanmıyor (Bağımsız)',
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

    // Summary calculation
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

  /**
   * Endpoint handler for POST /matching/evaluate-criteria (PKG-IMP-03)
   */
  async evaluateCriteria(
    dto: EvaluateCriteriaDto,
    correlationId = 'eval-req',
  ): Promise<EvaluateCriteriaResponseDto> {
    let allHosts: HostOrganisation[] = [];

    if (this.db.isConnected) {
      try {
        const rows = await this.db.query(
          `SELECT
            h.id, h.name, h.legal_name AS "legalName", h.organisation_type AS "organisationType",
            h.country_code AS "countryCode", h.city, h.primary_sector AS "primarySector",
            h.supported_sectors AS "supportedSectors", h.supported_actions AS "supportedActions",
            h.capabilities,
            h.verification_status AS "verificationStatus", h.profile_completeness_score AS "profileCompletenessScore",
            h.languages, h.is_active AS "isActive",
            h.provides_accommodation AS "providesAccommodation",
            h.provides_meals AS "providesMeals",
            h.provides_transfers AS "providesTransfers",
            h.accepts_under_18 AS "acceptsUnder18",
            h.accessibility_features AS "accessibilityFeatures",
            h.has_ka121 AS "hasKa121", h.has_ka122 AS "hasKa122",
            h.has_vet_learner AS "hasVetLearner", h.has_staff_mobility AS "hasStaffMobility",
            c.max_learners_per_term AS "maxLearnersPerTerm",
            c.total_annual_capacity AS "totalAnnualCapacity"
          FROM host_organisation h
          LEFT JOIN host_capacity c ON c.host_id = h.id
          WHERE h.is_active = TRUE`,
        );
        if (rows && rows.length > 0) {
          allHosts = rows.map((r: any) => ({
            ...r,
            maxLearnersPerTerm: r.maxLearnersPerTerm || 6,
            totalAnnualCapacity: r.totalAnnualCapacity || 18,
            activities: [
              'VET_SHORT_TERM',
              'JOB_SHADOWING',
              'VET_LONG_TERM_PRO',
              'TEACHING_ASSIGNMENT',
              'VET_SKILLS_COMPETITION',
              'VET_GROUP_MOBILITY',
              'STAFF_COURSE_TRAINING',
              'INVITED_EXPERT',
              'HOSTING_TEACHERS',
              'PREPARATORY_VISIT',
            ],
          }));
        }
      } catch (err: any) {
        this.logger.warn(`evaluateCriteria DB error: ${err.message}. Memory fallback used.`);
      }
    }

    if (allHosts.length === 0) {
      allHosts = Array.from(this.hostsMemory.values()).filter((h) => h.isActive);
    }

    const targetHosts = dto.hostId
      ? allHosts.filter((h) => h.id === dto.hostId)
      : allHosts;

    const results: EvaluateCriteriaItemResult[] = targetHosts.map((host) => {
      const { isEligible } = this.evaluateHardFilters(host, dto.criteria);
      const { score: educationScore } = this.calculateEducationQualityScore(host, dto.criteria);
      const { score: logisticsScore } = this.calculateLogisticsScore(host, dto.criteria);
      const diagnostics = this.evaluateSevenCriteria(host, dto.criteria);

      const hasLogisticsRequest = Boolean(
        dto.criteria.logisticsRequired?.accommodation ||
        dto.criteria.logisticsRequired?.meals ||
        dto.criteria.logisticsRequired?.transfers,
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

    const resolvedEligibilityInput = deriveEligibilityInputFromCriteria(
      dto.criteria,
      dto.eligibilityInput,
    );
    const eligibilityDecision = evaluateEligibilityRules(resolvedEligibilityInput);

    await this.auditService.logEvent({
      organisationId: undefined,
      action: 'EVALUATE_MATCHING_CRITERIA',
      resourceType: 'host_matching',
      resourceId: resolvedEligibilityInput.actionCode || dto.criteria.projectType,
      payloadAfter: {
        totalEvaluated: results.length,
        criteria: dto.criteria as unknown as Record<string, unknown>,
        eligibilityStatus: eligibilityDecision.status,
        blockingErrorCodes: eligibilityDecision.blockingErrors.map((e) => e.code),
      },
      correlationId,
    });

    return {
      totalEvaluated: results.length,
      queryCriteria: dto.criteria,
      results,
      eligibilityDecision,
    };
  }

  /**
   * 5 Boyutlu Performans Değerlendirme Puanları ve Yorum Kırılımı (PKG-IMP-05)
   */
  async getReviewsBreakdown(hostId: string): Promise<HostReviewsBreakdownResponse> {
    let reviews: HostReviewItem[] = [];

    if (this.db.isConnected) {
      try {
        const rows = await this.db.query(
          `SELECT 
            id, host_id AS "hostId", school_name AS "schoolName", school_oid AS "schoolOid",
            project_type AS "projectType", mobility_year AS "mobilityYear",
            overall_score AS "overallScore", response_time_score AS "responseTime",
            communication_score AS "communication", service_delivery_score AS "serviceDelivery",
            programme_alignment_score AS "programmeAlignment", problem_solving_score AS "problemSolving",
            comment, verified_mobility AS "verifiedMobility", created_at AS "createdAt"
          FROM host_review_metric
          WHERE host_id = $1
          ORDER BY created_at DESC`,
          [hostId],
        );
        if (rows && rows.length > 0) {
          reviews = rows.map((r: any) => ({
            id: r.id,
            hostId: r.hostId,
            schoolName: r.schoolName,
            schoolOid: r.schoolOid,
            projectType: r.projectType,
            mobilityYear: r.mobilityYear,
            overallScore: parseFloat(r.overallScore),
            metrics: {
              responseTime: parseFloat(r.responseTime),
              communication: parseFloat(r.communication),
              serviceDelivery: parseFloat(r.serviceDelivery),
              programmeAlignment: parseFloat(r.programmeAlignment),
              problemSolving: parseFloat(r.problemSolving),
            },
            comment: r.comment,
            verifiedMobility: Boolean(r.verifiedMobility),
            createdAt: r.createdAt,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`getReviewsBreakdown DB error: ${err.message}. Using memory fallback.`);
      }
    }

    if (reviews.length === 0) {
      reviews = this.reviewsMemory.get(hostId) || [];
    }

    const host = this.hostsMemory.get(hostId);
    const hostName = host?.name || 'Ev Sahibi Kurum';

    if (reviews.length === 0) {
      return {
        hostId,
        hostName,
        totalReviews: 0,
        overallAverage: 0,
        metricAverages: {
          responseTime: 0,
          communication: 0,
          serviceDelivery: 0,
          programmeAlignment: 0,
          problemSolving: 0,
        },
        reviews: [],
      };
    }

    const sumMetrics = reviews.reduce(
      (acc, r) => ({
        responseTime: acc.responseTime + r.metrics.responseTime,
        communication: acc.communication + r.metrics.communication,
        serviceDelivery: acc.serviceDelivery + r.metrics.serviceDelivery,
        programmeAlignment: acc.programmeAlignment + r.metrics.programmeAlignment,
        problemSolving: acc.problemSolving + r.metrics.problemSolving,
        overall: acc.overall + r.overallScore,
      }),
      { responseTime: 0, communication: 0, serviceDelivery: 0, programmeAlignment: 0, problemSolving: 0, overall: 0 },
    );

    const count = reviews.length;
    const metricAverages: FiveDimensionalReviewMetrics = {
      responseTime: Number((sumMetrics.responseTime / count).toFixed(1)),
      communication: Number((sumMetrics.communication / count).toFixed(1)),
      serviceDelivery: Number((sumMetrics.serviceDelivery / count).toFixed(1)),
      programmeAlignment: Number((sumMetrics.programmeAlignment / count).toFixed(1)),
      problemSolving: Number((sumMetrics.problemSolving / count).toFixed(1)),
    };

    const overallAverage = Number((sumMetrics.overall / count).toFixed(1));

    return {
      hostId,
      hostName,
      totalReviews: count,
      overallAverage,
      metricAverages,
      reviews,
    };
  }

  /**
   * 5 Kriterli Değerlendirme Gönder (PKG-IMP-05)
   */
  async createReview(
    hostId: string,
    dto: CreateReviewDto,
    correlationId = 'review-req',
  ): Promise<HostReviewItem> {
    const scores = dto.metrics;
    const overallScore = Number(
      ((scores.responseTime + scores.communication + scores.serviceDelivery + scores.programmeAlignment + scores.problemSolving) / 5).toFixed(2),
    );

    const reviewId = `rev-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const reviewItem: HostReviewItem = {
      id: reviewId,
      hostId,
      schoolName: dto.schoolName.trim(),
      schoolOid: dto.schoolOid?.trim() || null,
      projectType: dto.projectType || 'KA121',
      mobilityYear: dto.mobilityYear || new Date().getFullYear(),
      overallScore,
      metrics: {
        responseTime: Number(scores.responseTime),
        communication: Number(scores.communication),
        serviceDelivery: Number(scores.serviceDelivery),
        programmeAlignment: Number(scores.programmeAlignment),
        problemSolving: Number(scores.problemSolving),
      },
      comment: dto.comment?.trim() || '',
      verifiedMobility: true,
      createdAt: new Date().toISOString(),
    };

    if (this.db.isConnected) {
      try {
        await this.db.query(
          `INSERT INTO host_review_metric (
            id, host_id, school_name, school_oid, project_type, mobility_year,
            overall_score, response_time_score, communication_score, service_delivery_score,
            programme_alignment_score, problem_solving_score, comment, verified_mobility, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, TRUE, CURRENT_TIMESTAMP)`,
          [
            reviewId,
            hostId,
            reviewItem.schoolName,
            reviewItem.schoolOid,
            reviewItem.projectType,
            reviewItem.mobilityYear,
            reviewItem.overallScore,
            reviewItem.metrics.responseTime,
            reviewItem.metrics.communication,
            reviewItem.metrics.serviceDelivery,
            reviewItem.metrics.programmeAlignment,
            reviewItem.metrics.problemSolving,
            reviewItem.comment,
          ],
        );
      } catch (err: any) {
        this.logger.warn(`createReview DB error: ${err.message}. Saving to memory.`);
      }
    }

    const hostReviews = this.reviewsMemory.get(hostId) || [];
    hostReviews.unshift(reviewItem);
    this.reviewsMemory.set(hostId, hostReviews);

    await this.auditService.logEvent({
      organisationId: undefined,
      action: 'HOST_REVIEW_CREATED',
      resourceType: 'host_review_metric',
      resourceId: reviewId,
      payloadAfter: reviewItem as unknown as Record<string, unknown>,
      correlationId,
    });

    return reviewItem;
  }
}

