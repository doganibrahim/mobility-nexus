/**
 * Erasmus+ KA121 & KA122 VET Başvuru Taslağı Veri Modeli ve Soru Şeması
 * Resmi Form Karar Matrisleri esas alınarak hızlı giriş (fast-input) tipinde tasarlanmıştır.
 */

import {
  SchoolEducationLevel,
  SchoolEducationLevelConfig,
  Ka122SchActivityTypeCode,
  OfficialSchActivityConfig,
  SchQualityChecklistItem,
  SchDecisionWeightItem,
  SCHOOL_EDUCATION_LEVELS,
  KA122_SCH_RULES,
  OFFICIAL_SCH_ACTIVITIES,
  SCH_QUALITY_CHECKLIST,
  SCH_DECISION_MATRIX_WEIGHTS,
  AdultEducationOrgType,
  AdultEducationOrgTypeConfig,
  AdultLearnerProfileCode,
  AdultLearnerProfileConfig,
  Ka122AduActivityTypeCode,
  OfficialAduActivityConfig,
  AduQualityChecklistItem,
  AduDecisionWeightItem,
  ADULT_EDUCATION_ORG_TYPES,
  ADULT_LEARNER_PROFILES,
  KA122_ADU_RULES,
  OFFICIAL_ADU_ACTIVITIES,
  ADU_QUALITY_CHECKLIST,
  ADU_DECISION_MATRIX_WEIGHTS,
  YouthpassKeyCompetenceCode,
  YouthpassKeyCompetenceConfig,
  YOUTHPASS_KEY_COMPETENCES,
  YouthNonFormalMethodOption,
  YOUTH_NON_FORMAL_METHODS,
  Ka151YouInclusionBarrierOption,
  KA151_YOU_INCLUSION_BARRIERS,
  KA151_YOU_RULES,
  Ka151YouActivityTypeCode,
  OfficialYouActivityConfig,
  OFFICIAL_YOU_ACTIVITIES,
  KA152_YOU_RULES,
  Ka152TravelDistanceBand,
  Ka152TravelDistanceBandConfig,
  KA152_TRAVEL_DISTANCE_BANDS,
  Ka152SessionTypeCode,
  Ka152SessionTypeConfig,
  KA152_PROGRAMME_SESSION_TYPES,
  KA153_YOU_RULES,
  Ka153ActivityFormat,
  Ka153ActivityFormatConfig,
  KA153_ACTIVITY_FORMATS,
} from './constants';

export type {
  SchoolEducationLevel,
  SchoolEducationLevelConfig,
  Ka122SchActivityTypeCode,
  OfficialSchActivityConfig,
  SchQualityChecklistItem,
  SchDecisionWeightItem,
  AdultEducationOrgType,
  AdultEducationOrgTypeConfig,
  AdultLearnerProfileCode,
  AdultLearnerProfileConfig,
  Ka122AduActivityTypeCode,
  OfficialAduActivityConfig,
  AduQualityChecklistItem,
  AduDecisionWeightItem,
  YouthpassKeyCompetenceCode,
  YouthpassKeyCompetenceConfig,
  YouthNonFormalMethodOption,
  Ka151YouInclusionBarrierOption,
  Ka151YouActivityTypeCode,
  OfficialYouActivityConfig,
  Ka152TravelDistanceBand,
  Ka152TravelDistanceBandConfig,
  Ka152SessionTypeCode,
  Ka152SessionTypeConfig,
  Ka153ActivityFormat,
  Ka153ActivityFormatConfig,
};

export {
  SCHOOL_EDUCATION_LEVELS,
  KA122_SCH_RULES,
  OFFICIAL_SCH_ACTIVITIES,
  SCH_QUALITY_CHECKLIST,
  SCH_DECISION_MATRIX_WEIGHTS,
  ADULT_EDUCATION_ORG_TYPES,
  ADULT_LEARNER_PROFILES,
  KA122_ADU_RULES,
  OFFICIAL_ADU_ACTIVITIES,
  ADU_QUALITY_CHECKLIST,
  ADU_DECISION_MATRIX_WEIGHTS,
  YOUTHPASS_KEY_COMPETENCES,
  YOUTH_NON_FORMAL_METHODS,
  KA151_YOU_INCLUSION_BARRIERS,
  KA151_YOU_RULES,
  OFFICIAL_YOU_ACTIVITIES,
  KA152_YOU_RULES,
  KA152_TRAVEL_DISTANCE_BANDS,
  KA152_PROGRAMME_SESSION_TYPES,
  KA153_YOU_RULES,
  KA153_ACTIVITY_FORMATS,
};

import {
  KA131_ISCED_F_OPTIONS,
  KA131_STUDY_CYCLES,
  KA131_TRAINEESHIP_MODES,
  Ka131TraineeshipMode,
  Ka131TraineeshipPlanInput,
  validateKa131TraineeshipPlan,
} from './ka131-hed-helpers';

export {
  KA131_ISCED_F_OPTIONS,
  KA131_STUDY_CYCLES,
  KA131_TRAINEESHIP_MODES,
  validateKa131TraineeshipPlan,
};
export type { Ka131TraineeshipMode, Ka131TraineeshipPlanInput };

import {
  KA154_YOU_RULES,
  KA154_EVENT_FORMAT_OPTIONS,
  KA154_DECISION_MAKER_PRESETS,
  DEFAULT_KA154_YOU_PLAN,
  calculateKa154BudgetSummary,
  validateKa154YouPlan,
  type Ka154YouProjectPlan,
  type Ka154BudgetSummary,
  type Ka154ValidationIssue,
  type Ka154ValidationResult,
} from './ka154-you-helpers';

export {
  KA154_YOU_RULES,
  KA154_EVENT_FORMAT_OPTIONS,
  KA154_DECISION_MAKER_PRESETS,
  DEFAULT_KA154_YOU_PLAN,
  calculateKa154BudgetSummary,
  validateKa154YouPlan,
};
export type {
  Ka154YouProjectPlan,
  Ka154BudgetSummary,
  Ka154ValidationIssue,
  Ka154ValidationResult,
};

export interface Ka131HedTraineeshipPlan extends Ka131TraineeshipPlanInput {
  institutionName?: string;
  targetCountries: string[];
  weeklyHours: number;
  ectsCredits?: number;
}

export const DEFAULT_KA131_HED_PLAN: Ka131HedTraineeshipPlan = {
  echeCode: '',
  erasmusCode: '',
  studyCycle: 'BACHELOR',
  traineeshipMode: 'LONG_TERM_SMP',
  durationMonths: 3,
  durationDays: 90,
  hasVirtualComponent: false,
  iscedFCode: '',
  escoSkills: [],
  olaRequired: true,
  targetCountries: [],
  weeklyHours: 35,
};

export type FormType = 'KA121' | 'KA122' | 'KA151' | 'KA152' | 'KA153' | 'KA154';
export type Ka121SectorCode = 'VET' | 'SCH' | 'ADU';
export type DraftSectorCode = 'VET' | 'SCH' | 'ADU' | 'YOU';
export type Ka121ActionCode = 'KA121-VET' | 'KA121-SCH' | 'KA121-ADU';
export type Ka122SectorCode = 'VET' | 'SCH' | 'ADU';
export type Ka122ActionCode = 'KA122-VET' | 'KA122-SCH' | 'KA122-ADU';
export type Ka151ActionCode = 'KA151-YOU';
export type Ka152ActionCode = 'KA152-YOU';
export type Ka153ActionCode = 'KA153-YOU';
export type Ka154ActionCode = 'KA154-YOU';
export type DraftActionCode =
  | Ka121ActionCode
  | Ka122ActionCode
  | Ka151ActionCode
  | Ka152ActionCode
  | Ka153ActionCode
  | Ka154ActionCode;

export type ActivityTypeCode =
  | 'VET_SHORT_TERM'
  | 'VET_LONG_TERM'
  | 'SCH_GROUP_MOBILITY'
  | 'SCH_SHORT_TERM_PUPIL'
  | 'SCH_LONG_TERM_PUPIL'
  | 'SCHOOL_GROUP_MOBILITY'
  | 'SHORT_TERM_PUPIL_MOBILITY'
  | 'LONG_TERM_PUPIL_MOBILITY'
  | 'ADU_GROUP_MOBILITY'
  | 'ADU_INDIVIDUAL_LEARNER'
  | 'ADULT_GROUP_MOBILITY'
  | 'ADULT_INDIVIDUAL_MOBILITY'
  | 'JOB_SHADOWING'
  | 'TEACHING_ASSIGNMENT'
  | 'TEACHING_TRAINING_ASSIGNMENT'
  | 'COURSES_TRAINING'
  | 'STAFF_COURSES'
  | 'YOUTH_EXCHANGE'
  | 'YOUTH_WORKER_MOBILITY'
  | 'PREPARATORY_VISIT_APV'
  | 'SYSTEM_DEVELOPMENT';

export interface SectorActivityOption {
  value: ActivityTypeCode;
  labelTr: string;
  labelEn: string;
  minDays: number;
  maxDays: number;
}

export const SECTOR_ACTIVITY_OPTIONS: Record<DraftSectorCode, SectorActivityOption[]> = {
  VET: [
    {
      value: 'VET_SHORT_TERM',
      labelTr: 'Öğrenicilerin Kısa Dönemli Mesleki Eğitimi ve Stajı (10-89 gün)',
      labelEn: 'Short-term learning mobility of VET learners (10-89 days)',
      minDays: 10,
      maxDays: 89,
    },
    {
      value: 'VET_LONG_TERM',
      labelTr: 'ErasmusPro - Uzun Dönemli Mesleki Eğitim ve Staj (90-365 gün)',
      labelEn: 'ErasmusPro - Long-term mobility of VET learners (90-365 days)',
      minDays: 90,
      maxDays: 365,
    },
    {
      value: 'JOB_SHADOWING',
      labelTr: 'Personel İşbaşı Gözlem ve Mesleki Gelişim (Job Shadowing)',
      labelEn: 'Staff Job Shadowing (2-60 days)',
      minDays: 2,
      maxDays: 60,
    },
    {
      value: 'TEACHING_ASSIGNMENT',
      labelTr: 'Personel Eğitici / Öğretici Görevlendirmesi',
      labelEn: 'Teaching or training assignments (2-365 days)',
      minDays: 2,
      maxDays: 365,
    },
  ],
  SCH: (
    [
      'SCHOOL_GROUP_MOBILITY',
      'SHORT_TERM_PUPIL_MOBILITY',
      'LONG_TERM_PUPIL_MOBILITY',
      'JOB_SHADOWING',
      'TEACHING_ASSIGNMENT',
      'STAFF_COURSES',
    ] as Ka122SchActivityTypeCode[]
  ).map((code) => ({
    value: code,
    labelTr: OFFICIAL_SCH_ACTIVITIES[code].nameTr,
    labelEn: OFFICIAL_SCH_ACTIVITIES[code].nameEn,
    minDays: OFFICIAL_SCH_ACTIVITIES[code].minDays,
    maxDays: OFFICIAL_SCH_ACTIVITIES[code].maxDays,
  })),
  ADU: (
    [
      'ADULT_GROUP_MOBILITY',
      'ADULT_INDIVIDUAL_MOBILITY',
      'JOB_SHADOWING',
      'TEACHING_TRAINING_ASSIGNMENT',
      'STAFF_COURSES',
    ] as Ka122AduActivityTypeCode[]
  ).map((code) => ({
    value: code,
    labelTr: OFFICIAL_ADU_ACTIVITIES[code].nameTr,
    labelEn: OFFICIAL_ADU_ACTIVITIES[code].nameEn,
    minDays: OFFICIAL_ADU_ACTIVITIES[code].minDays,
    maxDays: OFFICIAL_ADU_ACTIVITIES[code].maxDays,
  })),
  YOU: (
    [
      'YOUTH_EXCHANGE',
      'YOUTH_WORKER_MOBILITY',
      'PREPARATORY_VISIT_APV',
      'SYSTEM_DEVELOPMENT',
    ] as Ka151YouActivityTypeCode[]
  ).map((code) => ({
    value: code,
    labelTr: OFFICIAL_YOU_ACTIVITIES[code].nameTr,
    labelEn: OFFICIAL_YOU_ACTIVITIES[code].nameEn,
    minDays: OFFICIAL_YOU_ACTIVITIES[code].minDays,
    maxDays: OFFICIAL_YOU_ACTIVITIES[code].maxDays,
  })),
};

export interface ApplicationDraftContext {
  formType: FormType;
  sectorCode?: DraftSectorCode;
  actionCode?: DraftActionCode;
  // CTX-01 / ORG-01
  applicantName: string;
  applicantOid: string;
  applicantCity: string;
  // CTX-02 / CTX-03
  projectTitle: string;
  projectAcronym: string;
  projectTitleEn?: string;
  // CTX-04 / CTX-05
  projectStartDate: string;
  projectDurationMonths: number; // KA122: 6 - 24 ay
  // CTX-07 / ORG-02
  applicationLanguage: 'tr' | 'en' | 'de' | 'fr';
  // KA121 ORG-03
  accreditationCode?: string;
  // KA122 CTX-06
  pastKa122Count: number; // 0, 1, 2
}

export interface ApplicationDraftOrgProfile {
  // ORG-01
  mainActivityType: 'VET_SCHOOL' | 'VET_PROVIDER' | 'COMPANY' | 'OTHER';
  // ORG-02
  vetProgramTypes: string[]; // e.g. ['Anadolu Meslek Programı (AMP)', 'Ustalık/Kalfalık (MEM)', 'Meslek Yüksekokulu']
  // ORG-03
  learnerProfileSummary: string; // e.g. '15-18 yaş bilişim/otomasyon öğrencileri'
  // ORG-04
  hasFewerOpportunitiesLearners: boolean;
  fewerOpportunitiesPercentage?: number; // %
  // ORG-05
  yearsOfVetExperience: number;
  // ORG-06, 07, 08
  totalVetLearnersCount: number;
  teachingStaffCount: number;
  nonTeachingStaffCount: number;
  // SUP-01, 02, 03
  hasSupportingOrg: boolean;
  supportingOrgName?: string;
  supportingOrgOid?: string;
  supportingOrgTasks?: string[]; // e.g. ['Lojistik ve Transfer', 'Konaklama Organizasyonu', 'Kültürel Rehberlik']
}

export interface ApplicationDraftNeedItem {
  id: string;
  title: string; // e.g. 'Endüstriyel PLC & Robotik Atölye Yetersizliği'
  evidence: string; // e.g. 'Okul-sanayi danışma kurulu anket sonuçları ve yerel sanayi raporu'
  targetGroup: string; // e.g. '11. ve 12. sınıf otomasyon öğrencileri ve meslek öğretmenleri'
}

export interface ApplicationDraftObjectiveItem {
  id: string;
  needIdRef?: string;
  title: string; // e.g. 'Öğrencilerin Endüstri 4.0 PLC Uygulama Becerilerini %40 Artırmak'
  targetIndicator: string; // e.g. 'Europass Hareketlilik Belgesi ve pratik sınav başarı notu'
  measurementTool: string; // e.g. 'İşletme mentoru değerlendirme formu ve beceri kontrol listesi'
}

export interface DurationGroup {
  id: string;
  participantCount: number;
  durationDays: number;
}

export interface ApplicationDraftActivityDetails {
  // ACT-01, 02
  activityType: ActivityTypeCode;
  activityGoalSummary: string;
  contributedObjectiveId?: string; // KA122 ACT-03
  // ACT-04, 05, 06
  targetCountries: string[];
  hostKnown: boolean;
  hostName?: string;
  hostCountry?: string;
  // ACT-06, 07, 08, 09
  totalParticipants: number;
  standardDurationDays: number;
  allSameDuration: boolean;
  durationGroups?: DurationGroup[];
  // ACT-10, TRV-01, 02, 03
  includeTravelDays: boolean;
  travelDaysPerPerson: number; // 0, 1, 2, 3, 4
  greenTravelParticipantsCount: number;
  mainTravelMode: 'FLIGHT' | 'BUS' | 'TRAIN' | 'CARPOOL' | 'MIXED';
  // ACC-01, 02, 03, 04, 05
  accompanyingRequired: boolean;
  accompanyingCount: number;
  accompanyingDays: number;
  accompanyingReason: 'UNDERAGE' | 'SPECIAL_NEEDS' | 'SAFETY_LOGISTICS' | 'OTHER';
  accompanyingFullDuration: boolean;
  // BLD-01, 02, 03
  hasBlendedMobility: boolean;
  blendedParticipantsCount?: number;
  blendedVirtualActivities?: string;
  // INC-01 ~ 06
  hasInclusionSupport: boolean;
  inclusionCount?: number;
  inclusionCategories?: string[]; // ['Ekonomik Engeller', 'Coğrafi Engeller', 'Sosyal Engeller', 'Engellilik / Özel İhtiyaç']
  inclusionSupportType?: 'UNIT_COST' | 'REAL_COST';
  inclusionReasonNotes?: string;
  // EXC-01 ~ 04
  hasExceptionalCosts: boolean;
  exceptionalCostType?: 'VISA_RESIDENCE' | 'FINANCIAL_GUARANTEE' | 'EXPENSIVE_TRAVEL';
  exceptionalCostAmountEur?: number;
  exceptionalCostJustification?: string;
  // PRE-01 ~ 03
  hasPreparatoryVisit: boolean;
  preparatoryVisitPersons?: number;
  preparatoryVisitDays?: number;
  preparatoryVisitJustification?: string;
  // BUD-01, 02 (KA122)
  hasCourseFees: boolean;
  courseFeesEur?: number;
  linguisticSupportMode?: 'OLS' | 'EXTRA_FUNDING' | 'NONE';
}

export interface ApplicationDraftQualityTeam {
  // QLT-01 ~ 04 (Erasmus Kalite İlkeleri)
  inclusionApproach: string; // Kapsayıcılık yaklaşımı
  greenPractices: string; // Yeşil ve sürdürülebilirlik uygulaması
  digitalToolsUsage: string; // Dijital araçlar ve platformlar
  democraticParticipation: string; // Katılımcıların aktif katılımı
  // TEAM-01 ~ 07
  legalRepresentativeName: string;
  legalRepresentativeRole: string;
  legalRepresentativeEmail: string;
  coordinatorName: string;
  coordinatorRole: string;
  coordinatorEmail: string;
  selectionCriteriaSummary: string; // Şeffaf seçim kriterleri
  preparationPlanSummary: string; // Pedagojik, dilsel ve kültürel hazırlık
  recognitionMethod: 'EUROPASS_MOBILITY' | 'INSTITUTIONAL_CERTIFICATE' | 'BOTH';
  monitoringMentorshipPlan: string; // İzleme ve mentorluk
  emergencyCrisisProtocol: string; // Acil durum ve kriz protokolü
  // INT-01 (Kurumsallaşma)
  institutionalIntegrationPlan: string; // Okul müfredatına ve eğitimine entegrasyon
  // DIS-01 ~ 03 (Yaygınlaştırma)
  internalDissemination: string; // Kurum içi paylaşım
  externalDissemination: string; // Dış paydaşlar ve sektör toplantıları
  euVisibilityMeasures: string; // AB logosu, web sitesi, sosyal medya görünürlüğü
  // TOP-01 (Öncelikli Konular max 3)
  priorityTopics: string[];
}

export interface ApplicationDraftDeclarations {
  // FIN-01 ~ 06 & DEC-01 ~ 04
  confirmAccreditationOrPlan: boolean; // Akreditasyon veya KA122 kurallarına uygunluk onayı
  confirmAbsorptionCapacity: boolean; // Kurumsal kapasite ve katılımcı yönetimi teyidi
  confirmErasmusQualityStandards: boolean; // Erasmus Kalite Standartlarına tam bağlılık
  confirmNoConflictOfInterest: boolean; // Çıkar çatışması bulunmadığı beyanı
  confirmNoDoubleFunding: boolean; // Çifte finansman olmadığı beyanı
  confirmDeclarationOnHonour: boolean; // Resmi Doğruluk Beyanı (Declaration on Honour)
}

export interface GeneratedQuestionAnswer {
  id: string;
  category: string;
  categoryEn?: string;
  categoryKey: 'context_needs' | 'activities_logistics' | 'priorities' | 'quality_followup';
  code: string;
  question: string;
  questionEn?: string;
  evaluatorCriteria?: string;
  answer: string;
  charLimit: number;
  lastGeneratedAt?: string;
}

export interface ApplicationDraftState {
  formType: FormType;
  lastUpdated: string;
  isDraftCompleted: boolean;
  context: ApplicationDraftContext;
  orgProfile: ApplicationDraftOrgProfile;
  schOrgProfile?: Ka122SchOrgProfile;
  schPedagogicalPlan?: Ka122SchPedagogicalPlan;
  schActivities?: Ka122SchActivityItem[];
  schPupilSafety?: Ka122SchPupilSafetyAndSupervision;
  aduOrgProfile?: Ka122AduOrgProfile;
  aduPedagogicalPlan?: Ka122AduPedagogicalPlan;
  aduActivities?: Ka122AduActivityItem[];
  aduLearnerInclusion?: Ka122AduLearnerInclusionSupport;
  aduDissemination?: Ka122AduDisseminationCriteria;
  ka151YouPlan?: Ka151YouAccreditationPlan;
  ka151Youthpass?: Ka151YouYouthpassPlan;
  ka152YouPlan?: Ka152YouProjectPlan;
  ka153YouPlan?: Ka153YouProjectPlan;
  ka154YouPlan?: Ka154YouProjectPlan;
  needs: ApplicationDraftNeedItem[];
  objectives: ApplicationDraftObjectiveItem[];
  activityDetails: ApplicationDraftActivityDetails;
  qualityTeam: ApplicationDraftQualityTeam;
  declarations: ApplicationDraftDeclarations;
  generatedAnswers?: GeneratedQuestionAnswer[];
  ka120ImportedFields?: Record<string, boolean>;
}

// ==============================================================================
// KA122-SCH (Okul Eğitimi) Kurumsal Profil, Pedagojik Kontrol Listesi & Güvenlik Şeması
// ==============================================================================

export interface Ka122SchOrgProfile {
  schoolLevels: SchoolEducationLevel[];
  primarySchoolLevel: SchoolEducationLevel;
  totalPupilsCount: number;
  totalTeachersCount: number;
  nonTeachingStaffCount?: number;
  pupilAgeRange?: string;
  yearsOfSchoolExperience: number;
  hasFewerOpportunitiesPupils: boolean;
  fewerOpportunitiesPercentage?: number;
  pastKa122SchGrantsCount: number; // 5 ardışık çağrı yılında maks. 3 proje limiti
  pastKa122SchProjectYears?: number[];
  hasKa120SchAccreditation?: boolean;
}

export type SchAccommodationType =
  | 'HOST_FAMILY'
  | 'SCHOOL_DORMITORY'
  | 'YOUTH_HOSTEL_SUPERVISED'
  | 'HOTEL_SUPERVISED';

export interface Ka122SchPupilSafetyAndSupervision {
  parentalConsentRequired: boolean;
  parentalConsentProtocolConfirmed: boolean;
  accompanyingTeachersCount: number;
  pupilsPerAccompanyingTeacherRatio?: number;
  accommodationType: SchAccommodationType;
  hostFamilyVettingProtocol?: string;
  dormitorySupervisionPlan?: string;
  schoolFamilyCommunicationPlan: string;
  minorSafeguardingPolicyConfirmed: boolean;
  emergencyContact24hAvailable: boolean;
}

export type SchPedagogicalFocusCode =
  | 'CURRICULUM_RENEWAL'
  | 'FOREIGN_LANGUAGES'
  | 'INCLUSION_DIVERSITY'
  | 'EARLY_SCHOOL_LEAVING'
  | 'STEM_DIGITAL_EDUCATION'
  | 'GREEN_SUSTAINABILITY'
  | 'DEMOCRATIC_CITIZENSHIP'
  | 'TEACHER_PEDAGOGY';

export interface SchChecklistItem {
  id: string;
  focusCode: SchPedagogicalFocusCode;
  labelTr: string;
  labelEn: string;
  descriptionTr: string;
  descriptionEn: string;
  recommendedActivities: Ka122SchActivityTypeCode[];
}

export interface Ka122SchPedagogicalPlan {
  selectedNeeds: string[];
  selectedObjectives: string[];
  curriculumIntegrationPlan: string;
  wholeSchoolDisseminationPlan?: string;
}

export interface Ka122SchActivityItem {
  id: string;
  activityType: Ka122SchActivityTypeCode;
  participantCount: number;
  durationDays: number;
  targetCountry: string;
  hostKnown: boolean;
  hostName?: string;
  activityGoalSummary?: string;
  pupilSafety?: Ka122SchPupilSafetyAndSupervision;
}

export const DEFAULT_KA122_SCH_ORG_PROFILE: Ka122SchOrgProfile = {
  schoolLevels: ['UPPER_SECONDARY_GENERAL'],
  primarySchoolLevel: 'UPPER_SECONDARY_GENERAL',
  totalPupilsCount: 420,
  totalTeachersCount: 34,
  nonTeachingStaffCount: 6,
  pupilAgeRange: '14-18',
  yearsOfSchoolExperience: 10,
  hasFewerOpportunitiesPupils: false,
  fewerOpportunitiesPercentage: 0,
  pastKa122SchGrantsCount: 0,
  pastKa122SchProjectYears: [],
  hasKa120SchAccreditation: false,
};

export const DEFAULT_KA122_SCH_PUPIL_SAFETY: Ka122SchPupilSafetyAndSupervision = {
  parentalConsentRequired: true,
  parentalConsentProtocolConfirmed: false,
  accompanyingTeachersCount: 1,
  pupilsPerAccompanyingTeacherRatio: undefined,
  accommodationType: 'SCHOOL_DORMITORY',
  hostFamilyVettingProtocol: '',
  dormitorySupervisionPlan: '',
  schoolFamilyCommunicationPlan: '',
  minorSafeguardingPolicyConfirmed: false,
  emergencyContact24hAvailable: false,
};

