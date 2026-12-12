import { Test, TestingModule } from '@nestjs/testing';
import { HostsService, HostOrganisation } from './hosts.service';
import { DatabaseService } from '../database/database.service';
import { AuditService } from '../audit/audit.service';
import { MatchHostsDto } from './dto/match-hosts.dto';

function populateTestHosts(service: HostsService): void {
  const hostsMap = (service as unknown as { hostsMemory: Map<string, HostOrganisation> }).hostsMemory;
  const fixtures: HostOrganisation[] = [
    {
      id: 'host-de-technordic',
      name: 'Test Leipzig Software Hub',
      legalName: 'Test Leipzig Software GmbH',
      organisationType: 'Company / SME',
      slug: 'test-leipzig-software-hub',
      countryCode: 'DE',
      city: 'Leipzig',
      registeredAddress: 'Test Street 1, Leipzig',
      yearEstablished: 2016,
      oid: 'E10800001',
      websiteUrl: 'https://test-de.example.org',
      generalEmail: 'info@test-de.example.org',
      telephone: '+49 341 0000001',
      primarySector: 'software_dev',
      supportedSectors: ['VET', 'SCH'],
      supportedActions: ['KA121-VET', 'KA122-VET', 'KA121-SCH', 'KA122-SCH'],
      capabilities: ['HOSTING', 'PARTNER'],
      verificationStatus: 'VERIFIED',
      profileCompletenessScore: 95,
      contactPerson: 'Test Contact DE',
      contactTitle: 'Coordinator',
      contactEmail: 'contact@test-de.example.org',
      consentPublicDisplay: true,
      languages: ['EN', 'DE'],
      maxLearnersPerTerm: 12,
      totalAnnualCapacity: 36,
      activities: ['VET_SHORT_TERM', 'VET_LONG_TERM_PRO', 'VET_SKILLS_COMPETITION', 'JOB_SHADOWING', 'STAFF_COURSE_TRAINING'],
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      providesAccommodation: true,
      providesMeals: true,
      providesTransfers: true,
      acceptsUnder18: true,
      minDurationDays: 7,
      maxDurationDays: 120,
      accessibilityFeatures: { wheelchairAccessible: true, specialDiet: true, visualAid: true },
      hasKa121: true,
      hasKa122: true,
      hasVetLearner: true,
      hasStaffMobility: true,
      yearsOfExperience: 8,
      totalParticipantsHosted: 240,
      turkishGroupsHosted: 5,
      turkishParticipantsHosted: 45,
      emergencyContactPerson: 'Test Emergency DE',
      emergencyContactPhone: '+49 341 0000002',
    },
    {
      id: 'host-es-iberia-vet',
      name: 'Test Valencia Energy Centre',
      legalName: 'Test Valencia Energy S.L.',
      organisationType: 'Training centre',
      slug: 'test-valencia-energy-centre',
      countryCode: 'ES',
      city: 'Valencia',
      registeredAddress: 'Test Street 2, Valencia',
      yearEstablished: 2018,
      oid: 'E10800002',
      websiteUrl: 'https://test-es.example.org',
      generalEmail: 'info@test-es.example.org',
      telephone: '+34 963 0000001',
      primarySector: 'renewable_energy',
      supportedSectors: ['VET', 'SCH'],
      supportedActions: ['KA121-VET', 'KA122-VET', 'KA122-SCH'],
      capabilities: ['HOSTING', 'PARTNER'],
      verificationStatus: 'VERIFIED',
      profileCompletenessScore: 92,
      contactPerson: 'Test Contact ES',
      contactTitle: 'Coordinator',
      contactEmail: 'contact@test-es.example.org',
      consentPublicDisplay: true,
      languages: ['EN', 'ES'],
      maxLearnersPerTerm: 16,
      totalAnnualCapacity: 48,
      activities: ['VET_SHORT_TERM', 'VET_GROUP_MOBILITY', 'VET_SKILLS_COMPETITION', 'JOB_SHADOWING'],
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      providesAccommodation: true,
      providesMeals: true,
      providesTransfers: true,
      acceptsUnder18: true,
      minDurationDays: 7,
      maxDurationDays: 90,
      accessibilityFeatures: { wheelchairAccessible: true, specialDiet: true, visualAid: false },
      hasKa121: true,
      hasKa122: true,
      hasVetLearner: true,
      hasStaffMobility: true,
      yearsOfExperience: 6,
      totalParticipantsHosted: 180,
      turkishGroupsHosted: 4,
      turkishParticipantsHosted: 40,
    },
    {
      id: 'host-it-meccatronica',
      name: 'Test Bologna Robotics Hub',
      legalName: 'Test Bologna Robotics S.r.l.',
      organisationType: 'Sectoral organisation',
      slug: 'test-bologna-robotics-hub',
      countryCode: 'IT',
      city: 'Bologna',
      registeredAddress: 'Test Street 3, Bologna',
      yearEstablished: 2015,
      oid: 'E10800003',
      websiteUrl: 'https://test-it.example.org',
      generalEmail: 'info@test-it.example.org',
      telephone: '+39 051 0000001',
      primarySector: 'automation_robotics',
      supportedSectors: ['VET'],
      supportedActions: ['KA121-VET', 'KA122-VET'],
      capabilities: ['HOSTING'],
      verificationStatus: 'VERIFIED',
      profileCompletenessScore: 88,
      contactPerson: 'Test Contact IT',
      contactTitle: 'Technical Director',
      contactEmail: 'contact@test-it.example.org',
      consentPublicDisplay: true,
      languages: ['EN', 'IT'],
      maxLearnersPerTerm: 8,
      totalAnnualCapacity: 24,
      activities: ['VET_SHORT_TERM', 'VET_LONG_TERM_PRO', 'JOB_SHADOWING'],
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      providesAccommodation: true,
      providesMeals: false,
      providesTransfers: true,
      acceptsUnder18: false,
      minDurationDays: 10,
      maxDurationDays: 120,
      accessibilityFeatures: { wheelchairAccessible: false, specialDiet: false, visualAid: false },
      hasKa121: true,
      hasKa122: true,
      hasVetLearner: true,
      hasStaffMobility: true,
      yearsOfExperience: 5,
    },
    {
      id: 'host-nl-rotterdam-port',
      name: 'Test Rotterdam Logistics Academy',
      legalName: 'Test Rotterdam Logistics B.V.',
      organisationType: 'Training centre',
      slug: 'test-rotterdam-logistics-academy',
      countryCode: 'NL',
      city: 'Rotterdam',
      registeredAddress: 'Test Street 4, Rotterdam',
      yearEstablished: 2017,
      oid: 'E10800004',
      websiteUrl: 'https://test-nl.example.org',
      generalEmail: 'info@test-nl.example.org',
      telephone: '+31 10 0000001',
      primarySector: 'logistics_transport',
      supportedSectors: ['VET'],
      supportedActions: ['KA121-VET', 'KA122-VET'],
      capabilities: ['HOSTING'],
      verificationStatus: 'VERIFIED',
      profileCompletenessScore: 86,
      contactPerson: 'Test Contact NL',
      contactTitle: 'Lead',
      contactEmail: 'contact@test-nl.example.org',
      consentPublicDisplay: true,
      languages: ['EN', 'NL'],
      maxLearnersPerTerm: 20,
      totalAnnualCapacity: 60,
      activities: ['VET_SHORT_TERM', 'VET_LONG_TERM_PRO', 'JOB_SHADOWING'],
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      providesAccommodation: false,
      providesMeals: false,
      providesTransfers: false,
      acceptsUnder18: true,
      minDurationDays: 7,
      maxDurationDays: 180,
      accessibilityFeatures: { wheelchairAccessible: true, specialDiet: false, visualAid: false },
      hasKa121: true,
      hasKa122: true,
      hasVetLearner: true,
      hasStaffMobility: true,
      yearsOfExperience: 5,
    },
    {
      id: 'host-de-bavaria-digital',
      name: 'Test Munich Staff Training Centre',
      legalName: 'Test Munich Staff Training GmbH',
      organisationType: 'Training centre',
      slug: 'test-munich-staff-training-centre',
      countryCode: 'DE',
      city: 'Munich',
      registeredAddress: 'Test Street 5, Munich',
      yearEstablished: 2019,
      oid: 'E10800005',
      websiteUrl: 'https://test-munich.example.org',
      generalEmail: 'info@test-munich.example.org',
      telephone: '+49 89 0000001',
      primarySector: 'automation_robotics',
      supportedSectors: ['VET'],
      supportedActions: ['KA121-VET', 'KA122-VET'],
      capabilities: ['HOSTING'],
      verificationStatus: 'VERIFIED',
      profileCompletenessScore: 85,
      contactPerson: 'Test Contact Munich',
      contactTitle: 'Director',
      contactEmail: 'contact@test-munich.example.org',
      consentPublicDisplay: true,
      languages: ['EN', 'DE'],
      maxLearnersPerTerm: 4,
      totalAnnualCapacity: 12,
      activities: ['JOB_SHADOWING', 'STAFF_COURSE_TRAINING'],
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      providesAccommodation: true,
      providesMeals: false,
      providesTransfers: false,
      acceptsUnder18: false,
      minDurationDays: 2,
      maxDurationDays: 30,
      accessibilityFeatures: { wheelchairAccessible: false, specialDiet: false, visualAid: false },
      hasKa121: true,
      hasKa122: true,
      hasVetLearner: false,
      hasStaffMobility: true,
      yearsOfExperience: 4,
    },
    {
      id: 'host-tr-istanbul-tech',
      name: 'Test Istanbul Industrial Hub',
      legalName: 'Test Istanbul Industrial Hub A.S.',
      organisationType: 'Training centre',
      slug: 'test-istanbul-industrial-hub',
      countryCode: 'TR',
      city: 'Istanbul',
      registeredAddress: 'Test Street 6, Istanbul',
      yearEstablished: 2018,
      oid: 'E10800006',
      websiteUrl: 'https://test-tr.example.org',
      generalEmail: 'info@test-tr.example.org',
      telephone: '+90 212 0000001',
      primarySector: 'software_dev',
      supportedSectors: ['VET', 'SCH'],
      supportedActions: ['KA121-VET', 'KA122-VET', 'KA154-YOU'],
      capabilities: ['SENDING', 'HOSTING', 'PARTNER'],
      verificationStatus: 'VERIFIED',
      profileCompletenessScore: 90,
      contactPerson: 'Test Contact TR',
      contactTitle: 'Coordinator',
      contactEmail: 'contact@test-tr.example.org',
      consentPublicDisplay: true,
      languages: ['TR', 'EN'],
      maxLearnersPerTerm: 12,
      totalAnnualCapacity: 36,
      activities: ['VET_SHORT_TERM', 'JOB_SHADOWING', 'VET_SKILLS_COMPETITION'],
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      providesAccommodation: true,
      providesMeals: true,
      providesTransfers: true,
      acceptsUnder18: true,
      minDurationDays: 5,
      maxDurationDays: 90,
      accessibilityFeatures: { wheelchairAccessible: true, specialDiet: true, visualAid: false },
      hasKa121: true,
      hasKa122: true,
      hasVetLearner: true,
      hasStaffMobility: true,
      yearsOfExperience: 6,
    },
  ];

  for (const h of fixtures) {
    hostsMap.set(h.id, h);
  }
}

