/**
 * Erasmus+ KA121 & KA122 Başvuru Taslağı Test & Demo Veri Setleri
 * Gerçekçi okul profilleri ve Erasmus+ öncelikleri doğrultusunda 3 farklı senaryo içerir.
 */

import {
  ADU_LOCAL_DISSEMINATION_CHANNELS,
  ADU_PRIORITY_TOPIC_OPTIONS,
  ApplicationDraftState,
  DEFAULT_KA122_ADU_DISSEMINATION,
  DEFAULT_KA122_ADU_LEARNER_INCLUSION,
  DEFAULT_KA122_ADU_ORG_PROFILE,
  DEFAULT_KA122_SCH_ORG_PROFILE,
  DEFAULT_KA122_SCH_PUPIL_SAFETY,
  DraftActionCode,
  Ka121SectorCode,
  SCH_PRIORITY_TOPIC_OPTIONS,
} from './application-draft-schema';
import { ParticipantType, MobilityGoal, HostType } from '@mobility-nexus/types';

export interface DraftDemoPreset {
  id: string;
  isDemoTemplate?: boolean;
  name: string;
  nameEn?: string;
  shortDesc: string;
  shortDescEn?: string;
  badge: string;
  badgeEn?: string;
  formType: 'KA121' | 'KA122';
  sectorCode?: Ka121SectorCode;
  actionCode?: DraftActionCode;
  color: string;
  schoolProfile: {
    schoolName: string;
    city: string;
    accredited: 'yes' | 'no' | 'unknown';
    oid: string;
    erasmusPlan: string;
    institutionNeed: string;
  };
  participantProfile: {
    participantType: ParticipantType;
    mobilityGoal: MobilityGoal;
    participantName: string;
    language: number;
    targetCountries: string[];
    startDate: string;
    endDate: string;
    participantCount: number;
    accompanyingPersonsCount: number;
    ageGroup: 'under_18' | '18_plus' | 'mixed';
  };
  escoIsced: {
    vetField: string;
    iscedCode: string;
    iscedName: string;
    escoTerm: string;
    iscoCode: string;
    escoUri: string;
    skills: string;
  };
  hostMatching: {
    hostName: string;
    hostCountry: string;
    hostType: HostType;
  };
  draftData: ApplicationDraftState;
}

