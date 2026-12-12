/**
 * Erasmus+ KA121 & KA122 Başvuru Taslağı Test & Demo Veri Setleri
 * Gerçekçi okul profilleri ve Erasmus+ öncelikleri doğrultusunda 3 farklı senaryo içerir.
 */

import {
  ADU_LOCAL_DISSEMINATION_CHANNELS,
  ADU_PRIORITY_TOPIC_OPTIONS,
  ApplicationDraftState,
  DEFAULT_DRAFT_STATE,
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

/**
 * Mesleki Egitim (KA121-VET) icin uydurma gercek kurum ismi icermeyen,
 * yapisal kilavuz aciklamali bos sablon preset'i.
 */
export const KA121_VET_GUIDANCE_TEMPLATE_PRESET: DraftDemoPreset = {
  id: 'ka121-vet-template',
  isDemoTemplate: true,
  name: 'KA121-VET Rehber Şablonu',
  nameEn: 'KA121-VET Guidance Template',
  shortDesc: 'Akredite Mesleki Eğitim boş yapısal şablon (Kurum adı girmeden başla)',
  shortDescEn: 'Accredited VET empty structural template (no fabricated school)',
  badge: 'KA121-VET Şablon',
  badgeEn: 'KA121-VET Template',
  formType: 'KA121',
  sectorCode: 'VET',
  actionCode: 'KA121-VET',
  color: 'blue',
  schoolProfile: {
    schoolName: '',
    city: '',
    accredited: 'yes',
    oid: '',
    erasmusPlan: '[Kılavuz: Onaylı KA120-VET Erasmus Planı hedeflerinizi ve akreditasyon önceliklerinizi özetleyin.]',
    institutionNeed: '[Kılavuz: Kurumunuzun yıllık mesleki eğitim hareketlilik ihtiyaçlarını ve hedef alanlarını yazın.]',
  },
  participantProfile: {
    participantType: 'student',
    mobilityGoal: 'VET_SHORT_TERM',
    participantName: '[Kılavuz: Hedef mesleki eğitim öğrenici / personel grubu]',
    language: 65,
    targetCountries: ['DE'],
    startDate: '2026-10-12',
    endDate: '2026-10-25',
    participantCount: 6,
    accompanyingPersonsCount: 1,
    ageGroup: 'under_18',
  },
  escoIsced: {
    vetField: '',
    iscedCode: '',
    iscedName: '',
    escoTerm: '',
    iscoCode: '',
    escoUri: '',
    skills: '',
  },
  hostMatching: {
    hostName: '',
    hostCountry: 'DE',
    hostType: 'VET school',
  },
  draftData: {
    formType: 'KA121',
    lastUpdated: new Date().toISOString(),
    isDraftCompleted: false,
    context: {
      formType: 'KA121',
      sectorCode: 'VET',
      actionCode: 'KA121-VET',
      applicantName: '',
      applicantOid: '',
      applicantCity: '',
      projectTitle: '',
      projectAcronym: 'KA121-VET-TPL',
      projectTitleEn: '',
      projectStartDate: '2026-06-01',
      projectDurationMonths: 15,
      applicationLanguage: 'en',
      pastKa122Count: 0,
      accreditationCode: '',
    },
    orgProfile: {
      mainActivityType: 'VET_SCHOOL',
      vetProgramTypes: [],
      learnerProfileSummary: '[Kılavuz: Kurumunuzun mesleki eğitim alanlarını ve öğrenci profilini özetleyin.]',
      hasFewerOpportunitiesLearners: false,
      fewerOpportunitiesPercentage: 0,
      yearsOfVetExperience: 0,
      totalVetLearnersCount: 0,
      teachingStaffCount: 0,
      nonTeachingStaffCount: 0,
      hasSupportingOrg: false,
      supportingOrgTasks: [],
    },
    needs: [
      {
        id: 'need-vet-ka121-tpl-1',
        title: '[Kılavuz: Mesleki eğitim alanı ve Erasmus Planı hedefi]',
        evidence: '[Kılavuz: İşveren geri bildirimleri, sektör verileri veya kurum içi analizler]',
        targetGroup: '[Kılavuz: Hedef öğrenici ve/veya alan öğretmeni grubu]',
      },
    ],
    objectives: [
      {
        id: 'obj-vet-ka121-tpl-1',
        needIdRef: 'need-vet-ka121-tpl-1',
        title: '[Kılavuz: Ölçülebilir yıllık hareketlilik hedefi]',
        targetIndicator: '[Kılavuz: Tamamlanan öğrenme çıktısı / Europass sertifika oranı]',
        measurementTool: '[Kılavuz: Öğrenme Anlaşması (LA) değerlendirmesi ve Europass Mobility]',
      },
    ],
    activityDetails: {
      ...DEFAULT_DRAFT_STATE.activityDetails,
      activityType: 'VET_SHORT_TERM',
      activityGoalSummary: '[Kılavuz: Planlanan staj veya işbaşı gözlem faaliyetinin özet kapsamı]',
      targetCountries: ['DE'],
      hostKnown: false,
      hostName: '',
      hostCountry: 'DE',
      totalParticipants: 6,
      standardDurationDays: 14,
      allSameDuration: true,
      durationGroups: [],
      includeTravelDays: true,
      travelDaysPerPerson: 2,
      greenTravelParticipantsCount: 0,
      mainTravelMode: 'FLIGHT',
      accompanyingRequired: true,
      accompanyingCount: 1,
      accompanyingDays: 14,
      accompanyingReason: 'UNDERAGE',
    },
    qualityTeam: {
      inclusionApproach: '[Kılavuz: Fırsatları kısıtlı öğrenicilerin seçimi ve destek mekanizmaları]',
      greenPractices: '[Kılavuz: Yeşil seyahat ve çevre dostu hareketlilik uygulamaları]',
      digitalToolsUsage: '[Kılavuz: Dijital öğrenme araçları, OLS ve çevrimiçi izleme süreçleri]',
      democraticParticipation: '[Kılavuz: Katılımcıların proje süreçlerine aktif katılımı]',
      legalRepresentativeName: '',
      legalRepresentativeRole: 'Kurum Müdürü',
      legalRepresentativeEmail: '',
      coordinatorName: '',
      coordinatorRole: 'Proje Koordinatörü',
      coordinatorEmail: '',
      selectionCriteriaSummary: '[Kılavuz: Şeffaf, adil ve belgelenebilir katılımcı seçim kriterleri]',
      preparationPlanSummary: '[Kılavuz: Dil (OLS), kültürel, pedagojik ve iş sağlığı güvenliği hazırlıkları]',
      recognitionMethod: 'EUROPASS_MOBILITY',
      monitoringMentorshipPlan: '[Kılavuz: Ev sahibi işletme mentoru ve refakatçi öğretmen izleme planı]',
      emergencyCrisisProtocol: '[Kılavuz: Seyahat/sağlık sigortası ve acil durum iletişim planı]',
      institutionalIntegrationPlan: '[Kılavuz: Kazanımların okul atölye ve müfredatına entegrasyonu]',
      internalDissemination: '[Kılavuz: Kurum içi öğretmen ve öğrenci paylaşım toplantıları]',
      externalDissemination: '[Kılavuz: Yerel sektör paydaşları ve Erasmus+ Proje Sonuçları Platformu]',
      euVisibilityMeasures: '[Kılavuz: AB ve Erasmus+ resmi görünürlük ve logo kullanımı]',
      priorityTopics: [],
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

/**
 * Mesleki Egitim (KA122-VET) icin uydurma gercek kurum ismi icermeyen,
 * yapisal kilavuz aciklamali bos sablon preset'i.
 */
export const KA122_VET_GUIDANCE_TEMPLATE_PRESET: DraftDemoPreset = {
  ...KA121_VET_GUIDANCE_TEMPLATE_PRESET,
  id: 'ka122-vet-template',
  name: 'KA122-VET Rehber Şablonu',
  nameEn: 'KA122-VET Guidance Template',
  shortDesc: 'Kısa Dönemli Mesleki Eğitim boş yapısal şablon (Kurum adı girmeden başla)',
  shortDescEn: 'Short-term VET empty structural template (no fabricated school)',
  badge: 'KA122-VET Şablon',
  badgeEn: 'KA122-VET Template',
  formType: 'KA122',
  sectorCode: 'VET',
  actionCode: 'KA122-VET',
  color: 'emerald',
  schoolProfile: {
    ...KA121_VET_GUIDANCE_TEMPLATE_PRESET.schoolProfile,
    accredited: 'no',
    erasmusPlan: '[Kılavuz: Kısa dönemli KA122-VET projenizin uzun vadeli kurumsal gelişim hedefini özetleyin.]',
  },
  draftData: {
    ...KA121_VET_GUIDANCE_TEMPLATE_PRESET.draftData,
    formType: 'KA122',
    context: {
      ...KA121_VET_GUIDANCE_TEMPLATE_PRESET.draftData.context,
      formType: 'KA122',
      sectorCode: 'VET',
      actionCode: 'KA122-VET',
      projectAcronym: 'KA122-VET-TPL',
      projectStartDate: '2026-10-01',
      projectDurationMonths: 12,
    },
  },
};

export const DRAFT_DEMO_PRESETS: DraftDemoPreset[] = [
  KA121_VET_GUIDANCE_TEMPLATE_PRESET,
  KA122_VET_GUIDANCE_TEMPLATE_PRESET,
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