describe('Hosts Matching Engine (Akıllı Eşleştirme Motoru)', () => {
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
    populateTestHosts(service);
  });

  describe('Zorunlu Ön Eleme Kriterleri (Hard Eligibility Filters)', () => {
    it('HF-1: Hedef Ülke Filtresi - Yalnızca hedef ülkedeki kurumlar geçmeli, diğerleri elenmeli', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['DE'], // Sadece Almanya
        mobilityGoal: 'JOB_SHADOWING',
        participantType: 'teacher',
        participantCount: 2,
        ageGroup: '18_plus',
      };

      const result = await service.matchHosts(query);

      // Uygun olan tüm kurumlar Almanya'da olmalı (DE)
      expect(result.eligibleCount).toBeGreaterThan(0);
      result.matches.forEach((match) => {
        expect(match.countryCode).toBe('DE');
        expect(match.isEligible).toBe(true);
      });

      // Elenen kurumların en az birinde hedef ülke uyuşmazlığı gerekçesi bulunmalı
      const countryDq = result.disqualified.filter((d) =>
        d.disqualificationReasons.some((r) => r.includes('Hedef ülke uyuşmazlığı')),
      );
      expect(countryDq.length).toBeGreaterThan(0);
    });

    it('HF-1b: Hedef Ülke "ANY" / "TÜMÜ" Seçildiğinde Tüm Ülkeler Filtreyi Geçmeli', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
      };

      const result = await service.matchHosts(query);
      const countries = new Set(result.matches.map((m) => m.countryCode));
      // Birden fazla ülkeden eşleşme çıkmalı (DE, ES, NL vb.)
      expect(countries.size).toBeGreaterThan(1);
    });

    it('HF-2: Faaliyet Türü Filtresi - Ev sahibinin sunmadığı faaliyet talep edilirse elenmeli', async () => {
      // Sadece 3 kurumun sunduğu VET_SKILLS_COMPETITION talep edelim
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'VET_SKILLS_COMPETITION',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
      };

      const result = await service.matchHosts(query);
      result.matches.forEach((match) => {
        expect(match.supportedActivities).toContain('VET_SKILLS_COMPETITION');
      });

      // Elenenlerde faaliyet türü uyuşmazlığı olmalı
      const activityDq = result.disqualified.filter((d) =>
        d.disqualificationReasons.some((r) => r.includes('Faaliyet türü uyuşmazlığı')),
      );
      expect(activityDq.length).toBeGreaterThan(0);
    });

    it('HF-3: Kontenjan & Kapasite Filtresi - Talep edilen katılımcı sayısı dönem kapasitesini aşarsa elenmeli', async () => {
      // 15 asil + 2 refakatçi = 17 kişi (Yalnızca 20 kapasiteli Rotterdam geçebilmeli)
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'JOB_SHADOWING',
        participantType: 'staff',
        participantCount: 15,
        accompanyingPersonsCount: 2,
        ageGroup: '18_plus',
      };

      const result = await service.matchHosts(query);
      result.matches.forEach((match) => {
        expect(match.maxLearnersPerTerm).toBeGreaterThanOrEqual(17);
      });

      // Düşük kapasiteli kurumlar (Bohemia: 6, Bavaria: 4, Italia: 8) elenmiş olmalı
      const capacityDq = result.disqualified.filter((d) =>
        d.disqualificationReasons.some((r) => r.includes('Kontenjan yetersizliği')),
      );
      expect(capacityDq.length).toBeGreaterThan(0);
    });

    it('HF-4: Yaş Grubu (18 Yaş Altı) Filtresi - Reşit olmayan stajyer kabul etmeyen kurumlar elenmeli', async () => {
      // Italia Meccatronica acceptsUnder18: false olarak tanımlıdır
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['IT'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: 'under_18', // 18 yaş altı talep ediliyor
      };

      const result = await service.matchHosts(query);

      // İtalya'daki kurum elenmiş olmalıdır
      const italianDq = result.disqualified.find((d) => d.countryCode === 'IT');
      expect(italianDq).toBeDefined();
      expect(
        italianDq?.disqualificationReasons.some((r) =>
          r.includes('18 yaş altı (reşit olmayan) stajyer kabul etmemektedir'),
        ),
      ).toBe(true);
    });

    it('HF-5: Katılımcı Profili Filtresi - Sadece personel kabul eden kuruma öğrenci gönderilememeli', async () => {
      // Bavaria Digital Manufacturing yalnızca personel kabul eder (hasVetLearner: false)
      const query: MatchHostsDto = {
        projectType: 'KA121',
        targetCountries: ['DE'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 3,
        ageGroup: '18_plus',
      };

      const result = await service.matchHosts(query);
      const bavariaDq = result.disqualified.find((d) => d.hostId === 'host-de-bavaria-digital');
      expect(bavariaDq).toBeDefined();
      expect(
        bavariaDq?.disqualificationReasons.some((r) =>
          r.includes('öğrencisi (stajyer) kabul etmemektedir') ||
          r.includes('Faaliyet türü uyuşmazlığı'),
        ),
      ).toBe(true);
    });

    it('HF-6: Özel İhtiyaçlar (Erişilebilirlik) Filtresi - Tekerlekli sandalye erişimi olmayan kurumlar elenmeli', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
        specialNeeds: {
          wheelchairAccessible: true,
        },
      };

      const result = await service.matchHosts(query);
      result.matches.forEach((m) => {
        expect(m.passedFilters).toContain('special_needs');
      });

      const wheelchairDq = result.disqualified.filter((d) =>
        d.disqualificationReasons.some((r) => r.includes('tekerlekli sandalye')),
      );
      expect(wheelchairDq.length).toBeGreaterThan(0);
    });
  });

  describe('İki Kademeli Bağımsız Puanlama (Two-Tier Scoring)', () => {
    it('Zorunlu konaklama ve yemek seçildiğinde bu hizmetleri sunmayan Rotterdam elenmelidir', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA121',
        targetCountries: ['NL'],
        mobilityGoal: 'VET_LONG_TERM_PRO',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
        vetField: 'logistics_transport',
        logisticsRequired: {
          accommodation: true,
          meals: true,
          transfers: true,
        },
      };

      const result = await service.matchHosts(query);
      const rotterdamEligible = result.matches.find((m) => m.countryCode === 'NL');
      const rotterdamDisqualified = result.disqualified.find((m) => m.countryCode === 'NL');

      expect(rotterdamEligible).toBeUndefined();
      expect(rotterdamDisqualified).toBeDefined();
      expect(rotterdamDisqualified?.disqualificationReasons).toContain(
        'Zorunlu konaklama şartı karşılanmıyor: Ev sahibi konaklama hizmeti sunmamaktadır.',
      );
    });

    it('Eğitim Kalitesi Skoru ve Lojistik Skoru birbirinden bağımsız hesaplanmalıdır', async () => {
      // Leipzig: Hem eğitim hem de lojistik desteği olan kurum
      const query: MatchHostsDto = {
        projectType: 'KA121',
        targetCountries: ['DE'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
        vetField: 'software_dev',
        logisticsRequired: {
          accommodation: true,
          meals: true,
          transfers: true,
        },
      };

      const result = await service.matchHosts(query);
      const leipzig = result.matches.find((m) => m.countryCode === 'DE');
      expect(leipzig).toBeDefined();

      if (leipzig) {
        expect(leipzig.educationScore).toBeGreaterThanOrEqual(75);
        expect(leipzig.logisticsScore).toBeGreaterThanOrEqual(75);
      }
    });

    it('Lojistik talep edilmediğinde birleşik skor doğrudan Eğitim Kalitesi Skoruna eşit olmalıdır', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['DE'],
        mobilityGoal: 'JOB_SHADOWING',
        participantType: 'teacher',
        participantCount: 2,
        ageGroup: '18_plus',
        // logisticsRequired belirtilmedi
      };

      const result = await service.matchHosts(query);
      result.matches.forEach((m) => {
        expect(m.compositeScore).toBe(m.educationScore);
      });
    });

    it('Eşleşen kurumlar birleşik skora göre azalan sırada (en yüksekten en düşüğe) sıralanmalıdır', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: 'under_18',
        vetField: 'software_dev',
      };

      const result = await service.matchHosts(query);
      expect(result.matches.length).toBeGreaterThan(1);

      for (let i = 0; i < result.matches.length - 1; i++) {
        expect(result.matches[i].compositeScore).toBeGreaterThanOrEqual(
          result.matches[i + 1].compositeScore,
        );
      }
    });
  });

  describe('7 Kriterli Şeffaf Eşleştirme & Uyuşmazlık Tanılaması (PKG-IMP-03)', () => {
    it('her eşleşen ve elenen aday için 7 kriterli detaylı teşhis nesnesi (sevenCriteria) üretilmeli', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['DE'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 6,
        durationDays: 14,
        ageGroup: 'under_18',
        logisticsRequired: {
          accommodation: true,
          meals: true,
          transfers: false,
        },
      };

      const result = await service.matchHosts(query);
      expect(result.matches.length).toBeGreaterThan(0);

      const topCandidate = result.matches[0];
      expect(topCandidate.sevenCriteria).toBeDefined();
      expect(topCandidate.sevenCriteria?.criteria.length).toBe(7);

      const criteriaKeys = topCandidate.sevenCriteria?.criteria.map((c) => c.key);
      expect(criteriaKeys).toEqual(
        expect.arrayContaining([
          'country',
          'activityType',
          'targetGroup',
          'dates',
          'duration',
          'capacity',
          'logistics',
        ]),
      );

      // Toplam ağırlık 100 olmalı
      const totalWeight = topCandidate.sevenCriteria?.criteria.reduce((s, c) => s + c.weightPercent, 0);
      expect(totalWeight).toBe(100);
    });

    it('evaluateCriteria API metodu tekil veya tüm ev sahipleri için 7 kriter tanılama sonucunu döndürmeli', async () => {
      const evalDto = {
        criteria: {
          projectType: 'KA122' as const,
          targetCountries: ['ES'],
          mobilityGoal: 'VET_SHORT_TERM' as const,
          participantType: 'student' as const,
          participantCount: 8,
          durationDays: 14,
          ageGroup: 'under_18' as const,
        },
      };

      const evalResponse = await service.evaluateCriteria(evalDto, 'test-eval');
      expect(evalResponse.totalEvaluated).toBeGreaterThan(0);
      expect(evalResponse.results.length).toBe(evalResponse.totalEvaluated);

      const esHost = evalResponse.results.find((r) => r.countryCode === 'ES');
      expect(esHost).toBeDefined();
      expect(esHost?.diagnostics.criteria.length).toBe(7);

      const countryCrit = esHost?.diagnostics.criteria.find((c) => c.key === 'country');
      expect(countryCrit?.status).toBe('MATCH');

      // Almanya'daki kurum için Hedef Ülke MISMATCH olmalı
      const deHost = evalResponse.results.find((r) => r.countryCode === 'DE');
      if (deHost) {
        const deCountryCrit = deHost.diagnostics.criteria.find((c) => c.key === 'country');
        expect(deCountryCrit?.status).toBe('MISMATCH');
        expect(deHost.diagnostics.primaryBlockersTr.length).toBeGreaterThan(0);
        expect(deHost.diagnostics.actionableRecommendationsTr.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Çift Yönlü Rotalar ve 5 Sektör Eşleştirme (PKG-EXP-04)', () => {
    it('BIDIR-1: Almanya gönderen okulu için Türkiye ev sahibi kurumu eşleşmeli ve üst sırada yer almalı', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        sendingCountryCode: 'DE',
        targetCountries: ['TR'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: 'under_18',
        targetSector: 'VET',
        actionCode: 'KA122-VET',
      };

      const result = await service.matchHosts(query);
      expect(result.eligibleCount).toBeGreaterThan(0);
      expect(result.matches[0].countryCode).toBe('TR');
      expect(result.matches[0].isEligible).toBe(true);
    });

    it('BIDIR-2: Gönderen ve ev sahibi ülke aynıysa KA122-VET için elenmeli, KA154-YOU için geçmeli', async () => {
      const blockedSameCountry: MatchHostsDto = {
        projectType: 'KA122',
        sendingCountryCode: 'TR',
        targetCountries: ['TR'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
        actionCode: 'KA122-VET',
      };

      const blockedResult = await service.matchHosts(blockedSameCountry);
      expect(blockedResult.eligibleCount).toBe(0);
      const trBlocked = blockedResult.disqualified.find((d) => d.countryCode === 'TR');
      expect(trBlocked?.disqualificationReasons.some((r) => r.includes('Çift yönlü rota uyuşmazlığı'))).toBe(true);

      const allowedNational: MatchHostsDto = {
        projectType: 'KA122',
        sendingCountryCode: 'TR',
        targetCountries: ['TR'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
        targetSector: 'VET',
        actionCode: 'KA154-YOU',
      };

      const nationalResult = await service.matchHosts(allowedNational);
      expect(nationalResult.eligibleCount).toBeGreaterThan(0);
      expect(nationalResult.matches.some((m) => m.countryCode === 'TR')).toBe(true);
    });

    it('SECTOR-1: SCH veya ADU sektörü seçildiğinde yalnızca ilgili sektörü destekleyen kurumlar eşleşmeli', async () => {
      const query: MatchHostsDto = {
        projectType: 'KA122',
        targetCountries: ['ANY'],
        mobilityGoal: 'JOB_SHADOWING',
        participantType: 'teacher',
        participantCount: 2,
        ageGroup: '18_plus',
        targetSector: 'SCH',
      };

      const result = await service.matchHosts(query);
      expect(result.eligibleCount).toBeGreaterThan(0);
      result.matches.forEach((m) => {
        expect(m.supportedSectors).toContain('SCH');
      });

      const sectorDq = result.disqualified.filter((d) =>
        d.disqualificationReasons.some((r) => r.includes('Sektör uyuşmazlığı')),
      );
      expect(sectorDq.length).toBeGreaterThan(0);
    });

    it('BIDIR-3: AB -> AB rotasında (DE -> ES/NL) yalnızca hedef AB ülkeleri eşleşmeli ve gönderen ülke (DE) elenmeli', async () => {
      const targetedEuQuery: MatchHostsDto = {
        projectType: 'KA122',
        sendingCountryCode: 'DE',
        targetCountries: ['ES', 'NL'],
        mobilityGoal: 'VET_SHORT_TERM',
        participantType: 'student',
        participantCount: 4,
        ageGroup: '18_plus',
        targetSector: 'VET',
        actionCode: 'KA122-VET',
      };

      const targetedResult = await service.matchHosts(targetedEuQuery);
      expect(targetedResult.eligibleCount).toBeGreaterThan(0);
      targetedResult.matches.forEach((m) => {
        expect(['ES', 'NL']).toContain(m.countryCode);
        expect(m.countryCode).not.toBe('DE');
        expect(m.isEligible).toBe(true);
      });

      // ANY seçildiğinde bile gönderen ülke (DE) aynı-ülke kuralıyla elenmeli
      const anyEuQuery: MatchHostsDto = {
        projectType: 'KA122',
        sendingCountryCode: 'DE',
        targetCountries: ['ANY'],
        mobilityGoal: 'JOB_SHADOWING',
        participantType: 'teacher',
        participantCount: 2,
        ageGroup: '18_plus',
        targetSector: 'VET',
        actionCode: 'KA122-VET',
      };

      const anyResult = await service.matchHosts(anyEuQuery);
      expect(anyResult.eligibleCount).toBeGreaterThan(0);
      expect(anyResult.matches.every((m) => m.countryCode !== 'DE')).toBe(true);
      const deSameCountryDq = anyResult.disqualified.filter(
        (d) =>
          d.countryCode === 'DE' &&
          d.disqualificationReasons.some((r) => r.includes('Çift yönlü rota uyuşmazlığı')),
      );
      expect(deSameCountryDq.length).toBeGreaterThan(0);
    });

    it('SECTOR-2: ADU, YOU ve HED sektörleri için yalnızca ilgili sektörü destekleyen ev sahipleri eşleşmeli', async () => {
      const registerFixture = async (params: {
        name: string;
        oid: string;
        countryCode: string;
        city: string;
        email: string;
        supportedSectors: Array<'ADU' | 'YOU' | 'HED'>;
        supportedActions: Array<'KA122-ADU' | 'KA152-YOU' | 'KA131-HED'>;
      }) => {
        const created = await service.register(
          {
            name: params.name,
            organisationType: 'Training centre',
            countryCode: params.countryCode,
            city: params.city,
            registeredAddress: `Test Campus Street 10, ${params.city}`,
            yearEstablished: 2019,
            oid: params.oid,
            websiteUrl: 'https://test-org.example.org',
            generalEmail: params.email,
            telephone: '+49 30 9000001',
            primarySector: 'education',
            contactPerson: 'Test Coordinator',
            contactTitle: 'Project Coordinator',
            contactEmail: params.email,
            consentPublicDisplay: true,
            maxLearnersPerTerm: 12,
            totalAnnualCapacity: 40,
            activities: ['JOB_SHADOWING', 'VET_SHORT_TERM'],
            acceptsUnder18: true,
            supportedSectors: params.supportedSectors,
            supportedActions: params.supportedActions,
            capabilities: ['HOSTING', 'PARTNER'],
          },
          'test-sector-fixture',
        );
        await service.updatePortfolio(
          created.id,
          {
            supportedSectors: params.supportedSectors,
            supportedActions: params.supportedActions,
            capabilities: ['HOSTING', 'PARTNER'],
          },
          'test-sector-fixture-update',
        );
        return created;
      };

      const aduHost = await registerFixture({
        name: 'Test Adult Learning Centre',
        oid: 'E10810001',
        countryCode: 'NL',
        city: 'Utrecht',
        email: 'adu@test-org.example.org',
        supportedSectors: ['ADU'],
        supportedActions: ['KA122-ADU'],
      });
      const youHost = await registerFixture({
        name: 'Test Youth Mobility Hub',
        oid: 'E10810002',
        countryCode: 'ES',
        city: 'Bilbao',
        email: 'you@test-org.example.org',
        supportedSectors: ['YOU'],
        supportedActions: ['KA152-YOU'],
      });
      const hedHost = await registerFixture({
        name: 'Test Higher Education Research Lab',
        oid: 'E10810003',
        countryCode: 'IT',
        city: 'Turin',
        email: 'hed@test-org.example.org',
        supportedSectors: ['HED'],
        supportedActions: ['KA131-HED'],
      });

      const sectorCases: Array<{
        sector: 'ADU' | 'YOU' | 'HED';
        actionCode: 'KA122-ADU' | 'KA152-YOU' | 'KA131-HED';
        expectedHostId: string;
      }> = [
        { sector: 'ADU', actionCode: 'KA122-ADU', expectedHostId: aduHost.id },
        { sector: 'YOU', actionCode: 'KA152-YOU', expectedHostId: youHost.id },
        { sector: 'HED', actionCode: 'KA131-HED', expectedHostId: hedHost.id },
      ];

      for (const testCase of sectorCases) {
        const res = await service.matchHosts({
          projectType: 'KA122',
          sendingCountryCode: 'TR',
          targetCountries: ['ANY'],
          mobilityGoal: 'JOB_SHADOWING',
          participantType: 'teacher',
          participantCount: 2,
          ageGroup: '18_plus',
          targetSector: testCase.sector,
          actionCode: testCase.actionCode,
        });

        expect(res.eligibleCount).toBeGreaterThan(0);
        expect(res.matches.some((m) => m.hostId === testCase.expectedHostId)).toBe(true);
        res.matches.forEach((m) => {
          expect(m.supportedSectors).toContain(testCase.sector);
        });

        const sectorDisqualified = res.disqualified.filter((d) =>
          d.disqualificationReasons.some((r) => r.includes('Sektör uyuşmazlığı')),
        );
        expect(sectorDisqualified.length).toBeGreaterThan(0);
      }
    });

    it('EVAL-ELIGIBILITY: evaluateCriteria 11 eylem karar motoru çıktısını (KA121, KA131, KA152, KA154) doğru döndürmeli', async () => {
      // 1. Akreditasyonsuz KA121-VET -> bloke + KA122-VET önerisi
      const ka121Eval = await service.evaluateCriteria(
        {
          criteria: {
            projectType: 'KA121',
            sendingCountryCode: 'TR',
            targetCountries: ['DE'],
            mobilityGoal: 'VET_SHORT_TERM',
            participantType: 'student',
            participantCount: 8,
            durationDays: 14,
            ageGroup: '18_plus',
            targetSector: 'VET',
            actionCode: 'KA121-VET',
          },
          eligibilityInput: {
            actionCode: 'KA121-VET',
            sectorCode: 'VET',
            sendingCountryCode: 'TR',
            receivingCountryCode: 'DE',
            accreditationStatus: 'NO',
            durationDays: 14,
            participantCount: 8,
          },
        },
        'test-eval-ka121',
      );
      expect(ka121Eval.eligibilityDecision).toBeDefined();
      expect(ka121Eval.eligibilityDecision?.isEligible).toBe(false);
      expect(ka121Eval.eligibilityDecision?.status).toBe('BLOCKED');
      expect(
        ka121Eval.eligibilityDecision?.blockingErrors.some(
          (e) => e.code === 'KA121_ACCREDITATION_REQUIRED',
        ),
      ).toBe(true);
      expect(
        ka121Eval.eligibilityDecision?.recommendedActions.some(
          (r) => r.actionCode === 'KA122-VET',
        ),
      ).toBe(true);

      // 2. ECHE olmadan KA131-HED -> bloke + OLA belgesi zorunlu
      const ka131Eval = await service.evaluateCriteria(
        {
          criteria: {
            projectType: 'KA122',
            sendingCountryCode: 'TR',
            targetCountries: ['DE'],
            mobilityGoal: 'VET_SHORT_TERM',
            participantType: 'student',
            participantCount: 4,
            ageGroup: '18_plus',
            targetSector: 'HED',
            actionCode: 'KA131-HED',
          },
          eligibilityInput: {
            actionCode: 'KA131-HED',
            sectorCode: 'HED',
            sendingCountryCode: 'TR',
            receivingCountryCode: 'DE',
            hasEche: false,
            ka131TraineeshipMode: 'LONG_TERM_SMP',
            durationMonths: 3,
          },
        },
        'test-eval-ka131',
      );
      expect(ka131Eval.eligibilityDecision?.isEligible).toBe(false);
      expect(
        ka131Eval.eligibilityDecision?.blockingErrors.some(
          (e) => e.code === 'KA131_ECHE_REQUIRED',
        ),
      ).toBe(true);
      expect(
        ka131Eval.eligibilityDecision?.requiredDocuments.some(
          (d) => d.docKey === 'HED_OLA_TRAINEESHIP',
        ),
      ).toBe(true);

      // 3. 18 yaş altı grup lideriyle KA152-YOU -> bloke
      const ka152Eval = await service.evaluateCriteria(
        {
          criteria: {
            projectType: 'KA122',
            sendingCountryCode: 'TR',
            targetCountries: ['ES'],
            mobilityGoal: 'VET_SHORT_TERM',
            participantType: 'student',
            participantCount: 20,
            durationDays: 7,
            ageGroup: 'under_18',
            targetSector: 'YOU',
            actionCode: 'KA152-YOU',
          },
          eligibilityInput: {
            actionCode: 'KA152-YOU',
            sectorCode: 'YOU',
            sendingCountryCode: 'TR',
            receivingCountryCode: 'ES',
            durationDays: 7,
            participantCount: 20,
            minParticipantAge: 16,
            maxParticipantAge: 22,
            groupLeaderAge: 17,
          },
        },
        'test-eval-ka152',
      );
      expect(ka152Eval.eligibilityDecision?.isEligible).toBe(false);
      expect(
        ka152Eval.eligibilityDecision?.blockingErrors.some(
          (e) => e.code === 'KA152_GROUP_LEADER_UNDER_18',
        ),
      ).toBe(true);

      // 4. Ulusal KA154-YOU (TR -> TR) -> geçerli ve NATIONAL yönünde
      const ka154Eval = await service.evaluateCriteria(
        {
          criteria: {
            projectType: 'KA122',
            sendingCountryCode: 'TR',
            targetCountries: ['TR'],
            mobilityGoal: 'VET_SHORT_TERM',
            participantType: 'student',
            participantCount: 25,
            ageGroup: '18_plus',
            targetSector: 'YOU',
            actionCode: 'KA154-YOU',
          },
          eligibilityInput: {
            actionCode: 'KA154-YOU',
            sectorCode: 'YOU',
            sendingCountryCode: 'TR',
            receivingCountryCode: 'TR',
            ka154Scope: 'NATIONAL',
            durationMonths: 12,
            participantCount: 25,
          },
        },
        'test-eval-ka154',
      );
      expect(ka154Eval.eligibilityDecision?.isEligible).toBe(true);
      expect(ka154Eval.eligibilityDecision?.mobilityDirection).toBe('NATIONAL');
    });
  });
});