export const DRAFT_DEMO_PRESETS: DraftDemoPreset[] = [
  // =========================================================================
  // DEMO 1: Kapadokya MTAL (KA121 Akredite - Bilişim & Siber Güvenlik)
  // =========================================================================
  {
    id: 'kapadokya-ka121',
    name: 'Kapadokya MTAL',
    shortDesc: 'Bilişim & Siber Güvenlik (KA121 Akredite)',
    shortDescEn: 'ICT & Cybersecurity (KA121 Accredited)',
    badge: 'KA121 Akredite',
    badgeEn: 'KA121 Accredited',
    formType: 'KA121',
    color: 'blue',
    schoolProfile: {
      schoolName: 'Kapadokya Mesleki ve Teknik Anadolu Lisesi',
      city: 'Nevşehir',
      accredited: 'yes',
      oid: 'E10999001',
      erasmusPlan: 'Bilişim ve ağ teknolojileri alanında öğrencilerin Avrupa standartlarında siber güvenlik ve bulut mimarisi yetkinliklerini artırmak.',
      institutionNeed: 'Okulumuz siber güvenlik dalı öğrencilerinin sanal tehdit simülasyonları ve kurumsal veri güvenliği alanında Avrupa işletmelerinde pratik staj ihtiyacı.',
    },
    participantProfile: {
      participantType: 'student',
      mobilityGoal: 'VET_SHORT_TERM',
      participantName: 'Siber Güvenlik Öğrenci Grubu',
      language: 75,
      targetCountries: ['DE'],
      startDate: '2026-10-12',
      endDate: '2026-10-25',
      participantCount: 6,
      accompanyingPersonsCount: 1,
      ageGroup: 'under_18',
    },
    escoIsced: {
      vetField: 'Information & Communication Technologies (ICT)',
      iscedCode: '0613',
      iscedName: 'Software and applications development and analysis',
      escoTerm: 'cyber security specialist / network security technician',
      iscoCode: '2529',
      escoUri: 'http://data.europa.eu/esco/occupation/2529',
      skills: 'Sızma testi; güvenlik duvarı konfigürasyonu; ağ izleme; şifreleme; tehdit analizi',
    },
    hostMatching: {
      hostName: 'Leipzig Vocational Training Center (BSZ 7)',
      hostCountry: 'DE',
      hostType: 'VET school',
    },
    draftData: {
      formType: 'KA121',
      lastUpdated: new Date().toISOString(),
      isDraftCompleted: true,
      context: {
        formType: 'KA121',
        applicantName: 'Kapadokya Mesleki ve Teknik Anadolu Lisesi',
        applicantOid: 'E10999001',
        applicantCity: 'Nevşehir',
        projectTitle: 'Kapadokya MTAL Siber Güvenlik Hibe Talebi',
        projectAcronym: 'CYBER-KAP-26',
        projectTitleEn: 'Cyber Security VET Mobility Request',
        projectStartDate: '2026-10-01',
        projectDurationMonths: 12,
        applicationLanguage: 'tr',
        accreditationCode: '2021-1-TR01-KA120-VET-000012',
        pastKa122Count: 0,
      },
      orgProfile: {
        mainActivityType: 'VET_SCHOOL',
        vetProgramTypes: ['Anadolu Meslek Programı (AMP)', 'Anadolu Teknik Programı (ATP)'],
        learnerProfileSummary: '16-18 yaş bilişim ve ağ teknolojileri öğrencileri',
        hasFewerOpportunitiesLearners: true,
        fewerOpportunitiesPercentage: 20,
        yearsOfVetExperience: 18,
        totalVetLearnersCount: 680,
        teachingStaffCount: 52,
        nonTeachingStaffCount: 11,
        hasSupportingOrg: false,
        supportingOrgTasks: [],
      },
      needs: [
        {
          id: 'need-k1',
          title: 'Siber güvenlik laboratuvarında kurumsal ağ savunması pratik eksikliği',
          evidence: 'Bilişim sektörü istişare toplantısı tutanakları ve mezun izleme anketi',
          targetGroup: '11. sınıf siber güvenlik dalı öğrencileri ve meslek öğretmenleri',
        },
      ],
      objectives: [
        {
          id: 'obj-k1',
          needIdRef: 'need-k1',
          title: '6 öğrencinin Avrupa standartlarında siber tehdit ve güvenlik analizi becerisi kazanması',
          targetIndicator: 'Europass Hareketlilik Belgesi ve pratik sınav puanı (en az 80/100)',
          measurementTool: 'Ev sahibi işletme mentoru değerlendirme formu ve beceri listesi',
        },
      ],
      activityDetails: {
        activityType: 'VET_SHORT_TERM',
        activityGoalSummary: 'Almanya Leipzig şehrinde 14 günlük kurumsal ağ ve siber güvenlik işletme stajı',
        targetCountries: ['DE'],
        hostKnown: true,
        hostName: 'Leipzig Vocational Training Center (BSZ 7)',
        hostCountry: 'DE',
        totalParticipants: 6,
        standardDurationDays: 14,
        allSameDuration: true,
        durationGroups: [],
        includeTravelDays: true,
        travelDaysPerPerson: 2,
        greenTravelParticipantsCount: 2,
        mainTravelMode: 'FLIGHT',
        accompanyingRequired: true,
        accompanyingCount: 1,
        accompanyingDays: 14,
        accompanyingReason: 'UNDERAGE',
        accompanyingFullDuration: true,
        hasBlendedMobility: true,
        blendedParticipantsCount: 6,
        blendedVirtualActivities: 'Hareketlilik öncesi 2 haftalık çevrim içi OLS dil ve sanal laboratuvar hazırlığı',
        hasInclusionSupport: true,
        inclusionCount: 2,
        inclusionCategories: ['Ekonomik Engeller (Düşük gelir, burs ihtiyacı)'],
        inclusionSupportType: 'UNIT_COST',
        inclusionReasonNotes: 'Aile gelir düzeyi asgari ücret altında olan 2 öğrencimiz için ek bireysel destek',
        hasExceptionalCosts: false,
        hasPreparatoryVisit: false,
        hasCourseFees: false,
        linguisticSupportMode: 'OLS',
      },
      qualityTeam: {
        inclusionApproach: 'Tüm bilişim öğrencilerine açık şeffaf puanlama ve burslu öğrencilere pozitif ayrımcılık.',
        greenPractices: 'Seyahat planlamasında karbon salınımı bilinci, dijital dökümantasyon ve tren kullanımı teşviki.',
        digitalToolsUsage: 'Europass portali, eTwinning ve Erasmus+ sanal öğrenme platformları aktif kullanılacaktır.',
        democraticParticipation: 'Öğrenciler proje hazırlık komisyonunda yer alacak, AB gençlik politikaları tartışılacaktır.',
        legalRepresentativeName: 'Ahmet Yılmaz',
        legalRepresentativeRole: 'Okul Müdürü',
        legalRepresentativeEmail: 'mudur@kapadokyateknik.k12.tr',
        coordinatorName: 'Mehmet Akif Şen',
        coordinatorRole: 'Bilişim Alan Şefi / Proje Koordinatörü',
        coordinatorEmail: 'proje@kapadokyateknik.k12.tr',
        selectionCriteriaSummary: 'Mesleki yeterlilik (%35), İngilizce seviyesi (%25), Akademik başarı (%20), Mülakat (%20)',
        preparationPlanSummary: '24 saat mesleki teknik İngilizce, 8 saat Almanya kültürel uyum ve iş güvenliği semineri',
        recognitionMethod: 'EUROPASS_MOBILITY',
        monitoringMentorshipPlan: 'Ev sahibi kurum mentoruyla günlük kontrol, refakatçi öğretmenle haftalık ara rapor',
        emergencyCrisisProtocol: '24 saat acil çağrı hattı, tam kapsamlı yurtdışı sağlık ve seyahat sigortası, konsolosluk kaydı',
        institutionalIntegrationPlan: 'Hareketlilikte öğrenilen güvenlik senaryolarının okul bilişim atölyesi ders müfredatına aktarımı',
        internalDissemination: 'Okul konferans salonunda Erasmus Günleri sunumu ve okul web sitesinde deneyim bülteni',
        externalDissemination: 'Nevşehir İl MEM ve yerel sanayi odası temsilcilerine yönelik proje çıktıları çalıştayı',
        euVisibilityMeasures: 'Okul giriş panosu, proje tişörtleri, sertifikalar ve sosyal medyada AB bayrağı ve Erasmus logosu',
        priorityTopics: ['Mesleki Eğitimde Dijital Beceriler ve Endüstri 4.0', 'Kapsayıcılık, Çeşitlilik ve Fırsat Eşitliği'],
      },
      declarations: {
        confirmAccreditationOrPlan: true,
        confirmAbsorptionCapacity: true,
        confirmErasmusQualityStandards: true,
        confirmNoConflictOfInterest: true,
        confirmNoDoubleFunding: true,
        confirmDeclarationOnHonour: true,
      },
    },
  },

  // =========================================================================
  // DEMO 2: Seyrek MTAL (KA122 - Endüstriyel Otomasyon & PLC Robotik)
  // =========================================================================
  {
    id: 'seyrek-ka122',
    name: 'Seyrek MTAL',
    shortDesc: 'Endüstriyel Otomasyon & Robotik (KA122)',
    shortDescEn: 'Industrial Automation & Robotics (KA122)',
    badge: 'KA122 Standart',
    badgeEn: 'KA122 Standard',
    formType: 'KA122',
    color: 'emerald',
    schoolProfile: {
      schoolName: 'Seyrek Mesleki ve Teknik Anadolu Lisesi',
      city: 'İzmir',
      accredited: 'no',
      oid: 'E10999002',
      erasmusPlan: 'Endüstriyel otomasyon ve mekatronik öğrencilerinin Endüstri 4.0 PLC ve robot kolu programlama pratik becerilerini geliştirmek.',
      institutionNeed: 'Okulumuzda kurulan yeni otomasyon atölyesinde Avrupa standartlarında pratik işletme stajı ve sensör teknolojileri deneyimi eksikliği bulunmaktadır.',
    },
    participantProfile: {
      participantType: 'student',
      mobilityGoal: 'VET_SHORT_TERM',
      participantName: 'Otomasyon ve Mekatronik Öğrenci Grubu',
      language: 70,
      targetCountries: ['DE'],
      startDate: '2026-11-02',
      endDate: '2026-11-22',
      participantCount: 4,
      accompanyingPersonsCount: 1,
      ageGroup: 'under_18',
    },
    escoIsced: {
      vetField: 'Industrial Automation & Mechatronics',
      iscedCode: '0714',
      iscedName: 'Electronics and automation',
      escoTerm: 'automation technician / industrial robot programmer',
      iscoCode: '3115',
      escoUri: 'http://data.europa.eu/esco/occupation/3115',
      skills: 'PLC programlama; Siemens TIA Portal; endüstriyel robot kalibrasyonu; pnömatik kontrol; sensör entegrasyonu',
    },
    hostMatching: {
      hostName: 'Berlin VET Training Solutions GmbH',
      hostCountry: 'DE',
      hostType: 'Company / SME',
    },
    draftData: {
      formType: 'KA122',
      lastUpdated: new Date().toISOString(),
      isDraftCompleted: true,
      context: {
        formType: 'KA122',
        applicantName: 'Seyrek Mesleki ve Teknik Anadolu Lisesi',
        applicantOid: 'E10999002',
        applicantCity: 'İzmir',
        projectTitle: 'Mesleki Eğitimde Endüstri 4.0 ve Akıllı Otomasyon Uygulamaları',
        projectAcronym: 'AUTO-VET-26',
        projectTitleEn: 'Industry 4.0 and Smart Automation in VET',
        projectStartDate: '2026-10-01',
        projectDurationMonths: 12,
        applicationLanguage: 'tr',
        pastKa122Count: 0,
        accreditationCode: '',
      },
      orgProfile: {
        mainActivityType: 'VET_SCHOOL',
        vetProgramTypes: ['Anadolu Meslek Programı (AMP)', 'Anadolu Teknik Programı (ATP)'],
        learnerProfileSummary: '15-18 yaş endüstriyel otomasyon ve mekatronik dalı öğrencileri',
        hasFewerOpportunitiesLearners: true,
        fewerOpportunitiesPercentage: 15,
        yearsOfVetExperience: 14,
        totalVetLearnersCount: 520,
        teachingStaffCount: 42,
        nonTeachingStaffCount: 9,
        hasSupportingOrg: false,
        supportingOrgTasks: [],
      },
      needs: [
        {
          id: 'need-s1',
          title: 'Yeni nesil PLC programlama ve endüstriyel robot hücresi pratik staj eksikliği',
          evidence: 'İzmir Menemen Plastik İhtisas OSB sanayici anket sonuçları ve zümre raporu',
          targetGroup: '11. sınıf mekatronik öğrencileri ve 3 atölye teknik öğretmeni',
        },
      ],
      objectives: [
        {
          id: 'obj-s1',
          needIdRef: 'need-s1',
          title: '4 öğrencinin Siemens TIA Portal ve robotik montaj hattında 21 günlük sertifikalı staj yapması',
          targetIndicator: 'Europass Hareketlilik Belgesi ve pratik otomasyon sınavı başarı puanı',
          measurementTool: 'İşletme mentoru değerlendirme çizelgesi ve öğrenci staj günlüğü',
        },
      ],
      activityDetails: {
        activityType: 'VET_SHORT_TERM',
        activityGoalSummary: 'Almanya Berlin şehrinde 21 günlük ileri seviye PLC ve robot kolu programlama işletme stajı',
        targetCountries: ['DE'],
        hostKnown: true,
        hostName: 'Berlin VET Training Solutions GmbH',
        hostCountry: 'DE',
        totalParticipants: 4,
        standardDurationDays: 21,
        allSameDuration: true,
        durationGroups: [],
        includeTravelDays: true,
        travelDaysPerPerson: 2,
        greenTravelParticipantsCount: 0,
        mainTravelMode: 'FLIGHT',
        accompanyingRequired: true,
        accompanyingCount: 1,
        accompanyingDays: 21,
        accompanyingReason: 'UNDERAGE',
        accompanyingFullDuration: true,
        hasBlendedMobility: false,
        hasInclusionSupport: true,
        inclusionCount: 1,
        inclusionCategories: ['Ekonomik Engeller (Düşük gelir, burs ihtiyacı)'],
        inclusionSupportType: 'UNIT_COST',
        inclusionReasonNotes: 'Dezavantajlı aile ortamından gelen 1 başarılı öğrenci için içerme desteği',
        hasExceptionalCosts: false,
        hasPreparatoryVisit: false,
        hasCourseFees: false,
        linguisticSupportMode: 'OLS',
      },
      qualityTeam: {
        inclusionApproach: 'Sosyoekonomik güçlük yaşayan yetenekli öğrencilere fırsat tanıyan objektif puanlama sistemi.',
        greenPractices: 'Kağıtsız çalışma, işletmede enerji verimliliği prensiplerine uyum ve atık ayrıştırma.',
        digitalToolsUsage: 'Çevrim içi proje yönetim platformları, Europass ve dijital öğrenme sözleşmeleri (Learning Agreement).',
        democraticParticipation: 'Katılımcıların çalışma hayatındaki hakları ve Avrupa iş hukuku ilkeleri konusunda bilinçlendirilmesi.',
        legalRepresentativeName: 'Ali Kaya',
        legalRepresentativeRole: 'Okul Müdürü',
        legalRepresentativeEmail: 'ali.kaya@seyrekteknik.k12.tr',
        coordinatorName: 'Merve Demir',
        coordinatorRole: 'Elektrik-Elektronik Öğretmeni / Proje Koordinatörü',
        coordinatorEmail: 'merve.demir@seyrekteknik.k12.tr',
        selectionCriteriaSummary: 'Meslek dersleri not ortalaması (%35), Pratik atölye performansı (%25), Dil testi (%20), Mülakat (%20)',
        preparationPlanSummary: '30 saat teknik Almanca/İngilizce, 12 saat iş sağlığı ve güvenliği eğitimi',
        recognitionMethod: 'EUROPASS_MOBILITY',
        monitoringMentorshipPlan: 'Haftalık çevrim içi veli ve okul bilgilendirme oturumu, refakatçi öğretmen eşliğinde günlük fabrika viziti',
        emergencyCrisisProtocol: 'Yurtdışı seyahat sağlık poliçesi, 24 saat erişilebilir koordinatör telefon hattı ve acil durum rehberi',
        institutionalIntegrationPlan: 'Staj çıktılarının okul PLC atölyesinde modüler ders materyali olarak diğer sınıflarla paylaşılması',
        internalDissemination: 'Okul atölye binasında proje sergisi ve tüm teknik öğretmenlere yönelik deneyim paylaşım semineri',
        externalDissemination: 'Menemen İlçe MEM ve İzmir Atatürk OSB sanayi bülteninde haber ve proje sonuç bildirisi',
        euVisibilityMeasures: 'Okul girişinde Avrupa Birliği panosu, proje sosyal medya hesabı ve sertifika töreni',
        priorityTopics: ['Mesleki Eğitimde Dijital Beceriler ve Endüstri 4.0', 'İş Temelli Öğrenme ve Okul-Sektör İşbirliği'],
      },
      declarations: {
        confirmAccreditationOrPlan: true,
        confirmAbsorptionCapacity: true,
        confirmErasmusQualityStandards: true,
        confirmNoConflictOfInterest: true,
        confirmNoDoubleFunding: true,
        confirmDeclarationOnHonour: true,
      },
    },
  },

  // =========================================================================
  // DEMO 3: İnegöl MEMP (KA122 - Yeşil Beceriler & Ahşap CNC Teknolojisi)
  // =========================================================================
  {
    id: 'inegol-ka122',
    name: 'İnegöl MEMP',
    shortDesc: 'Yeşil Dönüşüm & Ahşap CNC (KA122 Destekli)',
    shortDescEn: 'Green Transition & Wood CNC (KA122 Supported)',
    badge: 'KA122 Yeşil Seyahat',
    badgeEn: 'KA122 Green Travel',
    formType: 'KA122',
    color: 'amber',
    schoolProfile: {
      schoolName: 'İnegöl Mesleki Eğitim Merkezi (MEMP)',
      city: 'Bursa',
      accredited: 'no',
      oid: 'E10999003',
      erasmusPlan: 'Çıraklık ve kalfalık öğrencilerinin mobilya ve ahşap teknolojilerinde ekolojik üretim, sıfır atık ve CNC tasarım yetkinliklerini artırmak.',
      institutionNeed: 'Geleneksel mobilya üretiminden yeşil ve dijital üretim modellerine geçiş sürecinde kalfa adaylarımızın Avrupa ahşap sanayisindeki modern CNC ve atık geri dönüşüm tekniklerini yerinde görme ihtiyacı.',
    },
    participantProfile: {
      participantType: 'student',
      mobilityGoal: 'VET_SHORT_TERM',
      participantName: 'Ahşap Teknolojisi Çırak/Kalfa Grubu',
      language: 65,
      targetCountries: ['AT'],
      startDate: '2026-11-15',
      endDate: '2026-12-12',
      participantCount: 8,
      accompanyingPersonsCount: 2,
      ageGroup: 'under_18',
    },
    escoIsced: {
      vetField: 'Wood Technology & Sustainable Manufacturing',
      iscedCode: '0722',
      iscedName: 'Materials (wood, paper, plastic, glass)',
      escoTerm: 'CNC wood processing machine operator / sustainable furniture maker',
      iscoCode: '7523',
      escoUri: 'http://data.europa.eu/esco/occupation/7523',
      skills: '5 eksen CNC ahşap işleme; CAD/CAM modelleme; sürdürülebilir ahşap malzeme; sıfır atık kesim optimizasyonu',
    },
    hostMatching: {
      hostName: 'Vienna Green Woodcraft Academy & Workshops',
      hostCountry: 'AT',
      hostType: 'Training centre',
    },
    draftData: {
      formType: 'KA122',
      lastUpdated: new Date().toISOString(),
      isDraftCompleted: true,
      context: {
        formType: 'KA122',
        applicantName: 'İnegöl Mesleki Eğitim Merkezi (MEMP)',
        applicantOid: 'E10999003',
        applicantCity: 'Bursa',
        projectTitle: 'Mobilya ve Ahşap Sanayisinde Yeşil Dönüşüm ve Ekolojik CNC Tasarımı',
        projectAcronym: 'GREEN-WOOD-26',
        projectTitleEn: 'Green Transformation and Eco-CNC in Woodcraft',
        projectStartDate: '2026-11-01',
        projectDurationMonths: 18,
        applicationLanguage: 'tr',
        pastKa122Count: 1,
        accreditationCode: '',
      },
      orgProfile: {
        mainActivityType: 'VET_PROVIDER',
        vetProgramTypes: ['Mesleki Eğitim Merkezi Programı (MEMP - Çıraklık/Kalfalık)'],
        learnerProfileSummary: '16-20 yaş mobilya ve iç mekan tasarımı çırak ve kalfa öğrenicileri',
        hasFewerOpportunitiesLearners: true,
        fewerOpportunitiesPercentage: 35,
        yearsOfVetExperience: 22,
        totalVetLearnersCount: 850,
        teachingStaffCount: 38,
        nonTeachingStaffCount: 12,
        hasSupportingOrg: true,
        supportingOrgName: 'Avusturya-Türkiye Mesleki Eğitim Derneği',
        supportingOrgOid: 'E10988005',
        supportingOrgTasks: [
          'Seyahat, Transfer ve Lojistik Düzenlemeleri',
          'Konaklama ve Güvenli Yaşam Şartlarının Sağlanması',
          'Kültürel Oryantasyon ve Rehberlik Hizmetleri',
        ],
      },
      needs: [
        {
          id: 'need-i1',
          title: 'Ahşap işlemede talaş ve atık geri kazanımı ile 5 eksenli CNC kullanım eksikliği',
          evidence: 'İnegöl Ticaret ve Sanayi Odası Mobilya Komitesi sektörel analiz raporu',
          targetGroup: 'Mobilya ve iç mekan tasarımı alanında çıraklık eğitimi gören 8 genç kalfa',
        },
      ],
      objectives: [
        {
          id: 'obj-i1',
          needIdRef: 'need-i1',
          title: '8 çırak öğrencinin Viyana ahşap atölyelerinde 28 günlük yeşil üretim ve CNC stajı tamamlaması',
          targetIndicator: 'Europass Hareketlilik Sertifikası ve ekolojik üretim yeterlilik karnesi',
          measurementTool: 'Usta öğretici değerlendirme rubriği ve atölye sonu ürün sergisi',
        },
      ],
      activityDetails: {
        activityType: 'VET_SHORT_TERM',
        activityGoalSummary: 'Avusturya Viyana kentinde 28 günlük çevre dostu ahşap işleme ve 5 eksen CNC stajı',
        targetCountries: ['AT'],
        hostKnown: true,
        hostName: 'Vienna Green Woodcraft Academy & Workshops',
        hostCountry: 'AT',
        totalParticipants: 8,
        standardDurationDays: 28,
        allSameDuration: true,
        durationGroups: [],
        includeTravelDays: true,
        travelDaysPerPerson: 4,
        greenTravelParticipantsCount: 8,
        mainTravelMode: 'TRAIN',
        accompanyingRequired: true,
        accompanyingCount: 2,
        accompanyingDays: 28,
        accompanyingReason: 'UNDERAGE',
        accompanyingFullDuration: true,
        hasBlendedMobility: false,
        hasInclusionSupport: true,
        inclusionCount: 3,
        inclusionCategories: [
          'Ekonomik Engeller (Düşük gelir, burs ihtiyacı)',
          'Coğrafi Engeller (Kırsal veya dezavantajlı bölge)',
        ],
        inclusionSupportType: 'UNIT_COST',
        inclusionReasonNotes: 'Kırsal kesimde ikamet eden ve gelir seviyesi düşük 3 çırak için ek seyahat ve konaklama desteği',
        hasExceptionalCosts: true,
        exceptionalCostType: 'VISA_RESIDENCE',
        exceptionalCostAmountEur: 1400,
        exceptionalCostJustification: 'Avusturya vize işlem harçları, yeminli tercüme ve zorunlu yurtdışı sağlık teminatı maliyetleri',
        hasPreparatoryVisit: false,
        hasCourseFees: false,
        linguisticSupportMode: 'OLS',
      },
      qualityTeam: {
        inclusionApproach: 'Çıraklık eğitimi alan dezavantajlı gençlerin uluslararasılaşmasını önceliklendiren kapsayıcı politika.',
        greenPractices: 'Gidiş-dönüşte tren/otobüs yeşil seyahat kullanımı (8 kişi), çevre dostu malzeme seçimi ve dijital evrak.',
        digitalToolsUsage: '3D CAD/CAM çizim programları, Europass CV ve e-staj takip defteri kullanımı.',
        democraticParticipation: 'Katılımcıların Avrupa yeşil mutabakatı ve mesleki örgütlenme bilinci kazanması.',
        legalRepresentativeName: 'Mehmet Özkan',
        legalRepresentativeRole: 'Merkez Müdürü',
        legalRepresentativeEmail: 'mehmet.ozkan@inegolmemp.meb.k12.tr',
        coordinatorName: 'Burak Şahin',
        coordinatorRole: 'Mobilya Alan Şefi / Erasmus+ Sorumlusu',
        coordinatorEmail: 'burak.sahin@inegolmemp.meb.k12.tr',
        selectionCriteriaSummary: 'İşletme devamlılığı (%30), Atölye uygulama notu (%30), Dil/Mülakat (%20), Sosyal durum (%20)',
        preparationPlanSummary: '36 saat pratik mesleki Almanca, 12 saat iş güvenliği ve Avrupa kültürü semineri',
        recognitionMethod: 'BOTH',
        monitoringMentorshipPlan: '2 refakatçi öğretmen eşliğinde günlük işletme ziyaretleri ve Avusturyalı usta mentorla haftalık değerlendirme',
        emergencyCrisisProtocol: 'Tam kapsamlı seyahat ve kaza poliçesi, Avusturya yerel acil numaralar rehberi ve 24/7 kriz irtibatı',
        institutionalIntegrationPlan: 'Viyana atölyelerindeki sıfır atık tekniklerinin İnegöl MEMP atölye eğitim modülüne dahil edilmesi',
        internalDissemination: 'İnegöl MEMP bahçesinde öğrenci ürünleri sergisi ve çırak öğrencilere yönelik motivasyon söyleşisi',
        externalDissemination: 'İnegöl Mobilyacılar Odası ve yerel basında proje sonuç raporu ve örnek uygulama tanıtımı',
        euVisibilityMeasures: 'Üretilen ahşap prototiplerde AB logosu, kurum girişinde tabela ve yerel basında haberler',
        priorityTopics: ['Yeşil Beceriler ve Sürdürülebilir Kalkınma', 'Kapsayıcılık, Çeşitlilik ve Fırsat Eşitliği', 'İş Temelli Öğrenme ve Okul-Sektör İşbirliği'],
      },
      declarations: {
        confirmAccreditationOrPlan: true,
        confirmAbsorptionCapacity: true,
        confirmErasmusQualityStandards: true,
        confirmNoConflictOfInterest: true,
        confirmNoDoubleFunding: true,
        confirmDeclarationOnHonour: true,
      },
    },
  },
];

