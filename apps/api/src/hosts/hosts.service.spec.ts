import { Test, TestingModule } from '@nestjs/testing';
import { HostsService } from './hosts.service';
import { DatabaseService } from '../database/database.service';
import { AuditService } from '../audit/audit.service';
import { RegisterHostDto } from './dto/register-host.dto';
import { UpdateHostPortfolioDto } from './dto/update-host-portfolio.dto';
import { SubmitHostVerificationDto } from './dto/submit-host-verification.dto';
import { ReviewHostVerificationDto } from './dto/review-host-verification.dto';
import { evaluateEligibilityRules } from './eligibility-rules.helper';
import { OrganisationsService } from '../organisations/organisations.service';
import { MembersService } from '../members/members.service';
import type { ActionCode, EligibilityDecisionInput } from '@mobility-nexus/types';

describe('HostsService', () => {
  let service: HostsService;
  let dbService: Partial<DatabaseService>;
  let auditService: Partial<AuditService>;

  beforeEach(async () => {
    dbService = {
      isConnected: false,
      query: jest.fn().mockResolvedValue([]),
    };

    auditService = {
      logEvent: jest.fn().mockResolvedValue({} as any),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HostsService,
        { provide: DatabaseService, useValue: dbService },
        { provide: AuditService, useValue: auditService },
      ],
    }).compile();

    service = module.get<HostsService>(HostsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateCompleteness', () => {
    it('should calculate base score of 30 for minimal host', () => {
      const score = service.calculateCompleteness({});
      expect(score).toBe(30);
    });

    it('should reward valid OID and logo', () => {
      const score = service.calculateCompleteness({
        oid: 'E10345678',
        logoUrl: 'https://r2.example.com/logo.png',
      });
      expect(score).toBe(50); // 30 base + 10 oid + 10 logo
    });

    it('should cap completeness at 100 for comprehensive profile', () => {
      const score = service.calculateCompleteness({
        oid: 'E10345678',
        logoUrl: 'https://r2.example.com/logo.png',
        shortDescription: 'This is a detailed description of an experienced European host organisation with 150 words.',
        yearsOfExperience: 5,
        sampleMobilityProgrammeUrl: 'https://r2.example.com/programme.pdf',
        hasKa121: true,
        taxVatNumber: 'DE123456789',
        registrationNumber: 'HRB 987654',
        registrationDocumentUrl: 'https://r2.example.com/doc.pdf',
      });
      expect(score).toBe(100);
    });
  });

  describe('Host Lifecycle (Register -> Portfolio -> Verification -> Admin Review)', () => {
    it('should successfully register quick tier 1 host in fallback mode', async () => {
      const dto: RegisterHostDto = {
        name: 'Berlin Tech Training GmbH',
        tradingName: 'BerlinTech',
        organisationType: 'PRIVATE_COMPANY',
        countryCode: 'DE',
        city: 'Berlin',
        registeredAddress: 'Alexanderplatz 1, 10178 Berlin',
        yearEstablished: 2018,
        oid: 'E10123456',
        websiteUrl: 'https://berlintech.de',
        generalEmail: 'info@berlintech.de',
        telephone: '+49 30 1234567',
        primarySector: 'ict',
        contactPerson: 'Klaus Müller',
        contactTitle: 'Mobility Director',
        contactEmail: 'klaus@berlintech.de',
        consentPublicDisplay: true,
      };

      const result = await service.register(dto, 'test-corr-1');
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.name).toBe('Berlin Tech Training GmbH');
      expect(result.verificationStatus).toBe('PENDING');
      expect(result.profileCompletenessScore).toBeGreaterThanOrEqual(40);

      // Verify findOne retrieval
      const found = await service.findOne(result.id);
      expect(found.id).toBe(result.id);
      expect(found.contactPerson).toBe('Klaus Müller');
    });

    it('should update Tier 2 portfolio', async () => {
      const regDto: RegisterHostDto = {
        name: 'Madrid Green Innovations SL',
        organisationType: 'PRIVATE_COMPANY',
        countryCode: 'ES',
        city: 'Madrid',
        registeredAddress: 'Gran Via 45, 28013 Madrid',
        yearEstablished: 2020,
        oid: 'E10987654',
        websiteUrl: 'https://madridgreen.es',
        generalEmail: 'contact@madridgreen.es',
        telephone: '+34 91 1234567',
        primarySector: 'green_energy',
        contactPerson: 'Elena Rodriguez',
        contactTitle: 'Project Manager',
        contactEmail: 'elena@madridgreen.es',
        consentPublicDisplay: true,
      };
      const host = await service.register(regDto, 'test-corr-2');

      const portfolioDto: UpdateHostPortfolioDto = {
        logoUrl: 'https://r2.storage.com/madrid-logo.png',
        shortDescription: 'Leading ecological green energy training center offering high-standard Erasmus+ VET internships.',
        yearsOfExperience: 4,
        totalParticipantsHosted: 85,
        hasKa121: true,
        hasVetLearner: true,
        sendingCountries: ['TR', 'DE', 'PL'],
        turkishParticipantsHosted: 32,
      };

      const updated = await service.updatePortfolio(host.id, portfolioDto, 'test-corr-3');
      expect(updated.logoUrl).toBe('https://r2.storage.com/madrid-logo.png');
      expect(updated.yearsOfExperience).toBe(4);
      expect(updated.hasKa121).toBe(true);
      expect(updated.profileCompletenessScore).toBeGreaterThan(host.profileCompletenessScore);
    });

    it('should submit Tier 3 verification documents and process Admin approval', async () => {
      const regDto: RegisterHostDto = {
        name: 'Vienna Care Education',
        organisationType: 'VOCATIONAL_SCHOOL',
        countryCode: 'AT',
        city: 'Wien',
        registeredAddress: 'Kärntner Ring 12, 1010 Wien',
        yearEstablished: 2015,
        oid: 'E10555666',
        websiteUrl: 'https://viennacare.at',
        generalEmail: 'office@viennacare.at',
        telephone: '+43 1 5556677',
        primarySector: 'health',
        contactPerson: 'Sophie Weber',
        contactTitle: 'Erasmus Coordinator',
        contactEmail: 'sophie@viennacare.at',
        consentPublicDisplay: true,
      };
      const host = await service.register(regDto, 'test-corr-4');

      // Submit verification
      const verifyDto: SubmitHostVerificationDto = {
        registrationNumber: 'FN 123456 a',
        taxVatNumber: 'ATU12345678',
        registrationDocumentUrl: 'https://r2.storage.com/vienna-registration.pdf',
        emergencyContactPerson: 'Dr. Lukas Bauer',
        emergencyContactPhone: '+43 664 1234567',
        participantEvidenceUrls: ['https://r2.storage.com/evidence-2024.pdf'],
      };

      const submitted = await service.submitVerification(host.id, verifyDto, 'test-corr-5');
      expect(submitted.registrationNumber).toBe('FN 123456 a');
      expect(submitted.emergencyContactPhone).toBe('+43 664 1234567');

      // Check verification queue
      const queue = await service.getVerificationQueue();
      const inQueue = queue.find((h) => h.id === host.id);
      expect(inQueue).toBeDefined();

      // Admin Review: Approve
      const reviewDto: ReviewHostVerificationDto = {
        status: 'VERIFIED',
        reviewerNotes: 'All legal KYC and registration documents confirmed. Erasmus+ criteria met.',
        criteriaChecklist: {
          legalEntityConfirmed: true,
          oidActive: true,
          emergencyContactAvailable: true,
          vetCapacitySufficient: true,
        },
      };

      const approved = await service.reviewVerification(host.id, reviewDto, 'admin-user-1', 'test-corr-6');
      expect(approved.verificationStatus).toBe('VERIFIED');
    });
  });

  describe('PKG-IMP-05: 5-Dimensional Review Assessment & Cancellation Policies', () => {
    const registerSampleHost = async (oid = 'E10890001') => {
      return service.register(
        {
          name: 'Test European VET Host',
          organisationType: 'Training centre',
          countryCode: 'DE',
          city: 'Leipzig',
          registeredAddress: 'Test Street 10, Leipzig',
          yearEstablished: 2018,
          oid,
          websiteUrl: 'https://test-vet-host.example.org',
          generalEmail: 'info@test-vet-host.example.org',
          telephone: '+49 341 0000100',
          primarySector: 'ict',
          contactPerson: 'Test Coordinator',
          contactTitle: 'Mobility Lead',
          contactEmail: 'coord@test-vet-host.example.org',
          consentPublicDisplay: true,
        },
        'test-review-host-reg',
      );
    };

    it('should return 0 overallAverage and 0 reviews for an unreviewed host (PKG-EXP-35)', async () => {
      const host = await registerSampleHost('E10890000');
      const breakdown = await service.getReviewsBreakdown(host.id);
      expect(breakdown.hostId).toBe(host.id);
      expect(breakdown.totalReviews).toBe(0);
      expect(breakdown.overallAverage).toBe(0);
      expect(breakdown.metricAverages).toEqual({
        responseTime: 0,
        communication: 0,
        serviceDelivery: 0,
        programmeAlignment: 0,
        problemSolving: 0,
      });
      expect(breakdown.reviews).toEqual([]);
    });

    it('should allow submitting a 5-dimensional review and update overall breakdown', async () => {
      const host = await registerSampleHost('E10890001');
      const newReview = await service.createReview(
        host.id,
        {
          schoolName: 'Test Mesleki ve Teknik AL',
          schoolOid: 'E10999888',
          projectType: 'KA121',
          mobilityYear: 2026,
          metrics: {
            responseTime: 5,
            communication: 5,
            serviceDelivery: 4,
            programmeAlignment: 5,
            problemSolving: 5,
          },
          comment: 'Harika bir ev sahibi deneyimi.',
        },
        'test-review-corr',
      );

      expect(newReview.id).toBeDefined();
      expect(newReview.overallScore).toBe(4.8);
      expect(newReview.metrics.responseTime).toBe(5);

      const breakdown = await service.getReviewsBreakdown(host.id);
      expect(breakdown.totalReviews).toBe(1);
      expect(breakdown.overallAverage).toBe(4.8);
      expect(breakdown.metricAverages.responseTime).toBe(5);
      const found = breakdown.reviews.find((r) => r.id === newReview.id);
      expect(found).toBeDefined();
      expect(found?.schoolName).toBe('Test Mesleki ve Teknik AL');
    });

    it('should support updating cancellation policy, accessibility, and target groups in updatePortfolio', async () => {
      const host = await registerSampleHost('E10890002');
      const updated = await service.updatePortfolio(
        host.id,
        {
          cancellationPolicy: {
            policyType: 'CUSTOM',
            refundPercentageFull: 100,
            daysBeforeFullRefund: 20,
            refundPercentagePartial: 70,
            daysBeforePartialRefund: 7,
            forceMajeureCovered: true,
            policyDetailsTr: 'Özel esnek iptal şartları.',
          },
          accessibilityFeatures: {
            wheelchairAccessible: true,
            specialDiet: true,
            visualAid: true,
            hearingAid: true,
          },
          targetGroups: ['STUDENT', 'APPRENTICE', 'TEACHER'],
        },
        'test-update-corr',
      );

      expect(updated.cancellationPolicy?.policyType).toBe('CUSTOM');
      expect(updated.accessibilityFeatures?.visualAid).toBe(true);
      expect(updated.targetGroups).toContain('APPRENTICE');
    });
  });

  describe('PKG-EXP-35: Zero Synthetic Seeding on Startup Across NestJS Services', () => {
    it('HostsService starts strictly empty without seeding [MOCK] hosts on matchHosts', async () => {
      const result = await service.matchHosts({
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
      });
      expect(result.totalEvaluated).toBe(0);
      expect(result.matches).toEqual([]);
      expect(result.disqualified).toEqual([]);
    });

    it('OrganisationsService and MembersService start with zero synthetic Ankara MTAL or Mustafa Demir records', async () => {
      const orgService = new OrganisationsService(
        auditService as AuditService,
        dbService as DatabaseService,
      );
      const allOrgs = await orgService.findAll();
      expect(allOrgs).toEqual([]);

      const membersService = new MembersService(auditService as AuditService);
      const members = await membersService.getMembers('a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d');
      expect(members).toEqual([]);

      const previousFrontendUrl = process.env.FRONTEND_URL;
      process.env.FRONTEND_URL = 'https://www.erasmusmobility.com';
      try {
        const { inviteUrl } = await membersService.createInvitation(
          'org-live-1',
          { email: 'coord@real-school.example.org', role: 'MEMBER' },
          'test-inv-corr',
        );
        expect(inviteUrl.startsWith('https://www.erasmusmobility.com/invitations/accept?token=')).toBe(true);
      } finally {
        if (previousFrontendUrl === undefined) {
          delete process.env.FRONTEND_URL;
        } else {
          process.env.FRONTEND_URL = previousFrontendUrl;
        }
      }
    });
  });

  describe('PKG-EXP-32: Multi-Sector/Multi-Role Lifecycle & 11-Action Eligibility Helper', () => {
    it('should preserve supportedSectors, supportedActions, and dual/triple capabilities across register -> updatePortfolio -> findOne', async () => {
      const registerDto: RegisterHostDto = {
        name: 'Test Multi-Sector Academy',
        tradingName: 'TestAcademy',
        organisationType: 'Training centre',
        countryCode: 'TR',
        city: 'Izmir',
        registeredAddress: 'Test Street 42, Konak, Izmir',
        yearEstablished: 2016,
        oid: 'E10820011',
        websiteUrl: 'https://test-academy.example.org',
        generalEmail: 'contact@test-academy.example.org',
        telephone: '+90 232 5550101',
        primarySector: 'ict',
        contactPerson: 'Test Coordinator',
        contactTitle: 'International Office Lead',
        contactEmail: 'coord@test-academy.example.org',
        consentPublicDisplay: true,
        supportedSectors: ['VET', 'SCH', 'ADU'],
        supportedActions: ['KA122-VET', 'KA122-SCH', 'KA122-ADU'],
        capabilities: ['SENDING', 'HOSTING'],
      };

      const registered = await service.register(registerDto, 'test-multi-sector-reg');
      expect(registered.supportedSectors).toEqual(['VET', 'SCH', 'ADU']);
      expect(registered.supportedActions).toEqual(['KA122-VET', 'KA122-SCH', 'KA122-ADU']);
      expect(registered.capabilities).toEqual(['SENDING', 'HOSTING']);

      const updated = await service.updatePortfolio(
        registered.id,
        {
          supportedSectors: ['VET', 'SCH', 'ADU', 'YOU', 'HED'],
          supportedActions: ['KA121-VET', 'KA122-SCH', 'KA122-ADU', 'KA152-YOU', 'KA131-HED'],
          capabilities: ['SENDING', 'HOSTING', 'PARTNER'],
        },
        'test-multi-sector-upd',
      );
      expect(updated.supportedSectors).toEqual(['VET', 'SCH', 'ADU', 'YOU', 'HED']);
      expect(updated.supportedActions).toContain('KA131-HED');
      expect(updated.capabilities).toEqual(['SENDING', 'HOSTING', 'PARTNER']);

      const fetched = await service.findOne(registered.id);
      expect(fetched.supportedSectors).toEqual(['VET', 'SCH', 'ADU', 'YOU', 'HED']);
      expect(fetched.supportedActions).toContain('KA152-YOU');
      expect(fetched.capabilities).toEqual(['SENDING', 'HOSTING', 'PARTNER']);
    });

    it('should evaluate all 11 official ActionCodes with requiredDocuments and core gating rules', () => {
      const validBaselines: Array<{ actionCode: ActionCode; input: EligibilityDecisionInput }> = [
        {
          actionCode: 'KA121-VET',
          input: { actionCode: 'KA121-VET', sendingCountryCode: 'TR', receivingCountryCode: 'DE', accreditationStatus: 'YES', activityType: 'VET_SHORT_TERM', durationDays: 14, participantCount: 12 },
        },
        {
          actionCode: 'KA122-VET',
          input: { actionCode: 'KA122-VET', sendingCountryCode: 'DE', receivingCountryCode: 'TR', pastKa122GrantsIn5Years: 2, activityType: 'VET_SHORT_TERM', durationDays: 21, participantCount: 20 },
        },
        {
          actionCode: 'KA121-SCH',
          input: { actionCode: 'KA121-SCH', sendingCountryCode: 'TR', receivingCountryCode: 'ES', accreditationStatus: 'YES', activityType: 'SCHOOL_GROUP_MOBILITY', durationDays: 7, participantCount: 10 },
        },
        {
          actionCode: 'KA122-SCH',
          input: { actionCode: 'KA122-SCH', sendingCountryCode: 'DE', receivingCountryCode: 'ES', pastKa122GrantsIn5Years: 1, activityType: 'SHORT_TERM_PUPIL_MOBILITY', durationDays: 14, participantCount: 10 },
        },
        {
          actionCode: 'KA121-ADU',
          input: { actionCode: 'KA121-ADU', sendingCountryCode: 'TR', receivingCountryCode: 'NL', accreditationStatus: 'YES', activityType: 'JOB_SHADOWING', durationDays: 5, participantCount: 4 },
        },
        {
          actionCode: 'KA122-ADU',
          input: { actionCode: 'KA122-ADU', sendingCountryCode: 'TR', receivingCountryCode: 'IT', pastKa122GrantsIn5Years: 0, activityType: 'ADULT_GROUP_MOBILITY', durationDays: 5, participantCount: 6 },
        },
        {
          actionCode: 'KA131-HED',
          input: { actionCode: 'KA131-HED', sendingCountryCode: 'TR', receivingCountryCode: 'DE', hasEche: true, ka131TraineeshipMode: 'LONG_TERM_SMP', durationMonths: 3, participantCount: 5 },
        },
        {
          actionCode: 'KA151-YOU',
          input: { actionCode: 'KA151-YOU', sendingCountryCode: 'TR', receivingCountryCode: 'DE', accreditationStatus: 'YES', participantCount: 24 },
        },
        {
          actionCode: 'KA152-YOU',
          input: { actionCode: 'KA152-YOU', sendingCountryCode: 'TR', receivingCountryCode: 'ES', durationDays: 7, participantCount: 24, minParticipantAge: 16, maxParticipantAge: 25, groupLeaderAge: 24 },
        },
        {
          actionCode: 'KA153-YOU',
          input: { actionCode: 'KA153-YOU', sendingCountryCode: 'DE', receivingCountryCode: 'TR', durationDays: 5, participantCount: 20, maxParticipantAge: 55 },
        },
        {
          actionCode: 'KA154-YOU',
          input: { actionCode: 'KA154-YOU', sendingCountryCode: 'TR', receivingCountryCode: 'TR', ka154Scope: 'NATIONAL', durationMonths: 12, participantCount: 30 },
        },
      ];

      expect(validBaselines).toHaveLength(11);
      for (const item of validBaselines) {
        const res = evaluateEligibilityRules(item.input);
        expect(res.isEligible).toBe(true);
        expect(res.actionCode).toBe(item.actionCode);
        expect(res.requiredDocuments.length).toBeGreaterThanOrEqual(2);
      }

      // KA121 / KA151 accreditation gate
      for (const accreditedAction of ['KA121-VET', 'KA121-SCH', 'KA121-ADU', 'KA151-YOU'] as ActionCode[]) {
        const res = evaluateEligibilityRules({
          actionCode: accreditedAction,
          sendingCountryCode: 'TR',
          receivingCountryCode: 'DE',
          accreditationStatus: 'NO',
        });
        expect(res.isEligible).toBe(false);
        expect(res.status).toBe('BLOCKED');
      }

      // KA122 3-in-5 years limit (2 eligible vs 3 blocked)
      for (const ka122Action of ['KA122-VET', 'KA122-SCH', 'KA122-ADU'] as ActionCode[]) {
        const allowed = evaluateEligibilityRules({
          actionCode: ka122Action,
          sendingCountryCode: 'TR',
          receivingCountryCode: 'DE',
          pastKa122GrantsIn5Years: 2,
        });
        expect(allowed.isEligible).toBe(true);

        const blocked = evaluateEligibilityRules({
          actionCode: ka122Action,
          sendingCountryCode: 'TR',
          receivingCountryCode: 'DE',
          pastKa122GrantsIn5Years: 3,
        });
        expect(blocked.isEligible).toBe(false);
        expect(blocked.blockingErrors.some((e) => e.code === 'KA122_FIVE_YEAR_LIMIT_EXCEEDED')).toBe(true);
      }

      // KA154 International without foreign partner must be blocked
      const ka154IntlBlocked = evaluateEligibilityRules({
        actionCode: 'KA154-YOU',
        sendingCountryCode: 'TR',
        receivingCountryCode: 'TR',
        ka154Scope: 'INTERNATIONAL',
        partnerCountryCodes: ['TR'],
        durationMonths: 12,
      });
      expect(ka154IntlBlocked.isEligible).toBe(false);
      expect(ka154IntlBlocked.blockingErrors.some((e) => e.code === 'KA154_INTERNATIONAL_COUNTRY_REQUIRED')).toBe(true);
    });
  });
});