export const SCH_NEEDS_ANALYSIS_CHECKLIST: SchChecklistItem[] = [
  {
    id: 'sch-need-curriculum',
    focusCode: 'CURRICULUM_RENEWAL',
    labelTr: 'Müfredat Yenileme ve Yenilikçi Öğretim Yöntemleri İhtiyacı',
    labelEn: 'Curriculum Renewal & Innovative Teaching Methodologies',
    descriptionTr: 'Öğrenci merkezli, proje tabanlı ve disiplinlerarası öğretim yaklaşımlarının okul müfredatına uyarlanması.',
    descriptionEn: 'Adapting learner-centred, project-based and interdisciplinary teaching methods to the school curriculum.',
    recommendedActivities: ['JOB_SHADOWING', 'STAFF_COURSES', 'TEACHING_ASSIGNMENT'],
  },
  {
    id: 'sch-need-language',
    focusCode: 'FOREIGN_LANGUAGES',
    labelTr: 'Yabancı Dil Öğretimi, CLIL ve İletişim Becerilerinin Güçlendirilmesi',
    labelEn: 'Foreign Language Teaching, CLIL & Communication Competence',
    descriptionTr: 'İçerik ve Dil Bütünleşik Öğrenme (CLIL) ve çok dilli sınıf uygulamalarının geliştirilmesi.',
    descriptionEn: 'Strengthening Content and Language Integrated Learning (CLIL) and multilingual classroom practice.',
    recommendedActivities: ['STAFF_COURSES', 'SCHOOL_GROUP_MOBILITY', 'SHORT_TERM_PUPIL_MOBILITY'],
  },
  {
    id: 'sch-need-inclusion',
    focusCode: 'INCLUSION_DIVERSITY',
    labelTr: 'Kapsayıcılık, Özel Eğitim ve Dezavantajlı Öğrenci Desteği',
    labelEn: 'Inclusion, Special Needs & Disadvantaged Pupil Support',
    descriptionTr: 'Sosyoekonomik, coğrafi veya eğitsel engellere sahip öğrencilerin öğrenmeye aktif katılımının artırılması.',
    descriptionEn: 'Increasing active participation of pupils facing socio-economic, geographical or learning barriers.',
    recommendedActivities: ['JOB_SHADOWING', 'STAFF_COURSES', 'SCHOOL_GROUP_MOBILITY'],
  },
  {
    id: 'sch-need-esl',
    focusCode: 'EARLY_SCHOOL_LEAVING',
    labelTr: 'Erken Okul Terkini Önleme ve Okul Bağlılığını Artırma',
    labelEn: 'Preventing Early School Leaving & Strengthening School Engagement',
    descriptionTr: 'Devamsızlık ve akademik motivasyon düşüklüğü yaşayan öğrenciler için rehberlik ve erken uyarı mekanizmaları.',
    descriptionEn: 'Guidance and early-warning practices for learners at risk of absenteeism or disengagement.',
    recommendedActivities: ['JOB_SHADOWING', 'SCHOOL_GROUP_MOBILITY', 'TEACHING_ASSIGNMENT'],
  },
  {
    id: 'sch-need-stem',
    focusCode: 'STEM_DIGITAL_EDUCATION',
    labelTr: 'STEM, Dijital Eğitim ve Yapay Zeka Okuryazarlığı',
    labelEn: 'STEM, Digital Education & AI Literacy',
    descriptionTr: 'Fen, teknoloji, mühendislik, matematik (STEM) ve güvenli dijital öğrenme araçlarının derslere entegrasyonu.',
    descriptionEn: 'Integrating STEM practices and safe digital learning tools across school subjects.',
    recommendedActivities: ['STAFF_COURSES', 'JOB_SHADOWING', 'SCHOOL_GROUP_MOBILITY'],
  },
  {
    id: 'sch-need-green',
    focusCode: 'GREEN_SUSTAINABILITY',
    labelTr: 'Çevre Bilinci, İklim Okuryazarlığı ve Eko-Okul Uygulamaları',
    labelEn: 'Environmental Awareness, Climate Literacy & Eco-School Practices',
    descriptionTr: 'Okul kültüründe sürdürülebilirlik, geri dönüşüm ve iklim dostu davranışların yaygınlaştırılması.',
    descriptionEn: 'Promoting sustainability, recycling and climate-conscious habits across whole-school life.',
    recommendedActivities: ['SCHOOL_GROUP_MOBILITY', 'JOB_SHADOWING', 'STAFF_COURSES'],
  },
];

export const SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST: SchChecklistItem[] = [
  {
    id: 'sch-obj-curriculum',
    focusCode: 'CURRICULUM_RENEWAL',
    labelTr: 'Yenilikçi Pedagoji Modüllerinin Okul Müfredatına Aktarımı',
    labelEn: 'Transferring Innovative Pedagogical Modules into School Curricula',
    descriptionTr: 'Avrupa ortak okullarında gözlemlenen en az 2 aktif öğrenme yönteminin zümre ders planlarına dahil edilmesi.',
    descriptionEn: 'Embedding at least two active-learning methods observed abroad into departmental lesson plans.',
    recommendedActivities: ['JOB_SHADOWING', 'TEACHING_ASSIGNMENT'],
  },
  {
    id: 'sch-obj-language',
    focusCode: 'FOREIGN_LANGUAGES',
    labelTr: 'Öğrenci ve Öğretmenlerin Yabancı Dil / CLIL Yeterliliğinin Artırılması',
    labelEn: 'Improving Foreign Language & CLIL Competence of Pupils and Staff',
    descriptionTr: 'Dil kursları ve akran etkileşimi yoluyla yabancı dilde iletişim özgüveninin ve CLIL ders materyallerinin geliştirilmesi.',
    descriptionEn: 'Boosting foreign-language confidence and CLIL lesson resources through courses and peer mobility.',
    recommendedActivities: ['STAFF_COURSES', 'SCHOOL_GROUP_MOBILITY', 'SHORT_TERM_PUPIL_MOBILITY', 'LONG_TERM_PUPIL_MOBILITY'],
  },
  {
    id: 'sch-obj-inclusion',
    focusCode: 'INCLUSION_DIVERSITY',
    labelTr: 'Kapsayıcı Sınıf Yönetimi ve Eşit Fırsat Kotası Sağlanması',
    labelEn: 'Inclusive Classroom Management & Equal Opportunity Quotas',
    descriptionTr: 'Farklılaştırılmış öğretim tekniklerinin uygulanması ve imkanı kısıtlı öğrencilerin hareketliliğe öncelikli katılımı.',
    descriptionEn: 'Applying differentiated instruction and prioritizing learners with fewer opportunities in mobilities.',
    recommendedActivities: ['STAFF_COURSES', 'JOB_SHADOWING', 'SCHOOL_GROUP_MOBILITY'],
  },
  {
    id: 'sch-obj-esl',
    focusCode: 'EARLY_SCHOOL_LEAVING',
    labelTr: 'Erken Okul Terki Riski Taşıyan Öğrenciler İçin Rehberlik ve Aidiyet',
    labelEn: 'Guidance & Sense of Belonging for Pupils at Risk of Early Leaving',
    descriptionTr: 'Okul iklimini iyileştiren rehberlik uygulamaları ve uluslararası akran projeleriyle devamlılığın artırılması.',
    descriptionEn: 'Strengthening attendance through school-climate guidance tools and international peer collaboration.',
    recommendedActivities: ['JOB_SHADOWING', 'SCHOOL_GROUP_MOBILITY'],
  },
  {
    id: 'sch-obj-stem',
    focusCode: 'STEM_DIGITAL_EDUCATION',
    labelTr: 'STEM ve Dijital Araçlarla Disiplinlerarası Öğrenme Çıktıları',
    labelEn: 'Interdisciplinary Learning Outcomes via STEM & Digital Tools',
    descriptionTr: 'Etkileşimli dijital içerikler, eTwinning/ESEP etkinlikleri ve STEM atölye senaryolarının yaygınlaştırılması.',
    descriptionEn: 'Scaling interactive digital resources, eTwinning/ESEP tasks and STEM workshop scenarios.',
    recommendedActivities: ['STAFF_COURSES', 'SCHOOL_GROUP_MOBILITY'],
  },
  {
    id: 'sch-obj-citizenship',
    focusCode: 'DEMOCRATIC_CITIZENSHIP',
    labelTr: 'Kültürlerarası Diyalog, Demokratik Katılım ve Ortak Değerler',
    labelEn: 'Intercultural Dialogue, Democratic Participation & Common Values',
    descriptionTr: 'Öğrencilerin Avrupa yurttaşlığı bilinci, aktif katılım ve eleştirel düşünme becerilerinin geliştirilmesi.',
    descriptionEn: 'Developing pupils’ active citizenship, critical thinking and intercultural dialogue.',
    recommendedActivities: ['SCHOOL_GROUP_MOBILITY', 'SHORT_TERM_PUPIL_MOBILITY', 'LONG_TERM_PUPIL_MOBILITY'],
  },
];

export const SCH_PRIORITY_TOPIC_OPTIONS = [
  'Okul Müfredatında Yenilikçi Pedagoji ve Öğretim Yöntemleri',
  'Yabancı Dil Öğretimi ve CLIL Uygulamaları',
  'Kapsayıcılık, Çeşitlilik ve Özel Eğitim Desteği',
  'Erken Okul Terkini Önleme ve Öğrenci Rehberliği',
  'STEM, Dijital Eğitim ve Medya Okuryazarlığı',
  'Yeşil Beceriler, İklim Değişikliği ve Sürdürülebilir Okullar',
  'Avrupa Değerleri, Demokratik Katılım ve eTwinning İşbirliği',
];

export const SCH_PRIORITY_TOPIC_OPTIONS_EN: Record<string, string> = {
  'Okul Müfredatında Yenilikçi Pedagoji ve Öğretim Yöntemleri': 'Innovative Pedagogy & Teaching Methods in School Curricula',
  'Yabancı Dil Öğretimi ve CLIL Uygulamaları': 'Foreign Language Teaching & CLIL Practices',
  'Kapsayıcılık, Çeşitlilik ve Özel Eğitim Desteği': 'Inclusion, Diversity & Special Educational Needs Support',
  'Erken Okul Terkini Önleme ve Öğrenci Rehberliği': 'Early School Leaving Prevention & Pupil Guidance',
  'STEM, Dijital Eğitim ve Medya Okuryazarlığı': 'STEM, Digital Education & Media Literacy',
  'Yeşil Beceriler, İklim Değişikliği ve Sürdürülebilir Okullar': 'Green Skills, Climate Action & Sustainable Schools',
  'Avrupa Değerleri, Demokratik Katılım ve eTwinning İşbirliği': 'European Values, Democratic Participation & eTwinning Cooperation',
};

export interface Ka120ExtractedData {
  isRecognizedKa120: boolean;
  unrecognizedReason?: string;
  sectorCode?: Ka121SectorCode;
  actionCode?: Ka121ActionCode;
  applicantName?: string;
  applicantOid?: string;
  applicantCity?: string;
  accreditationCode?: string;
  projectTitle?: string;
  projectAcronym?: string;
  mainActivityType?: 'VET_SCHOOL' | 'VET_PROVIDER' | 'COMPANY' | 'OTHER';
  yearsOfVetExperience?: number;
  learnerProfileSummary?: string;
  totalVetLearnersCount?: number;
  teachingStaffCount?: number;
  nonTeachingStaffCount?: number;
  needs?: Array<{
    id?: string;
    title: string;
    evidence?: string;
    targetGroup?: string;
  }>;
  objectives?: Array<{
    id?: string;
    title: string;
    targetIndicator?: string;
    measurementTool?: string;
  }>;
  qualityTeam?: {
    inclusionApproach?: string;
    greenPractices?: string;
    digitalToolsUsage?: string;
    democraticParticipation?: string;
    selectionCriteriaSummary?: string;
    preparationPlanSummary?: string;
    monitoringMentorshipPlan?: string;
    institutionalIntegrationPlan?: string;
    internalDissemination?: string;
    externalDissemination?: string;
    euVisibilityMeasures?: string;
    legalRepresentativeName?: string;
    legalRepresentativeRole?: string;
    legalRepresentativeEmail?: string;
    coordinatorName?: string;
    coordinatorRole?: string;
    coordinatorEmail?: string;
    priorityTopics?: string[];
  };
}

export const PRIORITY_TOPIC_OPTIONS = [
  'Mesleki Eğitimde Dijital Beceriler ve Endüstri 4.0',
  'Yeşil Beceriler ve Sürdürülebilir Kalkınma',
  'Kapsayıcılık, Çeşitlilik ve Fırsat Eşitliği',
  'İş Temelli Öğrenme ve Okul-Sektör İşbirliği',
  'Yabancı Dil Yetkinliği ve Kültürlerarası Diyalog',
  'Erken Okul Terkini Önleme ve Rehberlik',
  'Mesleki Mükemmeliyet ve Yenilikçi Pedagoji',
];

export const PRIORITY_TOPIC_OPTIONS_EN: Record<string, string> = {
  'Mesleki Eğitimde Dijital Beceriler ve Endüstri 4.0': 'Digital Skills in VET & Industry 4.0',
  'Yeşil Beceriler ve Sürdürülebilir Kalkınma': 'Green Skills & Sustainable Development',
  'Kapsayıcılık, Çeşitlilik ve Fırsat Eşitliği': 'Inclusion, Diversity & Equal Opportunities',
  'İş Temelli Öğrenme ve Okul-Sektör İşbirliği': 'Work-Based Learning & School-Industry Cooperation',
  'Yabancı Dil Yetkinliği ve Kültürlerarası Diyalog': 'Foreign Language Proficiency & Intercultural Dialogue',
  'Erken Okul Terkini Önleme ve Rehberlik': 'Early School Leaving Prevention & Counseling',
  'Mesleki Mükemmeliyet ve Yenilikçi Pedagoji': 'Vocational Excellence & Innovative Pedagogy',
};

export const VET_PROGRAM_OPTIONS = [
  'Anadolu Meslek Programı (AMP)',
  'Anadolu Teknik Programı (ATP)',
  'Mesleki Eğitim Merkezi Programı (MEMP - Çıraklık/Kalfalık)',
  'Özel Mesleki Eğitim / Özel Gereksinimli Öğreniciler',
  'Meslek Yüksekokulu Ön Lisans Programı',
  'Yetişkin Sürekli Mesleki Eğitim ve Sertifikasyon',
];

export const VET_PROGRAM_OPTIONS_EN: Record<string, string> = {
  'Anadolu Meslek Programı (AMP)': 'Anatolian Vocational Program (AMP)',
  'Anadolu Teknik Programı (ATP)': 'Anatolian Technical Program (ATP)',
  'Mesleki Eğitim Merkezi Programı (MEMP - Çıraklık/Kalfalık)': 'Vocational Training Center Program (Apprenticeship)',
  'Özel Mesleki Eğitim / Özel Gereksinimli Öğreniciler': 'Special Needs Vocational Education',
  'Meslek Yüksekokulu Ön Lisans Programı': 'Vocational College Associate Degree',
  'Yetişkin Sürekli Mesleki Eğitim ve Sertifikasyon': 'Adult Continuing VET & Certification',
};

export const SUPPORTING_ORG_TASK_OPTIONS = [
  'Seyahat, Transfer ve Lojistik Düzenlemeleri',
  'Konaklama ve Güvenli Yaşam Şartlarının Sağlanması',
  'Kültürel Oryantasyon ve Rehberlik Hizmetleri',
  'İşletme ve Atölye Eşleştirmesi',
  'Yerel İdari ve Yasal Süreç Desteği',
];

export const SUPPORTING_ORG_TASK_OPTIONS_EN: Record<string, string> = {
  'Seyahat, Transfer ve Lojistik Düzenlemeleri': 'Travel, Transfers & Logistics Arrangements',
  'Konaklama ve Güvenli Yaşam Şartlarının Sağlanması': 'Accommodation & Safe Living Arrangements',
  'Kültürel Oryantasyon ve Rehberlik Hizmetleri': 'Cultural Orientation & Guidance Services',
  'İşletme ve Atölye Eşleştirmesi': 'Host Enterprise & Workshop Matching',
  'Yerel İdari ve Yasal Süreç Desteği': 'Local Administrative & Legal Support',
};

export const INCLUSION_CATEGORY_OPTIONS = [
  'Ekonomik Engeller (Düşük gelir, burs ihtiyacı)',
  'Coğrafi Engeller (Kırsal veya dezavantajlı bölge)',
  'Engellilik ve Özel Eğitim İhtiyacı',
  'Sosyal ve Kültürel Engeller (Göçmen, koruma altında)',
  'Eğitimsel Güçlükler (Öğrenme güçlüğü)',
];

export const INCLUSION_CATEGORY_OPTIONS_EN: Record<string, string> = {
  'Ekonomik Engeller (Düşük gelir, burs ihtiyacı)': 'Economic Obstacles (Low income, grant need)',
  'Coğrafi Engeller (Kırsal veya dezavantajlı bölge)': 'Geographical Obstacles (Rural or remote area)',
  'Engellilik ve Özel Eğitim İhtiyacı': 'Disability & Special Educational Needs',
  'Sosyal ve Kültürel Engeller (Göçmen, koruma altında)': 'Social & Cultural Obstacles (Migrant, foster care)',
  'Eğitimsel Güçlükler (Öğrenme güçlüğü)': 'Educational Difficulties (Learning challenges)',
};

export const DEFAULT_DRAFT_STATE: ApplicationDraftState = {
  formType: 'KA122',
  lastUpdated: new Date().toISOString(),
  isDraftCompleted: false,
  context: {
    formType: 'KA122',
    sectorCode: 'VET',
    actionCode: 'KA121-VET',
    applicantName: '',
    applicantOid: '',
    applicantCity: '',
    projectTitle: '',
    projectAcronym: '',
    projectTitleEn: '',
    projectStartDate: '2026-10-01',
    projectDurationMonths: 12,
    applicationLanguage: 'en',
    pastKa122Count: 0,
    accreditationCode: '',
  },
  orgProfile: {
    mainActivityType: 'VET_SCHOOL',
    vetProgramTypes: ['Anadolu Meslek Programı (AMP)'],
    learnerProfileSummary: '',
    hasFewerOpportunitiesLearners: false,
    fewerOpportunitiesPercentage: 0,
    yearsOfVetExperience: 10,
    totalVetLearnersCount: 450,
    teachingStaffCount: 35,
    nonTeachingStaffCount: 8,
    hasSupportingOrg: false,
    supportingOrgTasks: [],
  },
  needs: [
    {
      id: 'need-1',
      title: '',
      evidence: '',
      targetGroup: '',
    },
  ],
  objectives: [
    {
      id: 'obj-1',
      needIdRef: 'need-1',
      title: '',
      targetIndicator: '',
      measurementTool: '',
    },
  ],
  activityDetails: {
    activityType: 'VET_SHORT_TERM',
    activityGoalSummary: '',
    targetCountries: ['DE'],
    hostKnown: true,
    hostName: '',
    hostCountry: 'DE',
    totalParticipants: 5,
    standardDurationDays: 14,
    allSameDuration: true,
    durationGroups: [],
    includeTravelDays: true,
    travelDaysPerPerson: 2,
    greenTravelParticipantsCount: 0,
    mainTravelMode: 'FLIGHT',
    accompanyingRequired: false,
    accompanyingCount: 0,
    accompanyingDays: 14,
    accompanyingReason: 'UNDERAGE',
    accompanyingFullDuration: true,
    hasBlendedMobility: false,
    blendedParticipantsCount: 0,
    blendedVirtualActivities: '',
    hasInclusionSupport: false,
    inclusionCount: 0,
    inclusionCategories: [],
    inclusionSupportType: 'UNIT_COST',
    inclusionReasonNotes: '',
    hasExceptionalCosts: false,
    exceptionalCostType: 'VISA_RESIDENCE',
    exceptionalCostAmountEur: 0,
    exceptionalCostJustification: '',
    hasPreparatoryVisit: false,
    preparatoryVisitPersons: 0,
    preparatoryVisitDays: 3,
    preparatoryVisitJustification: '',
    hasCourseFees: false,
    courseFeesEur: 0,
    linguisticSupportMode: 'OLS',
  },
  qualityTeam: {
    inclusionApproach: 'Tüm katılımcı adaylarına eşit fırsat sunulacak, şeffaf objektif puanlama ile seçim yapılacaktır.',
    greenPractices: 'Dijital dokümantasyon, atık azaltımı ve mümkün olan hatlarda çevre dostu ulaşım teşvik edilecektir.',
    digitalToolsUsage: 'Ön hazırlık ve iletişimde Erasmus+ OLS, Europass ve çevrim içi toplantı platformları kullanılacaktır.',
    democraticParticipation: 'Katılımcıların proje karar süreçlerinde aktif rol almaları ve AB yurttaşlığı bilinci desteklenecektir.',
    legalRepresentativeName: '',
    legalRepresentativeRole: 'Okul Müdürü',
    legalRepresentativeEmail: '',
    coordinatorName: '',
    coordinatorRole: 'Proje Koordinatörü / İngilizce Öğretmeni',
    coordinatorEmail: '',
    selectionCriteriaSummary: 'Akademik başarı (%30), Mesleki motivasyon (%30), Dil düzeyi (%20), Mülakat (%20).',
    preparationPlanSummary: '20 saat mesleki terimler yabancı dil eğitimi, 10 saat kültürel oryantasyon ve iş güvenliği eğitimi.',
    recognitionMethod: 'EUROPASS_MOBILITY',
    monitoringMentorshipPlan: 'Ev sahibi işletme mentoru ile haftalık değerlendirme oturumu ve refakatçi öğretmen takibi.',
    emergencyCrisisProtocol: '24/7 acil iletişim hattı, seyahat sağlık sigortası ve konsolosluk acil durum bildirimi.',
    institutionalIntegrationPlan: 'Hareketlilik çıktılarının zümre öğretmenler kurulu ile okul müfredatına ve atölye planlarına aktarımı.',
    internalDissemination: 'Okul genelinde bilgilendirme panosu, Erasmus Günleri (ErasmusDays) sunumu ve deneyim paylaşım atölyesi.',
    externalDissemination: 'İlçe MEM, yerel sanayi odası ve kardeş okulların katılımıyla proje sonuç çalıştayı düzenlenmesi.',
    euVisibilityMeasures: 'Okul web sitesi, sosyal medya hesapları ve basın bültenlerinde AB ve Erasmus+ logosu ile görünürlük.',
    priorityTopics: ['Mesleki Eğitimde Dijital Beceriler ve Endüstri 4.0'],
  },
  declarations: {
    confirmAccreditationOrPlan: true,
    confirmAbsorptionCapacity: true,
    confirmErasmusQualityStandards: true,
    confirmNoConflictOfInterest: true,
    confirmNoDoubleFunding: true,
    confirmDeclarationOnHonour: true,
  },
  ka120ImportedFields: {},
};

/**
 * Calculates duration in days between two ISO date strings (inclusive of start and end date).
 * Activity days represent physical working/learning days.
 * In Erasmus+, travel days (1-2 days) are tracked separately.
 */