/**
 * Okul Egitimi (KA122-SCH) icin uydurma gercek kurum ismi icermeyen,
 * yapisal kilavuz aciklamali bos sablon preset'i.
 */
export const KA122_SCH_GUIDANCE_TEMPLATE_PRESET: DraftDemoPreset = {
  id: 'ka122-sch-template',
  isDemoTemplate: true,
  name: 'KA122-SCH Rehber Şablonu',
  nameEn: 'KA122-SCH Guidance Template',
  shortDesc: 'Okul Eğitimi boş yapısal şablon (Kurum adı girmeden başla)',
  shortDescEn: 'School Education empty structural template (no fabricated school)',
  badge: 'KA122-SCH Şablon',
  badgeEn: 'KA122-SCH Template',
  formType: 'KA122',
  sectorCode: 'SCH',
  actionCode: 'KA122-SCH',
  color: 'indigo',
  schoolProfile: {
    schoolName: '',
    city: '',
    accredited: 'no',
    oid: '',
    erasmusPlan: '[Kılavuz: Okulunuzun müfredat yenileme, yabancı dil/CLIL, kapsayıcılık veya STEM gelişim vizyonunu özetleyin.]',
    institutionNeed: '[Kılavuz: Okulunuzun mevcut pedagojik ihtiyaçlarını, öğretmen gözlemlerini ve öğrenci beklentilerini yazın.]',
  },
  participantProfile: {
    participantType: 'student',
    mobilityGoal: 'SCHOOL_GROUP_MOBILITY',
    participantName: '[Kılavuz: Hedef öğrenci grubu ve/veya branş öğretmenleri]',
    language: 65,
    targetCountries: ['ES'],
    startDate: '2026-10-12',
    endDate: '2026-10-18',
    participantCount: 8,
    accompanyingPersonsCount: 2,
    ageGroup: 'under_18',
  },
  escoIsced: {
    vetField: 'School Education (K-12 General Education)',
    iscedCode: '011',
    iscedName: 'Education / General school curricula',
    escoTerm: 'secondary school teacher / school education coordinator',
    iscoCode: '2330',
    escoUri: 'http://data.europa.eu/esco/occupation/2330',
    skills: 'CLIL dil ogretimi; kapsayici sinif yonetimi; STEM ve dijital pedagoji; erken okul terki onleme',
  },
  hostMatching: {
    hostName: '',
    hostCountry: 'ES',
    hostType: 'VET school',
  },
  draftData: {
    formType: 'KA122',
    lastUpdated: new Date().toISOString(),
    isDraftCompleted: false,
    context: {
      formType: 'KA122',
      sectorCode: 'SCH',
      actionCode: 'KA122-SCH',
      applicantName: '',
      applicantOid: '',
      applicantCity: '',
      projectTitle: '[Kılavuz: Okulunuzun pedagojik ihtiyacını yansıtan kısa ve ölçülebilir proje başlığı]',
      projectAcronym: 'SCH-GUIDE',
      projectTitleEn: '[Guide: Concise English title reflecting school pedagogy goals]',
      projectStartDate: '2026-10-01',
      projectDurationMonths: 12,
      applicationLanguage: 'tr',
      pastKa122Count: 0,
      accreditationCode: '',
    },
    orgProfile: {
      mainActivityType: 'OTHER',
      vetProgramTypes: [],
      learnerProfileSummary: '[Kılavuz: Okul kademenizdeki öğrenci yaş aralığı, sosyoekonomik yapı ve kapsayıcılık ihtiyaçları]',
      hasFewerOpportunitiesLearners: true,
      fewerOpportunitiesPercentage: 20,
      yearsOfVetExperience: 10,
      totalVetLearnersCount: 420,
      teachingStaffCount: 34,
      nonTeachingStaffCount: 6,
      hasSupportingOrg: false,
      supportingOrgTasks: [],
    },
    schOrgProfile: {
      ...DEFAULT_KA122_SCH_ORG_PROFILE,
      schoolLevels: ['LOWER_SECONDARY'],
      primarySchoolLevel: 'LOWER_SECONDARY',
      pupilAgeRange: '10-14',
      hasFewerOpportunitiesPupils: true,
      fewerOpportunitiesPercentage: 20,
      pastKa122SchGrantsCount: 0,
      hasKa120SchAccreditation: false,
    },
    schPedagogicalPlan: {
      selectedNeeds: ['sch-need-curriculum', 'sch-need-language'],
      selectedObjectives: ['sch-obj-curriculum', 'sch-obj-language'],
      curriculumIntegrationPlan:
        '[Kılavuz: Yurt dışında gözlemlenen ders yöntemlerinin okul zümre planlarına ve eTwinning etkinliklerine nasıl aktarılacağını açıklayın.]',
      wholeSchoolDisseminationPlan:
        '[Kılavuz: ESEP, eTwinning, okul veli toplantıları ve ilçe paylaşım etkinliklerini belirtin.]',
    },
    schPupilSafety: {
      ...DEFAULT_KA122_SCH_PUPIL_SAFETY,
      parentalConsentRequired: true,
      parentalConsentProtocolConfirmed: true,
      accompanyingTeachersCount: 2,
      accommodationType: 'SCHOOL_DORMITORY',
      dormitorySupervisionPlan:
        '[Kılavuz: Ortak okul yurdunda gece sorumlusu öğretmen gözetimi ve güvenli kampüs giriş-çıkış kuralları.]',
      schoolFamilyCommunicationPlan:
        '[Kılavuz: Hareketlilik öncesi veli bilgilendirme toplantısı ve hareketlilik süresince günlük okul-veli iletişim protokolü.]',
      minorSafeguardingPolicyConfirmed: true,
      emergencyContact24hAvailable: true,
    },
    schActivities: [
      {
        id: 'sch-tpl-staff-course',
        activityType: 'STAFF_COURSES',
        participantCount: 2,
        durationDays: 7,
        targetCountry: 'IE',
        hostKnown: false,
        hostName: '',
        activityGoalSummary:
          '[Kılavuz: Öğretmenlerin CLIL, kapsayıcı sınıf yönetimi veya STEM odaklı yapılandırılmış kursu (2–30 gün, kurs harcı desteği maks. 10 gün).]',
      },
      {
        id: 'sch-tpl-pupil-group',
        activityType: 'SCHOOL_GROUP_MOBILITY',
        participantCount: 6,
        durationDays: 7,
        targetCountry: 'ES',
        hostKnown: false,
        hostName: '',
        activityGoalSummary:
          '[Kılavuz: En az 2 öğrencinin refakatçi öğretmenler eşliğinde ortak okulda akranlarıyla birlikte proje tabanlı öğrenme hareketliliği.]',
        pupilSafety: {
          ...DEFAULT_KA122_SCH_PUPIL_SAFETY,
          parentalConsentRequired: true,
          parentalConsentProtocolConfirmed: true,
          accompanyingTeachersCount: 2,
          accommodationType: 'SCHOOL_DORMITORY',
          dormitorySupervisionPlan:
            '[Kılavuz: Ortak okul yurdunda gece sorumlusu öğretmen gözetimi ve güvenli kampüs giriş-çıkış kuralları.]',
          schoolFamilyCommunicationPlan:
            '[Kılavuz: Hareketlilik öncesi veli bilgilendirme toplantısı ve hareketlilik süresince günlük okul-veli iletişim protokolü.]',
          minorSafeguardingPolicyConfirmed: true,
          emergencyContact24hAvailable: true,
        },
      },
    ],
    needs: [
      {
        id: 'need-sch-tpl-1',
        title: '[Kılavuz: Okulun öncelikli pedagojik veya yabancı dil/CLIL ihtiyacı]',
        evidence: '[Kılavuz: Öz değerlendirme anketi, zümre raporları veya öğrenci başarı/devam verileri]',
        targetGroup: '[Kılavuz: İlgili kademedeki öğrenciler ve branş öğretmenleri]',
      },
    ],
    objectives: [
      {
        id: 'obj-sch-tpl-1',
        needIdRef: 'need-sch-tpl-1',
        title: '[Kılavuz: SMART pedagojik hedef — örn. CLIL ve aktif öğrenme modüllerinin derslere entegrasyonu]',
        targetIndicator: '[Kılavuz: Ölçülebilir gösterge — örn. yenilenen ders planı sayısı, katılım ve dil gelişim oranı]',
        measurementTool: '[Kılavuz: Ön/son değerlendirme, zümre gözlem formu, Europass Hareketlilik Belgesi]',
      },
    ],
    activityDetails: {
      activityType: 'SCHOOL_GROUP_MOBILITY',
      activityGoalSummary:
        '[Kılavuz: Personel kursu ve öğrenci grup hareketliliği hedeflerinin özeti]',
      targetCountries: ['ES', 'IE'],
      hostKnown: false,
      hostName: '',
      hostCountry: 'ES',
      totalParticipants: 8,
      standardDurationDays: 7,
      allSameDuration: true,
      durationGroups: [],
      includeTravelDays: true,
      travelDaysPerPerson: 2,
      greenTravelParticipantsCount: 0,
      mainTravelMode: 'FLIGHT',
      accompanyingRequired: true,
      accompanyingCount: 2,
      accompanyingDays: 7,
      accompanyingReason: 'UNDERAGE',
      accompanyingFullDuration: true,
      hasBlendedMobility: false,
      hasInclusionSupport: false,
      hasExceptionalCosts: false,
      hasPreparatoryVisit: false,
      hasCourseFees: true,
      courseFeesEur: 1120,
      linguisticSupportMode: 'OLS',
    },
    qualityTeam: {
      inclusionApproach:
        '[Kılavuz: İmkanı kısıtlı öğrenciler için adil seçim kriterleri ve ek destek yaklaşımını yazın.]',
      greenPractices:
        '[Kılavuz: Eko-okul uygulamaları, kağıtsız süreç ve mümkün hatlarda yeşil seyahat planı.]',
      digitalToolsUsage:
        '[Kılavuz: eTwinning TwinSpace, ESEP ve OLS dijital hazırlık araçlarının kullanımı.]',
      democraticParticipation:
        '[Kılavuz: Öğrenci meclisi veya katılımcı öğrencilerin etkinlik tasarımına aktif katılımı.]',
      legalRepresentativeName: '',
      legalRepresentativeRole: 'Okul Müdürü',
      legalRepresentativeEmail: '',
      coordinatorName: '',
      coordinatorRole: 'Erasmus+ Okul Koordinatörü',
      coordinatorEmail: '',
      selectionCriteriaSummary:
        '[Kılavuz: Öğrenci/öğretmen seçiminde şeffaf puanlama kriterleri, komisyon ve itiraz süreci]',
      preparationPlanSummary:
        '[Kılavuz: Hareketlilik öncesi dil, kültürlerarası uyum, pedagoji ve güvenlik hazırlıkları]',
      recognitionMethod: 'EUROPASS_MOBILITY',
      monitoringMentorshipPlan:
        '[Kılavuz: Refakatçi öğretmen gözetimi, ortak okul koordinatörlüğü ve günlük izleme planı]',
      emergencyCrisisProtocol:
        '[Kılavuz: 7/24 okul-aile acil durum hattı, seyahat sağlık sigortası ve veli bilgilendirme protokolü]',
      institutionalIntegrationPlan:
        '[Kılavuz: Öğrenilen pedagojik yöntemlerin okul müfredatına ve zümre ders planlarına aktarımı]',
      internalDissemination:
        '[Kılavuz: Öğretmenler kurulu sunumu, okul içi ErasmusDays etkinlikleri ve veli bilgilendirmesi]',
      externalDissemination:
        '[Kılavuz: İlçe MEM, kardeş okullar, eTwinning ve ESEP üzerinden sonuç paylaşımı]',
      euVisibilityMeasures:
        '[Kılavuz: Okul web sitesi, eTwinning sayfası ve okul panosunda AB ve Erasmus+ görünürlüğü]',
      priorityTopics: SCH_PRIORITY_TOPIC_OPTIONS.slice(0, 2),
    },
    declarations: {
      confirmAccreditationOrPlan: true,
      confirmAbsorptionCapacity: true,
      confirmErasmusQualityStandards: true,
      confirmNoConflictOfInterest: true,
      confirmNoDoubleFunding: true,
      confirmDeclarationOnHonour: true,
    },
  },
};

