'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Locale = 'tr' | 'en';

export interface Translations {
  header: {
    title: string;
    subtitle: string;
    badge: string;
    langToggle: string;
    themeLabel: string;
    fontLabel: string;
    nav: {
      home: string;
      about: string;
      platform: {
        label: string;
        desc: string;
        pipeline: string;
        pipelineDesc: string;
        schoolDashboard: string;
        schoolDashboardDesc: string;
        hostPortal: string;
        hostPortalDesc: string;
        onboarding: string;
        onboardingDesc: string;
      };
      library: {
        label: string;
        desc: string;
        userManual: string;
        userManualDesc: string;
        ka121Guide: string;
        ka121GuideDesc: string;
        ka122Guide: string;
        ka122GuideDesc: string;
        programmeGuide: string;
        programmeGuideDesc: string;
        grantResults: string;
        grantResultsDesc: string;
        mebAtlas: string;
        mebAtlasDesc: string;
        legal: string;
        legalDesc: string;
      };
      newsAndEvents: {
        label: string;
        desc: string;
        calls2026: string;
        calls2026Desc: string;
        events: string;
        eventsDesc: string;
        deadlines: string;
        deadlinesDesc: string;
      };
      contact: {
        label: string;
        appointment: string;
        appointmentDesc: string;
        support: string;
        supportDesc: string;
      };
      programmes: {
        label: string;
        ka121: string;
        ka121Desc: string;
        ka122: string;
        ka122Desc: string;
        comparison: string;
        comparisonDesc: string;
      };
      beneficiaries: {
        label: string;
        meslekLiseleri: string;
        meslekLiseleriDesc: string;
        halkEgitim: string;
        halkEgitimDesc: string;
        olgunlasma: string;
        olgunlasmaDesc: string;
        mem: string;
        memDesc: string;
        osb: string;
        osbDesc: string;
        ttso: string;
        ttsoDesc: string;
        esnaf: string;
        esnafDesc: string;
      };
      opportunities: {
        label: string;
        hostOrgs: string;
        hostOrgsDesc: string;
        internships: string;
        internshipsDesc: string;
        becomePartner: string;
        becomePartnerDesc: string;
      };
      resources: {
        label: string;
        grantResults: string;
        grantResultsDesc: string;
        mebAtlas: string;
        mebAtlasDesc: string;
        legal: string;
        legalDesc: string;
      };
    };
    beneficiaries: {
      label: string;
      meslekLiseleri: string;
      halkEgitim: string;
      olgunlasma: string;
      mem: string;
      diger: string;
      osb: string;
      ttso: string;
      esnaf: string;
    };
  };
  tabs: {
    profile: { label: string; desc: string };
    competence: { label: string; desc: string };
    matching: { label: string; desc: string };
    outcomes: { label: string; desc: string };
    report: { label: string; desc: string };
  };
  nav: {
    prev: string;
    next: string;
    step: string;
    complete: string;
  };
  system: {
    title: string;
    badge: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    disclaimer: string;
  };
  school: {
    title: string;
    badgePrefix: string;
    nameLabel: string;
    namePlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    accLabel: string;
    accUnknown: string;
    accYes: string;
    accNo: string;
    oidLabel: string;
    planLabel: string;
    planPlaceholder: string;
    needLabel: string;
    needPlaceholder: string;
    readinessTitle: string;
    readyBadge: string;
    incompleteBadge: string;
  };
  participant: {
    title: string;
    badge: string;
    typeLabel: string;
    teacher: string;
    student: string;
    goalLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    langLabel: string;
    countryLabel: string;
    countryPlaceholder: string;
    durationLabel: string;
    durationPlaceholder: string;
  };
  esco: {
    title: string;
    badge: string;
    info: string;
    fieldLabel: string;
    fieldDefault: string;
    iscedCodeLabel: string;
    iscedNameLabel: string;
    escoTermLabel: string;
    iscoLabel: string;
    escoUriLabel: string;
    skillsLabel: string;
    verifyBtn: string;
    escoPortalBtn: string;
    iscedGuideBtn: string;
  };
  assessment: {
    title: string;
    badgeSuffix: string;
    desc: string;
    scoreBtn: string;
    fullTestBtn: string;
  };
  gap: {
    title: string;
    badge: string;
    quickScore: string;
    targetLabel: string;
    externalLabel: string;
    applyBtn: string;
    disclaimer: string;
  };
  eligibility: {
    title: string;
    badge: string;
    subtitle: string;
    accreditationLabel: string;
    participantCountLabel: string;
    durationLabel: string;
    pastGrantsLabel: string;
    strategyLabel: string;
    strategyAdHoc: string;
    strategyRegular: string;
    checkButton: string;
    resultEligibleTitle: string;
    resultIneligibleTitle: string;
    resultKa120Title: string;
    resultKa121Title: string;
  };
  decision: {
    title: string;
    badge: string;
    calcBtn: string;
    proposedPath: string;
    scoreLabel: string;
    rationaleTitle: string;
    emptyText: string;
  };
  host: {
    title: string;
    badge: string;
    modeLive: string;
    modeManual: string;
    liveDesc: string;
    runMatchBtn: string;
    matchingInProgress: string;
    matchSuccessTitle: string;
    matchSuccessSub: string;
    educationScoreLabel: string;
    logisticsScoreLabel: string;
    compositeRank: string;
    selectHostBtn: string;
    selectedBadge: string;
    hardFiltersPassed: string;
    disqualifiedTitle: string;
    disqualifiedSub: string;
    dqReasonLabel: string;
    capacityLabel: string;
    activitiesLabel: string;
    languagesLabel: string;
    noMatchesFound: string;
    nameLabel: string;
    countryLabel: string;
    typeLabel: string;
    criteriaTitle: string;
    totalWeight: string;
    scoreBtn: string;
    calculatedScore: string;
  };
  partners: {
    title: string;
    badge: string;
    funnelTitle: string;
    stageCol: string;
    sourceCol: string;
    queryCol: string;
    outputCol: string;
  };
  outcomes: {
    title: string;
    badge: string;
    gapLabel: string;
    technicalLabel: string;
    transversalLabel: string;
    generateBtn: string;
  };
  quality: {
    title: string;
    badge: string;
    stageCol: string;
    sendingCol: string;
    hostCol: string;
    disclaimer: string;
  };
  report: {
    title: string;
    badge: string;
    refreshBtn: string;
    printBtn: string;
    saveBtn: string;
    loadBtn: string;
    exportBtn: string;
    dossierTitle: string;
    dossierSub: string;
    legalDisclaimer: string;
    sendingOrg: string;
    oid: string;
    participant: string;
    proposedAction: string;
    vetField: string;
    iscedCode: string;
    escoProfile: string;
    conceptUri: string;
    compScore: string;
    suitability: string;
    hostOrg: string;
    hostScore: string;
    formatDuration: string;
    needsAlignment: string;
    erasmusPlan: string;
    escoSkills: string;
    expectedOutcomes: string;
    techOutcomes: string;
    transOutcomes: string;
    decisionSummary: string;
    emptyText: string;
    savedAlert: string;
    loadedAlert: string;
    notFoundAlert: string;
  };
  official: {
    title: string;
    badge: string;
    info: string;
    disclaimer: string;
  };
  footer: {
    subtitle: string;
    copyright: string;
  };
  newsModal: {
    detailsBtn: string;
    closeBtn: string;
    sourceLinkBtn: string;
    readTime: string;
    archiveNotice: string;
    keyHighlights: string;
    scopeAndObjectives: string;
    targetAudience: string;
  };
  activityTypes: {
    JOB_SHADOWING: string;
    VET_SHORT_TERM: string;
    VET_LONG_TERM_PRO: string;
    VET_GROUP_MOBILITY: string;
    VET_SKILLS_COMPETITION: string;
    TEACHING_ASSIGNMENT: string;
    STAFF_COURSE_TRAINING: string;
    INVITED_EXPERT: string;
    HOSTING_TEACHERS: string;
    PREPARATORY_VISIT: string;
  };
  legal: {
    title: string;
    termsTitle: string;
    cookiesTitle: string;
    retentionTitle: string;
    cookiePreferences: string;
    close: string;
    savePreferences: string;
    acceptAll: string;
    rejectAll: string;
    consentCheckbox: string;
  };
  profile: {
    title: string;
    subtitle: string;
    personalInfo: string;
    fullName: string;
    email: string;
    role: string;
    roleAdmin: string;
    roleSchool: string;
    roleHost: string;
    roleMember: string;
    institutionInfo: string;
    noInstitution: string;
    createInstitution: string;
    readinessScore: string;
    verificationStatus: string;
    signOut: string;
    backHome: string;
  };
  adminDashboard: {
    badge: string;
    title: string;
    subtitle: string;
    viewAdmin: string;
    viewSchool: string;
    viewHost: string;
    pendingDocs: string;
    pendingSubtitle: string;
    verifiedHosts: string;
    verifiedSubtitle: string;
    beneficiariesCatalog: string;
    beneficiariesSubtitle: string;
    openQueue: string;
    quickReview: string;
    recentRequests: string;
    underReview: string;
    verified: string;
    pending: string;
    needsRevision: string;
    exploreCatalog: string;
  };
  hostDashboard: {
    portalBadge: string;
    verifiedBadge: string;
    underReviewBadge: string;
    needsUpdateBadge: string;
    pendingBadge: string;
    simulatedBadge: string;
    completenessTitle: string;
    completenessDesc: string;
    stage2Badge: string;
    stage2Title: string;
    stage2Desc: string;
    stage2Btn: string;
    stage3Badge: string;
    stage3Title: string;
    stage3Desc: string;
    stage3Btn: string;
    locationCountry: string;
    orgTypeSector: string;
    sectorCapacity: string;
    activitiesLanguages: string;
    contactConsent: string;
    contactPerson: string;
    viewAdminQueue: string;
    backToHome: string;
  };
  onboarding: {
    roleSelectBadge: string;
    roleSelectTitle: string;
    roleSelectSubtitle: string;
    adminBadge: string;
    adminTitle: string;
    adminDesc: string;
    adminQueueBtn: string;
    goToHomeBtn: string;
    schoolCardBadge: string;
    schoolCardTitle: string;
    schoolCardDesc: string;
    schoolFeature1: string;
    schoolFeature2: string;
    schoolFeature3: string;
    schoolCardAction: string;
    hostCardBadge: string;
    hostCardTitle: string;
    hostCardDesc: string;
    hostFeature1: string;
    hostFeature2: string;
    hostFeature3: string;
    hostCardAction: string;
    schoolSetupBadge: string;
    schoolUpdateBadge: string;
    schoolFormTitle: string;
    schoolEditTitle: string;
    schoolFormSubtitle: string;
    changeRole: string;
    cancel: string;
    back: string;
    completeAndReview: string;
    updateAndSave: string;
    hostSetupBadge: string;
    hostFormTitle: string;
    hostFormSubtitle: string;
    hostSection1: string;
    hostSection2: string;
    hostSection3: string;
    publicConsentTitle: string;
    publicConsentDesc: string;
    kycNotice: string;
    completeHostSetup: string;
  };
  simulation: {
    bannerTitle: string;
    viewingAsSchool: string;
    viewingAsHost: string;
    switchToHost: string;
    switchToSchool: string;
    backToAdmin: string;
  };
  resultsWidget: {
    title: string;
    subtitle: string;
    badge: string;
    close: string;
    searchPlaceholder: string;
    allCities: string;
    allStatuses: string;
    acceptedList: string;
    reserveList: string;
    grantRangeAll: string;
    colRank: string;
    colSchool: string;
    colCity: string;
    colGrant: string;
    colStatus: string;
    colProject: string;
    kpiFiltered: string;
    kpiTotalGrant: string;
    kpiAvgGrant: string;
    kpiDistribution: string;
    institutionsCount: string;
    acceptedCountLabel: string;
    backupCountLabel: string;
    tabKa121: string;
    tabKa122: string;
    filtersBtn: string;
    clearBtn: string;
    cityLabel: string;
    statusLabel: string;
    grantRangeLabel: string;
    sortLabel: string;
    sortDefault: string;
    sortGrantDesc: string;
    sortGrantAsc: string;
    sortNameAsc: string;
    sortNameDesc: string;
    sortCityAsc: string;
    sortCityDesc: string;
    sortProjectAsc: string;
    sortProjectDesc: string;
    noResultsTitle: string;
    noResultsDesc: string;
    resetFilters: string;
    totalRecords: string;
    recordsOf: string;
    showingRange: string;
    showingZero: string;
    perPage: string;
    all: string;
    prevPage: string;
    nextPage: string;
  };
  guestBanner: {
    badge: string;
    title: string;
    desc: string;
    badge1: string;
    badge2: string;
    badge3: string;
    badge4: string;
    btnTour: string;
    btnDemo: string;
    btnRegister: string;
    dismiss: string;
  };
  inquiry: {
    sendInquiryBtn: string;
    inquirySentBadge: string;
    modalTitle: string;
    modalSubtitle: string;
    senderOrgTitle: string;
    targetHostTitle: string;
    mobilityDetailsTitle: string;
    fieldLabel: string;
    participantsLabel: string;
    durationLabel: string;
    datesLabel: string;
    logisticsLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    cancelBtn: string;
    submitBtn: string;
    successTitle: string;
    successMessage: string;
    closeBtn: string;
    hostSectionTitle: string;
    hostSectionSubtitle: string;
    tabAll: string;
    tabPending: string;
    tabAccepted: string;
    tabDeclined: string;
    acceptBtn: string;
    reviseBtn: string;
    declineBtn: string;
    undoBtn: string;
    editReplyBtn: string;
    viewDetailsBtn: string;
    replyModalTitle: string;
    replyModalSubtitle: string;
    replyModalDecisionLabel: string;
    replyModalNoteLabel: string;
    replyModalPlaceholder: string;
    replyModalTemplatesLabel: string;
    replyModalSaveBtn: string;
    templateAccept1: string;
    templateAccept2: string;
    templateRevise1: string;
    templateRevise2: string;
    templateDecline1: string;
    templateDecline2: string;
    undoSuccessMsg: string;
    statusPending: string;
    statusAccepted: string;
    statusRevised: string;
    statusDeclined: string;
    mockBadge: string;
    emptyInquiriesMsg: string;
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    step2Subtitle: string;
    nextStepBtn: string;
    prevStepBtn: string;
    stepBadge: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    phase1Title: string;
    phase1Duration: string;
    phase1Desc: string;
    phase2Title: string;
    phase2Duration: string;
    phase2Desc: string;
    phase3Title: string;
    phase3Duration: string;
    phase3Desc: string;
    trackInDashboardBtn: string;
    inquiryIdLabel: string;
    targetHostLabel: string;
    summaryLearners: string;
    summaryDuration: string;
    summaryDates: string;
    summaryLogistics: string;
    validationFillRequired: string;
    reqInclusionLabel: string;
  };
  sentInquiries: {
    cardTitle: string;
    cardBadge: string;
    cardSubtitle: string;
    tabAll: string;
    tabPending: string;
    tabAccepted: string;
    tabRevised: string;
    tabDeclined: string;
    viewLoIBtn: string;
    withdrawBtn: string;
    withdrawConfirmMsg: string;
    findAlternativeBtn: string;
    editAndResubmitBtn: string;
    revisionModalTitle: string;
    revisionModalSubtitle: string;
    resubmitSuccessMsg: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCtaBtn: string;
    viewSentInquiriesBtn: string;
    demoSwitchNotice: string;
    demoSwitchBtn: string;
    sentDateLabel: string;
    targetHostLabel: string;
    logisticsLabel: string;
    schoolNoteLabel: string;
    hostResponseLabel: string;
    loiModalTitle: string;
    loiModalSubtitle: string;
  };
  guestOnboarding: {
    modalTitle: string;
    stepIndicator: string;
    btnNext: string;
    btnPrev: string;
    btnComplete: string;
    btnSkip: string;
    dontShowAgain: string;
    howItWorksBtn: string;
    guestNoticeBadge: string;
    guestNoticeTitle: string;
    guestNoticeDesc: string;
    guestNoticeBtn: string;
    step1Tag: string;
    step1Title: string;
    step1Desc: string;
    step1Point1Title: string;
    step1Point1Desc: string;
    step1Point2Title: string;
    step1Point2Desc: string;
    step1Point3Title: string;
    step1Point3Desc: string;
    step2Tag: string;
    step2Title: string;
    step2Desc: string;
    roleSchoolTitle: string;
    roleSchoolSubtitle: string;
    roleSchoolDesc: string;
    roleSchoolPoint1: string;
    roleSchoolPoint2: string;
    roleSchoolPoint3: string;
    roleHostTitle: string;
    roleHostSubtitle: string;
    roleHostDesc: string;
    roleHostPoint1: string;
    roleHostPoint2: string;
    roleHostPoint3: string;
    step3Tag: string;
    step3Title: string;
    step3Desc: string;
    stage1Name: string;
    stage1Desc: string;
    stage2Name: string;
    stage2Desc: string;
    stage3Name: string;
    stage3Desc: string;
    stage4Name: string;
    stage4Desc: string;
    stage5Name: string;
    stage5Desc: string;
    step4Tag: string;
    step4Title: string;
    step4Desc: string;
    freeBenefitTitle: string;
    freeBenefitDesc: string;
    btnDemoStart: string;
    btnDemoStartSub: string;
    btnSignUp: string;
    btnSignUpSub: string;
    btnSignIn: string;
    noticeNoCard: string;
  };
  chatbot: {
    title: string;
    badge: string;
    status: string;
    welcomeMsg: string;
    resetTooltip: string;
    closeTooltip: string;
    resetMsg: string;
    suggestedLabel: string;
    quick1: string;
    quick2: string;
    quick3: string;
    quick4: string;
    inputPlaceholder: string;
    sendTooltip: string;
    thinking: string;
    errorMsg: string;
    triggerSubtitle: string;
    triggerDismissTooltip: string;
    reopenBtn: string;
    reopenTooltip: string;
    closeLink: string;
    version: string;
  };
  applicationDraft: {
    sectionContextKa121: string;
    sectionActivitiesKa121: string;
    sectionDeclarationsKa121: string;
    sectionAiQuestionsKa121: string;
    sectionContextKa122: string;
    sectionOrgProfileKa122: string;
    sectionNeedsObjectivesKa122: string;
    sectionActivitiesKa122: string;
    sectionQualityTeamKa122: string;
    sectionDeclarationsKa122: string;
    sectionAiQuestionsKa122: string;
    btnLoadPreset: string;
    btnSyncPipeline: string;
    btnResetDraft: string;
    btnUploadKa120: string;
    uploadPdfOnly: string;
    uploadSizeLimit: string;
    uploadParseError: string;
    uploadReadError: string;
    resetConfirm: string;
    resetToast: string;
    syncSuccessToast: string;
    templateLoadedToast: string;
    completionRate: string;
    requiredFields: string;
  };
  sectors: {
    all: string;
    vetShort: string;
    vetLabel: string;
    vetDesc: string;
    schShort: string;
    schLabel: string;
    schDesc: string;
    aduShort: string;
    aduLabel: string;
    aduDesc: string;
    youShort: string;
    youLabel: string;
    youDesc: string;
    hedShort: string;
    hedLabel: string;
    hedDesc: string;
  };
  actions: {
    ka121Vet: string;
    ka122Vet: string;
    ka121Sch: string;
    ka122Sch: string;
    ka121Adu: string;
    ka122Adu: string;
    ka151You: string;
    ka152You: string;
    ka153You: string;
    ka154You: string;
    ka131Hed: string;
  };
  roles: {
    sending: string;
    hosting: string;
    partner: string;
    dualRole: string;
    coordinator: string;
    switchRoleCta: string;
    sectorAccreditationTitle: string;
    dualRoleHint: string;
  };
  directions: {
    trToEu: string;
    euToTr: string;
    euToEu: string;
    national: string;
  };
  partnerSearch: {
    pageTitle: string;
    pageSubtitle: string;
    createListingBtn: string;
    applyMandateBtn: string;
    manageApplicationsBtn: string;
    filterSector: string;
    filterAction: string;
    filterCountry: string;
    filterRole: string;
    filterCallRound: string;
    filterLanguage: string;
    deadlineLabel: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  demandPool: {
    pageTitle: string;
    pageSubtitle: string;
    zeroResultTitle: string;
    zeroResultDesc: string;
    createDemandBtn: string;
    trackingCodeLabel: string;
    sendOfferBtn: string;
    acceptOfferBtn: string;
    rejectOfferBtn: string;
    statusOpen: string;
    statusMatched: string;
    statusClosed: string;
    autoInquiryNotice: string;
  };
  decisionEngine: {
    statusEligible: string;
    statusWarnings: string;
    statusBlocked: string;
    oneClickFixLabel: string;
    requiredDocsTitle: string;
    mandatoryBadge: string;
    conditionalBadge: string;
    stagePreApplication: string;
    stagePreMobility: string;
    stageDuringMobility: string;
    stagePostMobility: string;
    openLibraryCta: string;
  };
  libraryProgrammes: {
    tabLabel: string;
    informationalOnlyBadge: string;
    section1Overview: string;
    section2Eligibility: string;
    section3RulesDurations: string;
    section4ExclusionReason: string;
    section5Alternative: string;
    section6OfficialLinks: string;
    backToLibrary: string;
    readGuideCta: string;
  };
  ka131Hed: {
    tabTitle: string;
    echeLabel: string;
    erasmusCodeLabel: string;
    consortiumLabel: string;
    modeSmp: string;
    modeShortDoctoral: string;
    modeBlendedBip: string;
    olaTitle: string;
    olaBefore: string;
    olaDuring: string;
    olaAfter: string;
  };
  ka154You: {
    sectionTitle: string;
    scopeNational: string;
    scopeInternational: string;
    decisionMakersLabel: string;
    physicalMobilityToggle: string;
    monthlyManagementLabel: string;
    coachingSupportLabel: string;
    ceilingNotice: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  tr: {
    header: {
      title: 'ErasmusMobility',
      subtitle: 'VET • SCH • ADU • YOU • HED • Çift Yönlü Rotalar • Partner Search • Talep Havuzu',
      badge: 'EMaaS v1.0 • 2026',
      langToggle: 'Dil',
      themeLabel: 'Tema',
      fontLabel: 'Yazı Tipi',
      nav: {
        home: 'Anasayfa',
        about: 'Hakkımızda',
        platform: {
          label: 'Hareketlilik Merkezi',
          desc: 'EMaaS karar, eşleştirme ve planlama araçları',
          pipeline: '5 Adımlı Hareketlilik Planı',
          pipelineDesc: 'Okul profili, ESCO analizi ve hibe karar motoru',
          schoolDashboard: 'Okul Gösterge Paneli',
          schoolDashboardDesc: 'Aktif hareketlilikler, OID ve başvuru takibi',
          hostPortal: 'Ev Sahibi Kuruluşlar ve Hizmetler',
          hostPortalDesc: 'Doğrulanmış stajyer kontenjanları ve niyet mektubu kabulü',
          onboarding: 'Kurumsal Kayıt & Doğrulama',
          onboardingDesc: 'OID, okul ve ev sahibi kuruluş kurulumu',
        },
        library: {
          label: 'Kütüphane',
          desc: 'Resmi rehberler, başvuru formları ve hibe analizleri',
          userManual: 'Platform Kullanım Kılavuzu',
          userManualDesc: 'Okul ve hostlar için adım adım modüler ekran akışları ve süreç rehberi',
          ka121Guide: 'KA121 Resmi Başvuru Form Rehberi',
          ka121GuideDesc: 'Akredite kurum yıllık bütçe ve hedef planlama',
          ka122Guide: 'KA122 Resmi Başvuru Form Rehberi',
          ka122GuideDesc: 'Kısa dönemli proje başvuru alanları ve standartları',
          programmeGuide: 'Erasmus+ Program Rehberi 2026-2027',
          programmeGuideDesc: 'Resmi hibe kuralları, birim maliyetler ve öncelikler',
          grantResults: '2026 Hibe Dağılımı ve Analizi',
          grantResultsDesc: 'Türkiye geneli akredite kurum hibe istatistikleri',
          mebAtlas: 'MEB Açık Veri Referans Kataloğu',
          mebAtlasDesc: '81 il resmi okul ve kurum verileri rehberi',
          legal: 'KVKK ve Hukuki Metinler',
          legalDesc: '6698 sayılı kanun kapsamında veri işleme ilkeleri',
        },
        newsAndEvents: {
          label: 'Haberler & Etkinlikler',
          desc: 'Çağrı duyuruları, son başvuru tarihleri ve çalıştaylar',
          calls2026: '2026-2027 Erasmus+ VET Çağrı Takvimi',
          calls2026Desc: 'Önemli tarihler, hibe tahsisatı ve ara raporlama',
          events: 'Erasmus Days & Beceriler Haftası',
          eventsDesc: 'Uluslararası mesleki eğitim etkinlikleri ve çalıştaylar',
          deadlines: 'Son Başvuru Tarihleri & Takvim',
          deadlinesDesc: 'Konsorsiyum ve bireysel başvuru kritik tarihleri',
        },
        contact: {
          label: 'İletişim',
          appointment: 'Randevu Al',
          appointmentDesc: 'Online danışmanlık ve tanışma toplantısı planlayın',
          support: 'Destek Masası & Bize Ulaşın',
          supportDesc: 'Doğrudan mesaj ve kurumsal yardım masası',
        },
        programmes: {
          label: 'Programlar',
          ka121: 'KA121-VET (Akredite Kurumlar)',
          ka121Desc: 'Yıllık hibe tahsisatı ve Erasmus Plan hedefleri',
          ka122: 'KA122-VET (Kısa Dönemli)',
          ka122Desc: 'İlk kez başvuran ve akredite olmayan kurumlar için',
          comparison: 'KA121 - KA122 Karşılaştırması',
          comparisonDesc: 'Uygunluk kuralları, hibe limitleri ve kriterler',
        },
        beneficiaries: {
          label: 'Gönderen Kuruluşlar',
          meslekLiseleri: 'Meslek Liseleri',
          meslekLiseleriDesc: '3.700+ MTAL ve ÇPAL açık veri kataloğu',
          halkEgitim: 'Halk Eğitim Merkezleri',
          halkEgitimDesc: '1.002 resmi HEM iletişim ve web portalları',
          olgunlasma: 'Olgunlaşma Enstitüleri',
          olgunlasmaDesc: '32 geleneksel sanat ve tasarım enstitüsü',
          mem: 'İl ve İlçe MEM',
          memDesc: '81 İl ve İlçe Milli Eğitim Müdürlüğü',
          osb: 'Organize Sanayi Bölgeleri',
          osbDesc: 'Türkiye geneli OSB müdürlükleri',
          ttso: 'Ticaret ve Sanayi Odaları',
          ttsoDesc: 'TOBB il bazlı ticaret ve sanayi odaları',
          esnaf: 'Esnaf ve Sanatkarlar Odaları',
          esnafDesc: 'TESK il esnaf ve sanatkarlar birlikleri',
        },
        opportunities: {
          label: 'Ev Sahibi Kuruluşlar ve Hizmetler',
          hostOrgs: 'Ev Sahibi Kurumlar (Host Portföyü)',
          hostOrgsDesc: 'Avrupa genelinde onaylı işletmeler ve merkezler',
          internships: 'Staj ve İşbaşı İzleme Alanları',
          internshipsDesc: 'VET stajyer kontenjanları ve çalışma koşulları',
          becomePartner: 'Ev Sahibi Ortak Ol (Host Kaydı)',
          becomePartnerDesc: 'Avrupa merkezli kurumlar için hızlı kayıt',
        },
        resources: {
          label: 'Kaynaklar',
          grantResults: '2026 Hibe Dağılımı ve Analizi',
          grantResultsDesc: 'Türkiye geneli akredite kurum hibe istatistikleri',
          mebAtlas: 'MEB Açık Veri Referans Kataloğu',
          mebAtlasDesc: '81 il resmi okul ve kurum verileri rehberi',
          legal: 'KVKK Aydınlatma Metni',
          legalDesc: '6698 sayılı kanun kapsamında veri işleme ilkeleri',
        },
      },
      beneficiaries: {
        label: 'Gönderen Kuruluşlar',
        meslekLiseleri: 'Meslek Liseleri',
        halkEgitim: 'Halk Eğitim Merkezleri',
        olgunlasma: 'Olgunlaşma Enstitüleri',
        mem: 'İl ve İlçe Milli Eğitim Müdürlükleri',
        diger: 'Diğer',
        osb: 'Organize Sanayi Bölgeleri',
        ttso: 'Ticaret ve Sanayi Odaları',
        esnaf: 'Esnaf ve Sanatkarlar Odaları Birlikleri',
      },
    },
    tabs: {
      profile: { label: '1. Kurum & Katılımcı', desc: 'Okul ve hedef profil' },
      competence: { label: '2. ESCO & Yetkinlik', desc: 'Taksonomi ve değerlendirme' },
      matching: { label: '3. Ev Sahibi Eşleştirme ve Proje Yolu', desc: 'Ev sahibi kuruluş eşleştirmesi ve KA120/121/122' },
      outcomes: { label: '4. Kazanımlar & Kalite', desc: 'Öğrenme çıktıları ve İSG' },
      report: { label: '5. Planlama Raporu', desc: 'Kurum içi planlama ve tavsiye raporu' },
    },
    nav: {
      prev: 'Önceki Adım',
      next: 'Sonraki Adım',
      step: 'Aşama',
      complete: 'Raporu Güncelle & Tamamla ✓',
    },
    system: {
      title: '1. Sistem Mimarisi & EMaaS İş Akışı',
      badge: 'Platform Rehberi',
      step1Title: 'Kurum & Katılımcı Profili',
      step1Desc: 'Kuruluş Kimlik Numarası OID ve Erasmus Akreditasyonu bilgileri, Erasmus Planı hedefleri ve hedef kitle profili.',
      step2Title: 'ESCO + ISCED-F Eşleştirici',
      step2Desc: '12 Öncelikli ESCO meslek profili (27 ulusal meslek alanını kapsayan) için ISCED-F eğitim kodu ve Avrupa ESCO meslek profili otomatik eşleme.',
      step3Title: 'Yetkinlik & Proje Yolu Öneri Aracı',
      step3Desc: '12 soruluk yetkinlik testi, yetkinlik açığı ve 8 kriterli KA121/KA122 proje yolu öneri aracı.',
      step4Title: 'Ev Sahibi Kuruluş ve Hareketlilik Planı',
      step4Desc: 'Okulun 10 talep parametresini 7 temel uygunluk kriterine dönüştüren ağırlıklı ev sahibi kuruluş eşleştirmesi, partner arama süreci ve rol bazlı kazanım üretimi.',
      disclaimer: 'Önemli Bilgilendirme: Bu platform Erasmus+ KA121-VET ve KA122-VET projeleri için tavsiye, eşleştirme ve planlama amaçlıdır. Nihai uygunluk, faaliyet türü, süre, bütçe ve başvuru kararları Erasmus+ Programme Guide ve Türkiye Ulusal Ajansı kurallarıyla doğrulanmalıdır.',
    },
    school: {
      title: '2. Kurum & Okul Profili',
      badgePrefix: 'Kurum Hazırlık',
      nameLabel: 'Mesleki Eğitim Kuruluşunun Tam Yasal Adı *',
      namePlaceholder: 'Örn: Ankara Mesleki ve Teknik Anadolu Lisesi',
      cityLabel: 'İl / Şehir *',
      cityPlaceholder: 'Örn: Ankara',
      accLabel: 'Erasmus Akreditasyonu KA120-VET Var mı? *',
      accUnknown: 'Bilinmiyor / Belirsiz',
      accYes: 'Evet – Erasmus Akreditasyonuna Sahip KA120-VET Kuruluşu',
      accNo: 'Hayır – KA122-VET Kısa Dönemli Proje Başvurusu Planlanıyor',
      oidLabel: 'Kuruluş Kimlik Numarası OID *',
      planLabel: 'Erasmus Plan Hedefi (Akredite İse Stratejik Hedefler)',
      planPlaceholder: 'Örn: Öğretmen ve öğrencilerin Endüstri 4.0 / dijital üretim ve robotik yetkinliklerini geliştirmek...',
      needLabel: 'Kurumsal İhtiyaçlar ve Belirlenen Eksiklikler *',
      needPlaceholder: 'Somut kurumsal ihtiyaç, laboratuvar donanım/eğitim eksikliği ve mevcut performans boşluğunu yazın...',
      readinessTitle: 'Kurumsal Profil Tamamlığı:',
      readyBadge: 'Hazır',
      incompleteBadge: 'Eksikler Var',
    },
    participant: {
      title: '3. Katılımcı & Hareketlilik Profili',
      badge: 'Hedef Kitle',
      typeLabel: 'Katılımcı Türü *',
      teacher: 'Öğretmen / Eğitici / Personel Katılımcı',
      student: 'Mesleki Eğitim Öğrenicisi / Çırak',
      goalLabel: 'Erasmus+ Faaliyet Türü',
      nameLabel: 'Katılımcı Grubu / Kod / İsim',
      namePlaceholder: 'Örn: Bilişim Öğretmenleri veya ID-2026-VET-01',
      langLabel: 'İngilizce / Çalışma Dili Hazırlığı (0-100)',
      countryLabel: 'Hedef AB Ülke Tercihi',
      countryPlaceholder: 'Örn: Almanya / Hollanda / İspanya',
      durationLabel: 'Planlanan Süre (Öneri)',
      durationPlaceholder: 'Örn: 10 gün (Öğretmen) veya 21 gün (Öğrenci)',
    },
    esco: {
      title: '4. ESCO – ISCED-F Eşleştirici',
      badge: 'Avrupa Birliği ESCO Sınıflandırması',
      info: 'ISCED-F eğitim alanını; ESCO ise meslek, beceri/yetkinlik ve mesleki profil eşleştirmesini destekler. ESCO\'da her meslek bir ISCO-08 koduna bağlıdır; tam ESCO kavram URI\'si resmi ESCO portalından doğrulanmalıdır.',
      fieldLabel: 'Mesleki Alan / Bölüm Seçiniz *',
      fieldDefault: '-- Alan Seçiniz (12 VET Alanı) --',
      iscedCodeLabel: 'ISCED-F Kodu',
      iscedNameLabel: 'ISCED-F Alanı',
      escoTermLabel: 'Önerilen ESCO Meslek Arama Terimi / Meslek Profili',
      iscoLabel: 'ISCO-08 Kodu',
      escoUriLabel: 'ESCO Kavram URI',
      skillsLabel: 'Öncelikli ESCO Becerileri / Beceriler & Yetkinlikler',
      verifyBtn: 'ESCO\'da Doğrula',
      escoPortalBtn: 'ESCO Sınıflandırma Portalı',
      iscedGuideBtn: 'ISCED-F 2013 Kılavuzu',
    },
    assessment: {
      title: '5. Yetkinlik Öz Değerlendirmesi',
      badgeSuffix: 'Yanıtlandı',
      desc: 'Aşağıdaki 12 soruluk değerlendirme 1 (Temel) – 5 (İleri/Uzman) ölçeğini kullanır. Erasmus+ VET metodolojisine dayanır.',
      scoreBtn: 'Yetkinlik Puanını Hesapla',
      fullTestBtn: 'Tam Competence4VET Testini Aç',
    },
    gap: {
      title: 'Yetkinlik Açığı Analizi',
      badge: 'Açık & İhtiyaç',
      quickScore: 'Hızlı Değerlendirme Skoru',
      targetLabel: 'Hedef Yetkinlik Düzeyi (0–100)',
      externalLabel: 'Harici Competence4VET Test Skoru',
      applyBtn: 'Uygula',
      disclaimer: 'Test sonucu tek başına katılımcı elemek için kullanılmamalıdır; ön hazırlık veya mentorluk ihtiyacını tespit etmek amacıyla değerlendirilir.',
    },
    eligibility: {
      title: '5. KA122-VET Başvuru Öncesi Zorunlu Uygunluk Kontrolü',
      badge: 'Ön Uygunluk Kontrolü',
      subtitle: 'Erasmus+ VET rehberine göre akreditasyon, katılımcı tavanı (30 kişi), proje süresi (6–18 ay) ve 5 ardışık çağrı yılı hibe kotası denetimi',
      accreditationLabel: 'Kurum Akreditasyon Durumu',
      participantCountLabel: 'Planlanan Katılımcı Sayısı (Maks. 30)',
      durationLabel: 'Planlanan Proje Süresi (6–18 Ay)',
      pastGrantsLabel: 'Ardışık Beş Çağrı Yılı İçinde Alınan KA122-VET Hibesi (0-3)',
      strategyLabel: 'Hareketlilik Stratejisi & Vizyonu',
      strategyAdHoc: 'Kısa Dönemli / Tek Seferlik İhtiyaç (KA122)',
      strategyRegular: 'Yıllık ve Düzenli Kurumsal Hareketlilik (Erasmus Akreditasyonu KA120-VET Değerlendirilebilir)',
      checkButton: 'Uygunluk Kriterlerini Denetle',
      resultEligibleTitle: 'KA122-VET Başvurusuna Tam Uygun',
      resultIneligibleTitle: 'Kural İhlali Tespit Edildi',
      resultKa120Title: 'KA120-VET Erasmus Akreditasyonu Tavsiye Edilir',
      resultKa121Title: 'Doğrudan KA121-VET Yıllık Hibe Başvurusu Yapılmalıdır',
    },
    host: {
      title: '6. Ev Sahibi Kuruluş Eşleştirmesi',
      badge: '7 Temel Kriter & Akıllı Eşleştirme',
      modeLive: 'Akıllı Eşleştirme (7 Temel Kriter)',
      modeManual: 'Manuel Değerlendirme (10 Kapasite Metriği)',
      liveDesc: 'Okulunuzun 10 talep parametresini (hedef ülke, faaliyet türü, kontenjan, lojistik vb.) 7 temel uygunluk kriterine göre doğrulanmış Avrupalı ev sahipleriyle anlık eşleştirir.',
      runMatchBtn: 'Okul Profiline Göre Ev Sahibi Eşleştir',
      matchingInProgress: 'Kuruluşlar taranıyor ve 7 temel uygunluk kriteri denetleniyor...',
      matchSuccessTitle: 'Eşleşen Ev Sahibi Kuruluşlar',
      matchSuccessSub: 'Zorunlu ön eleme kriterlerini (Hard Filters) eksiksiz geçen ve 7 temel kritere göre puanlanan adaylar:',
      educationScoreLabel: 'Eğitim & Yerleştirme Kalitesi',
      logisticsScoreLabel: 'Lojistik Desteği',
      compositeRank: 'Birleşik Eşleşme Uyumu',
      selectHostBtn: 'Bu Kuruluşu Seç & Forma Aktar ✓',
      selectedBadge: 'Seçili Ev Sahibi',
      hardFiltersPassed: '7 Temel Kriter Ön Elemesi Onaylandı',
      disqualifiedTitle: 'Ön Elemede Diskalifiye Edilen Kuruluşlar',
      disqualifiedSub: 'Aşağıdaki kurumlar en az bir zorunlu uygunluk şartını karşılamadığı için elenmiştir:',
      dqReasonLabel: 'Elenme Gerekçesi',
      capacityLabel: 'Dönemlik Kontenjan',
      activitiesLabel: 'Desteklenen Faaliyetler',
      languagesLabel: 'Çalışma Dilleri',
      noMatchesFound: 'Girilen kriterlere tam uyan kayıtlı ev sahibi bulunamadı. Lütfen hedef ülke veya faaliyet türü filtrelerinizi genişletiniz.',
      nameLabel: 'Host Kuruluş Adı *',
      countryLabel: 'Ülke *',
      typeLabel: 'Host Türü',
      criteriaTitle: 'Kurum Değerlendirme Kriterleri (0–100 Puan)',
      totalWeight: 'Toplam Ağırlık: %100',
      scoreBtn: 'Ev Sahibi Skorunu Hesapla',
      calculatedScore: 'Hesaplanan Skor:',
    },
    decision: {
      title: '7. Erasmus+ Proje Yolu Öneri Aracı',
      badge: '8 Faktörlü Karar Modeli',
      calcBtn: 'Proje Yolu Öneri Aracını Çalıştır (KA120 / KA121 / KA122)',
      proposedPath: 'Önerilen Erasmus+ Proje Yolu:',
      scoreLabel: 'Hareketlilik Uygunluk Skoru:',
      rationaleTitle: 'Karar Gerekçesi:',
      emptyText: 'Öneri üretmek için yukarıdaki "Proje Yolu Öneri Aracını Çalıştır" butonuna tıklayınız.',
    },
    partners: {
      title: '8. Ortak ve Ev Sahibi Kuruluş Arama Platformları',
      badge: 'Resmi Portallar & Arama Hunisi',
      funnelTitle: 'Önerilen 5 Aşamalı Ortak Arama ve Kısa Liste Oluşturma Süreci',
      stageCol: 'Aşama',
      sourceCol: 'Kaynak Platform',
      queryCol: 'Arama Stratejisi',
      outputCol: 'Hedef Çıktı',
    },
    outcomes: {
      title: '9. Öğrenme Çıktıları Oluşturma Aracı',
      badge: 'Rol Bazlı Dinamik Üretim',
      gapLabel: 'Öncelikli Yetkinlik Açığı',
      technicalLabel: 'Teknik ve Mesleki Öğrenme Çıktıları',
      transversalLabel: 'Yatay Beceriler, Yeşil, Dijital ve Yabancı Dil Öğrenme Çıktıları',
      generateBtn: 'Öğrenme Çıktılarını Yeniden Oluştur',
    },
    quality: {
      title: '10. Kalite & Sorumluluk Matrisi',
      badge: 'Erasmus Kalite Standartları',
      stageCol: 'Süreç / Alan',
      sendingCol: 'Gönderen Kuruluş / Yararlanıcı Kuruluş',
      hostCol: 'Ev Sahibi Kuruluş',
      disclaimer: 'Erasmus Temel İlkesi: Çekirdek proje görevleri (katılımcı seçimi, bütçe yönetimi, Ulusal Ajans raporlaması) mutlaka gönderen yararlanıcı kurumda (Beneficiary) kalmalıdır. Destekleyici Kuruluşlar sadece operasyonel kolaylaştırıcılık sağlayabilir.',
    },
    report: {
      title: '11. Kurum İçi Planlama ve Tavsiye Raporu – Erasmus+ Başvuru Formu Değildir',
      badge: 'Kurum İçi Planlama Raporu',
      refreshBtn: 'Raporu Güncelle',
      printBtn: 'PDF / Yazdır',
      saveBtn: 'Tarayıcıya Kaydet',
      loadBtn: 'Kaydı Yükle',
      exportBtn: 'JSON İndir',
      dossierTitle: 'Kurum İçi Planlama ve Tavsiye Raporu – Erasmus+ Başvuru Formu Değildir',
      dossierSub: 'ErasmusMobility • 2026 Projeleri: Uygulama Dönemi • 2027 Çağrısı: Resmi Duyuru Bekleniyor',
      legalDisclaimer: 'Önemli Bilgilendirme: Bu belge kurum içi stratejik planlama ve hazırlık tavsiyesi niteliğindedir. Resmi Erasmus+ başvuru formu veya taahhüt yerine geçmez. Başvurular ilgili kurum tarafından doğrudan Türkiye Ulusal Ajansı resmi başvuru portalları üzerinden yürütülmelidir.',
      sendingOrg: 'Gönderen Kurum (Sending VET)',
      oid: 'OID Kodu',
      participant: 'Katılımcı Profili',
      proposedAction: 'Önerilen Faaliyet',
      vetField: 'Mesleki Alan & Bölüm',
      iscedCode: 'ISCED-F Kodu',
      escoProfile: 'ESCO Arama Profili',
      conceptUri: 'ISCO / Kavram URI',
      compScore: 'Yetkinlik Skoru',
      suitability: 'Hareketlilik Uygunluğu',
      hostOrg: 'Ev Sahibi Kuruluş',
      hostScore: 'Ev Sahibi Kalite Skoru',
      formatDuration: 'Hareketlilik Formatı & Süre',
      needsAlignment: 'Kurumsal İhtiyaç & Erasmus Plan Uyumu',
      erasmusPlan: 'Erasmus Planı Hedefi:',
      escoSkills: 'Öncelikli ESCO Becerileri',
      expectedOutcomes: 'Beklenen Öğrenme Çıktıları',
      techOutcomes: 'Teknik ve Mesleki Öğrenme Çıktıları:',
      transOutcomes: 'Yatay Beceriler, Yeşil, Dijital ve Yabancı Dil Öğrenme Çıktıları:',
      decisionSummary: 'Karar Özeti ve Gerekçe',
      emptyText: 'Okul profili, yeterlilik testi ve host bilgilerini doldurduktan sonra yukarıdaki "Raporu Güncelle" butonuna basınız.',
      savedAlert: 'Tüm form ve değerlendirme verileri tarayıcınıza başarıyla kaydedildi.',
      loadedAlert: 'Kayıtlı profil verileri başarıyla yüklendi.',
      notFoundAlert: 'Kayıtlı bir profil verisi bulunamadı.',
    },
    official: {
      title: '12. Resmi Kaynaklar ve Program Çerçevesi',
      badge: 'Yasal Sorumluluk',
      info: 'KA121-VET akredite kuruluşlar için Erasmus Planı ile bağlantılı yıllık hibe başvurusu yapma imkanına dayanır. KA122-VET kısa dönemli hareketlilik projelerinde ise kurumun kurumsal arka plan, ihtiyaçlar ve sorunlar, hedefler, faaliyetler, bütçe, kalite standartları ve yaygınlaştırma zincirini gerekçelendirmesi zorunludur.',
      disclaimer: 'Değerlendirme Bilgilendirmesi: Bu araçtaki yeterlilik testi ve Hareketlilik Uygunluk Skoru tavsiye ve planlama amaçlıdır. Sonuçlar tek başına öğrenci/öğretmen seçimi, dışlama, işe alım, notlandırma veya başka yüksek etkili kararlar için kullanılamaz. Katılımcı seçimi şeffaf, adil ve kapsayıcı ayrı bir resmi prosedürle yürütülmelidir.',
    },
    footer: {
      subtitle: 'Erasmus+ Mesleki Eğitim (VET) hareketlilik projeleri için karar, eşleştirme ve planlama platformu.',
      copyright: '© 2026 ErasmusMobility.com • Tüm hakları saklıdır.',
    },
    newsModal: {
      detailsBtn: 'Detaylar',
      closeBtn: 'Kapat',
      sourceLinkBtn: 'Resmi Kaynağı / Çağrıyı Aç ↗',
      readTime: 'Tahmini Okuma',
      archiveNotice: 'Bu içerik arşivlenmiş olup resmi başvuru dönemi sona ermiştir.',
      keyHighlights: 'Önemli Noktalar & Kriterler',
      scopeAndObjectives: 'Kapsam ve Amaç',
      targetAudience: 'Hedef Kitle ve Uygunluk',
    },
    activityTypes: {
      JOB_SHADOWING: 'İşbaşı Gözlem',
      VET_SHORT_TERM: 'Kısa Dönemli Öğrenci Hareketliliği',
      VET_LONG_TERM_PRO: 'ErasmusPro Uzun Dönemli Staj',
      VET_GROUP_MOBILITY: 'Öğrenici Grup Hareketliliği',
      VET_SKILLS_COMPETITION: 'Mesleki Beceri Yarışmasına Katılım',
      TEACHING_ASSIGNMENT: 'Öğretme veya Eğitim Görevi',
      STAFF_COURSE_TRAINING: 'Kurslar ve Eğitimler',
      INVITED_EXPERT: 'Davetli Uzman',
      HOSTING_TEACHERS: 'Eğitimdeki Öğretmenleri Ağırlama',
      PREPARATORY_VISIT: 'Hazırlık Ziyareti',
    },
    legal: {
      title: 'KVKK Aydınlatma Metni',
      termsTitle: 'Kullanım Koşulları ve Açık Rıza',
      cookiesTitle: 'Çerez Tercihleri',
      retentionTitle: 'Veri Saklama & İmha',
      cookiePreferences: 'Çerez Tercihleri',
      close: 'Kapat',
      savePreferences: 'Seçimlerimi Kaydet',
      acceptAll: 'Tümünü Kabul Et',
      rejectAll: 'Tümünü Reddet (Zorunlu Hariç)',
      consentCheckbox: 'KVKK Aydınlatma Metni\'ni okudum ve kişisel/kurumsal verilerimin işlenmesini onaylıyorum.',
    },
    profile: {
      title: 'Kullanıcı Profili & Hesap Detayları',
      subtitle: 'Platformdaki kişisel bilgileriniz, kurumsal yetki seviyeniz ve bağlı kurumunuzun durumu.',
      personalInfo: 'Kişisel Hesap Bilgileri',
      fullName: 'Ad Soyad',
      email: 'E-posta Adresi',
      role: 'Yetki Seviyesi',
      roleAdmin: '🛡️ Platform Yöneticisi',
      roleSchool: '🏛️ Okul / Gönderen Kurum Yöneticisi',
      roleHost: '🏢 Ev Sahibi Kurum Temsilcisi',
      roleMember: '👤 Ekip Üyesi',
      institutionInfo: 'Bağlı Kurum Bilgileri',
      noInstitution: 'Henüz kayıtlı bir kurumunuz bulunmuyor.',
      createInstitution: 'Kurum Profilini Oluştur (Onboarding)',
      readinessScore: 'Erasmus+ Başvuru Hazırlık Skoru',
      verificationStatus: 'Doğrulama Durumu',
      signOut: 'Oturumu Kapat',
      backHome: 'Ana Sayfaya Dön',
    },
    adminDashboard: {
      badge: 'Platform Yöneticisi Kontrol Merkezi',
      title: 'Yönetici Paneli & Rol Simülasyonu',
      subtitle: 'Sistemi farklı kullanıcıların gözünden test etmek için aşağıdaki butonlara tıklayarak anında simülasyon moduna geçebilirsiniz.',
      viewAdmin: 'Admin Görünümü',
      viewSchool: 'Okul Gözünden Bak',
      viewHost: 'Host Gözünden Bak',
      pendingDocs: 'Onay Bekleyen Evraklar',
      pendingSubtitle: 'İncelenmeyi bekleyen kurumsal sicil ve doğrulama evrakları',
      verifiedHosts: 'Doğrulanmış Host Kurumlar',
      verifiedSubtitle: 'Tüm aşamaları geçmiş onaylı Avrupa işletmeleri',
      beneficiariesCatalog: 'Yararlanıcılar Referans Kataloğu (4.800+)',
      beneficiariesSubtitle: 'Meslek Liseleri, HEM, Olgunlaşma ve MEM referans veri tabanı',
      openQueue: 'Admin Doğrulama Havuzunu Aç',
      quickReview: 'Hızlı İşlemler & İnceleme Havuzu',
      recentRequests: 'Son Eklenen Doğrulama Talepleri',
      underReview: 'İnceleniyor',
      verified: 'Onaylandı',
      pending: 'Beklemede',
      needsRevision: 'Revizyon İstendi',
      exploreCatalog: 'Kataloğu İncele',
    },
    hostDashboard: {
      portalBadge: 'Ev Sahibi Kurum Portali (Host)',
      verifiedBadge: 'Doğrulanmış Partner Rozeti Aktif',
      underReviewBadge: 'Evraklar İnceleniyor (Under Review)',
      needsUpdateBadge: 'Evraklarda Revizyon İsteniyor',
      pendingBadge: 'Doğrulama Bekliyor',
      simulatedBadge: 'Admin Simülasyonu',
      completenessTitle: 'Kurumsal Profil Doluluk Oranı',
      completenessDesc: 'Portföy ve doğrulama evraklarınızı ekledikçe okulların arama sonuçlarında üst sıralara çıkarsınız.',
      stage2Badge: 'Aşama 2: Vitrin & Portföy',
      stage2Title: 'Erasmus+ Portföyünü ve Detayları Ekle',
      stage2Desc: 'Örnek hareketlilik programı, 150 kelimelik kısa açıklama, logo, LinkedIn ve geçmiş Türkiye deneyimlerinizi ekleyerek okulların sizi keşfetmesini sağlayın.',
      stage2Btn: '🎨 Portföyü Düzenle (%75-80 Doluluk)',
      stage3Badge: 'Aşama 3: Kurumsal Doğrulama / KYC',
      stage3Title: 'Kurumsal Doğrulama & Rozet Başvurusu',
      stage3Desc: 'Şirket sicil belgesi, vergi numarası, 7/24 acil durum kontağı ve katılımcı kanıt evraklarını yükleyerek "Verified Partner" rozeti kazanın.',
      stage3Btn: '🛡️ Doğrulama Evraklarını Yönet',
      locationCountry: 'Konum & Ülke',
      orgTypeSector: 'Kurum Türü & Sektör',
      sectorCapacity: 'Sektör & Dönemlik Kapasite',
      activitiesLanguages: 'Faaliyet Türleri & Diller',
      contactConsent: 'Kamusal Profilde Gösterim Onaylı',
      contactPerson: 'İrtibat Yetkilisi & İzin',
      viewAdminQueue: 'Yönetici Doğrulama Havuzunu İncele (Admin View)',
      backToHome: 'Platform Ana Sayfasına Git',
    },
    onboarding: {
      roleSelectBadge: 'Erasmus+ Hareketlilik Portalı',
      roleSelectTitle: 'Kurumsal Profilinizi Seçin',
      roleSelectSubtitle: 'Platform üzerindeki faaliyet alanınıza uygun kurumsal rolü seçerek kurulumu başlatın.',
      adminBadge: 'Platform Yöneticisi Erişimi',
      adminTitle: 'Sistem Yöneticisi olarak oturum açtınız',
      adminDesc: 'Kurum kaydı yapmanız zorunlu değildir. Tarafsız yönetici olarak onay havuzunu doğrudan yönetebilirsiniz.',
      adminQueueBtn: 'Admin Doğrulama Havuzu',
      goToHomeBtn: 'Ana Sayfaya Geç',
      schoolCardBadge: 'Öğrenci & Personel Gönderen',
      schoolCardTitle: 'Okul / Gönderen Kurum',
      schoolCardDesc: 'Erasmus+ KA121 akreditasyonu veya KA122 kısa dönem projeleri ile mesleki eğitim öğrencilerini ve öğretmenlerini Avrupa\'ya staj ve eğitime gönderen meslek liseleri ve kurumlar.',
      schoolFeature1: 'Resmi Erasmus OID & Akreditasyon Eşleşmesi',
      schoolFeature2: 'Canlı Kurumsal Hazırlık Skoru',
      schoolFeature3: 'ESCO / ISCED-F Eşleştirme Motoru',
      schoolCardAction: 'Okul Kurulumuna Başla',
      hostCardBadge: 'Avrupa Staj / İşbaşı Sağlayıcısı',
      hostCardTitle: 'Ev Sahibi Kurum / İşletme',
      hostCardDesc: 'Avrupa\'da faaliyet gösteren; Türk ve AB meslek lisesi öğrencilerine staj ve beceri eğitimi, öğretmenlere işbaşı gözlem imkanı sağlayan işletmeler.',
      hostFeature1: '15 Kriterli Resmi Doğrulama Güvencesi',
      hostFeature2: 'Dönemlik Öğrenci Kapasite Yönetimi',
      hostFeature3: 'Akredite Okullarla Doğrudan Eşleşme',
      hostCardAction: 'Ev Sahibi Kaydına Başla',
      schoolSetupBadge: 'Okul / Gönderen Kurum Kurulumu',
      schoolUpdateBadge: 'Kurum Bilgilerini Güncelle',
      schoolFormTitle: 'Okul Profilinizi Tanımlayın',
      schoolEditTitle: 'Kurum Profilinizi Düzenleyin',
      schoolFormSubtitle: 'Erasmus+ KA121 / KA122 hareketlilik süreçlerinde kullanılmak üzere temel kurumsal bilgilerinizi giriniz.',
      changeRole: 'Rol Değiştir',
      cancel: 'Vazgeç',
      back: 'Geri Dön',
      completeAndReview: 'Kurulumu Tamamla ve Özet Gör',
      updateAndSave: 'Bilgileri Güncelle ve Kaydet',
      hostSetupBadge: 'Aşama 1: Temel Kurum Kurulumu',
      hostFormTitle: 'Ev Sahibi Kurum Profilinizi Tanımlayın',
      hostFormSubtitle: 'Kurumunuzun yasal kimliğini, Erasmus+ OID kodunu ve ana irtibat yetkilisini tanımlayarak sisteme hızlıca dahil olun.',
      hostSection1: '1. Kurum Kimliği ve Resmi Bilgiler',
      hostSection2: '2. Erasmus+ Kimliği ve Kurumsal İletişim',
      hostSection3: '3. Hareketlilik İrtibat Yetkilisi',
      publicConsentTitle: 'Kamusal Profilde İletişim Bilgilerinin Sergilenmesi Açık Rıza Onayı',
      publicConsentDesc: 'İrtibat yetkilisinin adı, unvanı ve kurumsal e-posta adresinin, hareketlilik planlayan okullar tarafından görülebilmesi için kurum profilimizde sergilenmesini onaylıyorum.',
      kycNotice: 'Vergi Numarası, Sicil Evrakları ve Katılımcı Kanıt Belgeleri sonraki aşamalarda Kurumsal Doğrulama panelinden yüklenecektir.',
      completeHostSetup: 'Kurulumu Tamamla ve Profili Aç',
    },
    simulation: {
      bannerTitle: 'Simülasyon Modu',
      viewingAsSchool: 'Okul / Gönderen Kurum Gözünden Bakıyorsunuz',
      viewingAsHost: 'Ev Sahibi Kurum (Host) Gözünden Bakıyorsunuz',
      switchToHost: 'Host Moduna Geç',
      switchToSchool: 'Okul Moduna Geç',
      backToAdmin: 'Yönetici Paneline Dön ✕',
    },
    resultsWidget: {
      title: '2026 Erasmus+ Hibe Sonuçları',
      subtitle: 'Ulusal Ajans KA121 ve KA122 onaylanan ve yedek proje analiz tablosu',
      badge: 'Resmi Liste',
      close: 'Kapat',
      searchPlaceholder: 'Kurum adı, şehir veya proje no...',
      allCities: 'Tüm Şehirler',
      allStatuses: 'Tüm Durumlar (Kabul & Yedek)',
      acceptedList: 'Sadece Kabul Listesi',
      reserveList: 'Sadece Yedek Listesi',
      grantRangeAll: 'Tüm Tutarlar',
      colRank: 'Sıra',
      colSchool: 'Kurum Bilgisi',
      colCity: 'Şehir',
      colGrant: 'Kabul Edilen Hibe (Euro)',
      colStatus: 'Durum',
      colProject: 'Proje No',
      kpiFiltered: 'Filtrelenen Kurum',
      kpiTotalGrant: 'Toplam Hibe Hacmi',
      kpiAvgGrant: 'Ortalama Proje Hibesi',
      kpiDistribution: 'Dağılım Durumu',
      institutionsCount: 'kurum',
      acceptedCountLabel: 'Asil',
      backupCountLabel: 'Yedek',
      tabKa121: 'KA121 Akreditasyon',
      tabKa122: 'KA122 Kısa Dönemli',
      filtersBtn: 'Filtreler',
      clearBtn: 'Temizle',
      cityLabel: 'Şehir',
      statusLabel: 'Başvuru Durumu',
      grantRangeLabel: 'Hibe Tutarı Aralığı',
      sortLabel: 'Sıralama Kriteri',
      sortDefault: 'Varsayılan (Resmi Sıra)',
      sortGrantDesc: 'Hibe Tutarı (En Yüksek)',
      sortGrantAsc: 'Hibe Tutarı (En Düşük)',
      sortNameAsc: 'Kurum Adı (A-Z)',
      sortNameDesc: 'Kurum Adı (Z-A)',
      sortCityAsc: 'Şehir (A-Z)',
      sortCityDesc: 'Şehir (Z-A)',
      sortProjectAsc: 'Proje No (A-Z)',
      sortProjectDesc: 'Proje No (Z-A)',
      noResultsTitle: 'Arama Kriterlerine Uygun Sonuç Bulunamadı',
      noResultsDesc: 'Farklı bir şehir, hibe aralığı veya anahtar kelime deneyebilir ya da filtreleri sıfırlayabilirsiniz.',
      resetFilters: 'Filtreleri Sıfırla',
      totalRecords: 'Toplam',
      recordsOf: 'kayıttan',
      showingRange: 'arası gösteriliyor',
      showingZero: '0 gösteriliyor',
      perPage: 'Sayfa Başına:',
      all: 'Tümü',
      prevPage: 'Önceki Sayfa',
      nextPage: 'Sonraki Sayfa',
    },
    guestBanner: {
      badge: 'Erasmus+ Mesleki Eğitim Hareketlilik Platformu',
      title: 'ErasmusMobility.com\'a Hoş Geldiniz!',
      desc: 'Mesleki egitim (VET) hareketliliklerinizi planlamak, ESCO beceri analizini yapmak ve ErasmusMobility.com tarafından doğrulanmış ev sahibi kuruluşlarla eşleşmek icin giris yapmadan tum araclari canli test edebilir veya ucretsiz kayit olabilirsiniz.',
      badge1: 'KA121-VET ve KA122-VET Planlamasını Destekler',
      badge2: 'Giris Sarti Olmadan Simulasyon',
      badge3: 'ESCO & ISCED-F Taksonomisi',
      badge4: '15 Kriterli Kuruluş Eşleştirmesi',
      btnTour: 'Kullanım Kılavuzu & Platform Rehberi',
      btnDemo: 'Demo Verisiyle Dene',
      btnRegister: 'Ucretsiz Kayit Ol',
      dismiss: 'Kapat',
    },
    inquiry: {
      sendInquiryBtn: 'Ev Sahibine Talep İlet',
      inquirySentBadge: 'Talep İletildi (Beklemede)',
      modalTitle: 'Ev Sahibi Kuruma Hareketlilik Talebi İlet',
      modalSubtitle: 'Mesleki eğitim hareketliliği için ev sahibi işletmeyle doğrudan kurumsal iletişim başlatın.',
      senderOrgTitle: 'Gönderen Kurum (Yararlanıcı)',
      targetHostTitle: 'Hedef Ev Sahibi İşletme (Partner)',
      mobilityDetailsTitle: 'Talep Edilen Hareketlilik Detayları',
      fieldLabel: 'Mesleki Alan & Bölüm',
      participantsLabel: 'Katılımcı Sayısı',
      durationLabel: 'Staj Süresi',
      datesLabel: 'Hedef Tarih Aralığı',
      logisticsLabel: 'Talep Edilen Lojistik Hizmetler',
      notesLabel: 'Kurumsal Not / Özel Talepleriniz',
      notesPlaceholder: 'Öğrencilerinizin yapacağı çalışmalar, atölye beklentileri ve staj hedeflerini kısaca belirtin...',
      cancelBtn: 'Vazgeç',
      submitBtn: 'Talebi Host Kuruma İlet',
      successTitle: 'Hareketlilik Talebiniz Başarıyla İletildi!',
      successMessage: 'Talebiniz ev sahibi kurumun yönetim paneline düştü ve irtibat yetkilisine bildirim gönderildi. Ev sahibinin cevabını ve ön kabul mektubunu (LoI) bu panelden takip edebilirsiniz.',
      closeBtn: 'Kapat',
      hostSectionTitle: 'Gelen Hareketlilik Talepleri & Başvurular',
      hostSectionSubtitle: 'Türkiye ve Avrupa\'daki meslek liselerinden işletmenize iletilen staj ve işbaşı eğitim talepleri.',
      tabAll: 'Tüm Talepler',
      tabPending: 'Değerlendirme Bekleyenler',
      tabAccepted: 'Ön Kabul Verilenler (LoI)',
      tabDeclined: 'Reddedilen / Uygun Olmayanlar',
      acceptBtn: 'Ön Kabul Ver (Letter of Intent)',
      reviseBtn: 'Tarih/Kapasite Revizyonu İste',
      declineBtn: 'Reddet / Uygun Değil',
      undoBtn: 'Kararı Geri Al / İptal Et',
      editReplyBtn: 'Yanıtı Düzenle',
      viewDetailsBtn: '👁️ Okul Detaylarını Gör',
      replyModalTitle: 'Ev Sahibi Yanıtı & Gerekçe İlet',
      replyModalSubtitle: 'Gönderen kuruma iletilecek resmi hareketlilik kararınızı ve yanıt notunu belirleyin.',
      replyModalDecisionLabel: 'Karar Tercihi:',
      replyModalNoteLabel: 'Okula İletilecek Resmi Yanıt Notu *',
      replyModalPlaceholder: 'Ön kabul detaylarını, revizyon teklifinizi veya ret gerekçenizi buraya yazınız...',
      replyModalTemplatesLabel: 'Hazır Yanıt Şablonları (Tıklayarak Doldur):',
      replyModalSaveBtn: 'Kararı Kaydet & Okula İlet',
      templateAccept1: 'Ön kabul mektubu (Letter of Intent) onaylandı. Staj kontenjanı ayrıldı. İkili protokol için hazırız.',
      templateAccept2: 'Kurumumuz belirtilen tarihlerde işletme mentorluğu ve atölye imkanlarını sağlamaktan memnuniyet duyacaktır.',
      templateRevise1: 'Atölye yoğunluğu sebebiyle staj tarihlerinin 1 hafta kaydırılması önerilmektedir.',
      templateRevise2: 'Mevcut kontenjanımız doğrultusunda öğrenci sayısının en fazla 4 kişi olarak güncellenmesi rica olunur.',
      templateDecline1: 'Belirtilen dönemde atölye kapasitemizin dolu olması nedeniyle maalesef bu talebi kabul edememekteyiz.',
      templateDecline2: 'Talep edilen mesleki alanda bu dönem uygun eğitmen ve mentorluk desteği sağlanamamaktadır.',
      undoSuccessMsg: 'Karar geri alındı, talep beklemede durumuna getirildi.',
      statusPending: 'Değerlendirme Bekliyor',
      statusAccepted: 'Ön Kabul Verildi (LoI Hazır)',
      statusRevised: 'Revizyon İstendi',
      statusDeclined: 'Reddedildi / Uygun Değil',
      mockBadge: 'Simülasyon / Mock Okul',
      emptyInquiriesMsg: 'Bu kriterde henüz gelen hareketlilik talebi bulunmuyor.',
      step1Title: 'Hareketlilik Türü, Tarihler & Katılımcılar',
      step1Subtitle: 'Mesleki alan, stajyer/personel sayısı ve hedef takvim',
      step2Title: 'Lojistik Tercihler & İletişim',
      step2Subtitle: 'Konaklama, yemek, transfer ve koordinatör irtibatı',
      nextStepBtn: 'İleri: Lojistik & İletişim',
      prevStepBtn: 'Geri: Tarihler & Katılımcılar',
      stepBadge: 'Adım',
      roadmapTitle: 'Bundan Sonraki Süreç & Yol Haritası',
      roadmapSubtitle: 'Talebiniz ev sahibi kuruma başarıyla iletildi. Süreç aşağıdaki 3 resmi aşamayla ilerleyecektir:',
      phase1Title: '1. Aşama: Ev Sahibi İncelemesi & Kontenjan Kontrolü',
      phase1Duration: '48-72 Saat',
      phase1Desc: 'Ev sahibi kurum, talep ettiğiniz mesleki alan, katılımcı sayısı ve takvim uygunluğunu atölye mentorları ve operasyon ekibiyle inceler.',
      phase2Title: '2. Aşama: Teklif, Revizyon veya Doğrudan Ön Onay',
      phase2Duration: '3-5 İş Günü',
      phase2Desc: 'Ev sahibi kontenjanı onaylar veya takvim/öğrenci sayısı revizyon teklifi iletir. Güncellemeler anında okul panelinize yansır.',
      phase3Title: '3. Aşama: Resmi Ön Kabul Mektubu (LoI) & Dosya Entegrasyonu',
      phase3Duration: 'Onay Sonrası',
      phase3Desc: 'Onaylanan hareketlilik için imzalı/mühürlü Ön Kabul Mektubu (Letter of Intent - LoI) hazırlanır ve Erasmus+ KA121/KA122 başvuru dosyanıza eklenir.',
      trackInDashboardBtn: '📊 Okul Panelinde Talebi İzle',
      inquiryIdLabel: 'Talep Referans Kodu',
      targetHostLabel: 'Hedef Ev Sahibi Kurum',
      summaryLearners: 'Katılımcı',
      summaryDuration: 'Süre',
      summaryDates: 'Tarih Aralığı',
      summaryLogistics: 'Lojistik Hizmetler',
      validationFillRequired: 'Lütfen hareketlilik alanını ve geçerli bir tarih aralığını belirleyin.',
      reqInclusionLabel: 'Özel İhtiyaç & Engelsiz Erişim Desteği (Dahil Etme)',
    },
    sentInquiries: {
      cardTitle: 'Gönderilen Hareketlilik Taleplerim & Başvuru Durumları',
      cardBadge: 'Giden Talep Havuzu',
      cardSubtitle: 'Avrupa genelindeki ev sahibi işletmelere ilettiğiniz staj ve işbaşı eğitim taleplerinizin canlı durum takibi.',
      tabAll: 'Tüm Taleplerim',
      tabPending: 'Değerlendirme Bekleyenler',
      tabAccepted: 'Ön Kabul Alındı (LoI Hazır)',
      tabRevised: 'Revizyon İstendi',
      tabDeclined: 'Reddedildi / Müsait Değil',
      viewLoIBtn: '📄 Ön Kabul Belgesini (LoI) Gör & Yazdır',
      withdrawBtn: 'Talebi İptal Et / Geri Çek',
      withdrawConfirmMsg: 'Talebiniz başarıyla iptal edildi ve sistemden kaldırıldı.',
      findAlternativeBtn: '🔍 Yeni Ev Sahibi Ara',
      editAndResubmitBtn: 'Düzenle ve Yeniden Gönder',
      revisionModalTitle: 'Revizyon Talebini Yanıtla & Yeniden Gönder',
      revisionModalSubtitle: 'Ev sahibi kurumun önerilerine göre detayları güncelleyin ve talebinizi revize edilmiş olarak tekrar iletin.',
      resubmitSuccessMsg: 'Talebiniz güncellendi ve ev sahibi kuruma yeniden iletildi.',
      emptyTitle: 'Henüz Gönderilmiş Bir Hareketlilik Talebiniz Yok',
      emptyDesc: '3. Aşamada yer alan Eşleştirme Motorundan uygun bir Avrupa ev sahibi kuruluşu seçerek "Ev Sahibine Talep İlet" butonuna tıklayabilirsiniz.',
      emptyCtaBtn: '🚀 Ev Sahibi Eşleştirmeyi Başlat',
      viewSentInquiriesBtn: '📬 Gönderilen Taleplerimi İncele',
      demoSwitchNotice: 'Simülasyon / Demo Modu:',
      demoSwitchBtn: '🧪 Ev Sahibi Gözünden İncele',
      sentDateLabel: 'Gönderim Tarihi:',
      targetHostLabel: 'Hedef Ev Sahibi Kurum:',
      logisticsLabel: 'Talep Edilen Lojistik:',
      schoolNoteLabel: 'İlettiğiniz Kurumsal Not:',
      hostResponseLabel: 'Ev Sahibi Resmi Yanıtı:',
      loiModalTitle: 'Erasmus+ VET Letter of Intent (Ön Kabul Taslağı)',
      loiModalSubtitle: 'Ev sahibi kuruluş tarafından ön onay verilmiş, kurumların referans alabileceği örnek ön kabul taslağı.',
    },
    guestOnboarding: {
      modalTitle: 'ErasmusMobility • Hızlı Başlangıç Rehberi',
      stepIndicator: 'Asama',
      btnNext: 'Sonraki Asama',
      btnPrev: 'Onceki',
      btnComplete: 'Turu Tamamla',
      btnSkip: 'Gec ve Kapat',
      dontShowAgain: 'Bir daha otomatik gösterme',
      howItWorksBtn: 'Kullanım Kılavuzu',
      guestNoticeBadge: 'Ziyaretci Modu',
      guestNoticeTitle: 'Kurum Bilgilerinizi Kaydedin',
      guestNoticeDesc: 'Giris yapmadan formu doldurabilir ve on hazirlik skorunuzu test edebilirsiniz. Bilgilerinizi kalici olarak kaydetmek ve resmi basvuru raporu olusturmak icin ucretsiz giris yapabilirsiniz.',
      guestNoticeBtn: 'Giris Yap / Kayit Ol',
      step1Tag: 'Platforma Genel Bakis',
      step1Title: 'Erasmus+ Mesleki Egitimde Yeni Nesil Dijital Altyapi',
      step1Desc: 'ErasmusMobility, meslek liseleri ve Avrupalı ev sahibi kurumlar arasındaki KA121 akreditasyonu ve KA122 kısa dönemli hareketlilik süreçlerini destekleyen kurumsal planlama ve öneri aracıdır.',
      step1Point1Title: 'Resmi OID & Akreditasyon Uyumu',
      step1Point1Desc: 'Ulusal Ajans ve Avrupa Komisyonu standartlarinda kurum kodu (OID) dogrulamasi ve hazirlik skoru.',
      step1Point2Title: 'ESCO & ISCED-F Beceri Analizi',
      step1Point2Desc: 'Avrupa Beceri ve Yeterlilikler Taksonomisi ile 27 ulusal meslek alanını kapsayan 12 ESCO uzmanlık profilinde canlı yetkinlik açığı tespiti.',
      step1Point3Title: '33 Erasmus+ Program Ülkesinde Güvenli Eşleştirme',
      step1Point3Desc: '15 kriterli kurumsal doğrulamadan geçmiş staj ve işbaşı gözlem partnerleriyle doğrudan iletişim.',
      step2Tag: 'Kurumsal Rolunuz',
      step2Title: 'Platformda Hangi Rolle Yer Alacaksiniz?',
      step2Desc: 'Sistem hem Turkiye\'deki gonderen meslek liselerine hem de Avrupa\'daki ev sahibi isletmelere ozel fonksiyonlar sunar.',
      roleSchoolTitle: 'Okul / Gonderen Kurum',
      roleSchoolSubtitle: 'Meslek Liseleri, MEM ve Enstituler',
      roleSchoolDesc: 'Ogrenci ve ogretmenlerini Avrupa\'ya staj ve egitime gonderen kurumlar icin gelismis planlama araclari.',
      roleSchoolPoint1: 'Canli kurumsal hazirlik puani (%0 - %100)',
      roleSchoolPoint2: 'Otomatik ogrenme kazanimlari ve kalite kontrolu',
      roleSchoolPoint3: 'Kurum ici planlama ve hareketlilik tavsiye raporu',
      roleHostTitle: 'Avrupa Ev Sahibi (Host)',
      roleHostSubtitle: 'Isletmeler, Merkezler ve Partnerler',
      roleHostDesc: 'Avrupa\'da mesleki egitim ogrencilerine staj ve isbasi egitim imkani sunan isletme ve kuruluslar.',
      roleHostPoint1: 'Donemlik stajyer ve kontenjan kapasite yonetimi',
      roleHostPoint2: '15 kriterli KYC ile Dogrulanmis Partner rozeti',
      roleHostPoint3: 'Akredite okullarin arama sonuclarinda one cikma',
      step3Tag: '5 Asamali Dongu',
      step3Title: 'Akıllı Erasmus+ Planlama ve Öneri Aracı',
      step3Desc: 'Adim adim ilerleyerek basvurunuzu veya staj programinizi saniyeler icinde hazirlayin.',
      stage1Name: '1. Kurum & Katilimci',
      stage1Desc: 'Okul OID, Erasmus Plani hedefleri, ogrenci ve refakatci profili tanimlama.',
      stage2Name: '2. ESCO & Beceri Acigi',
      stage2Desc: 'Meslek alani, ISCED kodu ve 5 temel yeterlilik uzerinden yetkinlik testi.',
      stage3Name: '3. Ev Sahibi & Planlama',
      stage3Desc: '8 faktörlü KA120 / KA121 / KA122 planlama ve öneri modeli ile partner eşleştirme.',
      stage4Name: '4. Ogrenme Kazanimlari',
      stage4Desc: 'Bloom taksonomisine uygun teknik ve transversal ogrenme ciktilari.',
      stage5Name: '5. Planlama Raporu',
      stage5Desc: 'Kurum ici planlama ve hareketlilik tavsiye raporu ciktisi.',
      step4Tag: 'Hemen Baslayin',
      step4Title: 'Platformu Canli Deneyimleyin',
      step4Desc: 'Giris yapmadan tum yetenekleri demo verisiyle hemen test edebilir ya da ucretsiz hesap acarak kurumunuzu kaydedebilirsiniz.',
      freeBenefitTitle: 'Ucretsiz Hesapla Neler Kazanirsiniz?',
      freeBenefitDesc: 'Kurum verileriniz bulutta guvenle saklanir, OID eslesmeniz yapilir, planlama raporlarinizi dilediginiz an PDF/JSON olarak indirebilir ve paylasabilirsiniz.',
      btnDemoStart: 'Hazir Demo Verisiyle Basla',
      btnDemoStartSub: 'Giris yapmadan tum akisi 1 tikla canli gorun',
      btnSignUp: 'Ucretsiz Hesap Olustur',
      btnSignUpSub: 'Hemen baslayin, kurulum 1 dakika',
      btnSignIn: 'Zaten hesabiniz var mi? Giris Yapin',
      noticeNoCard: 'Kredi karti gerekmez • Tum temel Erasmus+ VET araclari ucretsizdir',
    },
    chatbot: {
      title: 'Erasmus Mobility',
      badge: 'AI Asistan',
      status: 'VET & Proje Danismani',
      welcomeMsg: 'Merhaba! Ben Erasmus Mobility Asistanıyım. Erasmus+ mesleki egitim (VET) staj hareketlilikleri, KA122/KA121 hibe basvurulari, ogrenci secim kriterleri ve Avrupa ev sahibi kurum eslestirmeleri hakkinda size yardimci olabilirim. Nasil yardimci olabilirim?',
      resetTooltip: 'Sohbeti Sıfırla',
      closeTooltip: 'Pencereyi Kapat (Carpı)',
      resetMsg: 'Sohbet sıfırlandı. Erasmus Mobility platformu, KA122/KA121 hibe basvurulari ve mesleki staj surecleriyle ilgili dilediginiz soruyu sorabilirsiniz!',
      suggestedLabel: 'Onerilen Sorular:',
      quick1: 'KA122 projesi nedir ve kimler basvurabilir?',
      quick2: 'Ogrenci secim kriterleri nasil belirlenmeli?',
      quick3: 'Avrupa\'da staj yeri (Host) nasil bulunur?',
      quick4: 'Yesil Seyahat (Green Travel) hibesi nedir?',
      inputPlaceholder: 'Erasmus+ ve staj hakkinda soru sorun...',
      sendTooltip: 'Gonder',
      thinking: 'Erasmus Mobility dusunuyor...',
      errorMsg: 'Baglantida bir aksaklik olustu. Erasmus Mobility platformu ve basvuru surecleriniz hakkinda sorularinizi yanitlamak icin buradayim, lutfen tekrar deneyin.',
      triggerSubtitle: 'Nasil yardimci olabilirim?',
      triggerDismissTooltip: 'Balonu Gizle (Carpi)',
      reopenBtn: 'Erasmus Asistani',
      reopenTooltip: 'Erasmus Mobility Asistanini Yeniden Goster',
      closeLink: 'Kapat',
      version: 'Erasmus Mobility AI v1.0',
    },
    applicationDraft: {
      sectionContextKa121: '1. Bağlam Bilgileri',
      sectionActivitiesKa121: '2. Faaliyet & Lojistik',
      sectionDeclarationsKa121: '3. Beyan ve Onaylar',
      sectionAiQuestionsKa121: '4. Resmi Soru & Cevaplar',
      sectionContextKa122: '1. Bağlam',
      sectionOrgProfileKa122: '2. Kuruluş Profili',
      sectionNeedsObjectivesKa122: '3. İhtiyaç & Hedef',
      sectionActivitiesKa122: '4. Faaliyet & Lojistik',
      sectionQualityTeamKa122: '5. Kalite & Ekip',
      sectionDeclarationsKa122: '6. Beyan ve Onaylar',
      sectionAiQuestionsKa122: '7. Resmi Soru & Cevaplar',
      btnLoadPreset: 'Örnek Senaryo Yükle',
      btnSyncPipeline: "Pipeline'dan Aktar",
      btnResetDraft: 'Taslağı Sıfırla',
      btnUploadKa120: 'KA120 PDF Yükle',
      uploadPdfOnly: 'Lütfen geçerli bir PDF formatında dosya yükleyiniz.',
      uploadSizeLimit: "Dosya boyutu 8 MB'dan büyük olamaz. Lütfen 8 MB'dan küçük bir dosya seçiniz.",
      uploadParseError: 'KA120 VET formu tanınamadı. Lütfen onaylanmış resmi Erasmus+ KA120 VET akreditasyon başvuru belgenizi yükleyiniz.',
      uploadReadError: 'Dosya okunamadı. Lütfen tekrar deneyiniz.',
      resetConfirm: 'Başvuru taslağını sıfırlamak istediğinize emin misiniz?',
      resetToast: 'Taslak sıfırlandı',
      syncSuccessToast: 'Pipeline verileri taslağa aktarıldı',
      templateLoadedToast: 'form şablonu yüklendi',
      completionRate: 'Tamamlanma Oranı',
      requiredFields: 'Zorunlu Alanlar',
    },
    sectors: {
      all: 'Tüm Sektörler',
      vetShort: 'VET',
      vetLabel: 'Mesleki Eğitim (VET)',
      vetDesc: 'Meslek liseleri, çıraklık/staj merkezleri ve işletme eğitimleri',
      schShort: 'SCH',
      schLabel: 'Okul Eğitimi (SCH)',
      schDesc: 'İlkokul, ortaokul ve lise düzeyinde öğrenci ve öğretmen hareketlilikleri',
      aduShort: 'ADU',
      aduLabel: 'Yetişkin Eğitimi (ADU)',
      aduDesc: 'Halk eğitimi merkezleri, yaşam boyu öğrenme ve EPALE ağları',
      youShort: 'YOU',
      youLabel: 'Gençlik (YOU)',
      youDesc: 'Gençlik değişimleri, gençlik çalışanları, katılım faaliyetleri ve Youthpass',
      hedShort: 'HED',
      hedLabel: 'Yükseköğretim (HED)',
      hedDesc: 'ECHE sahibi üniversiteler, Avrupa işletme stajları ve OLA süreci',
    },
    actions: {
      ka121Vet: 'KA121-VET Akredite Mesleki Eğitim',
      ka122Vet: 'KA122-VET Kısa Dönemli Mesleki Eğitim',
      ka121Sch: 'KA121-SCH Akredite Okul Eğitimi',
      ka122Sch: 'KA122-SCH Kısa Dönemli Okul Eğitimi',
      ka121Adu: 'KA121-ADU Akredite Yetişkin Eğitimi',
      ka122Adu: 'KA122-ADU Kısa Dönemli Yetişkin Eğitimi',
      ka151You: 'KA151-YOU Akredite Gençlik Kuruluşu',
      ka152You: 'KA152-YOU Gençlik Değişimleri (13–30 Yaş)',
      ka153You: 'KA153-YOU Gençlik Çalışanlarının Hareketliliği',
      ka154You: 'KA154-YOU Gençlik Katılımı Faaliyetleri',
      ka131Hed: 'KA131-HED Yükseköğretim Staj Ağı',
    },
    roles: {
      sending: 'Gönderici Kurum',
      hosting: 'Ev Sahibi Kurum',
      partner: 'Proje Ortağı',
      dualRole: 'Çift Rol (Gönderen + Ev Sahibi)',
      coordinator: 'Konsorsiyum Koordinatörü',
      switchRoleCta: 'Aktif Rolü Değiştir',
      sectorAccreditationTitle: 'Sektör Bazlı Akreditasyon & ECHE',
      dualRoleHint: 'Tek kurumsal hesapla hem öğrenci/personel gönderebilir hem Avrupa’dan katılımcı ağırlayabilirsiniz.',
    },
    directions: {
      trToEu: 'TR → Avrupa',
      euToTr: 'Avrupa → TR',
      euToEu: 'Avrupa ↔ Avrupa',
      national: 'Ulusal (Tek Ülke)',
    },
    partnerSearch: {
      pageTitle: 'Proje Ortağı Arama (Partner Search)',
      pageSubtitle: 'KA121–KA220 projeleriniz için doğrulanmış uluslararası koordinatör, ev sahibi ve ortak kurumlarla buluşun.',
      createListingBtn: 'Yeni Ortak Arama İlanı Oluştur',
      applyMandateBtn: 'Ortaklık Başvurusu Gönder',
      manageApplicationsBtn: 'Gelen Başvuruları Yönet',
      filterSector: 'Erasmus+ Sektörü',
      filterAction: 'Eylem Kodu',
      filterCountry: 'Hedef Ülke',
      filterRole: 'İlan Sahibi Rolü',
      filterCallRound: 'Çağrı Dönemi',
      filterLanguage: 'Çalışma Dili',
      deadlineLabel: 'Son Başvuru',
      emptyTitle: 'Seçili filtrelere uygun proje ortağı ilanı bulunamadı',
      emptyDesc: 'İlk ilanı yayınlayabilir veya Açık Talep Havuzuna tek tıkla ortaklık talebi bırakabilirsiniz.',
    },
    demandPool: {
      pageTitle: 'Açık Talep Havuzu (Demand Pool)',
      pageSubtitle: 'Henüz doğrudan eşleşme bulunmayan kurumların açık hareketlilik taleplerini inceleyin ve teklif gönderin.',
      zeroResultTitle: 'Doğrudan eşleşme bulunamadı mı? Açık Talep Havuzuna Bırakın',
      zeroResultDesc: 'Mevcut arama filtrelerinizle tek tıkla açık talep oluşturun; uygun ev sahibi kurumlar size doğrudan teklif göndersin.',
      createDemandBtn: 'Açık Talep Havuzuna Bırak',
      trackingCodeLabel: 'Takip Kodu',
      sendOfferBtn: 'Ev Sahipliği Teklifi Gönder',
      acceptOfferBtn: 'Teklifi Kabul Et',
      rejectOfferBtn: 'Reddet',
      statusOpen: 'Açık Talep',
      statusMatched: 'Eşleşti',
      statusClosed: 'Kapandı',
      autoInquiryNotice: 'Bir teklifi kabul ettiğinizde standart hareketlilik talebi otomatik oluşturulur.',
    },
    decisionEngine: {
      statusEligible: 'Program Rehberine Uygun',
      statusWarnings: 'Uygun (Uyarı / Tavsiye Mevcut)',
      statusBlocked: 'Kural İhlali — Düzeltme Gerekli',
      oneClickFixLabel: 'Tek Tıkla Düzelt / Geç',
      requiredDocsTitle: 'Zorunlu Resmi Belgeler Kontrol Listesi',
      mandatoryBadge: 'Zorunlu',
      conditionalBadge: 'Koşullu',
      stagePreApplication: 'Başvuru Öncesi',
      stagePreMobility: 'Hareketlilik Öncesi',
      stageDuringMobility: 'Faaliyet Sürecinde',
      stagePostMobility: 'Sonuç & Tanınma',
      openLibraryCta: 'Belge Kütüphanesinde Aç',
    },
    libraryProgrammes: {
      tabLabel: 'Diğer Programlar (Bilgilendirme)',
      informationalOnlyBadge: 'Salt Bilgilendirme Sayfası',
      section1Overview: '1. Bu Program Nedir?',
      section2Eligibility: '2. Kimler Başvurabilir?',
      section3RulesDurations: '3. Temel Kurallar, Süreler ve Bütçe',
      section4ExclusionReason: '4. Neden Doğrudan Eşleştirme Dışındadır?',
      section5Alternative: '5. Platform İçi Alternatif Program',
      section6OfficialLinks: '6. Resmi Kaynaklar ve Bağlantılar',
      backToLibrary: 'Kütüphaneye Dön',
      readGuideCta: 'Bilgilendirme Rehberini İncele',
    },
    ka131Hed: {
      tabTitle: 'Üniversite Stajları (KA131-HED)',
      echeLabel: 'ECHE Belge Numarası',
      erasmusCodeLabel: 'Erasmus Kodu',
      consortiumLabel: 'KA130-HED Konsorsiyum Akreditasyonu',
      modeSmp: 'Uzun Dönem Staj (SMP — 2–12 Ay)',
      modeShortDoctoral: 'Kısa Dönem Doktora (5–30 Gün)',
      modeBlendedBip: 'Karma Hareketlilik (BIP — 5–30 Gün + Sanal)',
      olaTitle: 'Online Learning Agreement for Traineeships (OLA)',
      olaBefore: 'Before the Mobility',
      olaDuring: 'During the Mobility',
      olaAfter: 'After the Mobility',
    },
    ka154You: {
      sectionTitle: 'KA154-YOU Gençlik Katılımı Faaliyetleri',
      scopeNational: 'Ulusal (Tek Ülke — Yurt Dışı Ev Sahibi Gerekmez)',
      scopeInternational: 'Uluslararası (En Az 2 Ülke Ortaklığı)',
      decisionMakersLabel: 'Hedef Karar Alıcı Kurumlar',
      physicalMobilityToggle: 'Fiziksel Gençlik Katılımı Etkinliği (Youth Participation Events)',
      monthlyManagementLabel: 'Aylık Proje Yönetimi (500 EUR/Ay)',
      coachingSupportLabel: 'Koçluk Desteği (241 EUR/Gün, Maks. 12 Gün)',
      ceilingNotice: 'KA154-YOU proje başına azami 60.000 EUR hibe tavanına tabidir.',
    },
  },
  en: {
    header: {
      title: 'ErasmusMobility.com',
      subtitle: 'VET • SCH • ADU • YOU • HED • Bidirectional Routes • Partner Search • Demand Pool',
      badge: 'EMaaS v1.0 • 2026',
      langToggle: 'Language',
      themeLabel: 'Color Theme',
      fontLabel: 'Typography',
      nav: {
        home: 'Home',
        about: 'About',
        platform: {
          label: 'Mobility Hub',
          desc: 'EMaaS decision, matching and planning tools',
          pipeline: '5-Step Mobility Planning Pipeline',
          pipelineDesc: 'School profile, ESCO analysis and project path recommendation',
          schoolDashboard: 'School Dashboard',
          schoolDashboardDesc: 'Active mobilities, OID and application tracker',
          hostPortal: 'Hosting Organisations and Services',
          hostPortalDesc: 'Verified trainee capacities and Letter of Intent acceptance',
          onboarding: 'Institutional Setup & Verification',
          onboardingDesc: 'OID, school and host organization registration',
        },
        library: {
          label: 'Library',
          desc: 'Official guides, application forms and grant analytics',
          userManual: 'Platform User Guide & Manual',
          userManualDesc: 'Step-by-step modular workflows & interactive manual for schools & hosts',
          ka121Guide: 'KA121 Official Application Form Guide',
          ka121GuideDesc: 'Accredited institution annual budget and plan guide',
          ka122Guide: 'KA122 Official Application Form Guide',
          ka122GuideDesc: 'Short-term project application sections and standards',
          programmeGuide: 'Erasmus+ Programme Guide 2026-2027',
          programmeGuideDesc: 'Official grant rules, unit costs and priorities',
          grantResults: '2026 Grant Allocations & Analysis',
          grantResultsDesc: 'Nationwide accredited institution grant statistics',
          mebAtlas: 'MEB Open Data Reference Directory',
          mebAtlasDesc: '81 provinces official educational institution catalog',
          legal: 'GDPR & Privacy Policy',
          legalDesc: 'EU General Data Protection Regulation compliance',
        },
        newsAndEvents: {
          label: 'News & Events',
          desc: 'Call announcements, deadlines and international workshops',
          calls2026: '2026-2027 Erasmus+ VET Call Calendar',
          calls2026Desc: 'Key milestones, grant allocation and reporting phases',
          events: 'Erasmus Days & VET Skills Week',
          eventsDesc: 'International workshops and vocational events',
          deadlines: 'Deadlines & Call Schedule',
          deadlinesDesc: 'Consortium and individual school critical deadlines',
        },
        contact: {
          label: 'Contact',
          appointment: 'Book Appointment',
          appointmentDesc: 'Schedule an online consultation & orientation meeting',
          support: 'Support Desk & Get in Touch',
          supportDesc: 'Direct messaging and institutional help desk',
        },
        programmes: {
          label: 'Programmes',
          ka121: 'KA121-VET (Accredited)',
          ka121Desc: 'Annual grant allocation and Erasmus Plan strategic targets',
          ka122: 'KA122-VET (Short-term)',
          ka122Desc: 'For first-time applicants and non-accredited organizations',
          comparison: 'KA121 vs KA122 Comparison',
          comparisonDesc: 'Eligibility rules, grant limits, and quality standards',
        },
        beneficiaries: {
          label: 'Sending Organisations',
          meslekLiseleri: 'Vocational High Schools',
          meslekLiseleriDesc: '3,700+ VET high school open-data directory',
          halkEgitim: 'Public Education Centers',
          halkEgitimDesc: '1,002 official adult education centers and portals',
          olgunlasma: 'Traditional Arts Institutes',
          olgunlasmaDesc: '32 traditional crafts and design institutes',
          mem: 'Directorates of National Education',
          memDesc: '81 Provincial and District Directorates',
          osb: 'Organized Industrial Zones',
          osbDesc: 'Nationwide industrial zone directorates',
          ttso: 'Chambers of Commerce and Industry',
          ttsoDesc: 'TOBB affiliated chambers of commerce',
          esnaf: 'Chambers of Arts and Crafts',
          esnafDesc: 'TESK affiliated craftsmen associations',
        },
        opportunities: {
          label: 'Hosting Organisations and Services',
          hostOrgs: 'Host Organisations Portfolio',
          hostOrgsDesc: 'Verified EU enterprises, VET providers and centres',
          internships: 'VET Internships & Job Shadowing',
          internshipsDesc: 'Internship capacities, sectors, and mentoring standards',
          becomePartner: 'Become a Host Partner',
          becomePartnerDesc: 'Fast-track registration for European hosts',
        },
        resources: {
          label: 'Resources',
          grantResults: '2026 Grant Allocations & Analysis',
          grantResultsDesc: 'Nationwide accredited institution grant statistics',
          mebAtlas: 'MEB Open Data Reference Directory',
          mebAtlasDesc: '81 provinces official educational institution catalog',
          legal: 'GDPR & Privacy Policy',
          legalDesc: 'EU General Data Protection Regulation compliance',
        },
      },
      beneficiaries: {
        label: 'Sending Organisations',
        meslekLiseleri: 'Vocational High Schools',
        halkEgitim: 'Public Education Centers',
        olgunlasma: 'Institutes of Traditional Arts and Crafts',
        mem: 'Provincial and District Directorates of National Education',
        diger: 'Others',
        osb: 'Organized Industrial Zones',
        ttso: 'Chambers of Commerce and Industry',
        esnaf: 'Chambers of Arts and Crafts',
      },
    },
    tabs: {
      profile: { label: '1. Institution & Participant', desc: 'School & target profile' },
      competence: { label: '2. ESCO & Competence', desc: 'Taxonomy & assessment' },
      matching: { label: '3. Host & Decision', desc: 'Host matching & KA120/121/122' },
      outcomes: { label: '4. Outcomes & Quality', desc: 'Learning outcomes & OHS' },
      report: { label: '5. Planning Report', desc: 'Internal planning and recommendation report' },
    },
    nav: {
      prev: 'Previous Step',
      next: 'Next Step',
      step: 'Step',
      complete: 'Update & Complete Report ✓',
    },
    system: {
      title: '1. System Architecture & EMaaS Workflow',
      badge: 'Platform Guide',
      step1Title: 'Institution & Participant Profile',
      step1Desc: 'Organisation ID OID and Erasmus Accreditation details, Erasmus Plan goals, and target group definition.',
      step2Title: 'ESCO + ISCED-F Mapper',
      step2Desc: 'Automatic mapping of 12 priority ESCO occupational profiles (encompassing 27 national VET fields) to ISCED-F codes and European competencies.',
      step3Title: 'Competence & Project Path Recommendation Tool',
      step3Desc: '12-question competence test, competence gap assessment, and 8-rule KA121/KA122 project path recommendation tool.',
      step4Title: 'Hosting Organisation and Mobility Plan',
      step4Desc: '7 Core Criteria weighted host matching (synthesized from 10 school demand parameters), partner search funnel, and role-based learning outcomes.',
      disclaimer: 'Important Notice: This platform is designed for recommendation, matching, and planning in Erasmus+ KA121-VET and KA122-VET projects. Final eligibility, activity types, duration, budget, and application decisions must be verified against the official Erasmus+ Programme Guide and Turkish National Agency rules.',
    },
    school: {
      title: '2. Institution & School Profile',
      badgePrefix: 'Institution Readiness',
      nameLabel: 'Legal Full Name of the VET Organisation *',
      namePlaceholder: 'E.g., Ankara Vocational and Technical High School',
      cityLabel: 'City / Region *',
      cityPlaceholder: 'E.g., Ankara',
      accLabel: 'Holds an Erasmus Accreditation KA120-VET? *',
      accUnknown: 'Unknown / Not Decided',
      accYes: 'Yes – Holds an Erasmus Accreditation KA120-VET',
      accNo: 'No – Planning a KA122-VET Short-term Project',
      oidLabel: 'Organisation ID OID *',
      planLabel: 'Erasmus Plan Strategic Objective (If Accredited)',
      planPlaceholder: 'E.g., Enhance staff and learner competence in Industry 4.0, PLC automation and robotics...',
      needLabel: 'Institutional Needs and Identified Gaps *',
      needPlaceholder: 'Describe concrete institutional needs, equipment/training gaps, and target performance improvements...',
      readinessTitle: 'Institutional Profile Completeness:',
      readyBadge: 'Ready',
      incompleteBadge: 'Incomplete',
    },
    participant: {
      title: '3. Participant & Mobility Profile',
      badge: 'Target Audience',
      typeLabel: 'Participant Type *',
      teacher: 'Staff Participant – Teacher or Trainer',
      student: 'VET Learner / Apprentice',
      goalLabel: 'Erasmus+ Activity Type',
      nameLabel: 'Participant Group / Code / Name',
      namePlaceholder: 'E.g., Automation Teachers or ID-2026-VET-01',
      langLabel: 'Working Language Readiness (0-100)',
      countryLabel: 'Preferred EU Destination Countries',
      countryPlaceholder: 'E.g., Germany / Netherlands / Spain',
      durationLabel: 'Planned Duration (Recommendation)',
      durationPlaceholder: 'E.g., 10 days (Staff) or 21 days (Learners)',
    },
    esco: {
      title: '4. ESCO – ISCED-F Mapper',
      badge: 'EU ESCO Classification',
      info: 'ISCED-F classifies educational fields, while ESCO supports occupational profiles, skills, and competences. In ESCO, occupations link to ISCO-08; verify exact concept URIs on the official portal.',
      fieldLabel: 'Select Vocational Field / Sector *',
      fieldDefault: '-- Select Field (12 VET Sectors) --',
      iscedCodeLabel: 'ISCED-F Code',
      iscedNameLabel: 'ISCED-F Field Name',
      escoTermLabel: 'Suggested ESCO Search Profile / Occupation Family',
      iscoLabel: 'ISCO-08 Code',
      escoUriLabel: 'ESCO Concept URI',
      skillsLabel: 'Priority ESCO Skills & Competences',
      verifyBtn: 'Verify in ESCO',
      escoPortalBtn: 'ESCO Portal',
      iscedGuideBtn: 'ISCED-F 2013 Manual',
    },
    assessment: {
      title: '5. Technical and Occupational Competence Assessment',
      badgeSuffix: 'Answered',
      desc: 'The 12-question self-assessment uses a 1 (Basic) to 5 (Expert) scale based on the Erasmus+ VET methodology.',
      scoreBtn: 'Calculate Score',
      fullTestBtn: 'Open Full Competence4VET Test',
    },
    gap: {
      title: 'Assessment and Competence Gap',
      badge: 'Needs Analysis',
      quickScore: 'Assessment Score',
      targetLabel: 'Target Benchmark (0–100)',
      externalLabel: 'External Competence4VET Score (Optional)',
      applyBtn: 'Apply',
      disclaimer: 'Assessment results should not be used as the sole basis for exclusion; low scores identify pre-departure preparation and mentoring needs.',
    },
    eligibility: {
      title: '5. KA122-VET Pre-application Eligibility Check',
      badge: 'Preliminary Eligibility Check',
      subtitle: 'Verifies accreditation status, participant cap (30 max), duration (6–18 months), and limit of three grants during five consecutive call years as per Erasmus+ VET Programme Guide',
      accreditationLabel: 'Accreditation Status',
      participantCountLabel: 'Planned Participants (Max 30 for KA122)',
      durationLabel: 'Planned Project Duration (6–18 Months)',
      pastGrantsLabel: 'KA122-VET Grants Received During Five Consecutive Call Years (0-3)',
      strategyLabel: 'Mobility Strategy & Vision',
      strategyAdHoc: 'Short-term / Single Project (KA122)',
      strategyRegular: 'Annual and Regular Institutional Mobility (Erasmus Accreditation KA120-VET May Be Considered)',
      checkButton: 'Verify Eligibility Criteria',
      resultEligibleTitle: 'Fully Eligible for KA122-VET',
      resultIneligibleTitle: 'Eligibility Violation Detected',
      resultKa120Title: 'KA120-VET Erasmus Accreditation Recommended',
      resultKa121Title: 'KA121-VET Annual Grant Allocation Should Be Used',
    },
    host: {
      title: '6. EU Host Organisation Matching & Scoring',
      badge: '7 Core Criteria & Smart Matching',
      modeLive: 'Smart Matching (7 Core Criteria)',
      modeManual: 'Manual Assessment (10 Capacity Metrics)',
      liveDesc: 'Instantly matches your 10 school demand parameters against verified European host organisations evaluated across 7 Core Criteria.',
      runMatchBtn: 'Match Hosts by School Profile',
      matchingInProgress: 'Evaluating hosts against 7 Core Criteria...',
      matchSuccessTitle: 'Matching Host Organisations',
      matchSuccessSub: 'Candidates passing all hard eligibility filters with 7 Core Criteria scoring:',
      educationScoreLabel: 'Education & Placement Quality',
      logisticsScoreLabel: 'Logistics Support',
      compositeRank: 'Composite Match Score',
      selectHostBtn: 'Select Host & Apply to Gateway ✓',
      selectedBadge: 'Active Selected Host',
      hardFiltersPassed: 'Passed 7 Core Criteria Hard Filters',
      disqualifiedTitle: 'Disqualified Host Organisations',
      disqualifiedSub: 'The following hosts were eliminated prior to scoring due to failing mandatory criteria:',
      dqReasonLabel: 'Disqualification Reason',
      capacityLabel: 'Term Capacity',
      activitiesLabel: 'Supported Activities',
      languagesLabel: 'Working Languages',
      noMatchesFound: 'No registered host fully matches the current criteria. Try expanding target countries or adjusting participant count.',
      nameLabel: 'Host Organisation Name *',
      countryLabel: 'Country *',
      typeLabel: 'Host Type',
      criteriaTitle: 'Host Assessment Criteria (0–100 Points)',
      totalWeight: 'Total: 100%',
      scoreBtn: 'Calculate Host Score',
      calculatedScore: 'Calculated Score:',
    },
    decision: {
      title: '7. Erasmus+ Project Path Recommendation Tool',
      badge: '8-Factor Decision Model',
      calcBtn: 'Run Project Path Recommendation Tool (KA120 / KA121 / KA122)',
      proposedPath: 'Recommended Erasmus+ Project Path:',
      scoreLabel: 'Mobility Suitability Score:',
      rationaleTitle: 'Decision Rationale:',
      emptyText: 'Click the button above to calculate the most suitable Erasmus+ mobility pathway.',
    },
    partners: {
      title: '8. Partner and Hosting Organisation Search',
      badge: 'Official Portals & Search Funnel',
      funnelTitle: 'Recommended 5-Step Partner Search and Shortlisting Process',
      stageCol: 'Step',
      sourceCol: 'Platform',
      queryCol: 'Search Strategy',
      outputCol: 'Target Output',
    },
    outcomes: {
      title: '9. Learning Outcomes Generator',
      badge: 'Role-Based Dynamic Generation',
      gapLabel: 'Primary Competence Gap',
      technicalLabel: 'Expected Technical and Occupational Learning Outcomes',
      transversalLabel: 'Expected Transversal, Green, Digital and Language Learning Outcomes',
      generateBtn: 'Regenerate Learning Outcomes',
    },
    quality: {
      title: '10. Quality & Responsibility Matrix',
      badge: 'Erasmus Quality Standards',
      stageCol: 'Process / Area',
      sendingCol: 'Sending Organisation / Beneficiary Organisation',
      hostCol: 'Hosting Organisation',
      disclaimer: 'Core Project Principle: Core project tasks (participant selection, budget management, NA reporting) must remain with the beneficiary. Supporting Organisations only provide practical facilitation.',
    },
    report: {
      title: '11. Internal Planning and Recommendation Report – Not an Erasmus+ Application Form',
      badge: 'Internal Planning Report',
      refreshBtn: 'Update Report',
      printBtn: 'Print / PDF',
      saveBtn: 'Save to Browser',
      loadBtn: 'Load Saved Record',
      exportBtn: 'Export JSON',
      dossierTitle: 'Internal Planning and Recommendation Report – Not an Erasmus+ Application Form',
      dossierSub: 'ErasmusMobility.com • 2026 Projects: Implementation Phase • 2027 Call: Awaiting Official Announcement',
      legalDisclaimer: 'Important Note: This document is an internal strategic planning and recommendation report. It is not an official Erasmus+ application form. Official project submissions must be completed directly by the institution via the European Commission and National Agency application portals.',
      sendingOrg: 'Sending Organisation',
      oid: 'Organisation ID OID',
      participant: 'Participant Profile',
      proposedAction: 'Proposed Action',
      vetField: 'VET Field & Sector',
      iscedCode: 'ISCED-F Code',
      escoProfile: 'ESCO Search Profile',
      conceptUri: 'ISCO / Concept URI',
      compScore: 'Competence Score',
      suitability: 'Mobility Suitability Score',
      hostOrg: 'Hosting Organisation',
      hostScore: 'Host Quality Score',
      formatDuration: 'Mobility Format & Duration',
      needsAlignment: 'Institutional Needs & Erasmus Plan Alignment',
      erasmusPlan: 'Erasmus Plan:',
      escoSkills: 'Priority ESCO Skills',
      expectedOutcomes: 'Expected Learning Outcomes',
      techOutcomes: 'Technical Learning Outcome:',
      transOutcomes: 'Transversal Outcome:',
      decisionSummary: 'Conclusion and Assessment',
      emptyText: 'Fill in the institution, assessment, and host sections, then click "Update Report".',
      savedAlert: 'All form data and evaluation metrics saved to browser storage.',
      loadedAlert: 'Saved profile data loaded successfully.',
      notFoundAlert: 'No saved profile data found in browser storage.',
    },
    official: {
      title: '12. Official Sources & Programme Framework',
      badge: 'Regulatory Framework',
      info: 'KA121-VET relies on the opportunity to apply for annual grant allocations tied to the approved Erasmus Plan for accredited bodies. KA122-VET short-term projects require organisations to justify their institutional background, needs and identified gaps, objectives, activities, budget, quality standards, and dissemination chain.',
      disclaimer: 'Assessment Disclaimer: Competence scores and mobility suitability metrics are advisory and intended for planning purposes. They must not be used as the sole basis for exclusion, selection, or formal grading.',
    },
    footer: {
      subtitle: 'Mobility planning and matching platform for Erasmus+ Vocational Education and Training (VET) projects.',
      copyright: '© 2026 ErasmusMobility.com • All rights reserved.',
    },
    newsModal: {
      detailsBtn: 'Details',
      closeBtn: 'Close',
      sourceLinkBtn: 'Open Official Source / Call ↗',
      readTime: 'Estimated Read',
      archiveNotice: 'This item is archived and its official application period has concluded.',
      keyHighlights: 'Key Highlights & Criteria',
      scopeAndObjectives: 'Scope and Objectives',
      targetAudience: 'Target Audience & Eligibility',
    },
    activityTypes: {
      JOB_SHADOWING: 'Job Shadowing',
      VET_SHORT_TERM: 'Short-term Learner Mobility',
      VET_LONG_TERM_PRO: 'ErasmusPro Long-term Mobility',
      VET_GROUP_MOBILITY: 'Group Mobility of VET Learners',
      VET_SKILLS_COMPETITION: 'Participation in VET Skills Competitions',
      TEACHING_ASSIGNMENT: 'Teaching or Training Assignment',
      STAFF_COURSE_TRAINING: 'Courses and Training',
      INVITED_EXPERT: 'Invited Expert',
      HOSTING_TEACHERS: 'Hosting Teachers in Training',
      PREPARATORY_VISIT: 'Preparatory Visit',
    },
    legal: {
      title: 'GDPR Privacy Policy',
      termsTitle: 'Platform Participation Terms & Consent',
      cookiesTitle: 'Cookie Preferences',
      retentionTitle: 'Data Retention & Disposal',
      cookiePreferences: 'Cookie Preferences',
      close: 'Close',
      savePreferences: 'Save My Choices',
      acceptAll: 'Accept All',
      rejectAll: 'Reject All (Except Necessary)',
      consentCheckbox: 'I have read and agree to the GDPR Data Protection & Privacy Policy.',
    },
    profile: {
      title: 'User Profile & Account Details',
      subtitle: 'Your personal information, institutional role, and associated organization status.',
      personalInfo: 'Personal Account Information',
      fullName: 'Full Name',
      email: 'Email Address',
      role: 'Access Level',
      roleAdmin: '🛡️ Platform Administrator',
      roleSchool: '🏛️ School / Sending Organisation Admin',
      roleHost: '🏢 Host Organization Representative',
      roleMember: '👤 Team Member',
      institutionInfo: 'Associated Institution Details',
      noInstitution: 'You do not have a registered institution yet.',
      createInstitution: 'Complete Organization Onboarding',
      readinessScore: 'Erasmus+ Readiness Score',
      verificationStatus: 'Verification Status',
      signOut: 'Sign Out',
      backHome: 'Back to Home',
    },
    adminDashboard: {
      badge: 'Platform Administrator Control Center',
      title: 'Admin Dashboard & Role Simulation',
      subtitle: 'Switch views below to inspect and test the platform from different user perspectives in real-time.',
      viewAdmin: 'Admin View',
      viewSchool: 'View as School',
      viewHost: 'View as Host',
      pendingDocs: 'Pending Verification Documents',
      pendingSubtitle: 'Corporate registry and KYC credentials waiting for review',
      verifiedHosts: 'Verified Host Organisations',
      verifiedSubtitle: 'Vetted European host enterprises and centres',
      beneficiariesCatalog: 'Beneficiaries Reference Directory (4,800+)',
      beneficiariesSubtitle: 'Comprehensive directory of VET high schools, adult centres, and directorates',
      openQueue: 'Open Verification Queue',
      quickReview: 'Quick Actions & Document Pool',
      recentRequests: 'Recent Verification Submissions',
      underReview: 'Under Review',
      verified: 'Verified',
      pending: 'Pending',
      needsRevision: 'Revision Required',
      exploreCatalog: 'Browse Catalog',
    },
    hostDashboard: {
      portalBadge: 'Host Organisation Portal',
      verifiedBadge: 'Verified Partner Badge Active',
      underReviewBadge: 'Documents Under Review',
      needsUpdateBadge: 'Revision Requested on Documents',
      pendingBadge: 'Pending Verification',
      simulatedBadge: 'Admin Simulation',
      completenessTitle: 'Institutional Profile Completeness',
      completenessDesc: 'As you complete your portfolio and upload KYC documents, you will rank higher in sending schools\' search results.',
      stage2Badge: 'Stage 2: Showcase & Portfolio',
      stage2Title: 'Add Erasmus+ Portfolio & Sample Programmes',
      stage2Desc: 'Add sample mobility tracks, description, logo, LinkedIn, and past Turkish partnership experience to help schools discover you.',
      stage2Btn: '🎨 Edit Portfolio (75-80% Complete)',
      stage3Badge: 'Stage 3: Corporate Verification / KYC',
      stage3Title: 'Institutional Verification & Badge Application',
      stage3Desc: 'Upload company registration, tax certificate, 24/7 emergency contact, and past participant proof to obtain the "Verified Partner" badge.',
      stage3Btn: '🛡️ Manage Verification Documents',
      locationCountry: 'Location & Country',
      orgTypeSector: 'Organisation Type & Sector',
      sectorCapacity: 'Sector & Capacity',
      activitiesLanguages: 'Activity Formats & Languages',
      contactConsent: 'Public Profile Visibility Approved',
      contactPerson: 'Contact Person & Consent',
      viewAdminQueue: 'View Admin Verification Pool',
      backToHome: 'Return to Platform Home',
    },
    onboarding: {
      roleSelectBadge: 'Erasmus+ Mobility Portal',
      roleSelectTitle: 'Select Your Institutional Profile',
      roleSelectSubtitle: 'Select the institutional role that matches your scope of activity on the platform to start onboarding.',
      adminBadge: 'Platform Administrator Access',
      adminTitle: 'Logged in as System Administrator',
      adminDesc: 'Institution registration is not mandatory for admins. You can inspect and manage the verification queue directly.',
      adminQueueBtn: 'Admin Verification Queue',
      goToHomeBtn: 'Go to Main Platform',
      schoolCardBadge: 'Learner & Staff Sending',
      schoolCardTitle: 'School / Sending Organisation',
      schoolCardDesc: 'Vocational high schools and institutes sending VET learners and staff to Europe under KA121 accreditation or KA122 short-term projects.',
      schoolFeature1: 'Official Erasmus OID & Accreditation Linkage',
      schoolFeature2: 'Live Institutional Readiness Scoring',
      schoolFeature3: 'ESCO / ISCED-F Taxonomy Alignment',
      schoolCardAction: 'Start School Setup',
      hostCardBadge: 'European Internship & Host Provider',
      hostCardTitle: 'Host Organisation / Enterprise',
      hostCardDesc: 'Enterprises in Europe offering vocational internships, apprentice placements, and teacher job shadowing to Turkish and EU VET participants.',
      hostFeature1: '15-Point Rigorous KYC Verification',
      hostFeature2: 'Term-Based Learner Capacity Management',
      hostFeature3: 'Direct Matching with Accredited Schools',
      hostCardAction: 'Start Host Registration',
      schoolSetupBadge: 'School / Sending Setup',
      schoolUpdateBadge: 'Update School Profile',
      schoolFormTitle: 'Define Your School Profile',
      schoolEditTitle: 'Edit Institutional Profile',
      schoolFormSubtitle: 'Enter your core institutional details for Erasmus+ KA121 / KA122 mobility preparation.',
      changeRole: 'Change Role',
      cancel: 'Cancel',
      back: 'Go Back',
      completeAndReview: 'Complete Setup & View Summary',
      updateAndSave: 'Update & Save Changes',
      hostSetupBadge: 'Stage 1: Basic Organisation Setup',
      hostFormTitle: 'Define Your Host Organisation Profile',
      hostFormSubtitle: 'Define your legal identity, Erasmus+ OID, and primary mobility contact to join the verified network.',
      hostSection1: '1. Legal Identity & Official Data',
      hostSection2: '2. Erasmus+ ID & Institutional Contact',
      hostSection3: '3. Primary Mobility Contact Person',
      publicConsentTitle: 'Public Contact Details Display Consent',
      publicConsentDesc: 'I authorize the public display of the primary contact person\'s name, title, and institutional email on our profile for mobility coordinators.',
      kycNotice: 'Tax certificates, commercial registry excerpts, and participant proofs will be uploaded in later stages via the Institutional Verification panel.',
      completeHostSetup: 'Complete Setup & Launch Profile',
    },
    simulation: {
      bannerTitle: 'Simulation Mode',
      viewingAsSchool: 'Viewing as School / Sending Organisation',
      viewingAsHost: 'Viewing as Host Organisation',
      switchToHost: 'Switch to Host View',
      switchToSchool: 'Switch to School View',
      backToAdmin: 'Return to Admin Panel ✕',
    },
    resultsWidget: {
      title: '2026 Erasmus+ Grant Results',
      subtitle: 'National Agency KA121 & KA122 awarded and reserve project analytics table',
      badge: 'Official List',
      close: 'Close',
      searchPlaceholder: 'Institution name, city or project code...',
      allCities: 'All Cities',
      allStatuses: 'All Results (Awarded & Reserve)',
      acceptedList: 'Awarded Only',
      reserveList: 'Reserve Only',
      grantRangeAll: 'All Amounts',
      colRank: 'Rank',
      colSchool: 'Institution Details',
      colCity: 'City',
      colGrant: 'Awarded Grant (EUR)',
      colStatus: 'Status',
      colProject: 'Project Code',
      kpiFiltered: 'Filtered Institutions',
      kpiTotalGrant: 'Total Grant Volume',
      kpiAvgGrant: 'Average Project Grant',
      kpiDistribution: 'Distribution Status',
      institutionsCount: 'institutions',
      acceptedCountLabel: 'Awarded',
      backupCountLabel: 'Reserve',
      tabKa121: 'KA121 Accreditation',
      tabKa122: 'KA122 Short-term',
      filtersBtn: 'Filters',
      clearBtn: 'Clear',
      cityLabel: 'City',
      statusLabel: 'Application Status',
      grantRangeLabel: 'Grant Amount Range',
      sortLabel: 'Sort Criteria',
      sortDefault: 'Default (Official Order)',
      sortGrantDesc: 'Grant Amount (Highest)',
      sortGrantAsc: 'Grant Amount (Lowest)',
      sortNameAsc: 'Institution Name (A-Z)',
      sortNameDesc: 'Institution Name (Z-A)',
      sortCityAsc: 'City (A-Z)',
      sortCityDesc: 'City (Z-A)',
      sortProjectAsc: 'Project Code (A-Z)',
      sortProjectDesc: 'Project Code (Z-A)',
      noResultsTitle: 'No Matching Results Found',
      noResultsDesc: 'You can try a different city, grant range, keyword, or reset active filters.',
      resetFilters: 'Reset Filters',
      totalRecords: 'Total',
      recordsOf: 'records,',
      showingRange: 'showing',
      showingZero: '0 showing',
      perPage: 'Per Page:',
      all: 'All',
      prevPage: 'Previous Page',
      nextPage: 'Next Page',
    },
    guestBanner: {
      badge: 'Erasmus+ Vocational Education and Training Mobility Platform',
      title: 'Welcome to ErasmusMobility.com!',
      desc: 'Plan your vocational education (VET) mobilities, perform ESCO competence gap analysis, and match with hosting organisations verified by ErasmusMobility.com. Test all tools live without signing in or create a free account.',
      badge1: 'Supports KA121-VET and KA122-VET Planning',
      badge2: 'Live Simulation Without Login',
      badge3: 'ESCO & ISCED-F Taxonomy',
      badge4: '15-Criteria Organisation Matching',
      btnTour: 'Platform User Guide & Manual',
      btnDemo: 'Try with Demo Data',
      btnRegister: 'Create Free Account',
      dismiss: 'Dismiss',
    },
    inquiry: {
      sendInquiryBtn: 'Send Mobility Inquiry',
      inquirySentBadge: 'Inquiry Sent (Pending)',
      modalTitle: 'Send Mobility Inquiry to Host',
      modalSubtitle: 'Initiate direct institutional communication with the hosting enterprise for VET mobility.',
      senderOrgTitle: 'Sending Organisation / Beneficiary Organisation',
      targetHostTitle: 'Target Host Enterprise (Partner)',
      mobilityDetailsTitle: 'Requested Mobility Parameters',
      fieldLabel: 'VET Field & Sector',
      participantsLabel: 'Learner Count',
      durationLabel: 'Internship Duration',
      datesLabel: 'Target Date Window',
      logisticsLabel: 'Requested Logistics Services',
      notesLabel: 'Institutional Note / Special Requests',
      notesPlaceholder: 'Briefly outline expected student tasks, workshop requirements, and internship objectives...',
      cancelBtn: 'Cancel',
      submitBtn: 'Submit Inquiry to Host',
      successTitle: 'Mobility Inquiry Successfully Sent!',
      successMessage: 'Your inquiry has been delivered to the host organisation dashboard and a notification was sent to their contact person.',
      closeBtn: 'Close',
      hostSectionTitle: 'Incoming Mobility Inquiries',
      hostSectionSubtitle: 'Vocational internship and job-shadowing placement requests submitted by partner schools.',
      tabAll: 'All Inquiries',
      tabPending: 'Under Review',
      tabAccepted: 'Accepted (LoI Issued)',
      tabDeclined: 'Declined / Unavailable',
      acceptBtn: 'Issue Letter of Intent (LoI)',
      reviseBtn: 'Request Date/Capacity Revision',
      declineBtn: 'Decline / Unavailable',
      undoBtn: 'Revert Decision / Undo',
      editReplyBtn: 'Edit Reply Note',
      viewDetailsBtn: '👁️ View School Profile',
      replyModalTitle: 'Send Host Decision & Official Reply',
      replyModalSubtitle: 'Formulate your formal institutional reply and placement decision for the sending school.',
      replyModalDecisionLabel: 'Decision Type:',
      replyModalNoteLabel: 'Official Response Note to School *',
      replyModalPlaceholder: 'Enter your acceptance details, revision request, or decline reason here...',
      replyModalTemplatesLabel: 'Quick Response Templates (Click to apply):',
      replyModalSaveBtn: 'Save Decision & Send to School',
      templateAccept1: 'Letter of Intent (LoI) approved. Placement capacity confirmed for the requested period.',
      templateAccept2: 'Our enterprise is pleased to provide vocational workshop mentoring and practical placement.',
      templateRevise1: 'Date adjustment requested due to high workshop volume. Suggest shifting by 1 week.',
      templateRevise2: 'Due to current mentor capacity, we propose adjusting the learner group size to a maximum of 4.',
      templateDecline1: 'Unfortunately, our workshop capacity is fully booked during the requested dates.',
      templateDecline2: 'We are unable to provide mentor support for this specific occupational profile during this term.',
      undoSuccessMsg: 'Decision reverted. Inquiry returned to pending review.',
      statusPending: 'Under Review',
      statusAccepted: 'Pre-accepted / Letter of Intent Ready',
      statusRevised: 'Revision Requested',
      statusDeclined: 'Declined / Unavailable',
      mockBadge: 'Simulation / Mock School',
      emptyInquiriesMsg: 'No incoming mobility inquiries found in this view.',
      step1Title: 'Mobility Type, Dates & Participants',
      step1Subtitle: 'VET field, learner/staff headcount, and schedule window',
      step2Title: 'Logistics Preferences & Contact',
      step2Subtitle: 'Accommodation, meals, transport, and coordinator info',
      nextStepBtn: 'Next: Logistics & Contact',
      prevStepBtn: 'Back: Dates & Participants',
      stepBadge: 'Step',
      roadmapTitle: 'Next Steps & Process Roadmap',
      roadmapSubtitle: 'Your inquiry has been successfully delivered. The process will proceed through these 3 formal phases:',
      phase1Title: 'Phase 1: Host Review & Capacity Verification',
      phase1Duration: '48-72 Hours',
      phase1Desc: 'The host organisation reviews your vocational field, participant count, and schedule compatibility with their workshop mentors.',
      phase2Title: 'Phase 2: Offer, Revision or Direct Approval',
      phase2Duration: '3-5 Business Days',
      phase2Desc: 'The host approves placement capacity or proposes adjustments to dates/headcount. Status changes update instantly on your dashboard.',
      phase3Title: 'Phase 3: Formal Letter of Intent (LoI) & Dossier Integration',
      phase3Duration: 'Post-Approval',
      phase3Desc: 'A signed/stamped Letter of Intent (LoI) is generated for the approved placement and integrated directly into your Erasmus+ application dossier.',
      trackInDashboardBtn: '📊 Track in School Dashboard',
      inquiryIdLabel: 'Inquiry Reference ID',
      targetHostLabel: 'Target Host Enterprise',
      summaryLearners: 'Participants',
      summaryDuration: 'Duration',
      summaryDates: 'Date Window',
      summaryLogistics: 'Logistics',
      validationFillRequired: 'Please specify the vocational field and a valid date range.',
      reqInclusionLabel: 'Inclusion & Accessibility Support',
    },
    sentInquiries: {
      cardTitle: 'My Mobility Requests and Their Status',
      cardBadge: 'Sent Inquiries Pool',
      cardSubtitle: 'Live tracking of your vocational internship and job-shadowing requests sent to European host enterprises.',
      tabAll: 'All My Inquiries',
      tabPending: 'Under Review',
      tabAccepted: 'Pre-accepted / Letter of Intent Ready',
      tabRevised: 'Revision Requested',
      tabDeclined: 'Declined / Unavailable',
      viewLoIBtn: '📄 View Acceptance Letter (LoI) & Print',
      withdrawBtn: 'Withdraw / Cancel Inquiry',
      withdrawConfirmMsg: 'Your inquiry has been successfully withdrawn.',
      findAlternativeBtn: '🔍 Find Alternative Host',
      editAndResubmitBtn: 'Edit & Resubmit',
      revisionModalTitle: 'Respond to Revision & Resubmit',
      revisionModalSubtitle: 'Update dates, participant count or logistics according to host suggestions and resubmit your inquiry.',
      resubmitSuccessMsg: 'Your inquiry was updated and resubmitted to the host.',
      emptyTitle: 'No Mobility Inquiries Sent Yet',
      emptyDesc: 'Select a suitable European host organisation in Stage 3 Matching Engine and click "Send Mobility Inquiry" to get started.',
      emptyCtaBtn: '🚀 Launch Host Matching',
      viewSentInquiriesBtn: '📬 View My Sent Inquiries',
      demoSwitchNotice: 'Simulation / Demo Mode:',
      demoSwitchBtn: '🧪 View from Host Perspective',
      sentDateLabel: 'Sent Date:',
      targetHostLabel: 'Target Host Organisation:',
      logisticsLabel: 'Requested Logistics:',
      schoolNoteLabel: 'Your Institutional Note:',
      hostResponseLabel: 'Official Host Reply:',
      loiModalTitle: 'Erasmus+ VET Letter of Intent (Sample Draft)',
      loiModalSubtitle: 'Preliminary confirmation template and reference draft issued by the host enterprise.',
    },
    guestOnboarding: {
      modalTitle: 'ErasmusMobility • Quick Start Guide',
      stepIndicator: 'Stage',
      btnNext: 'Next Stage',
      btnPrev: 'Previous',
      btnComplete: 'Complete Tour',
      btnSkip: 'Skip & Close',
      dontShowAgain: 'Do not show automatically again',
      howItWorksBtn: 'User Guide',
      guestNoticeBadge: 'Guest Mode',
      guestNoticeTitle: 'Save Your Institutional Profile',
      guestNoticeDesc: 'You can fill out the form and test your readiness score without logging in. Sign in for free to permanently save your records and export planning reports.',
      guestNoticeBtn: 'Sign In / Sign Up',
      step1Tag: 'Platform Overview',
      step1Title: 'Next-Generation Digital Infrastructure for Erasmus+ VET',
      step1Desc: 'ErasmusMobility is a comprehensive planning and recommendation tool digitizing KA121 accreditation and KA122 short-term mobility workflows between vocational schools and European host organisations.',
      step1Point1Title: 'Official OID & Accreditation Compliance',
      step1Point1Desc: 'Organisation ID (OID) verification and institutional readiness scoring compliant with National Agency standards.',
      step1Point2Title: 'ESCO & ISCED-F Competence Analysis',
      step1Point2Desc: 'Live skill gap detection across 12 priority ESCO profiles (encompassing 27 national VET fields) powered by the European Skills Taxonomy.',
      step1Point3Title: 'Verified Matching Across 33 Erasmus+ Programme Countries',
      step1Point3Desc: 'Direct contact with internship and job shadowing providers vetted through a 15-point institutional verification framework.',
      step2Tag: 'Your Institutional Role',
      step2Title: 'Which Role Fits Your Organisation?',
      step2Desc: 'The system offers dedicated workflows for both sending vocational schools and European host organisations.',
      roleSchoolTitle: 'School / Sending Organisation',
      roleSchoolSubtitle: 'VET Schools, Directorates & Institutes',
      roleSchoolDesc: 'Advanced planning tools for institutions sending learners and staff to Europe for traineeships and courses.',
      roleSchoolPoint1: 'Live readiness scoring (0% to 100%)',
      roleSchoolPoint2: 'Automated learning outcomes and quality checks',
      roleSchoolPoint3: 'Internal planning and recommendation report export',
      roleHostTitle: 'European Host Organisation',
      roleHostSubtitle: 'Enterprises, VET Centres & Consortia',
      roleHostDesc: 'Organisations providing traineeships and job shadowing opportunities for vocational learners and staff.',
      roleHostPoint1: 'Term-based trainee and capacity quota management',
      roleHostPoint2: 'Verified Partner badge via 15-point KYC audit',
      roleHostPoint3: 'Top visibility in accredited school search results',
      step3Tag: '5-Stage Workflow',
      step3Title: 'Smart Erasmus+ Planning & Recommendation Tool',
      step3Desc: 'Follow the streamlined 5-stage pipeline to prepare your mobility application in minutes.',
      stage1Name: '1. Institution & Profile',
      stage1Desc: 'Define school OID, Erasmus Plan targets, learners, and accompanying staff.',
      stage2Name: '2. ESCO & Skill Gap',
      stage2Desc: 'Select field, ISCED-F code, and run 5-core competence diagnostics.',
      stage3Name: '3. Hosting Organisation Matching and Project Path',
      stage3Desc: '8-factor KA120/KA121/KA122 recommendation framework and verified host matching.',
      stage4Name: '4. Outcomes & Quality',
      stage4Desc: 'Bloom-aligned technical and transversal learning outcomes with OHS checklist.',
      stage5Name: '5. Planning Report',
      stage5Desc: 'Comprehensive internal planning and mobility recommendation report.',
      step4Tag: 'Ready to Start',
      step4Title: 'Experience the Platform Live',
      step4Desc: 'Test all features right away with rich demo data or create a free account to register your institution.',
      freeBenefitTitle: 'What Do You Get with a Free Account?',
      freeBenefitDesc: 'Cloud synchronization, verified OID profile, unlimited PDF/JSON report exports, and verified host applications.',
      btnDemoStart: 'Start with Demo Data',
      btnDemoStartSub: 'See the full 5-stage pipeline live in 1 click',
      btnSignUp: 'Create Free Account',
      btnSignUpSub: 'Get started in under 1 minute',
      btnSignIn: 'Already have an account? Sign In',
      noticeNoCard: 'No credit card required • All core Erasmus+ VET tools are free',
    },
    chatbot: {
      title: 'Erasmus Mobility',
      badge: 'AI Assistant',
      status: 'VET & Project Advisor',
      welcomeMsg: 'Hello! I am the Erasmus Mobility Assistant. I can assist you with Erasmus+ VET traineeship mobilities, KA122/KA121 grant applications, participant selection criteria, and European host partner matching. How can I help you today?',
      resetTooltip: 'Reset Chat',
      closeTooltip: 'Close Window',
      resetMsg: 'Chat has been reset. Feel free to ask any question regarding the Erasmus Mobility platform, KA122/KA121 grant applications, or vocational traineeship workflows!',
      suggestedLabel: 'Suggested Questions:',
      quick1: 'What is a KA122 project and who is eligible?',
      quick2: 'How should participant selection criteria be defined?',
      quick3: 'How to find a European host partner for traineeships?',
      quick4: 'What is the Green Travel grant top-up?',
      inputPlaceholder: 'Ask about Erasmus+, mobilities or applications...',
      sendTooltip: 'Send',
      thinking: 'Erasmus Mobility is thinking...',
      errorMsg: 'A connection issue occurred. I am here to assist with the Erasmus Mobility platform and your application procedures, please try again.',
      triggerSubtitle: 'How can I help you?',
      triggerDismissTooltip: 'Hide Chat Bubble',
      reopenBtn: 'Erasmus Assistant',
      reopenTooltip: 'Show Erasmus Mobility Assistant',
      closeLink: 'Close',
      version: 'Erasmus Mobility AI v1.0',
    },
    applicationDraft: {
      sectionContextKa121: '1. Context Information',
      sectionActivitiesKa121: '2. Activities & Logistics',
      sectionDeclarationsKa121: '3. Declarations & Consents',
      sectionAiQuestionsKa121: '4. Official Questions & Answers',
      sectionContextKa122: '1. Context',
      sectionOrgProfileKa122: '2. Organisation Profile',
      sectionNeedsObjectivesKa122: '3. Needs & Objectives',
      sectionActivitiesKa122: '4. Activities & Logistics',
      sectionQualityTeamKa122: '5. Quality & Team',
      sectionDeclarationsKa122: '6. Declarations & Consents',
      sectionAiQuestionsKa122: '7. Official Questions & Answers',
      btnLoadPreset: 'Load Demo Preset',
      btnSyncPipeline: 'Sync from Pipeline',
      btnResetDraft: 'Reset Draft',
      btnUploadKa120: 'Upload KA120 PDF',
      uploadPdfOnly: 'Please upload a valid PDF file.',
      uploadSizeLimit: 'File size cannot exceed 8 MB. Please select a smaller file.',
      uploadParseError: 'KA120 VET form could not be parsed. Please upload an official Erasmus+ KA120 VET accreditation application document.',
      uploadReadError: 'File could not be read. Please try again.',
      resetConfirm: 'Are you sure you want to reset this application draft?',
      resetToast: 'Application draft reset',
      syncSuccessToast: 'Pipeline data synchronized into draft',
      templateLoadedToast: 'form template loaded',
      completionRate: 'Completion Rate',
      requiredFields: 'Required Fields',
    },
    sectors: {
      all: 'All Sectors',
      vetShort: 'VET',
      vetLabel: 'Vocational Education & Training (VET)',
      vetDesc: 'Vocational high schools, apprenticeship centres, and enterprise traineeships',
      schShort: 'SCH',
      schLabel: 'School Education (SCH)',
      schDesc: 'Primary and secondary school pupil and teacher mobilities',
      aduShort: 'ADU',
      aduLabel: 'Adult Education (ADU)',
      aduDesc: 'Public lifelong learning centres, adult educators, and EPALE networks',
      youShort: 'YOU',
      youLabel: 'Youth (YOU)',
      youDesc: 'Youth exchanges, youth workers, democratic participation, and Youthpass',
      hedShort: 'HED',
      hedLabel: 'Higher Education (HED)',
      hedDesc: 'ECHE-holding universities, European enterprise traineeships, and OLA workflow',
    },
    actions: {
      ka121Vet: 'KA121-VET Accredited VET Mobility',
      ka122Vet: 'KA122-VET Short-Term VET Mobility',
      ka121Sch: 'KA121-SCH Accredited School Education',
      ka122Sch: 'KA122-SCH Short-Term School Education',
      ka121Adu: 'KA121-ADU Accredited Adult Education',
      ka122Adu: 'KA122-ADU Short-Term Adult Education',
      ka151You: 'KA151-YOU Accredited Youth Organisation',
      ka152You: 'KA152-YOU Youth Exchanges (Ages 13–30)',
      ka153You: 'KA153-YOU Mobility of Youth Workers',
      ka154You: 'KA154-YOU Youth Participation Activities',
      ka131Hed: 'KA131-HED Higher Education Traineeships',
    },
    roles: {
      sending: 'Sending Organisation',
      hosting: 'Hosting Organisation',
      partner: 'Project Partner',
      dualRole: 'Dual Role (Sending + Hosting)',
      coordinator: 'Consortium Coordinator',
      switchRoleCta: 'Switch Active Role',
      sectorAccreditationTitle: 'Sector Accreditations & ECHE',
      dualRoleHint: 'Send learners/staff and host incoming European participants from a single institutional account.',
    },
    directions: {
      trToEu: 'TR → Europe',
      euToTr: 'Europe → TR',
      euToEu: 'Europe ↔ Europe',
      national: 'National (Single Country)',
    },
    partnerSearch: {
      pageTitle: 'Partner Search Network',
      pageSubtitle: 'Connect with verified international coordinators, hosts, and project partners for KA121–KA220 calls.',
      createListingBtn: 'Create Partner Search Listing',
      applyMandateBtn: 'Submit Partnership Application',
      manageApplicationsBtn: 'Manage Incoming Applications',
      filterSector: 'Erasmus+ Sector',
      filterAction: 'Action Code',
      filterCountry: 'Target Country',
      filterRole: 'Poster Role',
      filterCallRound: 'Call Round',
      filterLanguage: 'Working Language',
      deadlineLabel: 'Deadline',
      emptyTitle: 'No partner search listings match your active filters',
      emptyDesc: 'Publish the first call or post an open request to the Demand Pool in one click.',
    },
    demandPool: {
      pageTitle: 'Open Demand Pool',
      pageSubtitle: 'Review open mobility requests without an immediate host match and send verified hosting offers.',
      zeroResultTitle: 'No direct match yet? Post to the Open Demand Pool',
      zeroResultDesc: 'Convert your current search filters into an open request so eligible European hosts can send offers directly.',
      createDemandBtn: 'Post to Demand Pool',
      trackingCodeLabel: 'Tracking Code',
      sendOfferBtn: 'Send Hosting Offer',
      acceptOfferBtn: 'Accept Offer',
      rejectOfferBtn: 'Decline',
      statusOpen: 'Open Demand',
      statusMatched: 'Matched',
      statusClosed: 'Closed',
      autoInquiryNotice: 'Accepting an offer automatically creates a standard Mobility Inquiry with the host.',
    },
    decisionEngine: {
      statusEligible: 'Eligible per Programme Guide',
      statusWarnings: 'Eligible with Advisories',
      statusBlocked: 'Rule Violation — Action Required',
      oneClickFixLabel: 'Fix / Switch in One Click',
      requiredDocsTitle: 'Required Official Documents Checklist',
      mandatoryBadge: 'Mandatory',
      conditionalBadge: 'Conditional',
      stagePreApplication: 'Pre-Application',
      stagePreMobility: 'Pre-Mobility',
      stageDuringMobility: 'During Mobility',
      stagePostMobility: 'Post-Mobility',
      openLibraryCta: 'Open in Document Library',
    },
    libraryProgrammes: {
      tabLabel: 'Other Programmes (Info)',
      informationalOnlyBadge: 'Informational Guide Only',
      section1Overview: '1. What Is This Programme?',
      section2Eligibility: '2. Who Can Apply?',
      section3RulesDurations: '3. Key Rules, Durations & Funding',
      section4ExclusionReason: '4. Why Is This Outside Direct Platform Matching?',
      section5Alternative: '5. Supported Platform Alternative',
      section6OfficialLinks: '6. Official Sources & Links',
      backToLibrary: 'Back to Library',
      readGuideCta: 'Read Informational Guide',
    },
    ka131Hed: {
      tabTitle: 'University Traineeships (KA131-HED)',
      echeLabel: 'ECHE Charter Number',
      erasmusCodeLabel: 'Erasmus Code',
      consortiumLabel: 'KA130-HED Consortium Accreditation',
      modeSmp: 'Long-Term Traineeship (SMP — 2–12 Months)',
      modeShortDoctoral: 'Short-Term Doctoral (5–30 Days)',
      modeBlendedBip: 'Blended Mobility (BIP — 5–30 Days + Virtual)',
      olaTitle: 'Online Learning Agreement for Traineeships (OLA)',
      olaBefore: 'Before the Mobility',
      olaDuring: 'During the Mobility',
      olaAfter: 'After the Mobility',
    },
    ka154You: {
      sectionTitle: 'KA154-YOU Youth Participation Activities',
      scopeNational: 'National (Single Country — No Foreign Host Required)',
      scopeInternational: 'International (Min 2 Participating Countries)',
      decisionMakersLabel: 'Target Decision-Maker Institutions',
      physicalMobilityToggle: 'Physical Youth Participation Events',
      monthlyManagementLabel: 'Monthly Project Management (500 EUR/Mo)',
      coachingSupportLabel: 'Coaching Support (241 EUR/Day, Max 12 Days)',
      ceilingNotice: 'KA154-YOU projects are subject to a 60,000 EUR maximum grant cap.',
    },
  },
};

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('tr');

  useEffect(() => {
    const saved =
      localStorage.getItem('em_locale') || localStorage.getItem('cappinno_locale');
    const activeLocale: Locale = saved === 'tr' || saved === 'en' ? saved : 'tr';
    if (saved === 'tr' || saved === 'en') {
      setLocaleState(saved);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = activeLocale;
      document.documentElement.setAttribute('dir', 'ltr');
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('em_locale', newLocale);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = newLocale;
      document.documentElement.setAttribute('dir', 'ltr');
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t: TRANSLATIONS[locale],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}