export function calculateDurationDaysFromDates(
  startDateStr?: string,
  endDateStr?: string
): number | null {
  if (!startDateStr || !endDateStr) return null;
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  const diffTime = end.getTime() - start.getTime();
  if (diffTime < 0) return null;
  return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Normalizes legacy SCH/course codes and canonical KA122-SCH activity codes.
 */
export function normalizeSchActivityType(
  activityType: string | undefined | null,
): Ka122SchActivityTypeCode | null {
  if (!activityType) return null;
  const legacyMap: Record<string, Ka122SchActivityTypeCode> = {
    SCH_GROUP_MOBILITY: 'SCHOOL_GROUP_MOBILITY',
    SCH_SHORT_TERM_PUPIL: 'SHORT_TERM_PUPIL_MOBILITY',
    SCH_LONG_TERM_PUPIL: 'LONG_TERM_PUPIL_MOBILITY',
    COURSES_TRAINING: 'STAFF_COURSES',
    STAFF_COURSE_TRAINING: 'STAFF_COURSES',
  };
  if (legacyMap[activityType]) {
    return legacyMap[activityType];
  }
  if (activityType in OFFICIAL_SCH_ACTIVITIES) {
    return activityType as Ka122SchActivityTypeCode;
  }
  return null;
}

/**
 * Returns true if the given activity type represents school pupil mobility.
 */
export function isSchPupilActivity(activityType: string | undefined | null): boolean {
  const normalized = normalizeSchActivityType(activityType);
  return normalized ? OFFICIAL_SCH_ACTIVITIES[normalized].isPupilActivity : false;
}

/**
 * Returns recommended maximum pupils per accompanying teacher by school level.
 */
export function getRecommendedMaxPupilsPerTeacher(level?: SchoolEducationLevel): number {
  if (level && SCHOOL_EDUCATION_LEVELS[level]) {
    return SCHOOL_EDUCATION_LEVELS[level].recommendedMaxPupilsPerTeacher;
  }
  return SCHOOL_EDUCATION_LEVELS.UPPER_SECONDARY_GENERAL.recommendedMaxPupilsPerTeacher;
}

export interface Ka122SchValidationIssue {
  code: string;
  field?: string;
  messageTr: string;
  messageEn: string;
}

export interface Ka122SchCourseFeeBudgetInfo {
  dailyFeeEur: number;
  fundedDaysPerParticipant: number;
  maxFeePerParticipantEur: number;
  totalRequestedCourseDays: number;
  totalFundedCourseDays: number;
  totalEstimatedCourseFeeEur: number;
  exceedsTenDayCap: boolean;
  exceedsTwentyDayWarning: boolean;
}

export interface Ka122SchActivityValidationInput {
  activityType: string;
  participantCount: number;
  durationDays: number;
  primarySchoolLevel?: SchoolEducationLevel;
  pupilSafety?: Partial<Ka122SchPupilSafetyAndSupervision>;
}

export interface Ka122SchActivityValidationResult {
  isValid: boolean;
  normalizedActivityType: Ka122SchActivityTypeCode | null;
  isPupilActivity: boolean;
  errors: Ka122SchValidationIssue[];
  warnings: Ka122SchValidationIssue[];
  recommendedMinAccompanyingTeachers: number;
  pupilsPerAccompanyingTeacherRatio: number | null;
  courseFeeBudgetInfo?: Ka122SchCourseFeeBudgetInfo;
}

const VALID_SCH_ACCOMMODATION_TYPES: SchAccommodationType[] = [
  'HOST_FAMILY',
  'SCHOOL_DORMITORY',
  'YOUTH_HOSTEL_SUPERVISED',
  'HOTEL_SUPERVISED',
];

function validatePupilSafetyRequirements(
  safety: Partial<Ka122SchPupilSafetyAndSupervision> | undefined,
  participantCount: number,
  recommendedMinTeachers: number,
  maxRatio: number,
  errors: Ka122SchValidationIssue[],
  warnings: Ka122SchValidationIssue[],
): number | null {
  if (!safety) {
    errors.push({
      code: 'PUPIL_SAFETY_REQUIRED',
      field: 'pupilSafety',
      messageTr: 'Öğrenci hareketliliklerinde veli onayı, refakatçi öğretmen ve konaklama güvenliği alanları zorunludur.',
      messageEn: 'Parental consent, accompanying teacher, and safe accommodation fields are mandatory for pupil mobility.',
    });
    return null;
  }

  if (safety.parentalConsentRequired !== true || safety.parentalConsentProtocolConfirmed !== true) {
    errors.push({
      code: 'PARENTAL_CONSENT_REQUIRED',
      field: 'pupilSafety.parentalConsentProtocolConfirmed',
      messageTr: 'Reşit olmayan okul öğrencileri için yazılı veli onayı/muvafakatı protokolü onaylanmalıdır.',
      messageEn: 'Written parental consent protocol must be confirmed for school pupil mobility.',
    });
  }

  const teachersCount = safety.accompanyingTeachersCount ?? 0;
  let ratio: number | null = null;

  if (!Number.isFinite(teachersCount) || teachersCount < 1) {
    errors.push({
      code: 'ACCOMPANYING_TEACHER_REQUIRED',
      field: 'pupilSafety.accompanyingTeachersCount',
      messageTr: 'Öğrenci hareketliliklerinde en az 1 refakatçi öğretmen görevlendirilmesi zorunludur.',
      messageEn: 'At least 1 accompanying teacher is mandatory for pupil mobility activities.',
    });
  } else {
    ratio = Number((Math.max(1, participantCount) / teachersCount).toFixed(2));
    if (teachersCount < recommendedMinTeachers) {
      warnings.push({
        code: 'ACCOMPANYING_RATIO_EXCEEDED',
        field: 'pupilSafety.accompanyingTeachersCount',
        messageTr: `Bu okul kademesi için önerilen oran en fazla ${maxRatio} öğrenciye 1 refakatçi öğretmendir (önerilen en az ${recommendedMinTeachers} refakatçi).`,
        messageEn: `Recommended ratio for this school level is max ${maxRatio} pupils per accompanying teacher (at least ${recommendedMinTeachers} recommended).`,
      });
    }
  }

  if (!safety.accommodationType || !VALID_SCH_ACCOMMODATION_TYPES.includes(safety.accommodationType)) {
    errors.push({
      code: 'ACCOMMODATION_TYPE_REQUIRED',
      field: 'pupilSafety.accommodationType',
      messageTr: 'Öğrenciler için güvenli konaklama türü (Ev Sahibi Aile veya Okul Yurdu/Denetimli Konaklama) seçilmelidir.',
      messageEn: 'A safe accommodation type (Host Family or Supervised Dormitory/Accommodation) must be selected.',
    });
  } else if (safety.accommodationType === 'HOST_FAMILY' && !safety.hostFamilyVettingProtocol?.trim()) {
    errors.push({
      code: 'HOST_FAMILY_VETTING_REQUIRED',
      field: 'pupilSafety.hostFamilyVettingProtocol',
      messageTr: 'Ev sahibi aile konaklaması için aile tarama ve adli sicil güvenlik protokolü girilmelidir.',
      messageEn: 'Host family vetting and background-check protocol is required for host family stays.',
    });
  } else if (safety.accommodationType !== 'HOST_FAMILY' && !safety.dormitorySupervisionPlan?.trim()) {
    errors.push({
      code: 'DORMITORY_SUPERVISION_REQUIRED',
      field: 'pupilSafety.dormitorySupervisionPlan',
      messageTr: 'Yurt veya denetimli konaklama için gece gözetimi ve güvenlik planı girilmelidir.',
      messageEn: 'Supervision and overnight safety plan is required for dormitory or hostel stays.',
    });
  }

  if (!safety.schoolFamilyCommunicationPlan?.trim()) {
    errors.push({
      code: 'SCHOOL_FAMILY_COMM_REQUIRED',
      field: 'pupilSafety.schoolFamilyCommunicationPlan',
      messageTr: 'Hareketlilik süresince okul-aile iletişim ve bilgilendirme planı tanımlanmalıdır.',
      messageEn: 'A school-family communication plan during the mobility must be specified.',
    });
  }

  if (safety.minorSafeguardingPolicyConfirmed !== true) {
    errors.push({
      code: 'MINOR_SAFEGUARDING_REQUIRED',
      field: 'pupilSafety.minorSafeguardingPolicyConfirmed',
      messageTr: 'Reşit olmayan çocuk koruma (safeguarding) politikası teyit edilmelidir.',
      messageEn: 'Minor safeguarding policy compliance must be confirmed.',
    });
  }

  if (safety.emergencyContact24hAvailable !== true) {
    errors.push({
      code: 'EMERGENCY_CONTACT_24H_REQUIRED',
      field: 'pupilSafety.emergencyContact24hAvailable',
      messageTr: '7/24 acil durum okul ve veli irtibat hattı taahhüt edilmelidir.',
      messageEn: 'A 24/7 emergency school-family contact line must be confirmed.',
    });
  }

  return ratio;
}

/**
 * Validates a single KA122-SCH activity against official duration, participant,
 * course-fee budget cap, and mandatory minor safety / accompanying rules.
 */
export function validateKa122SchActivity(
  input: Ka122SchActivityValidationInput,
): Ka122SchActivityValidationResult {
  const errors: Ka122SchValidationIssue[] = [];
  const warnings: Ka122SchValidationIssue[] = [];
  const normalized = normalizeSchActivityType(input.activityType);

  if (!normalized) {
    errors.push({
      code: 'INVALID_SCH_ACTIVITY_TYPE',
      field: 'activityType',
      messageTr: `Geçersiz Okul Eğitimi (KA122-SCH) faaliyet türü: ${input.activityType}`,
      messageEn: `Invalid School Education (KA122-SCH) activity type: ${input.activityType}`,
    });
    return {
      isValid: false,
      normalizedActivityType: null,
      isPupilActivity: false,
      errors,
      warnings,
      recommendedMinAccompanyingTeachers: 0,
      pupilsPerAccompanyingTeacherRatio: null,
    };
  }

  const config = OFFICIAL_SCH_ACTIVITIES[normalized];
  const { durationDays, participantCount, primarySchoolLevel } = input;

  if (!Number.isFinite(durationDays) || durationDays < config.minDays || durationDays > config.maxDays) {
    errors.push({
      code: 'DURATION_OUT_OF_RANGE',
      field: 'durationDays',
      messageTr: `${config.nameTr} için faaliyet süresi ${config.minDays}–${config.maxDays} gün aralığında olmalıdır (girilen: ${durationDays}).`,
      messageEn: `Duration for ${config.nameEn} must be between ${config.minDays} and ${config.maxDays} days (received: ${durationDays}).`,
    });
  }

  if (!Number.isFinite(participantCount) || participantCount < config.minParticipants) {
    errors.push({
      code: 'MIN_PARTICIPANTS_NOT_MET',
      field: 'participantCount',
      messageTr: `${config.nameTr} için en az ${config.minParticipants} katılımcı gereklidir (girilen: ${participantCount}).`,
      messageEn: `${config.nameEn} requires at least ${config.minParticipants} participant(s) (received: ${participantCount}).`,
    });
  } else if (participantCount > KA122_SCH_RULES.maxTotalParticipants) {
    warnings.push({
      code: 'MAX_KA122_PARTICIPANTS_EXCEEDED',
      field: 'participantCount',
      messageTr: `Katılımcı sayısı (${participantCount}), KA122 proje başına azami ${KA122_SCH_RULES.maxTotalParticipants} kişi sınırını aşmaktadır.`,
      messageEn: `Participant count (${participantCount}) exceeds the KA122 cap of ${KA122_SCH_RULES.maxTotalParticipants} participants per project.`,
    });
  }

  const courseFeeBudgetInfo =
    normalized === 'STAFF_COURSES'
      ? buildStaffCourseFeeBudgetInfo(durationDays, participantCount, warnings)
      : undefined;

  let recommendedMinAccompanyingTeachers = 0;
  let pupilsPerAccompanyingTeacherRatio: number | null = null;

  if (config.isPupilActivity) {
    const maxRatio = getRecommendedMaxPupilsPerTeacher(primarySchoolLevel);
    recommendedMinAccompanyingTeachers = Math.max(
      1,
      Math.ceil(Math.max(1, participantCount) / maxRatio),
    );
    pupilsPerAccompanyingTeacherRatio = validatePupilSafetyRequirements(
      input.pupilSafety,
      participantCount,
      recommendedMinAccompanyingTeachers,
      maxRatio,
      errors,
      warnings,
    );

    if (
      primarySchoolLevel === 'PRESCHOOL' &&
      (normalized === 'SHORT_TERM_PUPIL_MOBILITY' || normalized === 'LONG_TERM_PUPIL_MOBILITY')
    ) {
      warnings.push({
        code: 'PRESCHOOL_INDIVIDUAL_MOBILITY_WARNING',
        field: 'activityType',
        messageTr: 'Okul öncesi yaş grubu için bireysel uzun/kısa dönem öğrenci hareketliliği yerine refakatçili grup veya personel hareketliliği önerilir.',
        messageEn: 'For preschool learners, accompanied group or staff mobility is recommended instead of individual pupil mobility.',
      });
    }
  }

  return {
    isValid: errors.length === 0,
    normalizedActivityType: normalized,
    isPupilActivity: config.isPupilActivity,
    errors,
    warnings,
    recommendedMinAccompanyingTeachers,
    pupilsPerAccompanyingTeacherRatio,
    ...(courseFeeBudgetInfo ? { courseFeeBudgetInfo } : {}),
  };
}

export type Ka122SchRecommendedPathway =
  | 'KA122-SCH'
  | 'KA121-SCH'
  | 'KA120-SCH'
  | 'NEEDS_CORRECTION';

export interface Ka122SchDecisionCheckItem {
  id: string;
  titleTr: string;
  titleEn: string;
  passed: boolean;
  status: 'eligible' | 'warning' | 'ineligible' | 'recommend_ka120' | 'recommend_ka121';
  messageTr: string;
  messageEn: string;
}

export interface Ka122SchDecisionInput {
  orgProfile: Ka122SchOrgProfile;
  projectDurationMonths: number;
  activities: Array<{
    id?: string;
    activityType: string;
    participantCount: number;
    durationDays: number;
    pupilSafety?: Partial<Ka122SchPupilSafetyAndSupervision>;
  }>;
  pedagogicalPlan?: Partial<Ka122SchPedagogicalPlan>;
  hasDisseminationPlan?: boolean;
}

export interface Ka122SchDecisionResult {
  isEligible: boolean;
  recommendedPathway: Ka122SchRecommendedPathway;
  readinessScore: number;
  totalParticipants: number;
  summaryTitleTr: string;
  summaryTitleEn: string;
  summaryMessageTr: string;
  summaryMessageEn: string;
  checks: Ka122SchDecisionCheckItem[];
  activityResults: Ka122SchActivityValidationResult[];
}

function computeSchReadinessScore(
  input: Ka122SchDecisionInput,
  activityResults: Ka122SchActivityValidationResult[],
  totalParticipants: number,
): number {
  const { orgProfile, projectDurationMonths, pedagogicalPlan, hasDisseminationPlan } = input;
  const eligibilityScore =
    !orgProfile.hasKa120SchAccreditation &&
      orgProfile.pastKa122SchGrantsCount < KA122_SCH_RULES.maxPastGrantsIn5Years &&
      projectDurationMonths >= KA122_SCH_RULES.minProjectDurationMonths &&
      projectDurationMonths <= KA122_SCH_RULES.maxProjectDurationMonths &&
      totalParticipants > 0 &&
      totalParticipants <= KA122_SCH_RULES.maxTotalParticipants &&
      orgProfile.schoolLevels.length > 0 &&
      orgProfile.totalPupilsCount > 0 &&
      orgProfile.totalTeachersCount > 0
      ? 100
      : 35;

  const needsCount = pedagogicalPlan?.selectedNeeds?.length ?? 0;
  const needsScore = needsCount >= 2 ? 100 : needsCount === 1 ? 70 : 30;

  const objCount = pedagogicalPlan?.selectedObjectives?.length ?? 0;
  const hasIntegration = Boolean(pedagogicalPlan?.curriculumIntegrationPlan?.trim());
  const curriculumScore =
    objCount >= 2 || (objCount >= 1 && hasIntegration) ? 100 : objCount === 1 ? 70 : 30;

  const hasInclusionFocus =
    orgProfile.hasFewerOpportunitiesPupils ||
    Boolean(
      pedagogicalPlan?.selectedNeeds?.some((id) => id.includes('inclusion') || id.includes('esl')),
    );
  const inclusionScore =
    orgProfile.hasFewerOpportunitiesPupils && hasInclusionFocus ? 100 : hasInclusionFocus ? 75 : 50;

  const pupilResults = activityResults.filter((r) => r.isPupilActivity);
  const pupilSafetyScore =
    pupilResults.length === 0
      ? 100
      : pupilResults.every((r) => r.isValid)
        ? pupilResults.some((r) => r.warnings.length > 0)
          ? 85
          : 100
        : 20;

  const disseminationScore =
    hasDisseminationPlan || Boolean(pedagogicalPlan?.wholeSchoolDisseminationPlan?.trim())
      ? 100
      : 40;

  const scoreMap: Record<string, number> = {
    eligibility_quota: eligibilityScore,
    pedagogical_needs: needsScore,
    curriculum_language_stem: curriculumScore,
    inclusion_esl: inclusionScore,
    pupil_safety_accompanying: pupilSafetyScore,
    dissemination_etwinning: disseminationScore,
  };

  const total = SCH_DECISION_MATRIX_WEIGHTS.reduce(
    (sum, item) => sum + ((scoreMap[item.id] ?? 50) * item.weightPercent) / 100,
    0,
  );
  return Math.round(total);
}

/**
 * Evaluates full KA122-SCH project eligibility, 5-year grant quota, activity rules,
 * minor safety compliance, and weighted readiness score.
 */
export function evaluateKa122SchDecisionMatrix(
  input: Ka122SchDecisionInput,
): Ka122SchDecisionResult {
  const { orgProfile, projectDurationMonths, activities } = input;
  const checks: Ka122SchDecisionCheckItem[] = [];

  const isAccredited = orgProfile.hasKa120SchAccreditation === true;
  checks.push({
    id: 'accreditation',
    titleTr: 'KA120-SCH Akreditasyon Durumu',
    titleEn: 'KA120-SCH Accreditation Status',
    passed: !isAccredited,
    status: isAccredited ? 'recommend_ka121' : 'eligible',
    messageTr: isAccredited
      ? 'Okulunuz KA120-SCH akreditasyonuna sahiptir; KA122-SCH yerine yıllık bütçe talebi için KA121-SCH yolunu kullanmalıdır.'
      : 'Okulunuz akredite değildir ve KA122-SCH kısa dönemli hareketlilik projesine başvurabilir.',
    messageEn: isAccredited
      ? 'Your school holds KA120-SCH accreditation and should apply via KA121-SCH rather than KA122-SCH.'
      : 'Your school is non-accredited and eligible for a KA122-SCH short-term mobility project.',
  });

  const pastGrants = orgProfile.pastKa122SchGrantsCount ?? 0;
  const underGrantCap = pastGrants < KA122_SCH_RULES.maxPastGrantsIn5Years;
  checks.push({
    id: 'past_grants_quota',
    titleTr: '5 Ardışık Çağrı Yılında Maks. 3 KA122-SCH Proje Limiti',
    titleEn: '5-Year Maximum 3 KA122-SCH Grants Limit',
    passed: underGrantCap,
    status: underGrantCap ? 'eligible' : 'recommend_ka120',
    messageTr: underGrantCap
      ? `Son 5 çağrı yılındaki KA122-SCH proje sayısı (${pastGrants}/3) limit dahilindedir.`
      : `Son 5 yılda azami 3 KA122-SCH hibesi hakkına (${pastGrants}) ulaşıldığı için KA120-SCH akreditasyonuna başvurulmalıdır.`,
    messageEn: underGrantCap
      ? `Past KA122-SCH grants in 5 call years (${pastGrants}/3) are within the allowed limit.`
      : `Reached the 3-grant limit in 5 consecutive call years (${pastGrants}); apply for KA120-SCH Accreditation.`,
  });

  const validDuration =
    projectDurationMonths >= KA122_SCH_RULES.minProjectDurationMonths &&
    projectDurationMonths <= KA122_SCH_RULES.maxProjectDurationMonths;
  checks.push({
    id: 'project_duration',
    titleTr: 'Proje Süresi (6–18 Ay)',
    titleEn: 'Project Duration (6–18 Months)',
    passed: validDuration,
    status: validDuration ? 'eligible' : 'ineligible',
    messageTr: validDuration
      ? `Proje süresi (${projectDurationMonths} ay) resmi 6–18 ay aralığına uygundur.`
      : `KA122-SCH proje süresi 6 ile 18 ay arasında olmalıdır (girilen: ${projectDurationMonths} ay).`,
    messageEn: validDuration
      ? `Project duration (${projectDurationMonths} months) is within the official 6–18 month range.`
      : `KA122-SCH project duration must be between 6 and 18 months (received: ${projectDurationMonths}).`,
  });

  const totalParticipants = activities.reduce(
    (sum, act) => sum + (Number.isFinite(act.participantCount) ? Math.max(0, act.participantCount) : 0),
    0,
  );
  const withinCap = totalParticipants > 0 && totalParticipants <= KA122_SCH_RULES.maxTotalParticipants;
  checks.push({
    id: 'participant_cap',
    titleTr: 'Toplam Katılımcı Kotası (Maks. 30)',
    titleEn: 'Total Participant Cap (Max 30)',
    passed: withinCap,
    status: totalParticipants > KA122_SCH_RULES.maxTotalParticipants
      ? 'recommend_ka120'
      : totalParticipants === 0
        ? 'ineligible'
        : 'eligible',
    messageTr:
      totalParticipants > KA122_SCH_RULES.maxTotalParticipants
        ? `Toplam katılımcı sayısı (${totalParticipants}) KA122 kotası olan 30 kişiyi aşmaktadır; KA120-SCH önerilir.`
        : totalParticipants === 0
          ? 'En az 1 geçerli hareketlilik faaliyeti ve katılımcı eklenmelidir.'
          : `Toplam ${totalParticipants} katılımcı KA122 azami 30 kişi sınırına uygundur.`,
    messageEn:
      totalParticipants > KA122_SCH_RULES.maxTotalParticipants
        ? `Total participants (${totalParticipants}) exceed the KA122 cap of 30; KA120-SCH Accreditation is recommended.`
        : totalParticipants === 0
          ? 'At least 1 mobility activity with participants must be included.'
          : `Total of ${totalParticipants} participants complies with the KA122 cap of 30.`,
  });

  const activityResults = activities.map((act) =>
    validateKa122SchActivity({
      activityType: act.activityType,
      participantCount: act.participantCount,
      durationDays: act.durationDays,
      primarySchoolLevel: orgProfile.primarySchoolLevel,
      pupilSafety: act.pupilSafety,
    }),
  );

  const allActivitiesValid = activities.length > 0 && activityResults.every((r) => r.isValid);
  const hasSafetyError = activityResults.some(
    (r) => r.isPupilActivity && r.errors.some((e) => e.field?.startsWith('pupilSafety')),
  );

  checks.push({
    id: 'activities_and_safety',
    titleTr: 'Faaliyet Kuralları ve Öğrenci Güvenliği Kontrolleri',
    titleEn: 'Activity Rules & Pupil Safeguarding Checks',
    passed: allActivitiesValid,
    status: allActivitiesValid ? 'eligible' : 'ineligible',
    messageTr: allActivitiesValid
      ? 'Tüm faaliyet süreleri, katılımcı sınırları ve öğrenci güvenlik/refakatçi zorunlulukları karşılanmaktadır.'
      : hasSafetyError
        ? 'Öğrenci hareketliliklerinde zorunlu veli onayı, refakatçi öğretmen veya konaklama güvenlik alanları eksiktir.'
        : 'Bir veya daha fazla faaliyet resmi süre veya minimum katılımcı kuralını ihlal etmektedir.',
    messageEn: allActivitiesValid
      ? 'All activity durations, participant bounds, and pupil safety/accompanying requirements are satisfied.'
      : hasSafetyError
        ? 'Mandatory parental consent, accompanying teacher, or safe accommodation fields are incomplete for pupil mobility.'
        : 'One or more activities violate official duration or minimum participant rules.',
  });

  const readinessScore = computeSchReadinessScore(input, activityResults, totalParticipants);

  let recommendedPathway: Ka122SchRecommendedPathway = 'KA122-SCH';
  let isEligible = true;
  let summaryTitleTr = 'KA122-SCH İçin Uygun';
  let summaryTitleEn = 'Eligible for KA122-SCH';
  let summaryMessageTr = 'Okulunuz ve planlanan faaliyetler resmi KA122-SCH Okul Eğitimi kurallarıyla uyumludur.';
  let summaryMessageEn = 'Your school and planned activities comply with official KA122-SCH School Education rules.';

  if (isAccredited) {
    recommendedPathway = 'KA121-SCH';
    isEligible = false;
    summaryTitleTr = 'KA121-SCH Yıllık Hibe Yolu Önerilir';
    summaryTitleEn = 'KA121-SCH Annual Grant Pathway Recommended';
    summaryMessageTr = 'KA120-SCH akreditasyonunuz bulunduğu için KA122-SCH yerine KA121-SCH üzerinden bütçe talep etmelisiniz.';
    summaryMessageEn = 'Because your school holds KA120-SCH accreditation, apply via KA121-SCH instead of KA122-SCH.';
  } else if (!underGrantCap || totalParticipants > KA122_SCH_RULES.maxTotalParticipants) {
    recommendedPathway = 'KA120-SCH';
    isEligible = false;
    summaryTitleTr = 'KA120-SCH Erasmus Akreditasyonu Önerilir';
    summaryTitleEn = 'KA120-SCH Erasmus Accreditation Recommended';
    summaryMessageTr = '5 yılda 3 proje limiti veya 30 katılımcı kotası aşıldığı için kurumsal KA120-SCH Akreditasyonu gereklidir.';
    summaryMessageEn = 'The 3-grants-in-5-years cap or 30-participant limit is exceeded; KA120-SCH Accreditation is recommended.';
  } else if (!validDuration || !allActivitiesValid) {
    recommendedPathway = 'NEEDS_CORRECTION';
    isEligible = false;
    summaryTitleTr = 'Başvuru Parametrelerinde Düzeltme Gerekli';
    summaryTitleEn = 'Corrections Required in Project Parameters';
    summaryMessageTr = 'Proje süresi, faaliyet süreleri veya zorunlu öğrenci güvenlik alanları tamamlanmadan başvuru uygun değildir.';
    summaryMessageEn = 'Project duration, activity bounds, or mandatory pupil safety fields must be corrected before proceeding.';
  }

  return {
    isEligible,
    recommendedPathway,
    readinessScore,
    totalParticipants,
    summaryTitleTr,
    summaryTitleEn,
    summaryMessageTr,
    summaryMessageEn,
    checks,
    activityResults,
  };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA122_SCH: GeneratedQuestionAnswer[] = [
  {
    id: 'q-sch-bg-01',
    category: '1. Okul Profili ve İhtiyaç Analizi',
    categoryEn: '1. School Profile & Needs Analysis',
    categoryKey: 'context_needs',
    code: 'SCH-BG-01',
    question: 'Okulunuzun kademesi, öğrenci ve öğretmen profili ile pedagojik gelişim ihtiyaçları nelerdir?',
    questionEn: 'Please describe your school education level, pupil and teacher profile, and key pedagogical development needs.',
    evaluatorCriteria: 'Award Criterion 1: Relevance (Max 30 pts) - Grounds school level, pupil demographics, inclusion needs, and concrete pedagogical challenges.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-sch-obj-01',
    category: '1. Okul Profili ve İhtiyaç Analizi',
    categoryEn: '1. School Profile & Needs Analysis',
    categoryKey: 'context_needs',
    code: 'SCH-OBJ-01',
    question: 'Proje hedefleriniz (müfredat yenileme, yabancı dil/CLIL, STEM, kapsayıcılık, erken okul terki önleme) okul gelişim planınıza nasıl katkı sağlayacaktır?',
    questionEn: 'How will your pedagogical objectives (curriculum renewal, languages/CLIL, STEM, inclusion, early school leaving prevention) support your school development plan?',
    evaluatorCriteria: 'Award Criteria 1 & 2: Relevance & Objectives - Verifies SMART pedagogical targets linked to school priorities and measurable indicators.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-sch-act-01',
    category: '2. Okul Faaliyetleri ve Öğrenci Güvenliği',
    categoryEn: '2. School Activities & Pupil Safeguarding',
    categoryKey: 'activities_logistics',
    code: 'SCH-ACT-01',
    question: 'Planlanan personel ve/veya öğrenci hareketlilikleri nasıl uygulanacak; reşit olmayan öğrenciler için veli onayı, refakatçi öğretmen oranı ve konaklama güvenliği nasıl sağlanacaktır?',
    questionEn: 'How will staff and/or pupil mobilities be implemented, and how will parental consent, accompanying teacher supervision, and safe accommodation (host family or dormitory) be guaranteed?',
    evaluatorCriteria: 'Award Criterion 2: Quality of Design (Max 40 pts) - Mandatory verification of minor safeguarding, parental consent, teacher supervision ratio, and vetted accommodation.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-sch-pri-01',
    category: '3. Erasmus+ Öncelikleri ve Okul İklimi',
    categoryEn: '3. Erasmus+ Priorities & School Climate',
    categoryKey: 'priorities',
    code: 'SCH-PRI-01',
    question: 'Kapsayıcılık, yeşil okul uygulamaları ve eTwinning / dijital araçlar faaliyetlere nasıl entegre edilmiştir?',
    questionEn: 'How are inclusion, green school practices, and digital tools / eTwinning integrated into the mobility activities?',
    evaluatorCriteria: 'Award Criterion 2: Horizontal Priorities - Concrete equal-opportunity selection, eco-school practices, and pre/post-mobility eTwinning/ESEP collaboration.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-sch-fol-01',
    category: '4. Müfredata Aktarım ve Yaygınlaştırma',
    categoryEn: '4. Curriculum Integration & Dissemination',
    categoryKey: 'quality_followup',
    code: 'SCH-FOL-01',
    question: 'Öğrenme çıktıları okul müfredatına, sınıf içi uygulamalara ve okul-aile/yerel eğitim topluluğuna nasıl aktarılacaktır?',
    questionEn: 'How will learning outcomes be recognized and transferred into school curricula, classroom teaching, and shared with parents and the wider school community?',
    evaluatorCriteria: 'Award Criterion 3: Follow-up (Max 30 pts) - Whole-school curriculum integration, Europass/recognition, and ESEP/eTwinning dissemination.',
    answer: '',
    charLimit: 3000,
  },
];

// ==============================================================================
// KA122-ADU (Yetişkin Eğitimi) Profil, Kapsayıcılık, Yaygınlaştırma & Karar Motoru
// ==============================================================================

export interface Ka122AduOrgProfile {
  organisationType: AdultEducationOrgType;
  secondaryOrgTypes?: AdultEducationOrgType[];
  adultLearnerProfiles: AdultLearnerProfileCode[];
  nonFormalEducationYears: number;
  annualAdultLearnersCount: number;
  educatorsAndTrainersCount: number;
  administrativeStaffCount?: number;
  fewerOpportunitiesPercentage?: number;
  pastKa122AduGrantsCount: number; // 5 ardışık çağrı yılında maks. 3 proje limiti
  hasKa120AduAccreditation?: boolean;
}

export interface Ka122AduLearnerInclusionSupport {
  fewerOpportunitiesCategories: AdultLearnerProfileCode[];
  inclusionAndBasicSkillsJustification: string;
  accompanyingPersonsRequired: boolean;
  accompanyingPersonsCount: number;
  accompanyingJustification?: string;
  accessibilityAndSupportMeasures: string;
  learningAgreementAndRecognitionConfirmed: boolean;
}

export interface Ka122AduDisseminationCriteria {
  epalePublicationPlanned: boolean;
  localLifelongLearningChannels: string[];
  communityImpactSummary: string;
}

export type AduFocusCode =
  | 'BASIC_SKILLS_LITERACY'
  | 'DIGITAL_INCLUSION'
  | 'MIGRANT_SOCIAL_INCLUSION'
  | 'GREEN_CITIZENSHIP'
  | 'EMPLOYABILITY_RESKILLING'
  | 'NON_FORMAL_PEDAGOGY';

export interface AduChecklistItem {
  id: string;
  focusCode: AduFocusCode;
  labelTr: string;
  labelEn: string;
  descriptionTr: string;
  descriptionEn: string;
  recommendedActivities: Ka122AduActivityTypeCode[];
}

export interface Ka122AduPedagogicalPlan {
  selectedNeeds: string[];
  selectedObjectives: string[];
  nonFormalCurriculumTransferPlan: string;
}

export interface Ka122AduActivityItem {
  id: string;
  activityType: Ka122AduActivityTypeCode;
  participantCount: number;
  durationDays: number;
  targetCountry: string;
  hostKnown: boolean;
  hostName?: string;
  activityGoalSummary?: string;
  learnerInclusion?: Ka122AduLearnerInclusionSupport;
}

export const DEFAULT_KA122_ADU_ORG_PROFILE: Ka122AduOrgProfile = {
  organisationType: 'PUBLIC_EDUCATION_CENTER',
  secondaryOrgTypes: [],
  adultLearnerProfiles: ['FEWER_OPPORTUNITIES', 'BASIC_SKILLS_LOW_LITERACY'],
  nonFormalEducationYears: 12,
  annualAdultLearnersCount: 650,
  educatorsAndTrainersCount: 28,
  administrativeStaffCount: 5,
  fewerOpportunitiesPercentage: 30,
  pastKa122AduGrantsCount: 0,
  hasKa120AduAccreditation: false,
};

export const DEFAULT_KA122_ADU_LEARNER_INCLUSION: Ka122AduLearnerInclusionSupport = {
  fewerOpportunitiesCategories: ['FEWER_OPPORTUNITIES'],
  inclusionAndBasicSkillsJustification: '',
  accompanyingPersonsRequired: true,
  accompanyingPersonsCount: 1,
  accompanyingJustification: '',
  accessibilityAndSupportMeasures: '',
  learningAgreementAndRecognitionConfirmed: false,
};

export const ADU_LOCAL_DISSEMINATION_CHANNELS = [
  'EPALE Platformu (Avrupa Yetişkin Öğrenimi Elektronik Platformu)',
  'Halk Eğitimi Merkezi / Enstitü Yıl Sonu Sergisi ve Açık Atölye',
  'Belediye Kültür Merkezi ve Yerel Yaşam Boyu Öğrenme Ağı',
  'Yerel STK ve Topluluk Merkezleri Ortak Çalıştayı',
  'İŞKUR / Bölgesel İstihdam ve Sosyal Hizmet Paydaş Paylaşımı',
  'ErasmusDays Yetişkin Öğrenici Deneyim Buluşması',
];

export const DEFAULT_KA122_ADU_DISSEMINATION: Ka122AduDisseminationCriteria = {
  epalePublicationPlanned: true,
  localLifelongLearningChannels: [ADU_LOCAL_DISSEMINATION_CHANNELS[0]],
  communityImpactSummary: '',
};

export const ADU_NEEDS_ANALYSIS_CHECKLIST: AduChecklistItem[] = [
  {
    id: 'adu-need-basic-skills',
    focusCode: 'BASIC_SKILLS_LITERACY',
    labelTr: 'Temel Beceriler, Okuryazarlık ve Matematik/Finansal Okuryazarlık İhtiyacı',
    labelEn: 'Foundational Literacy, Numeracy & Basic Life Skills Need',
    descriptionTr: 'Düşük temel beceriye sahip yetişkinlerin günlük yaşam ve toplumsal katılım yeterliliklerinin artırılması.',
    descriptionEn: 'Upskilling adults with low foundational literacy, numeracy, and civic competence.',
    recommendedActivities: ['ADULT_GROUP_MOBILITY', 'ADULT_INDIVIDUAL_MOBILITY', 'JOB_SHADOWING'],
  },
  {
    id: 'adu-need-digital',
    focusCode: 'DIGITAL_INCLUSION',
    labelTr: 'Yetişkinlerde Dijital Okuryazarlık ve E-Hizmet Kullanımı Açığı',
    labelEn: 'Digital Literacy & E-Services Inclusion Gap Among Adults',
    descriptionTr: 'Dijital uçurumu kapatmaya yönelik güvenli internet, e-devlet ve temel üretkenlik araçları eğitimi.',
    descriptionEn: 'Bridging the digital divide via safe online navigation, e-government, and basic digital tools.',
    recommendedActivities: ['STAFF_COURSES', 'ADULT_GROUP_MOBILITY', 'JOB_SHADOWING'],
  },
  {
    id: 'adu-need-migrant',
    focusCode: 'MIGRANT_SOCIAL_INCLUSION',
    labelTr: 'Göçmen, Mülteci ve İmkanı Kısıtlı Yetişkinlerin Sosyal Kapsayıcılığı',
    labelEn: 'Social Inclusion of Migrants, Refugees & Fewer-Opportunity Adults',
    descriptionTr: 'Kültürlerarası diyalog, günlük iletişim dili ve sosyal uyum süreçlerinin yaygın eğitimle desteklenmesi.',
    descriptionEn: 'Supporting language, intercultural integration, and social inclusion via non-formal education.',
    recommendedActivities: ['ADULT_GROUP_MOBILITY', 'ADULT_INDIVIDUAL_MOBILITY', 'STAFF_COURSES'],
  },
  {
    id: 'adu-need-andragogy',
    focusCode: 'NON_FORMAL_PEDAGOGY',
    labelTr: 'Yetişkin Eğiticilerinin Andragoji ve Yaygın Eğitim Metodolojisi İhtiyacı',
    labelEn: 'Adult Educators Andragogy & Non-Formal Teaching Methodology Need',
    descriptionTr: 'Eğiticilerin motivasyon artırıcı, esnek ve öğrenici merkezli yetişkin eğitim yöntemleriyle donatılması.',
    descriptionEn: 'Equipping adult trainers with learner-centred andragogy and participatory facilitation tools.',
    recommendedActivities: ['JOB_SHADOWING', 'STAFF_COURSES', 'TEACHING_TRAINING_ASSIGNMENT'],
  },
  {
    id: 'adu-need-green',
    focusCode: 'GREEN_CITIZENSHIP',
    labelTr: 'Yerel Toplulukta Sürdürülebilirlik, Sıfır Atık ve Yeşil Vatandaşlık',
    labelEn: 'Community Sustainability, Zero-Waste & Green Citizenship',
    descriptionTr: 'Yetişkin kurslarında çevre dostu üretim, geri dönüşüm ve iklim bilinci uygulamalarının geliştirilmesi.',
    descriptionEn: 'Integrating sustainable crafts, circular economy habits, and green citizenship in adult courses.',
    recommendedActivities: ['JOB_SHADOWING', 'ADULT_GROUP_MOBILITY', 'TEACHING_TRAINING_ASSIGNMENT'],
  },
  {
    id: 'adu-need-reskill',
    focusCode: 'EMPLOYABILITY_RESKILLING',
    labelTr: 'Dezavantajlı Yetişkinler İçin Temel İstihdam ve Yaşam Becerileri',
    labelEn: 'Foundational Employability & Life-Long Reskilling for Vulnerable Adults',
    descriptionTr: 'İş gücü piyasasına erişimde zorlanan yetişkinlere temel iletişim, girişimcilik ve uyum becerisi kazandırılması.',
    descriptionEn: 'Building foundational transversal, civic, and entrepreneurial readiness for vulnerable adults.',
    recommendedActivities: ['ADULT_INDIVIDUAL_MOBILITY', 'STAFF_COURSES', 'JOB_SHADOWING'],
  },
];

export const ADU_OBJECTIVES_CHECKLIST: AduChecklistItem[] = [
  {
    id: 'adu-obj-inclusion',
    focusCode: 'BASIC_SKILLS_LITERACY',
    labelTr: 'İmkanı Kısıtlı Yetişkin Öğrenicilerin Temel ve Sosyal Becerilerinin Artırılması',
    labelEn: 'Enhancing Basic & Civic Skills of Fewer-Opportunity Adult Learners',
    descriptionTr: 'Seçilen yetişkin öğrenicilerin uygulamalı grup/bireysel öğrenme ile özgüven ve temel yeterlilik kazanması.',
    descriptionEn: 'Empowering fewer-opportunity adult learners through structured non-formal European mobility.',
    recommendedActivities: ['ADULT_GROUP_MOBILITY', 'ADULT_INDIVIDUAL_MOBILITY'],
  },
  {
    id: 'adu-obj-digital',
    focusCode: 'DIGITAL_INCLUSION',
    labelTr: 'Yetişkin Eğitiminde Dijital Kapsayıcılık Modüllerinin Uygulanması',
    labelEn: 'Implementing Digital Inclusion Modules in Adult Education',
    descriptionTr: 'Kurum kurslarına yaş ve düzey uyarlamalı yeni dijital okuryazarlık modüllerinin entegre edilmesi.',
    descriptionEn: 'Embedding accessible digital literacy modules into regular local adult courses.',
    recommendedActivities: ['STAFF_COURSES', 'ADULT_GROUP_MOBILITY'],
  },
  {
    id: 'adu-obj-andragogy',
    focusCode: 'NON_FORMAL_PEDAGOGY',
    labelTr: 'Eğiticilerin Avrupa Yaygın Eğitim İyi Uygulamalarını Kuruma Aktarması',
    labelEn: 'Transferring European Non-Formal Adult Learning Practices Internally',
    descriptionTr: 'Gözlemlenen andragoji yöntemlerinin yerel usta öğretici ve eğitmen çalıştaylarıyla yaygınlaştırılması.',
    descriptionEn: 'Sharing observed non-formal methods across local adult trainers via peer workshops.',
    recommendedActivities: ['JOB_SHADOWING', 'TEACHING_TRAINING_ASSIGNMENT'],
  },
  {
    id: 'adu-obj-epale',
    focusCode: 'MIGRANT_SOCIAL_INCLUSION',
    labelTr: 'Yerel Yaşam Boyu Öğrenme Ağı ve EPALE Üzerinden Topluluk Etkisi',
    labelEn: 'Community Impact via Local Lifelong Learning Networks & EPALE',
    descriptionTr: 'Çıktıların belediye, halk eğitimi sergileri, STK ağı ve EPALE platformunda açık kaynak olarak yayınlanması.',
    descriptionEn: 'Publishing open outcomes on EPALE and sharing across municipal and NGO lifelong learning networks.',
    recommendedActivities: ['JOB_SHADOWING', 'ADULT_GROUP_MOBILITY'],
  },
];

export const ADU_PRIORITY_TOPIC_OPTIONS = [
  'Temel Beceriler, Okuryazarlık ve Yaşam Boyu Öğrenme',
  'Yetişkinlerde Dijital Okuryazarlık ve Kapsayıcılık',
  'Göçmen, Mülteci ve Dezavantajlı Yetişkinlerin Sosyal Uyum Desteği',
  'Yetişkin Eğiticileri İçin Andragoji ve Yaygın Eğitim Yenilikçiliği',
  'Yerel Toplulukta Yeşil Dönüşüm ve Sürdürülebilir Yaşam',
  'Aktif Vatandaşlık, Kültürlerarası Diyalog ve Toplumsal Katılım',
];

export const ADU_PRIORITY_TOPIC_OPTIONS_EN: Record<string, string> = {
  'Temel Beceriler, Okuryazarlık ve Yaşam Boyu Öğrenme': 'Basic Skills, Literacy & Lifelong Learning',
  'Yetişkinlerde Dijital Okuryazarlık ve Kapsayıcılık': 'Digital Literacy & Inclusion for Adults',
  'Göçmen, Mülteci ve Dezavantajlı Yetişkinlerin Sosyal Uyum Desteği': 'Social Inclusion of Migrants, Refugees & Disadvantaged Adults',
  'Yetişkin Eğiticileri İçin Andragoji ve Yaygın Eğitim Yenilikçiliği': 'Andragogy & Non-Formal Pedagogical Innovation for Adult Staff',
  'Yerel Toplulukta Yeşil Dönüşüm ve Sürdürülebilir Yaşam': 'Green Transition & Sustainable Community Living',
  'Aktif Vatandaşlık, Kültürlerarası Diyalog ve Toplumsal Katılım': 'Active Citizenship, Intercultural Dialogue & Community Participation',
};

/**
 * Normalizes legacy ADU/course codes and canonical KA122-ADU activity codes.
 */
export function normalizeAduActivityType(
  activityType: string | undefined | null,
): Ka122AduActivityTypeCode | null {
  if (!activityType) return null;
  const legacyMap: Record<string, Ka122AduActivityTypeCode> = {
    ADU_GROUP_MOBILITY: 'ADULT_GROUP_MOBILITY',
    ADU_INDIVIDUAL_LEARNER: 'ADULT_INDIVIDUAL_MOBILITY',
    TEACHING_ASSIGNMENT: 'TEACHING_TRAINING_ASSIGNMENT',
    COURSES_TRAINING: 'STAFF_COURSES',
    STAFF_COURSE_TRAINING: 'STAFF_COURSES',
  };
  if (legacyMap[activityType]) {
    return legacyMap[activityType];
  }
  if (activityType in OFFICIAL_ADU_ACTIVITIES) {
    return activityType as Ka122AduActivityTypeCode;
  }
  return null;
}

/**
 * Returns true if the given activity type represents adult learner mobility.
 */
export function isAduLearnerActivity(activityType: string | undefined | null): boolean {
  const normalized = normalizeAduActivityType(activityType);
  return normalized ? OFFICIAL_ADU_ACTIVITIES[normalized].isAdultLearnerActivity : false;
}

function buildStaffCourseFeeBudgetInfo(
  durationDays: number,
  participantCount: number,
  warnings: Array<{ code: string; field?: string; messageTr: string; messageEn: string }>,
): Ka122SchCourseFeeBudgetInfo {
  const safeDays = Math.max(0, Number.isFinite(durationDays) ? durationDays : 0);
  const safeParticipants = Math.max(0, Number.isFinite(participantCount) ? participantCount : 0);
  const fundedDaysPerParticipant = Math.min(safeDays, KA122_ADU_RULES.staffCourseFeeCapDaysPerParticipant);
  const maxFeePerParticipantEur = fundedDaysPerParticipant * KA122_ADU_RULES.staffCourseFeeDailyEur;
  const totalRequestedCourseDays = safeDays * safeParticipants;
  const totalFundedCourseDays = fundedDaysPerParticipant * safeParticipants;
  const totalEstimatedCourseFeeEur = totalFundedCourseDays * KA122_ADU_RULES.staffCourseFeeDailyEur;
  const exceedsTenDayCap = safeDays > KA122_ADU_RULES.staffCourseFeeCapDaysPerParticipant;
  const exceedsTwentyDayWarning =
    totalRequestedCourseDays > KA122_ADU_RULES.staffCourseFeeProjectWarningDays ||
    totalFundedCourseDays > KA122_ADU_RULES.staffCourseFeeProjectWarningDays;

  if (exceedsTenDayCap) {
    warnings.push({
      code: 'COURSE_FEE_TEN_DAY_CAP',
      field: 'durationDays',
      messageTr: `Kurs süresi ${safeDays} gün olsa da katılımcı başı kurs harcı hibesi en fazla 10 gün (800 EUR) için ödenir.`,
      messageEn: `Although course duration is ${safeDays} days, course fee grant support is capped at 10 days (800 EUR) per participant.`,
    });
  }

  if (exceedsTwentyDayWarning) {
    warnings.push({
      code: 'COURSE_FEE_TWENTY_DAY_WARNING',
      field: 'participantCount',
      messageTr: `Toplam kurs gün sayısı (${totalRequestedCourseDays} kişi-gün), 20 gün proje bütçe tavan uyarısı eşiğini aşmaktadır.`,
      messageEn: `Total course days (${totalRequestedCourseDays} person-days) exceed the 20-day project course-fee budget warning threshold.`,
    });
  }

  return {
    dailyFeeEur: KA122_ADU_RULES.staffCourseFeeDailyEur,
    fundedDaysPerParticipant,
    maxFeePerParticipantEur,
    totalRequestedCourseDays,
    totalFundedCourseDays,
    totalEstimatedCourseFeeEur,
    exceedsTenDayCap,
    exceedsTwentyDayWarning,
  };
}

export interface Ka122AduActivityValidationInput {
  activityType: string;
  participantCount: number;
  durationDays: number;
  learnerInclusion?: Partial<Ka122AduLearnerInclusionSupport>;
}

export interface Ka122AduActivityValidationResult {
  isValid: boolean;
  normalizedActivityType: Ka122AduActivityTypeCode | null;
  isAdultLearnerActivity: boolean;
  errors: Ka122SchValidationIssue[];
  warnings: Ka122SchValidationIssue[];
  courseFeeBudgetInfo?: Ka122SchCourseFeeBudgetInfo;
}

function validateAduLearnerInclusionRequirements(
  normalized: Ka122AduActivityTypeCode,
  inclusion: Partial<Ka122AduLearnerInclusionSupport> | undefined,
  errors: Ka122SchValidationIssue[],
  warnings: Ka122SchValidationIssue[],
): void {
  if (!inclusion) {
    errors.push({
      code: 'ADULT_INCLUSION_REQUIRED',
      field: 'learnerInclusion',
      messageTr: 'Yetişkin öğrenici hareketliliklerinde kapsayıcılık / düşük temel beceri gerekçesi, hedef grup ve tanınma alanları zorunludur.',
      messageEn: 'Inclusion / low basic skills justification, target profile, and recognition confirmation are mandatory for adult learner mobility.',
    });
    return;
  }

  const categories = inclusion.fewerOpportunitiesCategories || [];
  const hasQualifyingCategory = categories.some(
    (code) => ADULT_LEARNER_PROFILES[code]?.qualifiesForAdultLearnerMobility === true,
  );
  if (!hasQualifyingCategory) {
    errors.push({
      code: 'ADULT_INCLUSION_CATEGORY_REQUIRED',
      field: 'learnerInclusion.fewerOpportunitiesCategories',
      messageTr: 'Yetişkin öğrenici hareketliliği için en az bir uygun kapsayıcılık / temel beceri ihtiyacı grubu seçilmelidir.',
      messageEn: 'At least one qualifying fewer-opportunities or basic-skills adult learner category must be selected.',
    });
  }

  const justificationLen = inclusion.inclusionAndBasicSkillsJustification?.trim().length ?? 0;
  if (justificationLen < KA122_ADU_RULES.minInclusionJustificationChars) {
    errors.push({
      code: 'ADULT_INCLUSION_JUSTIFICATION_REQUIRED',
      field: 'learnerInclusion.inclusionAndBasicSkillsJustification',
      messageTr: `Yetişkin öğrenicilerin kapsayıcılık / düşük temel beceri gerekçesi en az ${KA122_ADU_RULES.minInclusionJustificationChars} karakter olarak açıklanmalıdır.`,
      messageEn: `Adult learner inclusion / low basic skills justification must be at least ${KA122_ADU_RULES.minInclusionJustificationChars} characters.`,
    });
  }

  const accompanyingCount = inclusion.accompanyingPersonsCount ?? 0;
  if (normalized === 'ADULT_GROUP_MOBILITY' && accompanyingCount < 1) {
    errors.push({
      code: 'ADULT_GROUP_ACCOMPANYING_REQUIRED',
      field: 'learnerInclusion.accompanyingPersonsCount',
      messageTr: 'Yetişkin öğrenicilerin grup hareketliliğinde en az 1 refakatçi eğitici veya destek personeli zorunludur.',
      messageEn: 'At least 1 accompanying educator or support person is mandatory for adult learner group mobility.',
    });
  } else if (inclusion.accompanyingPersonsRequired && accompanyingCount < 1) {
    errors.push({
      code: 'ADULT_ACCOMPANYING_COUNT_REQUIRED',
      field: 'learnerInclusion.accompanyingPersonsCount',
      messageTr: 'Refakatçi desteği işaretlendiğinde en az 1 refakatçi kişi sayısı girilmelidir.',
      messageEn: 'Accompanying person count must be at least 1 when accompanying support is marked required.',
    });
  }

  if (inclusion.accompanyingPersonsRequired && !inclusion.accompanyingJustification?.trim()) {
    errors.push({
      code: 'ADULT_ACCOMPANYING_JUSTIFICATION_REQUIRED',
      field: 'learnerInclusion.accompanyingJustification',
      messageTr: 'Refakatçi gerekliliği gerekçesi (erişilebilirlik, dil engeli veya grup rehberliği) belirtilmelidir.',
      messageEn: 'Justification for accompanying person(s) (accessibility, language barrier, or group support) is required.',
    });
  }

  if (categories.includes('DISABILITY_ACCESSIBILITY') && accompanyingCount < 1) {
    warnings.push({
      code: 'ADULT_DISABILITY_ACCOMPANYING_RECOMMENDED',
      field: 'learnerInclusion.accompanyingPersonsCount',
      messageTr: 'Engellilik/erişilebilirlik ihtiyacı olan yetişkin öğrenici için refakatçi desteği planlanması önerilir.',
      messageEn: 'Accompanying support is strongly recommended for adult learners with disability or accessibility needs.',
    });
  }

  if (inclusion.learningAgreementAndRecognitionConfirmed !== true) {
    errors.push({
      code: 'ADULT_RECOGNITION_REQUIRED',
      field: 'learnerInclusion.learningAgreementAndRecognitionConfirmed',
      messageTr: 'Yetişkin öğreniciler için Öğrenme Anlaşması ve Europass / kurumsal kazanım tanınması onaylanmalıdır.',
      messageEn: 'Learning Agreement and Europass / institutional learning recognition must be confirmed.',
    });
  }
}

/**
 * Validates a single KA122-ADU activity against duration bounds, minimum learners,
 * staff course-fee caps, and mandatory adult learner inclusion/accompanying rules.
 */
export function validateKa122AduActivity(
  input: Ka122AduActivityValidationInput,
): Ka122AduActivityValidationResult {
  const errors: Ka122SchValidationIssue[] = [];
  const warnings: Ka122SchValidationIssue[] = [];
  const normalized = normalizeAduActivityType(input.activityType);

  if (!normalized) {
    errors.push({
      code: 'INVALID_ADU_ACTIVITY_TYPE',
      field: 'activityType',
      messageTr: `Geçersiz Yetişkin Eğitimi (KA122-ADU) faaliyet türü: ${input.activityType}`,
      messageEn: `Invalid Adult Education (KA122-ADU) activity type: ${input.activityType}`,
    });
    return {
      isValid: false,
      normalizedActivityType: null,
      isAdultLearnerActivity: false,
      errors,
      warnings,
    };
  }

  const config = OFFICIAL_ADU_ACTIVITIES[normalized];
  const { durationDays, participantCount } = input;

  if (!Number.isFinite(durationDays) || durationDays < config.minDays || durationDays > config.maxDays) {
    errors.push({
      code: 'DURATION_OUT_OF_RANGE',
      field: 'durationDays',
      messageTr: `${config.nameTr} için faaliyet süresi ${config.minDays}–${config.maxDays} gün aralığında olmalıdır (girilen: ${durationDays}).`,
      messageEn: `Duration for ${config.nameEn} must be between ${config.minDays} and ${config.maxDays} days (received: ${durationDays}).`,
    });
  }

  if (!Number.isFinite(participantCount) || participantCount < config.minParticipants) {
    errors.push({
      code: 'MIN_PARTICIPANTS_NOT_MET',
      field: 'participantCount',
      messageTr: `${config.nameTr} için en az ${config.minParticipants} katılımcı gereklidir (girilen: ${participantCount}).`,
      messageEn: `${config.nameEn} requires at least ${config.minParticipants} participant(s) (received: ${participantCount}).`,
    });
  } else if (participantCount > KA122_ADU_RULES.maxTotalParticipants) {
    warnings.push({
      code: 'MAX_KA122_PARTICIPANTS_EXCEEDED',
      field: 'participantCount',
      messageTr: `Katılımcı sayısı (${participantCount}), KA122 proje başına azami ${KA122_ADU_RULES.maxTotalParticipants} kişi sınırını aşmaktadır.`,
      messageEn: `Participant count (${participantCount}) exceeds the KA122 cap of ${KA122_ADU_RULES.maxTotalParticipants} participants per project.`,
    });
  }

  const courseFeeBudgetInfo =
    normalized === 'STAFF_COURSES'
      ? buildStaffCourseFeeBudgetInfo(durationDays, participantCount, warnings)
      : undefined;

  if (config.isAdultLearnerActivity) {
    validateAduLearnerInclusionRequirements(normalized, input.learnerInclusion, errors, warnings);
  }

  return {
    isValid: errors.length === 0,
    normalizedActivityType: normalized,
    isAdultLearnerActivity: config.isAdultLearnerActivity,
    errors,
    warnings,
    ...(courseFeeBudgetInfo ? { courseFeeBudgetInfo } : {}),
  };
}

export type Ka122AduRecommendedPathway =
  | 'KA122-ADU'
  | 'KA121-ADU'
  | 'KA120-ADU'
  | 'NEEDS_CORRECTION';

export interface Ka122AduDecisionInput {
  orgProfile: Ka122AduOrgProfile;
  projectDurationMonths: number;
  activities: Array<{
    id?: string;
    activityType: string;
    participantCount: number;
    durationDays: number;
    learnerInclusion?: Partial<Ka122AduLearnerInclusionSupport>;
  }>;
  pedagogicalPlan?: Partial<Ka122AduPedagogicalPlan>;
  dissemination?: Partial<Ka122AduDisseminationCriteria>;
}

export interface Ka122AduDecisionResult {
  isEligible: boolean;
  recommendedPathway: Ka122AduRecommendedPathway;
  readinessScore: number;
  totalParticipants: number;
  summaryTitleTr: string;
  summaryTitleEn: string;
  summaryMessageTr: string;
  summaryMessageEn: string;
  checks: Ka122SchDecisionCheckItem[];
  activityResults: Ka122AduActivityValidationResult[];
}

function computeAduReadinessScore(
  input: Ka122AduDecisionInput,
  activityResults: Ka122AduActivityValidationResult[],
  totalParticipants: number,
): number {
  const { orgProfile, projectDurationMonths, pedagogicalPlan, dissemination } = input;
  const eligibilityScore =
    !orgProfile.hasKa120AduAccreditation &&
      orgProfile.pastKa122AduGrantsCount < KA122_ADU_RULES.maxPastGrantsIn5Years &&
      projectDurationMonths >= KA122_ADU_RULES.minProjectDurationMonths &&
      projectDurationMonths <= KA122_ADU_RULES.maxProjectDurationMonths &&
      totalParticipants > 0 &&
      totalParticipants <= KA122_ADU_RULES.maxTotalParticipants &&
      orgProfile.adultLearnerProfiles.length > 0 &&
      orgProfile.annualAdultLearnersCount > 0 &&
      orgProfile.educatorsAndTrainersCount > 0
      ? 100
      : 35;

  const needsCount = pedagogicalPlan?.selectedNeeds?.length ?? 0;
  const needsScore = needsCount >= 2 ? 100 : needsCount === 1 ? 70 : 30;

  const learnerResults = activityResults.filter((r) => r.isAdultLearnerActivity);
  const inclusionScore =
    learnerResults.length > 0
      ? learnerResults.every((r) => r.isValid)
        ? 100
        : 20
      : orgProfile.adultLearnerProfiles.some(
        (p) => ADULT_LEARNER_PROFILES[p]?.qualifiesForAdultLearnerMobility,
      )
        ? 85
        : 50;

  const objCount = pedagogicalPlan?.selectedObjectives?.length ?? 0;
  const hasTransfer = Boolean(pedagogicalPlan?.nonFormalCurriculumTransferPlan?.trim());
  const learnerSupportScore =
    learnerResults.length > 0
      ? learnerResults.every((r) => r.isValid)
        ? 100
        : 25
      : objCount >= 1 || hasTransfer
        ? 85
        : 50;

  const staffResults = activityResults.filter((r) => !r.isAdultLearnerActivity);
  const staffDevScore =
    staffResults.length > 0
      ? staffResults.every((r) => r.isValid)
        ? 100
        : 40
      : objCount >= 1
        ? 80
        : 50;

  const hasEpale = dissemination?.epalePublicationPlanned === true;
  const channelCount = dissemination?.localLifelongLearningChannels?.length ?? 0;
  const hasImpact = Boolean(dissemination?.communityImpactSummary?.trim());
  const disseminationScore =
    hasEpale && channelCount >= 1 && hasImpact
      ? 100
      : hasEpale || channelCount >= 1
        ? 70
        : 30;

  const scoreMap: Record<string, number> = {
    eligibility_quota: eligibilityScore,
    non_formal_needs: needsScore,
    inclusion_basic_skills: inclusionScore,
    learner_accompanying_support: learnerSupportScore,
    adult_staff_development: staffDevScore,
    local_lll_epale_dissemination: disseminationScore,
  };

  const total = ADU_DECISION_MATRIX_WEIGHTS.reduce(
    (sum, item) => sum + ((scoreMap[item.id] ?? 50) * item.weightPercent) / 100,
    0,
  );
  return Math.round(total);
}

/**
 * Evaluates full KA122-ADU Adult Education eligibility, 5-year quota, activity & inclusion rules,
 * local lifelong learning / EPALE dissemination criteria, and readiness score.
 */
export function evaluateKa122AduDecisionMatrix(
  input: Ka122AduDecisionInput,
): Ka122AduDecisionResult {
  const { orgProfile, projectDurationMonths, activities, dissemination } = input;
  const checks: Ka122SchDecisionCheckItem[] = [];

  const isAccredited = orgProfile.hasKa120AduAccreditation === true;
  checks.push({
    id: 'accreditation',
    titleTr: 'KA120-ADU Akreditasyon Durumu',
    titleEn: 'KA120-ADU Accreditation Status',
    passed: !isAccredited,
    status: isAccredited ? 'recommend_ka121' : 'eligible',
    messageTr: isAccredited
      ? 'Kurumunuz KA120-ADU akreditasyonuna sahiptir; KA122-ADU yerine yıllık bütçe tahsisatı için KA121-ADU yolunu kullanmalıdır.'
      : 'Kurumunuz akredite değildir ve KA122-ADU kısa dönemli yetişkin eğitimi projesine başvurabilir.',
    messageEn: isAccredited
      ? 'Your organisation holds KA120-ADU accreditation and should apply via KA121-ADU rather than KA122-ADU.'
      : 'Your organisation is non-accredited and eligible for a KA122-ADU short-term adult education project.',
  });

  const pastGrants = orgProfile.pastKa122AduGrantsCount ?? 0;
  const underGrantCap = pastGrants < KA122_ADU_RULES.maxPastGrantsIn5Years;
  checks.push({
    id: 'past_grants_quota',
    titleTr: '5 Ardışık Çağrı Yılında Maks. 3 KA122-ADU Proje Limiti',
    titleEn: '5-Year Maximum 3 KA122-ADU Grants Limit',
    passed: underGrantCap,
    status: underGrantCap ? 'eligible' : 'recommend_ka120',
    messageTr: underGrantCap
      ? `Son 5 çağrı yılındaki KA122-ADU proje sayısı (${pastGrants}/3) limit dahilindedir.`
      : `Son 5 yılda azami 3 KA122-ADU hibesi hakkına (${pastGrants}) ulaşıldığı için KA120-ADU akreditasyonuna başvurulmalıdır.`,
    messageEn: underGrantCap
      ? `Past KA122-ADU grants in 5 call years (${pastGrants}/3) are within the allowed limit.`
      : `Reached the 3-grant limit in 5 consecutive call years (${pastGrants}); apply for KA120-ADU Accreditation.`,
  });

  const validDuration =
    projectDurationMonths >= KA122_ADU_RULES.minProjectDurationMonths &&
    projectDurationMonths <= KA122_ADU_RULES.maxProjectDurationMonths;
  checks.push({
    id: 'project_duration',
    titleTr: 'Proje Süresi (6–18 Ay)',
    titleEn: 'Project Duration (6–18 Months)',
    passed: validDuration,
    status: validDuration ? 'eligible' : 'ineligible',
    messageTr: validDuration
      ? `Proje süresi (${projectDurationMonths} ay) resmi 6–18 ay aralığına uygundur.`
      : `KA122-ADU proje süresi 6 ile 18 ay arasında olmalıdır (girilen: ${projectDurationMonths} ay).`,
    messageEn: validDuration
      ? `Project duration (${projectDurationMonths} months) is within the official 6–18 month range.`
      : `KA122-ADU project duration must be between 6 and 18 months (received: ${projectDurationMonths}).`,
  });

  const totalParticipants = activities.reduce(
    (sum, act) => sum + (Number.isFinite(act.participantCount) ? Math.max(0, act.participantCount) : 0),
    0,
  );
  const withinCap = totalParticipants > 0 && totalParticipants <= KA122_ADU_RULES.maxTotalParticipants;
  checks.push({
    id: 'participant_cap',
    titleTr: 'Toplam Katılımcı Kotası (Maks. 30)',
    titleEn: 'Total Participant Cap (Max 30)',
    passed: withinCap,
    status: totalParticipants > KA122_ADU_RULES.maxTotalParticipants
      ? 'recommend_ka120'
      : totalParticipants === 0
        ? 'ineligible'
        : 'eligible',
    messageTr:
      totalParticipants > KA122_ADU_RULES.maxTotalParticipants
        ? `Toplam katılımcı sayısı (${totalParticipants}) KA122 kotası olan 30 kişiyi aşmaktadır; KA120-ADU önerilir.`
        : totalParticipants === 0
          ? 'En az 1 geçerli hareketlilik faaliyeti ve katılımcı eklenmelidir.'
          : `Toplam ${totalParticipants} katılımcı KA122 azami 30 kişi sınırına uygundur.`,
    messageEn:
      totalParticipants > KA122_ADU_RULES.maxTotalParticipants
        ? `Total participants (${totalParticipants}) exceed the KA122 cap of 30; KA120-ADU Accreditation is recommended.`
        : totalParticipants === 0
          ? 'At least 1 mobility activity with participants must be included.'
          : `Total of ${totalParticipants} participants complies with the KA122 cap of 30.`,
  });

  const activityResults = activities.map((act) =>
    validateKa122AduActivity({
      activityType: act.activityType,
      participantCount: act.participantCount,
      durationDays: act.durationDays,
      learnerInclusion: act.learnerInclusion,
    }),
  );

  const allActivitiesValid = activities.length > 0 && activityResults.every((r) => r.isValid);
  const hasInclusionError = activityResults.some(
    (r) => r.isAdultLearnerActivity && r.errors.some((e) => e.field?.startsWith('learnerInclusion')),
  );

  checks.push({
    id: 'activities_and_inclusion',
    titleTr: 'Faaliyet Kuralları ve Yetişkin Öğrenici Kapsayıcılık Kontrolleri',
    titleEn: 'Activity Rules & Adult Learner Inclusion Checks',
    passed: allActivitiesValid,
    status: allActivitiesValid ? 'eligible' : 'ineligible',
    messageTr: allActivitiesValid
      ? 'Tüm yetişkin eğitimi faaliyet süreleri, kapsayıcılık gerekçeleri ve refakatçi şartları karşılanmaktadır.'
      : hasInclusionError
        ? 'Yetişkin öğrenici hareketliliklerinde kapsayıcılık / düşük temel beceri gerekçesi, refakatçi veya tanınma alanları eksiktir.'
        : 'Bir veya daha fazla faaliyet resmi süre veya minimum katılımcı kuralını ihlal etmektedir.',
    messageEn: allActivitiesValid
      ? 'All adult education activity bounds, inclusion justifications, and accompanying criteria are met.'
      : hasInclusionError
        ? 'Mandatory inclusion / low basic skills justification, accompanying support, or recognition is missing for adult learner mobility.'
        : 'One or more activities violate official duration or minimum participant rules.',
  });

  const hasLocalDissemination =
    dissemination?.epalePublicationPlanned === true &&
    (dissemination?.localLifelongLearningChannels?.length ?? 0) >= 1;
  checks.push({
    id: 'local_lll_dissemination',
    titleTr: 'Yerel Yaşam Boyu Öğrenme ve EPALE Yaygınlaştırma Ölçütleri',
    titleEn: 'Local Lifelong Learning & EPALE Dissemination Criteria',
    passed: hasLocalDissemination,
    status: hasLocalDissemination ? 'eligible' : 'warning',
    messageTr: hasLocalDissemination
      ? 'EPALE paylaşımı ve yerel yaşam boyu öğrenme yaygınlaştırma kanalları tanımlanmıştır.'
      : 'Değerlendirme puanını yükseltmek için EPALE yayını ve en az bir yerel yaşam boyu öğrenme kanalı seçilmesi önerilir.',
    messageEn: hasLocalDissemination
      ? 'EPALE publication and local lifelong learning dissemination channels are defined.'
      : 'Planning EPALE publication and at least one local lifelong learning dissemination channel is recommended.',
  });

  const readinessScore = computeAduReadinessScore(input, activityResults, totalParticipants);

  let recommendedPathway: Ka122AduRecommendedPathway = 'KA122-ADU';
  let isEligible = true;
  let summaryTitleTr = 'KA122-ADU İçin Uygun';
  let summaryTitleEn = 'Eligible for KA122-ADU';
  let summaryMessageTr = 'Kurumunuz ve planlanan faaliyetler resmi KA122-ADU Yetişkin Eğitimi kurallarıyla uyumludur.';
  let summaryMessageEn = 'Your institution and planned activities comply with official KA122-ADU Adult Education rules.';

  if (isAccredited) {
    recommendedPathway = 'KA121-ADU';
    isEligible = false;
    summaryTitleTr = 'KA121-ADU Yıllık Hibe Yolu Önerilir';
    summaryTitleEn = 'KA121-ADU Annual Grant Pathway Recommended';
    summaryMessageTr = 'KA120-ADU akreditasyonunuz bulunduğu için KA122-ADU yerine KA121-ADU üzerinden bütçe talep etmelisiniz.';
    summaryMessageEn = 'Because your organisation holds KA120-ADU accreditation, apply via KA121-ADU instead of KA122-ADU.';
  } else if (!underGrantCap || totalParticipants > KA122_ADU_RULES.maxTotalParticipants) {
    recommendedPathway = 'KA120-ADU';
    isEligible = false;
    summaryTitleTr = 'KA120-ADU Erasmus Akreditasyonu Önerilir';
    summaryTitleEn = 'KA120-ADU Erasmus Accreditation Recommended';
    summaryMessageTr = '5 yılda 3 proje limiti veya 30 katılımcı kotası aşıldığı için kurumsal KA120-ADU Akreditasyonu gereklidir.';
    summaryMessageEn = 'The 3-grants-in-5-years cap or 30-participant limit is exceeded; KA120-ADU Accreditation is recommended.';
  } else if (!validDuration || !allActivitiesValid) {
    recommendedPathway = 'NEEDS_CORRECTION';
    isEligible = false;
    summaryTitleTr = 'Başvuru Parametrelerinde Düzeltme Gerekli';
    summaryTitleEn = 'Corrections Required in Project Parameters';
    summaryMessageTr = 'Proje süresi, faaliyet kuralları veya yetişkin öğrenici kapsayıcılık gerekçeleri düzeltilmeden başvuru uygun değildir.';
    summaryMessageEn = 'Project duration, activity rules, or adult learner inclusion justifications must be corrected.';
  }

  return {
    isEligible,
    recommendedPathway,
    readinessScore,
    totalParticipants,
    summaryTitleTr,
    summaryTitleEn,
    summaryMessageTr,
    summaryMessageEn,
    checks,
    activityResults,
  };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA122_ADU: GeneratedQuestionAnswer[] = [
  {
    id: 'q-adu-bg-01',
    category: '1. Kurum Profili ve Yetişkin Öğreniciler',
    categoryEn: '1. Organisation Profile & Adult Learners',
    categoryKey: 'context_needs',
    code: 'ADU-BG-01',
    question: 'Kurumunuzun yetişkin eğitimi ve örgün olmayan öğrenme alanındaki tecrübesi ile hedef yetişkin öğrenici profili nedir?',
    questionEn: 'Please introduce your organisation’s experience in non-formal adult education and describe the profile of your adult learners.',
    evaluatorCriteria: 'Award Criterion 1: Relevance (Max 30 pts) - Clearly profiles adult learners with fewer opportunities, low basic skills, or inclusion needs.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-adu-obj-01',
    category: '1. Kurum Profili ve Yetişkin Öğreniciler',
    categoryEn: '1. Organisation Profile & Adult Learners',
    categoryKey: 'context_needs',
    code: 'ADU-OBJ-01',
    question: 'Belirlenen kurumsal ihtiyaçlar (temel beceriler, dijital okuryazarlık, kapsayıcılık, andragoji) ve proje hedefleriniz nelerdir?',
    questionEn: 'What are the key adult education needs (basic skills, digital literacy, inclusion, andragogy) and SMART objectives of your project?',
    evaluatorCriteria: 'Award Criteria 1 & 2: Relevance & Objectives - Connects concrete adult learner barriers with measurable learning and staff development goals.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-adu-act-01',
    category: '2. Faaliyetler, Kapsayıcılık ve Refakat',
    categoryEn: '2. Activities, Inclusion & Accompanying Support',
    categoryKey: 'activities_logistics',
    code: 'ADU-ACT-01',
    question: 'Personel ve/veya yetişkin öğrenici hareketlilikleri nasıl uygulanacak; kapsayıcılık gerekçesi, erişilebilirlik ve refakatçi desteği nasıl sağlanacaktır?',
    questionEn: 'How will staff and/or adult learner mobilities be organised, and how will inclusion eligibility, accessibility, and accompanying support be ensured?',
    evaluatorCriteria: 'Award Criterion 2: Quality of Design (Max 40 pts) - Verifies eligible fewer-opportunities adult learner targeting, accompanying educators, and Learning Agreements.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-adu-fol-01',
    category: '3. Kazanımların Tanınması ve Yerel Yaşam Boyu Öğrenme',
    categoryEn: '3. Recognition & Local Lifelong Learning Impact',
    categoryKey: 'quality_followup',
    code: 'ADU-FOL-01',
    question: 'Öğrenme çıktıları nasıl belgelendirilecek ve sonuçlar yerel yaşam boyu öğrenme ağları ile EPALE üzerinden nasıl yaygınlaştırılacaktır?',
    questionEn: 'How will learning outcomes be recognized and results disseminated through local lifelong learning networks and EPALE?',
    evaluatorCriteria: 'Award Criterion 3: Follow-up (Max 30 pts) - Europass/non-formal validation, EPALE sharing, and measurable local community outreach.',
    answer: '',
    charLimit: 3000,
  },
];

function evaluateAduOrgProfileCompletion(
  draft: ApplicationDraftState,
): { score: number; total: number } {
  const adu = draft.aduOrgProfile;
  if (!adu) return { score: 0, total: 6 };
  let score = 0;
  if (adu.organisationType) score++;
  if (adu.adultLearnerProfiles.length > 0) score++;
  if (adu.nonFormalEducationYears > 0) score++;
  if (adu.annualAdultLearnersCount > 0) score++;
  if (adu.educatorsAndTrainersCount > 0) score++;
  if (adu.pastKa122AduGrantsCount >= 0) score++;
  return { score, total: 6 };
}

function evaluateAduLearnerInclusionCompletion(
  inclusion: Ka122AduLearnerInclusionSupport | undefined,
  activityType: string,
): { score: number; total: number } {
  if (!inclusion) return { score: 0, total: 4 };
  let score = 0;
  const hasQualifyingCategory = inclusion.fewerOpportunitiesCategories.some(
    (c) => ADULT_LEARNER_PROFILES[c]?.qualifiesForAdultLearnerMobility === true,
  );
  if (hasQualifyingCategory) score++;
  if (
    (inclusion.inclusionAndBasicSkillsJustification?.trim().length ?? 0) >=
    KA122_ADU_RULES.minInclusionJustificationChars
  ) {
    score++;
  }
  const normalized = normalizeAduActivityType(activityType);
  const accompanyingOk =
    normalized === 'ADULT_GROUP_MOBILITY'
      ? inclusion.accompanyingPersonsCount >= 1 && Boolean(inclusion.accompanyingJustification?.trim())
      : !inclusion.accompanyingPersonsRequired ||
      (inclusion.accompanyingPersonsCount >= 1 && Boolean(inclusion.accompanyingJustification?.trim()));
  if (accompanyingOk) score++;
  if (inclusion.learningAgreementAndRecognitionConfirmed) score++;
  return { score, total: 4 };
}

function evaluateSchOrgProfileCompletion(
  draft: ApplicationDraftState,
): { score: number; total: number } {
  const sch = draft.schOrgProfile;
  if (!sch) return { score: 0, total: 6 };
  let score = 0;
  if (sch.schoolLevels.length > 0) score++;
  if (sch.primarySchoolLevel) score++;
  if (sch.totalPupilsCount > 0) score++;
  if (sch.totalTeachersCount > 0) score++;
  if (sch.yearsOfSchoolExperience > 0) score++;
  if (sch.pupilAgeRange?.trim() || draft.orgProfile.learnerProfileSummary?.trim()) score++;
  return { score, total: 6 };
}

function evaluateSchPupilSafetyCompletion(
  safety: Ka122SchPupilSafetyAndSupervision | undefined,
): { score: number; total: number } {
  if (!safety) return { score: 0, total: 5 };
  let score = 0;
  if (safety.parentalConsentRequired && safety.parentalConsentProtocolConfirmed) score++;
  if (safety.accompanyingTeachersCount >= 1) score++;
  const hasAccommodationProtocol =
    safety.accommodationType === 'HOST_FAMILY'
      ? Boolean(safety.hostFamilyVettingProtocol?.trim())
      : Boolean(safety.dormitorySupervisionPlan?.trim());
  if (safety.accommodationType && hasAccommodationProtocol) score++;
  if (safety.schoolFamilyCommunicationPlan?.trim()) score++;
  if (safety.minorSafeguardingPolicyConfirmed && safety.emergencyContact24hAvailable) score++;
  return { score, total: 5 };
}

/**
 * Calculates completion percentage of the draft based on form type
 */
export function calculateDraftCompletion(draft: ApplicationDraftState): {
  overallPercentage: number;
  sectionPercentages: Record<string, number>;
} {
  const isKa121 = draft.formType === 'KA121';
  const isKa151 = draft.formType === 'KA151';
  const isKa152 = draft.formType === 'KA152';
  const isKa153 = draft.formType === 'KA153';
  const isKa154 = draft.formType === 'KA154';
  const isSch = !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && draft.context.sectorCode === 'SCH';
  const isAdu = !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && draft.context.sectorCode === 'ADU';

  if (isKa154) {
    let contextScore = 0;
    const contextTotal = 4;
    if (draft.context.applicantName?.trim()) contextScore++;
    if (draft.context.applicantOid?.trim()) contextScore++;
    if (draft.context.projectTitle?.trim()) contextScore++;
    if (draft.context.projectStartDate?.trim() && draft.context.projectDurationMonths > 0) {
      contextScore++;
    }
    const contextPct = Math.round((contextScore / contextTotal) * 100);

    const ka154Eval = evaluateKa154PlanCompletion(draft.ka154YouPlan);
    const ka154Pct = Math.round((ka154Eval.score / ka154Eval.total) * 100);

    const youthpassEval = evaluateKa151YouthpassCompletion(draft.ka151Youthpass);
    const youthpassPct = Math.round((youthpassEval.score / youthpassEval.total) * 100);

    let qScore = 0;
    const qTotal = 4;
    if (draft.qualityTeam.legalRepresentativeName?.trim()) qScore++;
    if (draft.qualityTeam.coordinatorName?.trim()) qScore++;
    if (draft.qualityTeam.selectionCriteriaSummary?.trim()) qScore++;
    if (draft.qualityTeam.monitoringMentorshipPlan?.trim()) qScore++;
    const qualityPct = Math.round((qScore / qTotal) * 100);

    let decScore = 0;
    const decTotal = 6;
    if (draft.declarations.confirmAccreditationOrPlan) decScore++;
    if (draft.declarations.confirmAbsorptionCapacity) decScore++;
    if (draft.declarations.confirmErasmusQualityStandards) decScore++;
    if (draft.declarations.confirmNoConflictOfInterest) decScore++;
    if (draft.declarations.confirmNoDoubleFunding) decScore++;
    if (draft.declarations.confirmDeclarationOnHonour) decScore++;
    const decPct = Math.round((decScore / decTotal) * 100);

    const overall = Math.round(
      (contextPct + ka154Pct + youthpassPct + qualityPct + decPct) / 5,
    );

    return {
      overallPercentage: overall,
      sectionPercentages: {
        context: contextPct,
        ka154Participation: ka154Pct,
        ka151Youthpass: youthpassPct,
        orgProfile: ka154Pct,
        needsObjectives: youthpassPct,
        activityDetails: ka154Pct,
        qualityTeam: qualityPct,
        declarations: decPct,
      },
    };
  }

  if (isKa153) {
    let contextScore = 0;
    const contextTotal = 4;
    if (draft.context.applicantName?.trim()) contextScore++;
    if (draft.context.applicantOid?.trim()) contextScore++;
    if (draft.context.projectTitle?.trim()) contextScore++;
    if (draft.context.projectStartDate?.trim() && draft.context.projectDurationMonths > 0) {
      contextScore++;
    }
    const contextPct = Math.round((contextScore / contextTotal) * 100);

    const ka153Eval = evaluateKa153PlanCompletion(draft.ka153YouPlan);
    const ka153Pct = Math.round((ka153Eval.score / ka153Eval.total) * 100);

    const youthpassEval = evaluateKa151YouthpassCompletion(draft.ka151Youthpass);
    const youthpassPct = Math.round((youthpassEval.score / youthpassEval.total) * 100);

    let qScore = 0;
    const qTotal = 4;
    if (draft.qualityTeam.legalRepresentativeName?.trim()) qScore++;
    if (draft.qualityTeam.coordinatorName?.trim()) qScore++;
    if (draft.qualityTeam.selectionCriteriaSummary?.trim()) qScore++;
    if (draft.qualityTeam.monitoringMentorshipPlan?.trim()) qScore++;
    const qualityPct = Math.round((qScore / qTotal) * 100);

    let decScore = 0;
    const decTotal = 6;
    if (draft.declarations.confirmAccreditationOrPlan) decScore++;
    if (draft.declarations.confirmAbsorptionCapacity) decScore++;
    if (draft.declarations.confirmErasmusQualityStandards) decScore++;
    if (draft.declarations.confirmNoConflictOfInterest) decScore++;
    if (draft.declarations.confirmNoDoubleFunding) decScore++;
    if (draft.declarations.confirmDeclarationOnHonour) decScore++;
    const decPct = Math.round((decScore / decTotal) * 100);

    const overall = Math.round(
      (contextPct + ka153Pct + youthpassPct + qualityPct + decPct) / 5,
    );

    return {
      overallPercentage: overall,
      sectionPercentages: {
        context: contextPct,
        ka153ActivityQuality: ka153Pct,
        ka151Youthpass: youthpassPct,
        orgProfile: ka153Pct,
        needsObjectives: youthpassPct,
        activityDetails: ka153Pct,
        qualityTeam: qualityPct,
        declarations: decPct,
      },
    };
  }

  if (isKa152) {
    let contextScore = 0;
    const contextTotal = 4;
    if (draft.context.applicantName?.trim()) contextScore++;
    if (draft.context.applicantOid?.trim()) contextScore++;
    if (draft.context.projectTitle?.trim()) contextScore++;
    if (draft.context.projectStartDate?.trim() && draft.context.projectDurationMonths > 0) {
      contextScore++;
    }
    const contextPct = Math.round((contextScore / contextTotal) * 100);

    const groupsEval = evaluateKa152GroupsCompletion(draft.ka152YouPlan);
    const groupsPct = Math.round((groupsEval.score / groupsEval.total) * 100);

    const apvProgEval = evaluateKa152ApvAndProgrammeCompletion(draft.ka152YouPlan);
    const apvProgPct = Math.round((apvProgEval.score / apvProgEval.total) * 100);

    const youthpassEval = evaluateKa151YouthpassCompletion(draft.ka151Youthpass);
    const youthpassPct = Math.round((youthpassEval.score / youthpassEval.total) * 100);

    let qScore = 0;
    const qTotal = 4;
    if (draft.qualityTeam.legalRepresentativeName?.trim()) qScore++;
    if (draft.qualityTeam.coordinatorName?.trim()) qScore++;
    if (draft.qualityTeam.selectionCriteriaSummary?.trim()) qScore++;
    if (draft.qualityTeam.monitoringMentorshipPlan?.trim()) qScore++;
    const qualityPct = Math.round((qScore / qTotal) * 100);

    let decScore = 0;
    const decTotal = 6;
    if (draft.declarations.confirmAccreditationOrPlan) decScore++;
    if (draft.declarations.confirmAbsorptionCapacity) decScore++;
    if (draft.declarations.confirmErasmusQualityStandards) decScore++;
    if (draft.declarations.confirmNoConflictOfInterest) decScore++;
    if (draft.declarations.confirmNoDoubleFunding) decScore++;
    if (draft.declarations.confirmDeclarationOnHonour) decScore++;
    const decPct = Math.round((decScore / decTotal) * 100);

    const overall = Math.round(
      (contextPct + groupsPct + apvProgPct + youthpassPct + qualityPct + decPct) / 6,
    );

    return {
      overallPercentage: overall,
      sectionPercentages: {
        context: contextPct,
        ka152Groups: groupsPct,
        ka152ApvProgramme: apvProgPct,
        ka151Youthpass: youthpassPct,
        orgProfile: groupsPct,
        needsObjectives: apvProgPct,
        activityDetails: groupsPct,
        qualityTeam: qualityPct,
        declarations: decPct,
      },
    };
  }

  if (isKa151) {
    let contextScore = 0;
    const contextTotal = 4;
    if (draft.context.applicantName?.trim()) contextScore++;
    if (draft.context.applicantOid?.trim()) contextScore++;
    if (
      draft.ka151YouPlan?.accreditationCode?.trim() ||
      draft.context.accreditationCode?.trim()
    ) {
      contextScore++;
    }
    if (draft.context.projectStartDate?.trim() && draft.context.projectDurationMonths > 0) {
      contextScore++;
    }
    const contextPct = Math.round((contextScore / contextTotal) * 100);

    const ka151Eval = evaluateKa151YouPlanCompletion(draft.ka151YouPlan);
    const ka151PlanPct = Math.round((ka151Eval.score / ka151Eval.total) * 100);

    const youthpassEval = evaluateKa151YouthpassCompletion(draft.ka151Youthpass);
    const youthpassPct = Math.round((youthpassEval.score / youthpassEval.total) * 100);

    let qScore = 0;
    const qTotal = 4;
    if (draft.qualityTeam.legalRepresentativeName?.trim()) qScore++;
    if (draft.qualityTeam.coordinatorName?.trim()) qScore++;
    if (draft.qualityTeam.selectionCriteriaSummary?.trim()) qScore++;
    if (draft.qualityTeam.monitoringMentorshipPlan?.trim()) qScore++;
    const qualityPct = Math.round((qScore / qTotal) * 100);

    let decScore = 0;
    const decTotal = 6;
    if (draft.declarations.confirmAccreditationOrPlan) decScore++;
    if (draft.declarations.confirmAbsorptionCapacity) decScore++;
    if (draft.declarations.confirmErasmusQualityStandards) decScore++;
    if (draft.declarations.confirmNoConflictOfInterest) decScore++;
    if (draft.declarations.confirmNoDoubleFunding) decScore++;
    if (draft.declarations.confirmDeclarationOnHonour) decScore++;
    const decPct = Math.round((decScore / decTotal) * 100);

    const overall = Math.round(
      (contextPct + ka151PlanPct + youthpassPct + qualityPct + decPct) / 5,
    );

    return {
      overallPercentage: overall,
      sectionPercentages: {
        context: contextPct,
        ka151YouPlan: ka151PlanPct,
        ka151Youthpass: youthpassPct,
        orgProfile: ka151PlanPct,
        needsObjectives: youthpassPct,
        activityDetails: ka151PlanPct,
        qualityTeam: qualityPct,
        declarations: decPct,
      },
    };
  }

  // 1. Context Section
  let contextScore = 0;
  const contextTotal = isKa121 ? 3 : 5;
  if (draft.context.applicantName) contextScore++;
  if (draft.context.applicantOid) contextScore++;
  if (isKa121) {
    if (draft.context.accreditationCode) contextScore++;
  } else {
    if (draft.context.projectTitle) contextScore++;
    if (draft.context.projectStartDate) contextScore++;
    if (draft.context.projectDurationMonths > 0) contextScore++;
  }
  const contextPct = Math.round((contextScore / contextTotal) * 100);

  // 2. Org Profile (KA122 only)
  let orgPct = 100;
  if (!isKa121) {
    if (isSch) {
      const schOrg = evaluateSchOrgProfileCompletion(draft);
      orgPct = Math.round((schOrg.score / schOrg.total) * 100);
    } else if (isAdu) {
      const aduOrg = evaluateAduOrgProfileCompletion(draft);
      orgPct = Math.round((aduOrg.score / aduOrg.total) * 100);
    } else {
      let orgScore = 0;
      const orgTotal = 6;
      if (draft.orgProfile.mainActivityType) orgScore++;
      if (draft.orgProfile.vetProgramTypes.length > 0) orgScore++;
      if (draft.orgProfile.learnerProfileSummary) orgScore++;
      if (draft.orgProfile.yearsOfVetExperience > 0) orgScore++;
      if (draft.orgProfile.totalVetLearnersCount > 0) orgScore++;
      if (draft.orgProfile.teachingStaffCount > 0) orgScore++;
      orgPct = Math.round((orgScore / orgTotal) * 100);
    }
  }

  // 3. Needs & Objectives (KA122 only)
  let needsPct = 100;
  if (!isKa121) {
    let needsScore = 0;
    const needsTotal = 4;
    if (draft.needs[0]?.title) needsScore++;
    if (draft.needs[0]?.evidence) needsScore++;
    if (draft.objectives[0]?.title) needsScore++;
    if (draft.objectives[0]?.targetIndicator) needsScore++;
    needsPct = Math.round((needsScore / needsTotal) * 100);
  }

  // 4. Activity Details
  let actScore = 0;
  let actTotal = 6;
  if (draft.activityDetails.activityType) actScore++;
  if (draft.activityDetails.targetCountries.length > 0) actScore++;
  if (draft.activityDetails.totalParticipants > 0) actScore++;
  if (draft.activityDetails.standardDurationDays > 0) actScore++;
  if (draft.activityDetails.mainTravelMode) actScore++;
  if (!draft.activityDetails.accompanyingRequired || draft.activityDetails.accompanyingCount > 0) actScore++;
  if (isSch && isSchPupilActivity(draft.activityDetails.activityType)) {
    const safety = evaluateSchPupilSafetyCompletion(draft.schPupilSafety);
    actScore += safety.score;
    actTotal += safety.total;
  } else if (isAdu && isAduLearnerActivity(draft.activityDetails.activityType)) {
    const inclusion = evaluateAduLearnerInclusionCompletion(
      draft.aduLearnerInclusion,
      draft.activityDetails.activityType,
    );
    actScore += inclusion.score;
    actTotal += inclusion.total;
  }
  const actPct = Math.round((actScore / actTotal) * 100);

  // 5. Quality & Team (KA122 only)
  let qualityPct = 100;
  if (!isKa121) {
    let qScore = 0;
    const qTotal = 6;
    if (draft.qualityTeam.legalRepresentativeName) qScore++;
    if (draft.qualityTeam.coordinatorName) qScore++;
    if (draft.qualityTeam.selectionCriteriaSummary) qScore++;
    if (draft.qualityTeam.preparationPlanSummary) qScore++;
    if (draft.qualityTeam.internalDissemination) qScore++;
    if (draft.qualityTeam.priorityTopics.length > 0) qScore++;
    qualityPct = Math.round((qScore / qTotal) * 100);
  }

  // 6. Declarations
  let decScore = 0;
  const decTotal = 6;
  if (draft.declarations.confirmAccreditationOrPlan) decScore++;
  if (draft.declarations.confirmAbsorptionCapacity) decScore++;
  if (draft.declarations.confirmErasmusQualityStandards) decScore++;
  if (draft.declarations.confirmNoConflictOfInterest) decScore++;
  if (draft.declarations.confirmNoDoubleFunding) decScore++;
  if (draft.declarations.confirmDeclarationOnHonour) decScore++;
  const decPct = Math.round((decScore / decTotal) * 100);

  const overall = isKa121
    ? Math.round((contextPct + actPct + decPct) / 3)
    : Math.round((contextPct + orgPct + needsPct + actPct + qualityPct + decPct) / 6);

  return {
    overallPercentage: overall,
    sectionPercentages: {
      context: contextPct,
      orgProfile: orgPct,
      needsObjectives: needsPct,
      activityDetails: actPct,
      qualityTeam: qualityPct,
      declarations: decPct,
    },
  };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA122: GeneratedQuestionAnswer[] = [
  // Bölüm 1: Kurumsal Bilgiler ve İhtiyaçlar (Context & Needs)
  {
    id: 'q-bg-01',
    category: '1. Kurumsal Bilgiler ve İhtiyaçlar',
    categoryEn: '1. Background & Institutional Profile',
    categoryKey: 'context_needs',
    code: 'ORG-BG-01',
    question: 'Kuruluşunuzun arka planı, mesleki eğitimdeki yeri ve hizmet verdiği öğrenici/personel profili nedir?',
    questionEn: 'Please introduce your organisation, its main activities, and the profile of your learners and staff in vocational education and training (VET).',
    evaluatorCriteria: 'Award Criterion 1: Relevance of the project (Max 30 pts) - Assesses whether the institutional profile is clearly defined, authentic, and possesses operational capacity for VET mobilities.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-nd-01',
    category: '1. Kurumsal Bilgiler ve İhtiyaçlar',
    categoryEn: '1. Background & Institutional Profile',
    categoryKey: 'context_needs',
    code: 'NEED-01',
    question: 'Kurumunuz bu projeyi neden başlatmak istiyor? Belirlenen temel kurumsal ihtiyaçlar ve gerekçeler nelerdir?',
    questionEn: 'What are the most important needs and challenges your organisation is facing, and why do you want to start this mobility project?',
    evaluatorCriteria: 'Award Criterion 1: Relevance of the project (Max 30 pts) - Evaluates whether needs are grounded in concrete institutional evidence rather than generic statements, and directly linked to local industry skill shortages.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-obj-01',
    category: '1. Kurumsal Bilgiler ve İhtiyaçlar',
    categoryEn: '1. Background & Institutional Profile',
    categoryKey: 'context_needs',
    code: 'OBJ-01',
    question: 'Proje hedefleriniz nelerdir ve bu hedefler okulun kurumsal gelişimine nasıl katkı sağlayacaktır?',
    questionEn: 'What are the specific objectives you want to achieve through this project and how will they contribute to your organisation’s long-term development?',
    evaluatorCriteria: 'Award Criteria 1 & 2: Relevance & Project Design (Max 40 pts) - Verifies that objectives are SMART (Specific, Measurable, Achievable, Relevant, Time-bound) and directly address the identified needs.',
    answer: '',
    charLimit: 3000,
  },
  // Bölüm 2: Faaliyetler ve Katılımcılar (Activities & Participants)
  {
    id: 'q-act-01',
    category: '2. Faaliyetler ve Katılımcılar',
    categoryEn: '2. Activities & Participants',
    categoryKey: 'activities_logistics',
    code: 'ACT-01',
    question: 'Planlanan hareketlilik faaliyeti katılımcıların mesleki becerilerine ve öğrenme çıktılarına nasıl katkı sağlayacaktır?',
    questionEn: 'How will the proposed mobility activities contribute to the achievement of your project objectives and participants’ learning outcomes?',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design and implementation (Max 40 pts) - Checks if learning outcomes are structured in terms of Knowledge, Skills, and Responsibility/Autonomy (ECVET/EQF principles).',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-sel-01',
    category: '2. Faaliyetler ve Katılımcılar',
    categoryEn: '2. Activities & Participants',
    categoryKey: 'activities_logistics',
    code: 'SEL-01',
    question: 'Katılımcıların seçimi hangi şeffaf, adil ve kapsayıcı kriterlere göre gerçekleştirilecektir?',
    questionEn: 'How will you select the participants for the mobility activities? Describe the selection procedure, criteria, and equal opportunity measures.',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design (Max 40 pts) - Requires transparent, clearly weighted scoring criteria (academic, motivation, language, interview), clear appeals mechanism, and equal opportunity quotas.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-prep-01',
    category: '2. Faaliyetler ve Katılımcılar',
    categoryEn: '2. Activities & Participants',
    categoryKey: 'activities_logistics',
    code: 'PREP-01',
    question: 'Hareketlilik öncesi pedagojik, dilsel, kültürel ve iş güvenliği (OHS) hazırlıkları nasıl planlanmıştır?',
    questionEn: 'How will you prepare the participants pedagogically, linguistically, culturally, and in terms of occupational health and safety (OHS) before departure?',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design (Max 40 pts) - Must demonstrate a comprehensive 4-pillar preparation (technical briefings, OLS language support, intercultural orientation, and workplace OHS induction).',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-host-01',
    category: '2. Faaliyetler ve Katılımcılar',
    categoryEn: '2. Activities & Participants',
    categoryKey: 'activities_logistics',
    code: 'HOST-01',
    question: 'Ev sahibi kuruluşla işbirliği, mentörlük, konaklama ve refakat süreçleri nasıl yönetilecektir?',
    questionEn: 'How will you organise practical arrangements, workplace mentoring, monitoring, and daily cooperation with the hosting partner?',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design (Max 40 pts) - Evaluates practical arrangements, designated workplace mentor supervision, daily learner tracking logbooks, and safe accommodation.',
    answer: '',
    charLimit: 3000,
  },
  // Bölüm 3: Erasmus+ Öncelikleri (Erasmus+ Horizontal Priorities)
  {
    id: 'q-pri-01',
    category: '3. Erasmus+ Öncelikleri',
    categoryEn: '3. Erasmus+ Priorities',
    categoryKey: 'priorities',
    code: 'PRI-INC-01',
    question: 'Kapsayıcılık ve Çeşitlilik ilkesi projede nasıl uygulanacaktır? İhtiyaç sahibi veya dezavantajlı katılımcılara hangi destekler sağlanacaktır?',
    questionEn: 'How will you address the Erasmus+ priority of Inclusion and Diversity? What specific support will be provided to participants with fewer opportunities?',
    evaluatorCriteria: 'Award Criteria 1 & 2: Relevance & Design - Assesses concrete measures to identify and include learners with fewer opportunities (economic, geographical, educational barriers) with dedicated financial/pedagogical support.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-pri-02',
    category: '3. Erasmus+ Öncelikleri',
    categoryEn: '3. Erasmus+ Priorities',
    categoryKey: 'priorities',
    code: 'PRI-GRN-DIG-01',
    question: 'Yeşil seyahat, çevresel sürdürülebilirlik ve dijital araçların kullanımı faaliyetlere nasıl entegre edilmiştir?',
    questionEn: 'How will you incorporate Green Practices (environmental sustainability, green travel) and Digital Tools into the project activities?',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design (Max 40 pts) - Checks tangible environmental measures (low-carbon travel modes, paperless workflow) and effective use of EU digital tools (OLS, Europass, online collaboration).',
    answer: '',
    charLimit: 3000,
  },
  // Bölüm 4: Yaygınlaştırma ve Güvenlik (Quality, Dissemination & Safety)
  {
    id: 'q-rec-01',
    category: '4. Yaygınlaştırma ve Güvenlik',
    categoryEn: '4. Follow-up, Recognition & Safety',
    categoryKey: 'quality_followup',
    code: 'REC-01',
    question: 'Kazanımların tanınması (Europass Hareketlilik Belgesi) ve çıktıların okul müfredatına/atölyelerine aktarımı nasıl sağlanacaktır?',
    questionEn: 'How will the learning outcomes acquired by participants be validated and formally recognized (e.g., Europass Mobility), and how will they be integrated into your curriculum?',
    evaluatorCriteria: 'Award Criterion 3: Quality of follow-up actions (Max 30 pts) - Looks for formal validation through Europass Mobility, institutional certification, and systematic transfer into school workshop syllabi and teaching practices.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-dis-01',
    category: '4. Yaygınlaştırma ve Güvenlik',
    categoryEn: '4. Follow-up, Recognition & Safety',
    categoryKey: 'quality_followup',
    code: 'DIS-01',
    question: 'Proje sonuçlarının kurum içinde, yerel sektörde ve ulusal düzeyde yaygınlaştırılması (dissemination) için neler planlanmıştır?',
    questionEn: 'How will you disseminate the project results within your organisation, to local industry stakeholders, and at regional/national levels?',
    evaluatorCriteria: 'Award Criterion 3: Quality of follow-up actions (Max 30 pts) - Multi-tiered dissemination plan targeting internal peers, regional education directorates, local chambers of commerce/industry, Erasmus Days, and EPALE/EPRP.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-rsk-01',
    category: '4. Yaygınlaştırma ve Güvenlik',
    categoryEn: '4. Follow-up, Recognition & Safety',
    categoryKey: 'quality_followup',
    code: 'RSK-01',
    question: 'Acil durumlar, kriz yönetimi, sigorta ve katılımcı güvenliği nasıl güvence altına alınacaktır?',
    questionEn: 'How will participant safety, risk prevention, crisis management, and insurance coverage be ensured throughout the project lifecycle?',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design (Max 40 pts) - Requires a robust crisis management protocol, 24/7 emergency response contacts, comprehensive travel and liability insurance, and clear consular registration.',
    answer: '',
    charLimit: 3000,
  },
];

export const DEFAULT_OFFICIAL_QUESTIONS_KA121: GeneratedQuestionAnswer[] = [
  {
    id: 'q-ka121-01',
    category: '1. Akreditasyon Hedefleri ve Uyum',
    categoryEn: '1. Erasmus Plan Objectives & Alignment',
    categoryKey: 'context_needs',
    code: 'KA121-TGT-01',
    question: 'Talep edilen faaliyetlerin onaylanmış Erasmus Planı hedefleriniz ve kurumsal gelişim öncelikleriniz ile ilişkisi nedir?',
    questionEn: 'How do the requested mobility activities contribute to the specific targets and strategic priorities set in your approved Erasmus Plan?',
    evaluatorCriteria: 'Accreditation Review Criterion: Strategic coherence with approved multi-year Erasmus Plan targets and demonstrable institutional progression.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka121-02',
    category: '2. Faaliyet Dağılımı ve Katılımcılar',
    categoryEn: '2. Activity Distribution & Participants',
    categoryKey: 'activities_logistics',
    code: 'KA121-ACT-01',
    question: 'Bu dönem için talep edilen katılımcı sayıları, faaliyet türleri, hedef ülkeler ve sürelerin gerekçesi nedir?',
    questionEn: 'What is the rationale for the requested participant numbers, activity types, target countries, and duration in this grant allocation period?',
    evaluatorCriteria: 'Accreditation Review Criterion: Proportionality, absorption capacity, and realistic alignment between requested numbers and host workplace capacities.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka121-03',
    category: '3. Erasmus+ Standartları ve Öncelikler',
    categoryEn: '3. Erasmus Quality Standards & Priorities',
    categoryKey: 'priorities',
    code: 'KA121-STD-01',
    question: 'Erasmus Kalite Standartları (kapsayıcılık, yeşil uygulamalar, şeffaf seçim, öğrenici güvenliği ve mentörlük) nasıl garanti altına alınmaktadır?',
    questionEn: 'How will you guarantee full adherence to the Erasmus Quality Standards across participant selection, mentoring, safety, and inclusion?',
    evaluatorCriteria: 'Accreditation Review Criterion: Rigorous compliance with core Erasmus Quality Standards (transparent selection, workplace mentoring, inclusion support, green & digital practices).',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka121-04',
    category: '4. Kurumsal Entegrasyon ve Yaygınlaştırma',
    categoryEn: '4. Curriculum Integration & Dissemination',
    categoryKey: 'quality_followup',
    code: 'KA121-INT-01',
    question: 'Hareketlilik çıktılarının okul müfredatına aktarımı ve kurumsal yaygınlaştırma faaliyetleri nasıl organize edilecektir?',
    questionEn: 'How will the acquired competences be integrated into your school curriculum and how will institutional dissemination be organised?',
    evaluatorCriteria: 'Accreditation Review Criterion: Long-term curriculum enhancement in vocational workshops, Europass validation, and regional dissemination footprint.',
    answer: '',
    charLimit: 3000,
  },
];

// ==============================================================================
// KA151-YOU (Akredite Gençlik Kuruluşu) & Youthpass Hazırlık Şeması
// ==============================================================================

export type Ka151YouOrganisationRole = 'SENDING' | 'HOSTING' | 'BOTH';

export type Ka151YouInclusionBudgetMode = 'UNIT_COST' | 'REAL_COST' | 'COMBINED';

export interface Ka151YouActivityDistribution {
  youthExchangesCount: number;
  youthExchangesParticipants: number;
  youthWorkerMobilitiesCount: number;
  youthWorkerParticipants: number;
  inclusionSupportParticipants: number;
  apvCount: number;
  apvParticipants: number;
}

export interface Ka151YouAgeGroupDistribution {
  age13to17: number;
  age18to24: number;
  age25to30: number;
}

export interface Ka151YouAccreditationPlan {
  accreditationCode: string;
  accreditationValidUntil: string;
  accreditationStatus: 'YES' | 'NO' | 'IN_PROGRESS' | 'UNKNOWN';
  organisationRole: Ka151YouOrganisationRole;
  syncedFromOrgProfile: boolean;
  activityDistribution: Ka151YouActivityDistribution;
  ageGroupDistribution: Ka151YouAgeGroupDistribution;
  fewerOpportunitiesCount: number;
  fewerOpportunitiesPercentage: number;
  inclusionBarriers: string[];
  inclusionSupportBudgetMode: Ka151YouInclusionBudgetMode;
  inclusionSupportEstimatedEur: number;
  inclusionSupportNotes: string;
  apvDays: 1 | 2;
  apvPurposeNotes: string;
  targetPartnerCountries: string[];
}

export interface Ka151YouYouthpassCompetenceItem {
  code: YouthpassKeyCompetenceCode;
  enabled: boolean;
  learningOutcomeTr: string;
  learningOutcomeEn: string;
}

export interface Ka151YouYouthpassPlan {
  enabled: boolean;
  templateTitle: string;
  competences: Ka151YouYouthpassCompetenceItem[];
  nonFormalMethods: string[];
  customNonFormalMethods: string;
  reflectionPlan: string;
  mentorSupportNotes: string;
  peerAssessmentMethod: string;
}

export interface Ka151YouValidationIssue {
  code:
  | 'MISSING_ACCREDITATION_CODE'
  | 'NO_ACTIVITIES_PLANNED'
  | 'AGE_DISTRIBUTION_EMPTY'
  | 'AGE_DISTRIBUTION_MISMATCH'
  | 'MINOR_PARTICIPANTS_SUPERVISION'
  | 'FEWER_OPPORTUNITIES_EXCEEDS_TOTAL'
  | 'APV_DAYS_OUT_OF_RANGE'
  | 'NO_YOUTHPASS_COMPETENCE'
  | 'NO_NON_FORMAL_METHOD';
  severity: 'error' | 'warning';
  messageTr: string;
  messageEn: string;
}

export interface Ka151YouValidationResult {
  isReady: boolean;
  totalYouthAgeParticipants: number;
  totalPlannedParticipants: number;
  computedFewerOpportunitiesPercent: number;
  enabledCompetenceCount: number;
  issues: Ka151YouValidationIssue[];
}

export const DEFAULT_KA151_YOU_PLAN: Ka151YouAccreditationPlan = {
  accreditationCode: '',
  accreditationValidUntil: '',
  accreditationStatus: 'UNKNOWN',
  organisationRole: 'SENDING',
  syncedFromOrgProfile: false,
  activityDistribution: {
    youthExchangesCount: 1,
    youthExchangesParticipants: 0,
    youthWorkerMobilitiesCount: 0,
    youthWorkerParticipants: 0,
    inclusionSupportParticipants: 0,
    apvCount: 0,
    apvParticipants: 0,
  },
  ageGroupDistribution: {
    age13to17: 0,
    age18to24: 0,
    age25to30: 0,
  },
  fewerOpportunitiesCount: 0,
  fewerOpportunitiesPercentage: 0,
  inclusionBarriers: [],
  inclusionSupportBudgetMode: 'UNIT_COST',
  inclusionSupportEstimatedEur: 0,
  inclusionSupportNotes: '',
  apvDays: 2,
  apvPurposeNotes: '',
  targetPartnerCountries: [],
};

export function createDefaultKa151YouthpassCompetences(): Ka151YouYouthpassCompetenceItem[] {
  return YOUTHPASS_KEY_COMPETENCES.map((item) => ({
    code: item.code,
    enabled:
      item.code === 'MULTILINGUAL' ||
      item.code === 'PERSONAL_SOCIAL_LEARNING' ||
      item.code === 'CITIZENSHIP' ||
      item.code === 'CULTURAL_AWARENESS_EXPRESSION',
    learningOutcomeTr: '',
    learningOutcomeEn: '',
  }));
}

export const DEFAULT_KA151_YOU_YOUTHPASS: Ka151YouYouthpassPlan = {
  enabled: true,
  templateTitle: '',
  competences: createDefaultKa151YouthpassCompetences(),
  nonFormalMethods: ['daily-reflection-circles', 'peer-learning', 'youthpass-mentoring'],
  customNonFormalMethods: '',
  reflectionPlan: '',
  mentorSupportNotes: '',
  peerAssessmentMethod: '',
};

export interface OrgProfileForKa151Sync {
  name?: string;
  oid?: string;
  city?: string;
  capabilities?: string[];
  sectors?: string[];
  sectorAccreditations?: Partial<
    Record<
      string,
      {
        status?: 'YES' | 'NO' | 'IN_PROGRESS' | 'UNKNOWN';
        accreditationCode?: string;
        validUntil?: string;
      }
    >
  >;
}

/**
 * Synchronizes KA150-YOU accreditation metadata and organisation role (SENDING/HOSTING/BOTH)
 * from the active organisation profile (or linked host profile) regardless of role direction.
 */
export function syncKa151AccreditationFromProfile(
  org: OrgProfileForKa151Sync | null | undefined,
  host?: OrgProfileForKa151Sync | null | undefined,
  currentPlan?: Ka151YouAccreditationPlan,
): Ka151YouAccreditationPlan {
  const base: Ka151YouAccreditationPlan = currentPlan
    ? {
      ...DEFAULT_KA151_YOU_PLAN,
      ...currentPlan,
      activityDistribution: {
        ...DEFAULT_KA151_YOU_PLAN.activityDistribution,
        ...currentPlan.activityDistribution,
      },
      ageGroupDistribution: {
        ...DEFAULT_KA151_YOU_PLAN.ageGroupDistribution,
        ...currentPlan.ageGroupDistribution,
      },
    }
    : { ...DEFAULT_KA151_YOU_PLAN };

  const source = org?.sectorAccreditations?.YOU
    ? org
    : host?.sectorAccreditations?.YOU
      ? host
      : org || host;

  const caps = new Set<string>([
    ...(org?.capabilities || []),
    ...(host?.capabilities || []),
  ]);
  const hasSending = caps.has('SENDING');
  const hasHosting = caps.has('HOSTING');
  const resolvedRole: Ka151YouOrganisationRole =
    hasSending && hasHosting
      ? 'BOTH'
      : hasHosting && !hasSending
        ? 'HOSTING'
        : hasSending
          ? 'SENDING'
          : base.organisationRole;

  const youRecord = source?.sectorAccreditations?.YOU;
  const hasProfileAcc = Boolean(
    youRecord &&
    (youRecord.accreditationCode?.trim() ||
      youRecord.status === 'YES' ||
      youRecord.status === 'IN_PROGRESS'),
  );

  return {
    ...base,
    organisationRole: resolvedRole,
    accreditationCode: youRecord?.accreditationCode?.trim() || base.accreditationCode,
    accreditationValidUntil: youRecord?.validUntil?.trim() || base.accreditationValidUntil,
    accreditationStatus: youRecord?.status || base.accreditationStatus,
    syncedFromOrgProfile: hasProfileAcc,
  };
}

export function validateKa151YouPlan(
  plan: Ka151YouAccreditationPlan | undefined,
  youthpass?: Ka151YouYouthpassPlan,
): Ka151YouValidationResult {
  const activePlan = plan || DEFAULT_KA151_YOU_PLAN;
  const dist = activePlan.activityDistribution;
  const age = activePlan.ageGroupDistribution;

  const totalYouthAgeParticipants =
    Math.max(0, age.age13to17 || 0) +
    Math.max(0, age.age18to24 || 0) +
    Math.max(0, age.age25to30 || 0);

  const totalPlannedParticipants =
    Math.max(0, dist.youthExchangesParticipants || 0) +
    Math.max(0, dist.youthWorkerParticipants || 0);

  const denominator =
    totalYouthAgeParticipants > 0
      ? totalYouthAgeParticipants
      : Math.max(0, totalPlannedParticipants);

  const fewerCount = Math.max(0, activePlan.fewerOpportunitiesCount || 0);
  const computedFewerOpportunitiesPercent =
    denominator > 0 ? Math.min(100, Math.round((fewerCount / denominator) * 100)) : 0;

  const enabledCompetenceCount = (youthpass?.competences || []).filter((c) => c.enabled).length;
  const issues: Ka151YouValidationIssue[] = [];

  if (!activePlan.accreditationCode?.trim()) {
    issues.push({
      code: 'MISSING_ACCREDITATION_CODE',
      severity: 'error',
      messageTr: 'KA150-YOU gençlik akreditasyon numarası girilmelidir.',
      messageEn: 'A valid KA150-YOU youth accreditation number is required.',
    });
  }

  const totalActivitiesCount =
    Math.max(0, dist.youthExchangesCount || 0) +
    Math.max(0, dist.youthWorkerMobilitiesCount || 0) +
    Math.max(0, dist.apvCount || 0);

  if (totalActivitiesCount === 0 || totalPlannedParticipants === 0) {
    issues.push({
      code: 'NO_ACTIVITIES_PLANNED',
      severity: 'error',
      messageTr: 'En az bir gençlik faaliyeti ve katılımcı sayısı planlanmalıdır.',
      messageEn: 'At least one youth activity and participant count must be planned.',
    });
  }

  if (dist.youthExchangesParticipants > 0 && totalYouthAgeParticipants === 0) {
    issues.push({
      code: 'AGE_DISTRIBUTION_EMPTY',
      severity: 'warning',
      messageTr: 'Gençlik Değişimi katılımcıları için 13–30 yaş grubu dağılımını doldurun.',
      messageEn: 'Fill in the 13–30 age group distribution for Youth Exchange participants.',
    });
  } else if (
    dist.youthExchangesParticipants > 0 &&
    totalYouthAgeParticipants > 0 &&
    totalYouthAgeParticipants !== dist.youthExchangesParticipants
  ) {
    issues.push({
      code: 'AGE_DISTRIBUTION_MISMATCH',
      severity: 'warning',
      messageTr: `13–30 yaş grubu toplamı (${totalYouthAgeParticipants}) Gençlik Değişimi katılımcı sayısıyla (${dist.youthExchangesParticipants}) eşleşmiyor.`,
      messageEn: `13–30 age band total (${totalYouthAgeParticipants}) does not match Youth Exchange participants (${dist.youthExchangesParticipants}).`,
    });
  }

  if ((age.age13to17 || 0) > 0) {
    issues.push({
      code: 'MINOR_PARTICIPANTS_SUPERVISION',
      severity: 'warning',
      messageTr: '13–17 yaş grubunda reşit olmayan katılımcılar için yazılı veli izni ve yetişkin grup lideri zorunludur.',
      messageEn: 'Written parental consent and adult group leader supervision are mandatory for participants aged 13–17.',
    });
  }

  if (denominator > 0 && fewerCount > denominator) {
    issues.push({
      code: 'FEWER_OPPORTUNITIES_EXCEEDS_TOTAL',
      severity: 'error',
      messageTr: 'İmkanı kısıtlı katılımcı sayısı toplam katılımcı sayısını aşamaz.',
      messageEn: 'Participants with fewer opportunities cannot exceed total planned participants.',
    });
  }

  if (
    dist.apvCount > 0 &&
    (activePlan.apvDays < KA151_YOU_RULES.apvMinDays ||
      activePlan.apvDays > KA151_YOU_RULES.apvMaxDays)
  ) {
    issues.push({
      code: 'APV_DAYS_OUT_OF_RANGE',
      severity: 'error',
      messageTr: 'Ön Hazırlık Ziyareti (APV) süresi 1 veya 2 gün olmalıdır.',
      messageEn: 'Advance Planning Visit (APV) duration must be 1 or 2 days.',
    });
  }

  if (youthpass && youthpass.enabled && enabledCompetenceCount === 0) {
    issues.push({
      code: 'NO_YOUTHPASS_COMPETENCE',
      severity: 'error',
      messageTr: 'Youthpass hazırlığı için 8 Anahtar Yetkinlik arasından en az 1 yetkinlik seçilmelidir.',
      messageEn: 'Select at least 1 of the 8 Key Competences for Youthpass preparation.',
    });
  }

  if (
    youthpass &&
    youthpass.enabled &&
    (youthpass.nonFormalMethods?.length || 0) === 0 &&
    !youthpass.customNonFormalMethods?.trim()
  ) {
    issues.push({
      code: 'NO_NON_FORMAL_METHOD',
      severity: 'warning',
      messageTr: 'En az bir yaygın eğitim (non-formal education) yöntemi belirtin.',
      messageEn: 'Specify at least one non-formal education method.',
    });
  }

  const hasError = issues.some((i) => i.severity === 'error');
  return {
    isReady: !hasError,
    totalYouthAgeParticipants,
    totalPlannedParticipants,
    computedFewerOpportunitiesPercent,
    enabledCompetenceCount,
    issues,
  };
}

function evaluateKa151YouPlanCompletion(
  plan: Ka151YouAccreditationPlan | undefined,
): { score: number; total: number } {
  if (!plan) return { score: 0, total: 6 };
  let score = 0;
  if (plan.accreditationCode?.trim()) score++;
  if (
    (plan.activityDistribution.youthExchangesParticipants || 0) +
    (plan.activityDistribution.youthWorkerParticipants || 0) >
    0
  ) {
    score++;
  }
  const ageSum =
    (plan.ageGroupDistribution.age13to17 || 0) +
    (plan.ageGroupDistribution.age18to24 || 0) +
    (plan.ageGroupDistribution.age25to30 || 0);
  if (ageSum > 0 || (plan.activityDistribution.youthWorkerParticipants || 0) > 0) score++;
  if (plan.fewerOpportunitiesCount > 0 || plan.inclusionSupportNotes?.trim()) score++;
  if (plan.organisationRole) score++;
  if ((plan.targetPartnerCountries || []).length > 0 || (plan.activityDistribution.apvCount || 0) > 0) score++;
  return { score, total: 6 };
}

function evaluateKa151YouthpassCompletion(
  youthpass: Ka151YouYouthpassPlan | undefined,
): { score: number; total: number } {
  if (!youthpass) return { score: 0, total: 4 };
  let score = 0;
  if (youthpass.competences.some((c) => c.enabled)) score++;
  if (
    youthpass.nonFormalMethods.length > 0 ||
    Boolean(youthpass.customNonFormalMethods?.trim())
  ) {
    score++;
  }
  if (youthpass.reflectionPlan?.trim()) score++;
  if (youthpass.mentorSupportNotes?.trim() || youthpass.peerAssessmentMethod?.trim()) score++;
  return { score, total: 4 };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA151_YOU: GeneratedQuestionAnswer[] = [
  {
    id: 'q-ka151-01',
    category: '1. Gençlik Akreditasyonu ve Yıllık Plan',
    categoryEn: '1. Youth Accreditation & Annual Plan',
    categoryKey: 'context_needs',
    code: 'KA151-ACC-01',
    question: 'Talep edilen KA151-YOU faaliyetleri, onaylanmış KA150-YOU Gençlik Akreditasyon Planı hedeflerinize nasıl katkı sağlayacaktır?',
    questionEn: 'How do the requested KA151-YOU activities contribute to the objectives of your approved KA150-YOU Youth Accreditation Plan?',
    evaluatorCriteria: 'KA151-YOU Annual Grant Review: Alignment between annual youth mobility distribution and long-term KA150-YOU Youth Plan objectives.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka151-02',
    category: '2. Faaliyet Dağılımı, 13-30 Yaş ve Kapsayıcılık',
    categoryEn: '2. Activity Mix, Ages 13-30 & Inclusion',
    categoryKey: 'activities_logistics',
    code: 'KA151-INC-01',
    question: 'Gençlik Değişimi, Gençlik Çalışanı Hareketliliği ve APV faaliyetlerinin dağılımı ile 13–30 yaş ve imkanı kısıtlı gençlerin katılım/kapsayıcılık desteği nasıl planlanmıştır?',
    questionEn: 'How have you planned the distribution of Youth Exchanges, Youth Worker Mobility, APVs, the 13–30 age profile, and inclusion support for young people with fewer opportunities?',
    evaluatorCriteria: 'KA151-YOU Inclusion & Implementation: Realistic activity mix, age-appropriate safeguarding for minors (13–17), and concrete fewer-opportunities budget/mentoring support.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka151-03',
    category: '3. Yaygın Eğitim ve Youthpass 8 Anahtar Yetkinlik',
    categoryEn: '3. Non-Formal Learning & Youthpass Recognition',
    categoryKey: 'priorities',
    code: 'KA151-YP-01',
    question: 'Yaygın eğitim (non-formal education) yöntemleri, günlük yansıtma süreçleri ve Youthpass 8 Anahtar Yetkinlik belgelendirmesi faaliyetlere nasıl entegre edilecektir?',
    questionEn: 'How will non-formal education methods, structured reflection sessions, and Youthpass recognition across the 8 Key Competences be integrated into the activities?',
    evaluatorCriteria: 'Erasmus+ Youth Quality Standards: Participatory non-formal pedagogy, active youth ownership, daily reflection, and structured Youthpass certification.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka151-04',
    category: '4. Gençlik Katılımı, Güvenlik ve Yaygınlaştırma',
    categoryEn: '4. Youth Participation, Safeguarding & Follow-up',
    categoryKey: 'quality_followup',
    code: 'KA151-IMP-01',
    question: 'Gönderen/Ev Sahibi rol dağılımı, katılımcı güvenliği (özellikle 13–17 yaş) ve yerel/Avrupa gençlik ağlarında yaygınlaştırma adımları nasıl yürütülecektir?',
    questionEn: 'How will sending/hosting responsibilities, participant safety (especially minors aged 13–17), and dissemination across local and European youth networks be managed?',
    evaluatorCriteria: 'Youth Impact & Follow-up: Clear sending/hosting quality standards, minor safeguarding protocols, Erasmus+ Project Results Platform, SALTO/Eurodesk and local youth outreach.',
    answer: '',
    charLimit: 3000,
  },
];

// ==============================================================================
// KA152-YOU (Gençlik Değişimleri: 13–30 Yaş) Grup, Grup Lideri, APV ve Program Şeması
// ==============================================================================

export interface Ka152PartnerGroup {
  id: string;
  countryCode: string;
  partnerName: string;
  partnerOid: string;
  isHostCountry: boolean;
  youngParticipantsCount: number;
  age13to17Count: number;
  fewerOpportunitiesCount: number;
  groupLeadersCount: number;
  minGroupLeaderAge: number;
  accompanyingPersonsCount: number;
  travelDistanceBand: Ka152TravelDistanceBand;
  usesGreenTravel: boolean;
  apvLeaderCount: 0 | 1;
  apvYouthParticipantIncluded: boolean;
}

export interface Ka152ApvPlan {
  enabled: boolean;
  durationDays: 1 | 2;
  plannedDate: string;
  venueCity: string;
  objectives: string;
  safetyAndAccessibilityChecklistConfirmed: boolean;
}

export interface Ka152DailyScheduleSession {
  id: string;
  dayNumber: number;
  timeSlot: 'MORNING' | 'AFTERNOON' | 'EVENING';
  sessionType: Ka152SessionTypeCode;
  title: string;
  learningFocus: string;
}

export interface Ka152YouProjectPlan {
  hostCountryCode: string;
  venueCity: string;
  activityDurationDays: number;
  travelDays: number;
  exchangeTheme: string;
  partnerGroups: Ka152PartnerGroup[];
  apv: Ka152ApvPlan;
  dailyProgramme: Ka152DailyScheduleSession[];
  youthpassEnabled: boolean;
  minorSafeguardingConfirmed: boolean;
}

export interface Ka152ValidationIssue {
  code:
    | 'DURATION_OUT_OF_RANGE'
    | 'PARTICIPANTS_BELOW_MIN'
    | 'PARTICIPANTS_ABOVE_MAX'
    | 'INSUFFICIENT_COUNTRIES'
    | 'MISSING_GROUP_LEADER'
    | 'GROUP_LEADER_UNDERAGE'
    | 'GROUP_BELOW_MIN_FOUR'
    | 'MINOR_SAFEGUARDING_REQUIRED'
    | 'APV_DAYS_OUT_OF_RANGE'
    | 'APV_NO_PARTICIPANTS'
    | 'PROGRAMME_COVERAGE_INCOMPLETE';
  severity: 'error' | 'warning';
  messageTr: string;
  messageEn: string;
}

export interface Ka152ValidationResult {
  isValid: boolean;
  distinctCountriesCount: number;
  totalYoungParticipants: number;
  totalGroupLeaders: number;
  totalAccompanyingPersons: number;
  totalMinors13to17: number;
  totalFewerOpportunities: number;
  apvParticipantsCount: number;
  issues: Ka152ValidationIssue[];
}

export interface Ka152BudgetSummary {
  mainYoungParticipants: number;
  mainLeadersAndAccompanying: number;
  mainTotalParticipants: number;
  mainOrgSupportEur: number;
  mainTravelEur: number;
  mainInclusionSupportEur: number;
  mainSubtotalEur: number;
  apvEnabled: boolean;
  apvParticipants: number;
  apvOrgSupportEur: number;
  apvTravelEur: number;
  apvSubtotalEur: number;
  totalParticipantsIncludingApv: number;
  grandTotalEur: number;
}

export function buildStarterKa152DailyProgramme(
  durationDays: number,
  locale: 'tr' | 'en' = 'tr',
): Ka152DailyScheduleSession[] {
  const safeDays = Math.max(1, Math.min(21, Math.round(durationDays || 7)));
  const isTr = locale === 'tr';
  const sessions: Ka152DailyScheduleSession[] = [];

  for (let day = 1; day <= safeDays; day++) {
    if (day === 1) {
      sessions.push(
        {
          id: `ka152-day-${day}-m`,
          dayNumber: day,
          timeSlot: 'MORNING',
          sessionType: 'ICEBREAKER',
          title: isTr ? 'Tanışma, Buz Kırıcılar ve Grup Sözleşmesi' : 'Welcome, Icebreakers & Group Agreement',
          learningFocus: isTr ? 'Güvenli öğrenme ortamı ve takım uyumu' : 'Safe learning space & team cohesion',
        },
        {
          id: `ka152-day-${day}-a`,
          dayNumber: day,
          timeSlot: 'AFTERNOON',
          sessionType: 'YOUTHPASS_SESSION',
          title: isTr ? 'Youthpass Tanıtımı ve Kişisel Öğrenme Hedefleri' : 'Youthpass Introduction & Personal Learning Goals',
          learningFocus: isTr ? '8 Anahtar Yetkinlik öz değerlendirme başlangıcı' : 'Baseline self-assessment across 8 Key Competences',
        },
        {
          id: `ka152-day-${day}-e`,
          dayNumber: day,
          timeSlot: 'EVENING',
          sessionType: 'INTERCULTURAL_NIGHT',
          title: isTr ? 'Kültürlerarası Tanışma Gecesi' : 'Intercultural Welcome Evening',
          learningFocus: isTr ? 'Kültürel farkındalık ve akran paylaşımı' : 'Cultural awareness & peer sharing',
        },
      );
    } else if (day === safeDays) {
      sessions.push(
        {
          id: `ka152-day-${day}-m`,
          dayNumber: day,
          timeSlot: 'MORNING',
          sessionType: 'YOUTHPASS_SESSION',
          title: isTr ? 'Youthpass Yetkinlik Yansıtması ve Sertifika Hazırlığı' : 'Youthpass Competence Reflection & Certificate Preparation',
          learningFocus: isTr ? 'Kazanımların belgelenmesi ve akran geri bildirimi' : 'Documenting learning outcomes & peer feedback',
        },
        {
          id: `ka152-day-${day}-a`,
          dayNumber: day,
          timeSlot: 'AFTERNOON',
          sessionType: 'REFLECTION_EVALUATION',
          title: isTr ? 'Genel Değerlendirme, Yaygınlaştırma ve Takip Eylem Planı' : 'Final Evaluation, Dissemination & Follow-up Action Plan',
          learningFocus: isTr ? 'Yerel etki ve ortak değerlendirme' : 'Local follow-up & joint evaluation',
        },
      );
    } else {
      sessions.push(
        {
          id: `ka152-day-${day}-m`,
          dayNumber: day,
          timeSlot: 'MORNING',
          sessionType: 'THEMATIC_WORKSHOP',
          title: isTr
            ? `Gün ${day} — Tematik Yaygın Eğitim Atölyesi`
            : `Day ${day} — Thematic Non-Formal Workshop`,
          learningFocus: isTr ? 'Akran öğrenimi ve katılımcı atölye' : 'Peer learning & participatory workshop',
        },
        {
          id: `ka152-day-${day}-a`,
          dayNumber: day,
          timeSlot: 'AFTERNOON',
          sessionType: day % 2 === 0 ? 'LOCAL_ACTION_VISIT' : 'THEMATIC_WORKSHOP',
          title:
            day % 2 === 0
              ? isTr
                ? `Gün ${day} — Yerel Topluluk Eylemi / Saha Ziyareti`
                : `Day ${day} — Local Community Action / Field Visit`
              : isTr
                ? `Gün ${day} — Gençlik Liderli Proje Tasarımı`
                : `Day ${day} — Youth-Led Project Co-Design`,
          learningFocus: isTr ? 'Aktif vatandaşlık ve girişimcilik uygulaması' : 'Active citizenship & initiative in practice',
        },
        {
          id: `ka152-day-${day}-e`,
          dayNumber: day,
          timeSlot: 'EVENING',
          sessionType: day === 2 ? 'INTERCULTURAL_NIGHT' : 'REFLECTION_EVALUATION',
          title:
            day === 2
              ? isTr
                ? 'Ulusal Gruplar Kültür Gecesi'
                : 'Partner Groups Intercultural Evening'
              : isTr
                ? `Gün ${day} — Akşam Yansıtma Çemberi`
                : `Day ${day} — Evening Reflection Circle`,
          learningFocus: isTr ? 'Günlük öğrenme çıktılarının öz değerlendirmesi' : 'Daily self-reflection on key competences',
        },
      );
    }
  }
  return sessions;
}

export const DEFAULT_KA152_YOU_PLAN: Ka152YouProjectPlan = {
  hostCountryCode: 'TR',
  venueCity: '',
  activityDurationDays: 7,
  travelDays: 2,
  exchangeTheme: '',
  partnerGroups: [
    {
      id: 'ka152-grp-1',
      countryCode: 'TR',
      partnerName: '',
      partnerOid: '',
      isHostCountry: true,
      youngParticipantsCount: 8,
      age13to17Count: 2,
      fewerOpportunitiesCount: 2,
      groupLeadersCount: 1,
      minGroupLeaderAge: 24,
      accompanyingPersonsCount: 0,
      travelDistanceBand: 'BAND_100_499',
      usesGreenTravel: false,
      apvLeaderCount: 1,
      apvYouthParticipantIncluded: true,
    },
    {
      id: 'ka152-grp-2',
      countryCode: 'DE',
      partnerName: '',
      partnerOid: '',
      isHostCountry: false,
      youngParticipantsCount: 8,
      age13to17Count: 2,
      fewerOpportunitiesCount: 2,
      groupLeadersCount: 1,
      minGroupLeaderAge: 25,
      accompanyingPersonsCount: 0,
      travelDistanceBand: 'BAND_500_1999',
      usesGreenTravel: false,
      apvLeaderCount: 1,
      apvYouthParticipantIncluded: true,
    },
  ],
  apv: {
    enabled: false,
    durationDays: 2,
    plannedDate: '',
    venueCity: '',
    objectives: '',
    safetyAndAccessibilityChecklistConfirmed: false,
  },
  dailyProgramme: buildStarterKa152DailyProgramme(7, 'tr'),
  youthpassEnabled: true,
  minorSafeguardingConfirmed: false,
};

export function calculateKa152BudgetSummary(
  plan: Ka152YouProjectPlan | undefined,
): Ka152BudgetSummary {
  const active = plan || DEFAULT_KA152_YOU_PLAN;
  const groups = active.partnerGroups || [];
  const days = Math.max(0, active.activityDurationDays || 0);

  let mainYoungParticipants = 0;
  let mainLeadersAndAccompanying = 0;
  let mainTravelEur = 0;
  let totalFewerOpp = 0;
  let apvParticipants = 0;
  let apvTravelEur = 0;

  for (const grp of groups) {
    const youth = Math.max(0, grp.youngParticipantsCount || 0);
    const leaders = Math.max(0, grp.groupLeadersCount || 0);
    const acc = Math.max(0, grp.accompanyingPersonsCount || 0);
    const groupTotal = youth + leaders + acc;

    mainYoungParticipants += youth;
    mainLeadersAndAccompanying += leaders + acc;
    totalFewerOpp += Math.max(0, grp.fewerOpportunitiesCount || 0);

    const bandCfg =
      KA152_TRAVEL_DISTANCE_BANDS[grp.travelDistanceBand] ||
      KA152_TRAVEL_DISTANCE_BANDS.BAND_500_1999;
    const perPersonTravel = grp.usesGreenTravel ? bandCfg.greenEur : bandCfg.standardEur;

    if (!grp.isHostCountry) {
      mainTravelEur += groupTotal * perPersonTravel;
    }

    if (active.apv?.enabled) {
      const grpApvCount = Math.min(
        KA152_YOU_RULES.apvMaxParticipantsPerGroup,
        (grp.apvLeaderCount ? 1 : 0) + (grp.apvYouthParticipantIncluded ? 1 : 0),
      );
      apvParticipants += grpApvCount;
      if (!grp.isHostCountry) {
        apvTravelEur += grpApvCount * perPersonTravel;
      }
    }
  }

  const mainTotalParticipants = mainYoungParticipants + mainLeadersAndAccompanying;
  const mainOrgSupportEur =
    mainTotalParticipants * days * KA152_YOU_RULES.orgSupportDefaultEurPerDay;
  const mainInclusionSupportEur =
    totalFewerOpp * KA152_YOU_RULES.inclusionSupportOrgEurPerParticipant;
  const mainSubtotalEur = mainOrgSupportEur + mainTravelEur + mainInclusionSupportEur;

  const apvEnabled = Boolean(active.apv?.enabled);
  const apvOrgSupportEur = apvEnabled
    ? apvParticipants * KA152_YOU_RULES.apvUnitSupportEurPerParticipant
    : 0;
  const apvSubtotalEur = apvEnabled ? apvOrgSupportEur + apvTravelEur : 0;

  return {
    mainYoungParticipants,
    mainLeadersAndAccompanying,
    mainTotalParticipants,
    mainOrgSupportEur,
    mainTravelEur,
    mainInclusionSupportEur,
    mainSubtotalEur,
    apvEnabled,
    apvParticipants: apvEnabled ? apvParticipants : 0,
    apvOrgSupportEur,
    apvTravelEur: apvEnabled ? apvTravelEur : 0,
    apvSubtotalEur,
    totalParticipantsIncludingApv: mainTotalParticipants + (apvEnabled ? apvParticipants : 0),
    grandTotalEur: mainSubtotalEur + apvSubtotalEur,
  };
}

export function validateKa152YouPlan(
  plan: Ka152YouProjectPlan | undefined,
): Ka152ValidationResult {
  const active = plan || DEFAULT_KA152_YOU_PLAN;
  const groups = active.partnerGroups || [];
  const issues: Ka152ValidationIssue[] = [];

  const distinctCountries = new Set(
    groups.map((g) => g.countryCode?.trim().toUpperCase()).filter(Boolean),
  );
  const totalYoungParticipants = groups.reduce(
    (sum, g) => sum + Math.max(0, g.youngParticipantsCount || 0),
    0,
  );
  const totalGroupLeaders = groups.reduce(
    (sum, g) => sum + Math.max(0, g.groupLeadersCount || 0),
    0,
  );
  const totalAccompanyingPersons = groups.reduce(
    (sum, g) => sum + Math.max(0, g.accompanyingPersonsCount || 0),
    0,
  );
  const totalMinors13to17 = groups.reduce(
    (sum, g) => sum + Math.max(0, g.age13to17Count || 0),
    0,
  );
  const totalFewerOpportunities = groups.reduce(
    (sum, g) => sum + Math.max(0, g.fewerOpportunitiesCount || 0),
    0,
  );

  const budget = calculateKa152BudgetSummary(active);

  if (
    active.activityDurationDays < KA152_YOU_RULES.minDurationDays ||
    active.activityDurationDays > KA152_YOU_RULES.maxDurationDays
  ) {
    issues.push({
      code: 'DURATION_OUT_OF_RANGE',
      severity: 'error',
      messageTr: `KA152-YOU Gençlik Değişimi süresi seyahat hariç ${KA152_YOU_RULES.minDurationDays} ile ${KA152_YOU_RULES.maxDurationDays} gün arasında olmalıdır (girilen: ${active.activityDurationDays} gün).`,
      messageEn: `KA152-YOU Youth Exchange duration must be between ${KA152_YOU_RULES.minDurationDays} and ${KA152_YOU_RULES.maxDurationDays} days excluding travel (entered: ${active.activityDurationDays} days).`,
    });
  }

  if (totalYoungParticipants < KA152_YOU_RULES.minTotalYoungParticipants) {
    issues.push({
      code: 'PARTICIPANTS_BELOW_MIN',
      severity: 'error',
      messageTr: `Toplam genç katılımcı sayısı en az ${KA152_YOU_RULES.minTotalYoungParticipants} olmalıdır (grup liderleri hariç, mevcut: ${totalYoungParticipants}).`,
      messageEn: `Total young participants must be at least ${KA152_YOU_RULES.minTotalYoungParticipants} (excluding group leaders, current: ${totalYoungParticipants}).`,
    });
  } else if (totalYoungParticipants > KA152_YOU_RULES.maxTotalYoungParticipants) {
    issues.push({
      code: 'PARTICIPANTS_ABOVE_MAX',
      severity: 'error',
      messageTr: `Toplam genç katılımcı sayısı en fazla ${KA152_YOU_RULES.maxTotalYoungParticipants} olabilir (grup liderleri hariç, mevcut: ${totalYoungParticipants}).`,
      messageEn: `Total young participants cannot exceed ${KA152_YOU_RULES.maxTotalYoungParticipants} (excluding group leaders, current: ${totalYoungParticipants}).`,
    });
  }

  if (distinctCountries.size < KA152_YOU_RULES.minDistinctCountries) {
    issues.push({
      code: 'INSUFFICIENT_COUNTRIES',
      severity: 'error',
      messageTr: `Gençlik Değişimi için en az ${KA152_YOU_RULES.minDistinctCountries} farklı ülkeden ortak grup gereklidir (mevcut: ${distinctCountries.size}).`,
      messageEn: `At least ${KA152_YOU_RULES.minDistinctCountries} distinct participating countries are required (current: ${distinctCountries.size}).`,
    });
  }

  const groupMissingLeader = groups.find((g) => (g.groupLeadersCount || 0) < 1);
  if (groupMissingLeader) {
    issues.push({
      code: 'MISSING_GROUP_LEADER',
      severity: 'error',
      messageTr: `Her ulusal grupta en az 1 Grup Lideri (18+ yaş) bulunmalıdır (eksik ülke: ${groupMissingLeader.countryCode || '-'}).`,
      messageEn: `Every national group must include at least 1 Group Leader aged 18+ (missing in: ${groupMissingLeader.countryCode || '-'}).`,
    });
  }

  const groupUnderageLeader = groups.find(
    (g) => (g.groupLeadersCount || 0) >= 1 && (g.minGroupLeaderAge || 0) < KA152_YOU_RULES.minGroupLeaderAge,
  );
  if (groupUnderageLeader) {
    issues.push({
      code: 'GROUP_LEADER_UNDERAGE',
      severity: 'error',
      messageTr: `Grup Lideri en az ${KA152_YOU_RULES.minGroupLeaderAge} yaşında olmalıdır (${groupUnderageLeader.countryCode}: ${groupUnderageLeader.minGroupLeaderAge} yaş).`,
      messageEn: `Group Leaders must be at least ${KA152_YOU_RULES.minGroupLeaderAge} years old (${groupUnderageLeader.countryCode}: age ${groupUnderageLeader.minGroupLeaderAge}).`,
    });
  }

  const smallGroup = groups.find(
    (g) => (g.youngParticipantsCount || 0) < KA152_YOU_RULES.minYoungParticipantsPerGroup,
  );
  if (smallGroup) {
    issues.push({
      code: 'GROUP_BELOW_MIN_FOUR',
      severity: 'warning',
      messageTr: `Erasmus+ Program Rehberi her ulusal grupta en az ${KA152_YOU_RULES.minYoungParticipantsPerGroup} genç katılımcı bulunmasını şart koşar (${smallGroup.countryCode}: ${smallGroup.youngParticipantsCount}).`,
      messageEn: `The Erasmus+ Programme Guide requires at least ${KA152_YOU_RULES.minYoungParticipantsPerGroup} young participants per national group (${smallGroup.countryCode}: ${smallGroup.youngParticipantsCount}).`,
    });
  }

  if (totalMinors13to17 > 0 && !active.minorSafeguardingConfirmed) {
    issues.push({
      code: 'MINOR_SAFEGUARDING_REQUIRED',
      severity: 'warning',
      messageTr: `13–17 yaş aralığında ${totalMinors13to17} genç katılımcı bulunuyor; yazılı veli izni, reşit olmayan koruma ve refakatçi planını onaylayın.`,
      messageEn: `${totalMinors13to17} minor participants (ages 13–17) are included; confirm written parental consent and safeguarding supervision.`,
    });
  }

  if (active.apv?.enabled) {
    if (
      active.apv.durationDays < KA152_YOU_RULES.apvMinDays ||
      active.apv.durationDays > KA152_YOU_RULES.apvMaxDays
    ) {
      issues.push({
        code: 'APV_DAYS_OUT_OF_RANGE',
        severity: 'error',
        messageTr: 'Ön Hazırlık Ziyareti (APV) süresi 1 veya 2 gün olmalıdır.',
        messageEn: 'Advance Planning Visit (APV) duration must be 1 or 2 days.',
      });
    }
    if (budget.apvParticipants === 0) {
      issues.push({
        code: 'APV_NO_PARTICIPANTS',
        severity: 'error',
        messageTr: 'APV aktif edildi; her ortak ülkeden en az 1 temsilci seçin.',
        messageEn: 'APV is enabled; select at least 1 representative from participating groups.',
      });
    }
  }

  const sessionTypesPresent = new Set((active.dailyProgramme || []).map((s) => s.sessionType));
  const coreSessionTypes: Ka152SessionTypeCode[] = [
    'ICEBREAKER',
    'THEMATIC_WORKSHOP',
    'INTERCULTURAL_NIGHT',
    'REFLECTION_EVALUATION',
    'YOUTHPASS_SESSION',
  ];
  const missingTypes = coreSessionTypes.filter((t) => !sessionTypesPresent.has(t));
  if (missingTypes.length > 0) {
    issues.push({
      code: 'PROGRAMME_COVERAGE_INCOMPLETE',
      severity: 'warning',
      messageTr: 'Yaygın eğitim günlük programında buz kırıcılar, tematik atölyeler, kültür gecesi, yansıtma ve Youthpass oturumlarının tamamının yer alması önerilir.',
      messageEn: 'Ensure the non-formal daily programme covers icebreakers, thematic workshops, intercultural evenings, reflection, and Youthpass sessions.',
    });
  }

  return {
    isValid: !issues.some((i) => i.severity === 'error'),
    distinctCountriesCount: distinctCountries.size,
    totalYoungParticipants,
    totalGroupLeaders,
    totalAccompanyingPersons,
    totalMinors13to17,
    totalFewerOpportunities,
    apvParticipantsCount: budget.apvParticipants,
    issues,
  };
}

function evaluateKa152GroupsCompletion(
  plan: Ka152YouProjectPlan | undefined,
): { score: number; total: number } {
  if (!plan) return { score: 0, total: 5 };
  const val = validateKa152YouPlan(plan);
  let score = 0;
  if (
    plan.activityDurationDays >= KA152_YOU_RULES.minDurationDays &&
    plan.activityDurationDays <= KA152_YOU_RULES.maxDurationDays
  ) {
    score++;
  }
  if (
    val.totalYoungParticipants >= KA152_YOU_RULES.minTotalYoungParticipants &&
    val.totalYoungParticipants <= KA152_YOU_RULES.maxTotalYoungParticipants
  ) {
    score++;
  }
  if (val.distinctCountriesCount >= KA152_YOU_RULES.minDistinctCountries) score++;
  if (
    !val.issues.some(
      (i) => i.code === 'MISSING_GROUP_LEADER' || i.code === 'GROUP_LEADER_UNDERAGE',
    )
  ) {
    score++;
  }
  if (plan.exchangeTheme?.trim() && plan.venueCity?.trim()) score++;
  return { score, total: 5 };
}

function evaluateKa152ApvAndProgrammeCompletion(
  plan: Ka152YouProjectPlan | undefined,
): { score: number; total: number } {
  if (!plan) return { score: 0, total: 3 };
  let score = 0;
  if ((plan.dailyProgramme || []).length >= 3) score++;
  const types = new Set((plan.dailyProgramme || []).map((s) => s.sessionType));
  if (types.has('THEMATIC_WORKSHOP') && types.has('REFLECTION_EVALUATION') && types.has('YOUTHPASS_SESSION')) {
    score++;
  }
  if (!plan.apv.enabled || (plan.apv.objectives?.trim().length || 0) > 0) score++;
  return { score, total: 3 };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA152_YOU: GeneratedQuestionAnswer[] = [
  {
    id: 'q-ka152-01',
    category: '1. İlgililik, Tema ve 13–30 Yaş Hedef Kitle',
    categoryEn: '1. Relevance, Theme & Ages 13–30 Target Group',
    categoryKey: 'context_needs',
    code: 'KA152-REL-01',
    question: 'Bu Gençlik Değişiminin ana teması, ortak ülkelerdeki gençlerin ihtiyaçları ve 13–30 yaş grubunun (imkanı kısıtlı gençler dahil) aktif katılımı nasıl kurgulanmıştır?',
    questionEn: 'What is the core theme of this Youth Exchange, how does it address youth needs across partner countries, and how are young people aged 13–30 (including fewer opportunities) actively involved?',
    evaluatorCriteria: 'Award Criterion 1: Relevance, rationale and impact (Max 30 pts) — Youth-led co-design, European priorities, and concrete inclusion of fewer-opportunity youth.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka152-02',
    category: '2. Ortaklık, Grup Liderleri (18+) ve Güvenlik',
    categoryEn: '2. Partnership, Group Leaders (18+) & Safeguarding',
    categoryKey: 'activities_logistics',
    code: 'KA152-GRP-01',
    question: 'Ulusal grupların dağılımı (16–60 genç, en az 2 ülke), her gruptaki 18+ Grup Liderlerinin rolü, 13–17 yaş reşit olmayan gençlerin korunması ve (varsa) APV hazırlık ziyareti nasıl planlanmıştır?',
    questionEn: 'How are national groups structured (16–60 young people, min 2 countries), what are the roles of 18+ Group Leaders, how are minors (13–17) safeguarded, and how is the optional APV organised?',
    evaluatorCriteria: 'Award Criterion 2: Quality of project design (Max 40 pts) — Partner balance, 18+ group leadership, minor safeguarding, and justified APV planning.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka152-03',
    category: '3. Yaygın Eğitim Günlük Programı ve Youthpass',
    categoryEn: '3. Non-Formal Daily Programme & Youthpass',
    categoryKey: 'priorities',
    code: 'KA152-PRG-01',
    question: '5–21 günlük yaygın eğitim (non-formal) günlük programı (buz kırıcılar, tematik atölyeler, kültür geceleri, günlük yansıtma) ve Youthpass 8 Anahtar Yetkinlik belgelendirmesi nasıl uygulanacaktır?',
    questionEn: 'How is the 5–21 day non-formal daily programme (icebreakers, thematic workshops, intercultural evenings, daily reflection) structured alongside Youthpass 8 Key Competences recognition?',
    evaluatorCriteria: 'Award Criterion 2: Non-formal learning quality — Balanced daily timetable, participatory methods, intercultural dialogue, and structured Youthpass process.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka152-04',
    category: '4. Yönetim, Etki ve Yaygınlaştırma',
    categoryEn: '4. Management, Impact & Follow-up',
    categoryKey: 'quality_followup',
    code: 'KA152-IMP-01',
    question: 'Proje risk/acil durum yönetimi, yeşil seyahat uygulamaları, gençlerin yerel topluluklarda yaygınlaştırma adımları ve takip etkileri nasıl ölçülecektir?',
    questionEn: 'How will risk/emergency management, green travel practices, youth-led local dissemination, and post-exchange follow-up impact be evaluated?',
    evaluatorCriteria: 'Award Criterion 3: Quality of project management (Max 30 pts) — Safety/logistics, sustainability, youth-driven outreach, and Erasmus+ Results Platform.',
    answer: '',
    charLimit: 3000,
  },
];

// ==============================================================================
// KA153-YOU (Gençlik Çalışanlarının Hareketliliği) Şema & Kural Motoru
// ==============================================================================

export interface Ka153YouProjectPlan {
  activityFormat: Ka153ActivityFormat;
  durationDays: number;
  travelDays: number;
  participantCount: number;
  hostCountryCode: string;
  venueCity: string;
  partnerCountries: string[];
  selectedMatchedHostId?: string;
  selectedMatchedHostName?: string;
  selectedMatchedHostCountry?: string;
  youthWorkQualityObjectives: string;
  trainerFacilitatorProfile: string;
  targetYouthWorkerProfile: string;
  systemLevelImpactAndDissemination: string;
  youthpassEnabled: boolean;
}

export interface Ka153ValidationIssue {
  code:
    | 'DURATION_OUT_OF_RANGE'
    | 'PARTICIPANTS_OUT_OF_RANGE'
    | 'INSUFFICIENT_COUNTRIES'
    | 'MISSING_QUALITY_OBJECTIVES'
    | 'MISSING_TRAINER_PROFILE'
    | 'MISSING_SYSTEM_IMPACT';
  severity: 'error' | 'warning';
  messageTr: string;
  messageEn: string;
}

export interface Ka153ValidationResult {
  isValid: boolean;
  ageUpperLimitApplied: false;
  distinctCountriesCount: number;
  issues: Ka153ValidationIssue[];
}

export const DEFAULT_KA153_YOU_PLAN: Ka153YouProjectPlan = {
  activityFormat: 'TRAINING_COURSE',
  durationDays: 5,
  travelDays: 2,
  participantCount: 12,
  hostCountryCode: 'DE',
  venueCity: '',
  partnerCountries: ['TR', 'DE'],
  selectedMatchedHostId: undefined,
  selectedMatchedHostName: undefined,
  selectedMatchedHostCountry: undefined,
  youthWorkQualityObjectives: '',
  trainerFacilitatorProfile: '',
  targetYouthWorkerProfile: '',
  systemLevelImpactAndDissemination: '',
  youthpassEnabled: true,
};

export function validateKa153YouPlan(
  plan: Ka153YouProjectPlan | undefined,
): Ka153ValidationResult {
  const active = plan || DEFAULT_KA153_YOU_PLAN;
  const issues: Ka153ValidationIssue[] = [];

  const distinctCountries = new Set(
    [active.hostCountryCode, ...(active.partnerCountries || [])]
      .map((c) => c?.trim().toUpperCase())
      .filter(Boolean),
  );

  if (
    active.durationDays < KA153_YOU_RULES.minDurationDays ||
    active.durationDays > KA153_YOU_RULES.maxDurationDays
  ) {
    issues.push({
      code: 'DURATION_OUT_OF_RANGE',
      severity: 'error',
      messageTr: `KA153-YOU faaliyet süresi seyahat hariç ${KA153_YOU_RULES.minDurationDays} ile ${KA153_YOU_RULES.maxDurationDays} gün arasında olmalıdır (girilen: ${active.durationDays} gün).`,
      messageEn: `KA153-YOU activity duration must be between ${KA153_YOU_RULES.minDurationDays} and ${KA153_YOU_RULES.maxDurationDays} days excluding travel (entered: ${active.durationDays} days).`,
    });
  }

  if (
    active.participantCount < KA153_YOU_RULES.minParticipants ||
    active.participantCount > KA153_YOU_RULES.maxParticipants
  ) {
    issues.push({
      code: 'PARTICIPANTS_OUT_OF_RANGE',
      severity: 'error',
      messageTr: `KA153-YOU katılımcı sayısı en az ${KA153_YOU_RULES.minParticipants}, en fazla ${KA153_YOU_RULES.maxParticipants} olmalıdır (yaş üst sınırı yoktur; girilen: ${active.participantCount}).`,
      messageEn: `KA153-YOU participant count must be between ${KA153_YOU_RULES.minParticipants} and ${KA153_YOU_RULES.maxParticipants} (no upper age limit; entered: ${active.participantCount}).`,
    });
  }

  if (distinctCountries.size < KA153_YOU_RULES.minDistinctCountries) {
    issues.push({
      code: 'INSUFFICIENT_COUNTRIES',
      severity: 'warning',
      messageTr: 'Uluslararası KA153-YOU faaliyeti için en az 2 farklı ülke seçilmelidir.',
      messageEn: 'At least 2 distinct countries should be selected for transnational KA153-YOU activities.',
    });
  }

  if (!active.youthWorkQualityObjectives?.trim()) {
    issues.push({
      code: 'MISSING_QUALITY_OBJECTIVES',
      severity: 'warning',
      messageTr: 'Gençlik çalışması kalitesini artırma hedeflerini belirtin.',
      messageEn: 'Describe the objectives for improving youth work quality.',
    });
  }

  if (!active.trainerFacilitatorProfile?.trim()) {
    issues.push({
      code: 'MISSING_TRAINER_PROFILE',
      severity: 'warning',
      messageTr: 'Eğitmen / kolaylaştırıcı profili ve deneyim ölçütlerini tanımlayın.',
      messageEn: 'Define the trainer / facilitator profile and experience.',
    });
  }

  if (!active.systemLevelImpactAndDissemination?.trim()) {
    issues.push({
      code: 'MISSING_SYSTEM_IMPACT',
      severity: 'warning',
      messageTr: 'Yaygınlaştırma ve gençlik çalışması sistem düzeyinde etki planını ekleyin.',
      messageEn: 'Add the dissemination and system-level youth work impact plan.',
    });
  }

  return {
    isValid: !issues.some((i) => i.severity === 'error'),
    ageUpperLimitApplied: false,
    distinctCountriesCount: distinctCountries.size,
    issues,
  };
}

function evaluateKa153PlanCompletion(
  plan: Ka153YouProjectPlan | undefined,
): { score: number; total: number } {
  if (!plan) return { score: 0, total: 6 };
  const val = validateKa153YouPlan(plan);
  let score = 0;
  if (plan.activityFormat) score++;
  if (
    plan.durationDays >= KA153_YOU_RULES.minDurationDays &&
    plan.durationDays <= KA153_YOU_RULES.maxDurationDays
  ) {
    score++;
  }
  if (
    plan.participantCount >= KA153_YOU_RULES.minParticipants &&
    plan.participantCount <= KA153_YOU_RULES.maxParticipants
  ) {
    score++;
  }
  if (plan.youthWorkQualityObjectives?.trim()) score++;
  if (plan.trainerFacilitatorProfile?.trim()) score++;
  if (plan.systemLevelImpactAndDissemination?.trim() && val.distinctCountriesCount >= 2) score++;
  return { score, total: 6 };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA153_YOU: GeneratedQuestionAnswer[] = [
  {
    id: 'q-ka153-01',
    category: '1. Gençlik Çalışması Kalitesi ve Kurumsal İhtiyaçlar',
    categoryEn: '1. Youth Work Quality & Institutional Needs',
    categoryKey: 'context_needs',
    code: 'KA153-QLT-01',
    question: 'Bu KA153-YOU faaliyeti kuruluşunuzun gençlik çalışması kalitesini, yöntemlerini ve gençlik çalışanlarının profesyonel kapasitesini nasıl güçlendirecektir?',
    questionEn: 'How will this KA153-YOU activity strengthen the quality of your youth work practices and the professional development of youth workers?',
    evaluatorCriteria: 'Award Criterion 1: Relevance & Rationale (Max 30 pts) — Direct link to youth work quality improvement, European Youth Work Agenda, and concrete organisational needs.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka153-02',
    category: '2. Faaliyet Formatı, Eğitmen Profili ve Yaygın Eğitim',
    categoryEn: '2. Activity Format, Trainers & Non-Formal Design',
    categoryKey: 'activities_logistics',
    code: 'KA153-FMT-01',
    question: 'Seçilen faaliyet formatı (Training Course / Seminar / PBA / Study Visit / Job Shadowing), 2–60 günlük yapı ve eğitmen/kolaylaştırıcı ekibinin yetkinlikleri nasıl kurgulanmıştır?',
    questionEn: 'How are the selected activity format (Training Course / Seminar / PBA / Study Visit / Job Shadowing), the 2–60 day design, and the trainer/facilitator team structured?',
    evaluatorCriteria: 'Award Criterion 2: Quality of Project Design (Max 40 pts) — Format suitability, experienced trainers/facilitators, non-formal methodology, and participant selection (no age cap).',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka153-03',
    category: '3. Ortaklık, Ev Sahibi Kurum ve Youthpass',
    categoryEn: '3. Partnership, Host Organisation & Youthpass',
    categoryKey: 'priorities',
    code: 'KA153-PRT-01',
    question: 'Uluslararası ortaklık dengesi, ev sahibi kuruluşla işbirliği ve katılımcı gençlik çalışanları için Youthpass 8 Anahtar Yetkinlik tanınması nasıl yürütülecektir?',
    questionEn: 'How will transnational partnership balance, cooperation with the hosting youth organisation, and Youthpass recognition for youth workers be implemented?',
    evaluatorCriteria: 'Award Criterion 2 & 3: Strong partner roles, matching host capacity, inclusion & green/digital practices, and Youthpass for Youth Workers.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka153-04',
    category: '4. Sistem Düzeyinde Etki ve Yaygınlaştırma',
    categoryEn: '4. System-Level Impact & Dissemination',
    categoryKey: 'quality_followup',
    code: 'KA153-SYS-01',
    question: 'Elde edilen gençlik çalışması araçları ve yöntemleri yerel/ulusal gençlik ekosisteminde sistem düzeyinde nasıl yaygınlaştırılacak ve sürdürülebilir kılınacaktır?',
    questionEn: 'How will the developed youth work tools and methodologies be disseminated and sustained for system-level impact across local and European youth networks?',
    evaluatorCriteria: 'Award Criterion 3: Impact & Follow-up (Max 30 pts) — Transfer into daily youth work, open toolkits, SALTO-YOUTH / Eurodesk / Erasmus+ Project Results Platform.',
    answer: '',
    charLimit: 3000,
  },
];

// ==============================================================================
// KA154-YOU (Gençlik Katılımı Faaliyetleri) Tamamlanma ve Resmi Soru Şeması
// ==============================================================================

export function evaluateKa154PlanCompletion(
  plan?: Ka154YouProjectPlan,
  applicantCountryCode = 'TR',
): { score: number; total: number } {
  if (!plan) return { score: 0, total: 6 };
  const val = validateKa154YouPlan(plan, applicantCountryCode);
  let score = 0;
  if (val.isValid) score++;
  if (plan.eventFormat) score++;
  if (plan.targetDecisionMakers && plan.targetDecisionMakers.length > 0) score++;
  if (plan.civicParticipationTheme && plan.civicParticipationTheme.trim().length > 0) score++;
  if (plan.timeline && plan.timeline.length >= 2) score++;
  if (
    !plan.hasPhysicalMobility ||
    (plan.physicalEventParticipants >= 4 && plan.physicalVenueCity.trim().length > 0)
  ) {
    score++;
  }
  return { score, total: 6 };
}

export const DEFAULT_OFFICIAL_QUESTIONS_KA154_YOU: GeneratedQuestionAnswer[] = [
  {
    id: 'q-ka154-01',
    category: '1. Demokratik Katılım İhtiyacı ve Gençlik Liderliği',
    categoryEn: '1. Democratic Participation Need & Youth Leadership',
    categoryKey: 'context_needs',
    code: 'KA154-REL-01',
    question: 'Bu KA154-YOU projesi gençlerin (13–30 yaş) demokratik hayata katılımını, aktif vatandaşlık becerilerini ve topluluk düzeyindeki karar alma süreçlerindeki etkisini nasıl güçlendirecektir?',
    questionEn: 'How will this KA154-YOU project strengthen young people’s (ages 13–30) democratic participation, active citizenship, and voice in community decision-making?',
    evaluatorCriteria: 'Award Criterion 1: Relevance, Rationale & Impact (Max 30 pts) — Direct alignment with EU Youth Strategy, youth-led design, and democratic participation needs.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka154-02',
    category: '2. Ulusal / Uluslararası Kapsam, Etkinlik Formatı ve Karar Alıcı Diyaloğu',
    categoryEn: '2. National / International Scope, Event Format & Decision-Maker Dialogue',
    categoryKey: 'activities_logistics',
    code: 'KA154-DES-01',
    question: 'Seçilen kapsam (Ulusal veya Uluslararası), etkinlik formatı ve hedef karar alıcı kurumlarla diyalog mekanizmaları 3–24 aylık proje takvimi boyunca nasıl yürütülecektir?',
    questionEn: 'How will the chosen scope (National or International), event format, and structured dialogue with target decision-makers be implemented across the 3–24 month timeline?',
    evaluatorCriteria: 'Award Criterion 2: Quality of Project Design (Max 40 pts) — Youth-driven methodology, realistic timeline, concrete dialogue outputs, and digital/physical coherence.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka154-03',
    category: '3. Kapsayıcılık, Koçluk Desteği ve Youthpass Belgelendirmesi',
    categoryEn: '3. Inclusion, Coaching Support & Youthpass Recognition',
    categoryKey: 'priorities',
    code: 'KA154-INC-01',
    question: 'Fırsatları kısıtlı gençlerin erişimi, koçluk desteği (varsa) ve yaygın öğrenme kazanımlarının Youthpass ile tanınması nasıl güvence altına alınacaktır?',
    questionEn: 'How will inclusion of young people with fewer opportunities, coaching support (if requested), and Youthpass recognition of non-formal civic learning be ensured?',
    evaluatorCriteria: 'Award Criterion 2: Inclusion & Diversity, safety/accessibility, coaching rationale (up to 12 days), and structured Youthpass reflection.',
    answer: '',
    charLimit: 3000,
  },
  {
    id: 'q-ka154-04',
    category: '4. Proje Yönetimi, Bütçe Verimliliği ve Politika Etkisi',
    categoryEn: '4. Project Management, Budget Efficiency & Policy Follow-up',
    categoryKey: 'quality_followup',
    code: 'KA154-IMP-01',
    question: 'Aylık proje yönetimi, (varsa) fiziksel gençlik katılımı etkinliklerinin lojistiği ve politika önerilerinin yerel/Avrupa düzeyinde takibi nasıl sürdürülecektir?',
    questionEn: 'How will monthly project management, physical youth participation event logistics (if applicable), and follow-up of youth policy recommendations be sustained?',
    evaluatorCriteria: 'Award Criterion 3: Quality of Project Management (Max 30 pts) — Cost-effective use of 500 EUR/month management, transparent youth governance, and policy follow-up.',
    answer: '',
    charLimit: 3000,
  },
];