DRAFT_DEMO_PRESETS.push(KA122_SCH_GUIDANCE_TEMPLATE_PRESET);

/**
 * Yetiskin Egitimi (KA122-ADU) icin uydurma gercek kurum ismi icermeyen,
 * yapisal kilavuz aciklamali bos sablon preset'i.
 */
export const KA122_ADU_GUIDANCE_TEMPLATE_PRESET: DraftDemoPreset = {
  id: 'ka122-adu-template',
  isDemoTemplate: true,
  name: 'KA122-ADU Rehber Şablonu',
  nameEn: 'KA122-ADU Guidance Template',
  shortDesc: 'Yetişkin Eğitimi boş yapısal şablon (Kurum adı girmeden başla)',
  shortDescEn: 'Adult Education empty structural template (no fabricated org name)',
  badge: 'KA122-ADU Şablon',
  badgeEn: 'KA122-ADU Template',
  formType: 'KA122',
  sectorCode: 'ADU',
  actionCode: 'KA122-ADU',
  color: 'teal',
  schoolProfile: {
    schoolName: '',
    city: '',
    accredited: 'no',
    oid: '',
    erasmusPlan:
      '[Kılavuz: Kurumunuzun temel beceri, dijital kapsayıcılık, andragoji ve yaşam boyu öğrenme vizyonunu özetleyin.]',
    institutionNeed:
      '[Kılavuz: Yetişkin öğrenicilerinizin düşük temel beceri/erişim ihtiyaçlarını ve eğitmen gelişim açıklarını yazın.]',
  },
  participantProfile: {
    participantType: 'adult_learner',
    mobilityGoal: 'ADULT_GROUP_MOBILITY',
    participantName: '[Kılavuz: Yetişkin öğrenici grubu ve yetişkin eğiticileri]',
    language: 60,
    targetCountries: ['ES'],
    startDate: '2026-10-12',
    endDate: '2026-10-18',
    participantCount: 8,
    accompanyingPersonsCount: 1,
    ageGroup: '18_plus',
  },
  escoIsced: {
    vetField: 'Adult Education & Lifelong Learning (Non-Formal)',
    iscedCode: '092',
    iscedName: 'Lifelong learning, community education and adult basic skills',
    escoTerm: 'adult education trainer / non-formal learning coordinator',
    iscoCode: '2359',
    escoUri: 'http://data.europa.eu/esco/occupation/2359',
    skills: 'Andragoji; temel okuryazarlik ve dijital kapsayicilik; sosyal uyum; EPALE paylasimi',
  },
  hostMatching: {
    hostName: '',
    hostCountry: 'ES',
    hostType: 'Training centre',
  },
  draftData: {
    formType: 'KA122',
    lastUpdated: new Date().toISOString(),
    isDraftCompleted: false,
    context: {
      formType: 'KA122',
      sectorCode: 'ADU',
      actionCode: 'KA122-ADU',
      applicantName: '',
      applicantOid: '',
      applicantCity: '',
      projectTitle:
        '[Kılavuz: Yetişkin öğrenicilerin temel beceri ve kapsayıcılığını güçlendiren KA122-ADU proje başlığı]',
      projectAcronym: 'ADU-GUIDE',
      projectTitleEn:
        '[Guide: Concise English title on adult basic skills, inclusion & non-formal pedagogy]',
      projectStartDate: '2026-10-01',
      projectDurationMonths: 12,
      applicationLanguage: 'tr',
      pastKa122Count: 0,
      accreditationCode: '',
    },
    orgProfile: {
      mainActivityType: 'OTHER',
      vetProgramTypes: [],
      learnerProfileSummary:
        '[Kılavuz: Yetişkin kursiyerlerinizin yaş dağılımı, temel beceri ve sosyoekonomik erişim engelleri]',
      hasFewerOpportunitiesLearners: true,
      fewerOpportunitiesPercentage: 30,
      yearsOfVetExperience: 12,
      totalVetLearnersCount: 650,
      teachingStaffCount: 28,
      nonTeachingStaffCount: 5,
      hasSupportingOrg: false,
      supportingOrgTasks: [],
    },
    aduOrgProfile: {
      ...DEFAULT_KA122_ADU_ORG_PROFILE,
      organisationType: 'PUBLIC_EDUCATION_CENTER',
      adultLearnerProfiles: ['FEWER_OPPORTUNITIES', 'BASIC_SKILLS_LOW_LITERACY'],
      nonFormalEducationYears: 12,
      annualAdultLearnersCount: 650,
      educatorsAndTrainersCount: 28,
      administrativeStaffCount: 5,
      fewerOpportunitiesPercentage: 30,
      pastKa122AduGrantsCount: 0,
      hasKa120AduAccreditation: false,
    },
    aduPedagogicalPlan: {
      selectedNeeds: ['adu-need-basic-skills', 'adu-need-digital'],
      selectedObjectives: ['adu-obj-inclusion', 'adu-obj-digital'],
      nonFormalCurriculumTransferPlan:
        '[Kılavuz: Gözlemlenen andragoji tekniklerinin kurumun yetişkin eğitimi kurs modüllerine nasıl aktarılacağını açıklayın.]',
    },
    aduLearnerInclusion: {
      ...DEFAULT_KA122_ADU_LEARNER_INCLUSION,
      fewerOpportunitiesCategories: ['FEWER_OPPORTUNITIES', 'BASIC_SKILLS_LOW_LITERACY'],
      inclusionAndBasicSkillsJustification:
        '[Kılavuz: Düşük temel beceri, dijital erişim açığı veya sosyoekonomik engel yaşayan yetişkin öğreniciler için kapsayıcılık gerekçesi.]',
      accompanyingPersonsRequired: true,
      accompanyingPersonsCount: 1,
      accompanyingJustification:
        '[Kılavuz: Dil engeli, erişilebilirlik ve grup kolaylaştırıcılığı için 1 refakatçi yetişkin eğiticisi desteği.]',
      accessibilityAndSupportMeasures:
        '[Kılavuz: Fiziksel erişilebilir mekan, tercümanlık ve kültürlerarası uyum hazırlığı.]',
      learningAgreementAndRecognitionConfirmed: true,
    },
    aduDissemination: {
      ...DEFAULT_KA122_ADU_DISSEMINATION,
      epalePublicationPlanned: true,
      localLifelongLearningChannels: [
        ADU_LOCAL_DISSEMINATION_CHANNELS[0],
        ADU_LOCAL_DISSEMINATION_CHANNELS[1],
      ],
      communityImpactSummary:
        '[Kılavuz: Yerel yaşam boyu öğrenme sergisi, belediye/STK paylaşım çalıştayı ve EPALE açık kaynak yayını özeti.]',
    },
    aduActivities: [
      {
        id: 'adu-tpl-staff-course',
        activityType: 'STAFF_COURSES',
        participantCount: 2,
        durationDays: 7,
        targetCountry: 'FI',
        hostKnown: false,
        hostName: '',
        activityGoalSummary:
          '[Kılavuz: Yetişkin eğiticilerinin andragoji ve dijital kapsayıcılık odaklı yapılandırılmış kursu (2–30 gün, kurs harcı desteği maks. 10 gün).]',
      },
      {
        id: 'adu-tpl-learner-group',
        activityType: 'ADULT_GROUP_MOBILITY',
        participantCount: 6,
        durationDays: 7,
        targetCountry: 'ES',
        hostKnown: false,
        hostName: '',
        activityGoalSummary:
          '[Kılavuz: En az 2 yetişkin öğrenicinin refakatçi eğitici eşliğinde ortak yaşam boyu öğrenme kurumunda grup faaliyeti.]',
        learnerInclusion: {
          ...DEFAULT_KA122_ADU_LEARNER_INCLUSION,
          fewerOpportunitiesCategories: ['FEWER_OPPORTUNITIES', 'BASIC_SKILLS_LOW_LITERACY'],
          inclusionAndBasicSkillsJustification:
            '[Kılavuz: Düşük temel beceri, dijital erişim açığı veya sosyoekonomik engel yaşayan yetişkin öğreniciler için kapsayıcılık gerekçesi.]',
          accompanyingPersonsRequired: true,
          accompanyingPersonsCount: 1,
          accompanyingJustification:
            '[Kılavuz: Dil engeli, erişilebilirlik ve grup kolaylaştırıcılığı için 1 refakatçi yetişkin eğiticisi desteği.]',
          accessibilityAndSupportMeasures:
            '[Kılavuz: Fiziksel erişilebilir mekan, tercümanlık ve kültürlerarası uyum hazırlığı.]',
          learningAgreementAndRecognitionConfirmed: true,
        },
      },
    ],
    needs: [
      {
        id: 'need-adu-tpl-1',
        title: '[Kılavuz: Yetişkin öğrenicilerin temel beceri veya dijital okuryazarlık ihtiyacı]',
        evidence: '[Kılavuz: Kursiyer başvuru kayıtları, yerel topluluk ihtiyaç taraması ve eğitmen görüşleri]',
        targetGroup: '[Kılavuz: İmkanı kısıtlı yetişkin öğreniciler ve yetişkin eğiticileri]',
      },
    ],
    objectives: [
      {
        id: 'obj-adu-tpl-1',
        needIdRef: 'need-adu-tpl-1',
        title: '[Kılavuz: SMART yetişkin eğitimi hedefi — örn. kapsayıcı temel beceri ve dijital atölye modülleri]',
        targetIndicator: '[Kılavuz: Ölçülebilir gösterge — örn. güncellenen yaygın eğitim modülü, Europass ve EPALE yayını]',
        measurementTool: '[Kılavuz: Ön/son beceri ölçümü, öğrenici portfolyosu, Europass Hareketlilik Belgesi]',
      },
    ],
    activityDetails: {
      activityType: 'ADULT_GROUP_MOBILITY',
      activityGoalSummary:
        '[Kılavuz: Yetişkin eğitimi personel kursu ve kapsayıcı yetişkin öğrenici grup hareketliliği özeti]',
      targetCountries: ['ES', 'FI'],
      hostKnown: false,
      hostName: '',
      hostCountry: 'ES',
      totalParticipants: 8,
      standardDurationDays: 7,
      allSameDuration: true,
      durationGroups: [],
      includeTravelDays: true,
      travelDaysPerPerson: 2,
      greenTravelParticipantsCount: 0,
      mainTravelMode: 'FLIGHT',
      accompanyingRequired: true,
      accompanyingCount: 1,
      accompanyingDays: 7,
      accompanyingReason: 'SPECIAL_NEEDS',
      accompanyingFullDuration: true,
      hasBlendedMobility: false,
      hasInclusionSupport: true,
      inclusionCount: 6,
      inclusionCategories: ['Ekonomik Engeller (Düşük gelir, burs ihtiyacı)'],
      inclusionSupportType: 'UNIT_COST',
      hasExceptionalCosts: false,
      hasPreparatoryVisit: false,
      hasCourseFees: true,
      courseFeesEur: 1120,
      linguisticSupportMode: 'OLS',
    },
    qualityTeam: {
      inclusionApproach:
        '[Kılavuz: İmkanı kısıtlı veya düşük temel becerili yetişkin öğreniciler için adil seçim ve destek yaklaşımı.]',
      greenPractices:
        '[Kılavuz: Yerel sürdürülebilirlik atölyeleri, kağıtsız süreç ve yeşil seyahat planı.]',
      digitalToolsUsage:
        '[Kılavuz: EPALE açık kaynak paylaşımı, Europass ve OLS dijital dil hazırlığı.]',
      democraticParticipation:
        '[Kılavuz: Yetişkin öğrenicilerin toplumsal katılım ve aktif vatandaşlık karar süreçlerine dahil edilmesi.]',
      legalRepresentativeName: '',
      legalRepresentativeRole: 'Kurum Müdürü',
      legalRepresentativeEmail: '',
      coordinatorName: '',
      coordinatorRole: 'Yetişkin Eğitimi Koordinatörü',
      coordinatorEmail: '',
      selectionCriteriaSummary:
        '[Kılavuz: Yetişkin öğrenici ve eğitmen seçiminde şeffaf puanlama, kapsayıcılık önceliği ve komisyon süreci]',
      preparationPlanSummary:
        '[Kılavuz: Hareketlilik öncesi dil, kültürlerarası uyum, dijital beceri ve erişilebilirlik hazırlıkları]',
      recognitionMethod: 'EUROPASS_MOBILITY',
      monitoringMentorshipPlan:
        '[Kılavuz: Refakatçi eğitici rehberliği, ortak kurum mentorluğu ve günlük izleme planı]',
      emergencyCrisisProtocol:
        '[Kılavuz: Acil durum iletişim hattı, seyahat sağlık sigortası ve erişilebilirlik kriz planı]',
      institutionalIntegrationPlan:
        '[Kılavuz: Öğrenilen andragoji tekniklerinin kurum yaygın eğitim kurs müfredatına aktarımı]',
      internalDissemination:
        '[Kılavuz: Kurum içi eğitmen paylaşım çalıştayı ve yetişkin öğrenici buluşmaları]',
      externalDissemination:
        '[Kılavuz: Yerel yaşam boyu öğrenme ağı, belediye/STK toplantıları ve EPALE yayını]',
      euVisibilityMeasures:
        '[Kılavuz: Kurum web sitesi, sergi materyalleri ve EPALE sayfasında AB ve Erasmus+ görünürlüğü]',
      priorityTopics: ADU_PRIORITY_TOPIC_OPTIONS.slice(0, 2),
    },
    declarations: {
      confirmAccreditationOrPlan: true,
      confirmAbsorptionCapacity: true,
      confirmErasmusQualityStandards: true,
      confirmNoConflictOfInterest: true,
      confirmNoDoubleFunding: true,
      confirmDeclarationOnHonour: true,
    },
  },
};

DRAFT_DEMO_PRESETS.push(KA122_ADU_GUIDANCE_TEMPLATE_PRESET);
