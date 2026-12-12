'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useUser, SignInButton } from '@clerk/nextjs';
import AppHeader from '../../../components/layout/AppHeader';
import AppFooter from '../../../components/layout/AppFooter';

import ContextSection from '../../../components/application-draft/sections/ContextSection';
import OrgProfileSection from '../../../components/application-draft/sections/OrgProfileSection';
import NeedsObjectivesSection from '../../../components/application-draft/sections/NeedsObjectivesSection';
import ActivityDetailsSection from '../../../components/application-draft/sections/ActivityDetailsSection';
import QualityTeamSection from '../../../components/application-draft/sections/QualityTeamSection';
import DeclarationsSection from '../../../components/application-draft/sections/DeclarationsSection';
import AiOfficialQuestionsSection from '../../../components/application-draft/sections/AiOfficialQuestionsSection';
import Ka122SchOrgProfileSection from '../../../components/application-draft/sections/Ka122SchOrgProfileSection';
import Ka122SchNeedsPedagogySection from '../../../components/application-draft/sections/Ka122SchNeedsPedagogySection';
import Ka122SchActivitiesSection from '../../../components/application-draft/sections/Ka122SchActivitiesSection';
import Ka122AduOrgProfileSection from '../../../components/application-draft/sections/Ka122AduOrgProfileSection';
import Ka122AduNeedsDisseminationSection from '../../../components/application-draft/sections/Ka122AduNeedsDisseminationSection';
import Ka122AduActivitiesSection from '../../../components/application-draft/sections/Ka122AduActivitiesSection';
import Ka151YouAccreditationSection from '../../../components/application-draft/sections/Ka151YouAccreditationSection';
import Ka151YouYouthpassSection from '../../../components/application-draft/sections/Ka151YouYouthpassSection';
import Ka152YouGroupsAndRulesSection from '../../../components/application-draft/sections/Ka152YouGroupsAndRulesSection';
import Ka152YouApvAndProgrammeSection from '../../../components/application-draft/sections/Ka152YouApvAndProgrammeSection';
import Ka153YouActivityAndQualitySection from '../../../components/application-draft/sections/Ka153YouActivityAndQualitySection';
import Ka154YouParticipationSection from '../../../components/application-draft/sections/Ka154YouParticipationSection';
import DraftSummaryCard from '../../../components/application-draft/DraftSummaryCard';
import DecisionEngineCard from '../../../components/gateway/DecisionEngineCard';
import Ka120ImportPreviewModal from '../../../components/application-draft/Ka120ImportPreviewModal';
import type {
  AccreditationStatus,
  EligibilityRecommendedAction,
} from '@mobility-nexus/types';
import {
  buildEligibilityInputFromDraft,
  evaluateEligibility,
} from '../../../lib/eligibility-decision-engine';

import { useAppStore } from '../../../lib/store';
import {
  ADU_PRIORITY_TOPIC_OPTIONS,
  ADULT_EDUCATION_ORG_TYPES,
  DEFAULT_KA122_ADU_DISSEMINATION,
  DEFAULT_KA122_ADU_LEARNER_INCLUSION,
  DEFAULT_KA122_ADU_ORG_PROFILE,
  DEFAULT_KA122_SCH_ORG_PROFILE,
  DEFAULT_KA122_SCH_PUPIL_SAFETY,
  DEFAULT_KA151_YOU_PLAN,
  DEFAULT_KA151_YOU_YOUTHPASS,
  DEFAULT_KA152_YOU_PLAN,
  DEFAULT_KA153_YOU_PLAN,
  DEFAULT_KA154_YOU_PLAN,
  DraftSectorCode,
  FormType,
  KA152_PROGRAMME_SESSION_TYPES,
  KA153_ACTIVITY_FORMATS,
  KA154_EVENT_FORMAT_OPTIONS,
  Ka120ExtractedData,
  Ka122AduActivityItem,
  Ka122AduDisseminationCriteria,
  Ka122AduOrgProfile,
  Ka122AduPedagogicalPlan,
  Ka122SchActivityItem,
  Ka122SchOrgProfile,
  Ka122SchPedagogicalPlan,
  Ka151YouAccreditationPlan,
  Ka151YouOrganisationRole,
  Ka151YouYouthpassPlan,
  Ka152YouProjectPlan,
  Ka153YouProjectPlan,
  Ka154YouProjectPlan,
  OFFICIAL_ADU_ACTIVITIES,
  OFFICIAL_SCH_ACTIVITIES,
  PRIORITY_TOPIC_OPTIONS,
  SCH_PRIORITY_TOPIC_OPTIONS,
  SCHOOL_EDUCATION_LEVELS,
  SECTOR_ACTIVITY_OPTIONS,
  YOUTHPASS_KEY_COMPETENCES,
  calculateDraftCompletion,
  calculateKa152BudgetSummary,
  calculateKa154BudgetSummary,
  isAduLearnerActivity,
  isSchPupilActivity,
  syncKa151AccreditationFromProfile,
} from '../../../lib/application-draft-schema';
import { resolveNarrativeQuestions } from '../../../lib/draft-narrative-prompt';
import { DRAFT_DEMO_PRESETS } from '../../../lib/application-draft-demo-presets';
import { useTranslation } from '../../../lib/i18n';

export default function ApplicationDraftPage() {
  const { t, locale } = useTranslation();
  const store = useAppStore();
  const { isSignedIn } = useUser();

  const [activeSection, setActiveSection] = useState<string>('context');
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // KA120 VET PDF upload & preview state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isKa120ModalOpen, setIsKa120ModalOpen] = useState(false);
  const [extractedKa120Data, setExtractedKa120Data] = useState<Ka120ExtractedData | null>(null);
  const [isUploadingKa120, setIsUploadingKa120] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  // Dynamic Page Title
  useEffect(() => {
    document.title =
      locale === 'tr'
        ? 'Başvuru Taslağı Asistanı | ErasmusMobility'
        : 'Application Draft Assistant | ErasmusMobility';
  }, [locale]);

  // Sync with store on mount
  useEffect(() => {
    setMounted(true);
    store.initFromStorage();
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlType = urlParams.get('type') as FormType | null;
      const urlSector = urlParams.get('sector')?.toUpperCase();
      if (urlType === 'KA154') {
        activateKa154YouState();
      } else if (urlType === 'KA153') {
        activateKa153YouState();
      } else if (urlType === 'KA152') {
        activateKa152YouState();
      } else if (urlType === 'KA151' || urlSector === 'YOU') {
        activateKa151YouState();
      } else if (urlType === 'KA121' || urlType === 'KA122') {
        if (store.applicationDraft.formType !== urlType) {
          store.syncPipelineToDraft(urlType);
        }
      }
      if (
        urlSector === 'SCH' &&
        urlType !== 'KA121' &&
        urlType !== 'KA151' &&
        urlType !== 'KA152' &&
        urlType !== 'KA153' &&
        urlType !== 'KA154'
      ) {
        activateSchSectorState();
      } else if (
        urlSector === 'ADU' &&
        urlType !== 'KA121' &&
        urlType !== 'KA151' &&
        urlType !== 'KA152' &&
        urlType !== 'KA153' &&
        urlType !== 'KA154'
      ) {
        activateAduSectorState();
      }
    }
    const activeSchoolName = store.currentOrg?.name || store.schoolProfile?.schoolName;
    if (activeSchoolName && !store.applicationDraft.context.applicantName) {
      store.syncPipelineToDraft();
    }
  }, []);

  const draft = store.applicationDraft;
  const formType = draft.formType;
  const isKa121 = formType === 'KA121';
  const isKa151 = formType === 'KA151';
  const isKa152 = formType === 'KA152';
  const isKa153 = formType === 'KA153';
  const isKa154 = formType === 'KA154';
  const sectorCode: DraftSectorCode =
    isKa151 || isKa152 || isKa153 || isKa154 ? 'YOU' : draft.context.sectorCode || 'VET';
  const isSch = !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && sectorCode === 'SCH';
  const isAdu = !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && sectorCode === 'ADU';

  const profileAccStatus: AccreditationStatus =
    store.currentOrg?.accreditationStatus ||
    (store.schoolProfile?.accredited === 'yes'
      ? 'YES'
      : store.schoolProfile?.accredited === 'no'
        ? 'NO'
        : 'UNKNOWN');

  const liveEligibility = evaluateEligibility(
    buildEligibilityInputFromDraft(draft, {
      sendingCountryCode: store.currentOrg?.countryCode || 'TR',
      orgCapabilities: store.currentOrg?.capabilities,
      profileAccreditationStatus: profileAccStatus,
      sectorAccreditations: store.currentOrg?.sectorAccreditations,
    }),
  );

  const handleApplyRecommendedAction = (rec: EligibilityRecommendedAction) => {
    if (rec.actionCode === 'KA154-YOU') {
      activateKa154YouState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA154-YOU formuna geçildi' : 'Switched to KA154-YOU');
      return;
    }
    if (rec.actionCode === 'KA153-YOU') {
      activateKa153YouState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA153-YOU formuna geçildi' : 'Switched to KA153-YOU');
      return;
    }
    if (rec.actionCode === 'KA152-YOU') {
      activateKa152YouState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA152-YOU formuna geçildi' : 'Switched to KA152-YOU');
      return;
    }
    if (rec.actionCode === 'KA151-YOU') {
      activateKa151YouState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA151-YOU formuna geçildi' : 'Switched to KA151-YOU');
      return;
    }
    if (rec.actionCode === 'KA122-SCH') {
      store.syncPipelineToDraft('KA122');
      activateSchSectorState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA122-SCH formuna geçildi' : 'Switched to KA122-SCH');
      return;
    }
    if (rec.actionCode === 'KA122-ADU') {
      store.syncPipelineToDraft('KA122');
      activateAduSectorState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA122-ADU formuna geçildi' : 'Switched to KA122-ADU');
      return;
    }
    if (rec.actionCode === 'KA122-VET') {
      store.syncPipelineToDraft('KA122');
      store.setApplicationDraft((prev) => ({
        ...prev,
        formType: 'KA122',
        context: {
          ...prev.context,
          formType: 'KA122',
          sectorCode: 'VET',
          actionCode: 'KA122-VET',
        },
      }));
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA122-VET formuna geçildi' : 'Switched to KA122-VET');
      return;
    }
    if (rec.actionCode.startsWith('KA121-')) {
      const targetSec = rec.sectorCode === 'SCH' || rec.sectorCode === 'ADU' ? rec.sectorCode : 'VET';
      store.syncPipelineToDraft('KA121');
      store.setApplicationDraft((prev) => ({
        ...prev,
        formType: 'KA121',
        context: {
          ...prev.context,
          formType: 'KA121',
          sectorCode: targetSec,
          actionCode: `KA121-${targetSec}` as 'KA121-VET' | 'KA121-SCH' | 'KA121-ADU',
        },
      }));
      setActiveSection('context');
      triggerToast(
        locale === 'tr'
          ? `${rec.actionCode} formuna geçildi`
          : `Switched to ${rec.actionCode}`,
      );
    }
  };

  const defaultSchActivities = (): Ka122SchActivityItem[] => [
    {
      id: 'sch-act-staff-course',
      activityType: 'STAFF_COURSES',
      participantCount: 2,
      durationDays: 7,
      targetCountry: 'IE',
      hostKnown: false,
      hostName: '',
      activityGoalSummary: '',
    },
    {
      id: 'sch-act-pupil-group',
      activityType: 'SCHOOL_GROUP_MOBILITY',
      participantCount: 6,
      durationDays: 7,
      targetCountry: 'ES',
      hostKnown: false,
      hostName: '',
      activityGoalSummary: '',
      pupilSafety: {
        ...DEFAULT_KA122_SCH_PUPIL_SAFETY,
        accompanyingTeachersCount: 2,
      },
    },
  ];

  const defaultSchPedagogicalPlan = (): Ka122SchPedagogicalPlan => ({
    selectedNeeds: ['sch-need-curriculum', 'sch-need-language'],
    selectedObjectives: ['sch-obj-curriculum', 'sch-obj-language'],
    curriculumIntegrationPlan: '',
    wholeSchoolDisseminationPlan: '',
  });

  const buildActivityDetailsFromSch = (
    activities: Ka122SchActivityItem[],
    prev: typeof draft.activityDetails,
  ) => {
    const primary = activities[0];
    const totalParticipants = activities.reduce((sum, a) => sum + (a.participantCount || 0), 0);
    const totalAccompanying = activities.reduce(
      (sum, a) => sum + (a.pupilSafety?.accompanyingTeachersCount || 0),
      0,
    );
    const uniqueCountries = Array.from(
      new Set(activities.map((a) => a.targetCountry).filter(Boolean)),
    );
    return {
      ...prev,
      activityType: primary?.activityType || 'SCHOOL_GROUP_MOBILITY',
      activityGoalSummary: primary?.activityGoalSummary || prev.activityGoalSummary,
      targetCountries: uniqueCountries.length > 0 ? uniqueCountries : prev.targetCountries,
      hostKnown: primary ? primary.hostKnown : prev.hostKnown,
      hostName: primary?.hostName ?? prev.hostName,
      hostCountry: primary?.targetCountry || prev.hostCountry,
      totalParticipants: totalParticipants || prev.totalParticipants,
      standardDurationDays: primary?.durationDays || prev.standardDurationDays,
      accompanyingRequired: totalAccompanying > 0,
      accompanyingCount: totalAccompanying,
      accompanyingDays: primary?.durationDays || prev.accompanyingDays,
    };
  };

  const activateSchSectorState = () => {
    store.setApplicationDraft((prev) => {
      const nextActivities =
        prev.schActivities && prev.schActivities.length > 0
          ? prev.schActivities
          : defaultSchActivities();
      const firstPupilSafety =
        nextActivities.find((a) => isSchPupilActivity(a.activityType) && a.pupilSafety)?.pupilSafety ||
        prev.schPupilSafety || { ...DEFAULT_KA122_SCH_PUPIL_SAFETY, accompanyingTeachersCount: 2 };
      const usesOnlyDefaultVetTopic =
        prev.qualityTeam.priorityTopics.length === 1 &&
        prev.qualityTeam.priorityTopics[0] === PRIORITY_TOPIC_OPTIONS[0];

      return {
        ...prev,
        formType: 'KA122',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA122',
          sectorCode: 'SCH',
          actionCode: 'KA122-SCH',
        },
        schOrgProfile: prev.schOrgProfile || { ...DEFAULT_KA122_SCH_ORG_PROFILE },
        schPedagogicalPlan: prev.schPedagogicalPlan || defaultSchPedagogicalPlan(),
        schActivities: nextActivities,
        schPupilSafety: firstPupilSafety,
        activityDetails: buildActivityDetailsFromSch(nextActivities, prev.activityDetails),
        qualityTeam: {
          ...prev.qualityTeam,
          priorityTopics: usesOnlyDefaultVetTopic
            ? [SCH_PRIORITY_TOPIC_OPTIONS[0]]
            : prev.qualityTeam.priorityTopics,
        },
      };
    });
  };

  const defaultAduActivities = (): Ka122AduActivityItem[] => [
    {
      id: 'adu-act-staff-course',
      activityType: 'STAFF_COURSES',
      participantCount: 2,
      durationDays: 7,
      targetCountry: 'FI',
      hostKnown: false,
      hostName: '',
      activityGoalSummary: '',
    },
    {
      id: 'adu-act-learner-group',
      activityType: 'ADULT_GROUP_MOBILITY',
      participantCount: 6,
      durationDays: 7,
      targetCountry: 'ES',
      hostKnown: false,
      hostName: '',
      activityGoalSummary: '',
      learnerInclusion: {
        ...DEFAULT_KA122_ADU_LEARNER_INCLUSION,
        accompanyingPersonsRequired: true,
        accompanyingPersonsCount: 1,
      },
    },
  ];

  const defaultAduPedagogicalPlan = (): Ka122AduPedagogicalPlan => ({
    selectedNeeds: ['adu-need-basic-skills', 'adu-need-digital'],
    selectedObjectives: ['adu-obj-inclusion', 'adu-obj-digital'],
    nonFormalCurriculumTransferPlan: '',
  });

  const buildActivityDetailsFromAdu = (
    activities: Ka122AduActivityItem[],
    prev: typeof draft.activityDetails,
  ) => {
    const primary = activities[0];
    const totalParticipants = activities.reduce((sum, a) => sum + (a.participantCount || 0), 0);
    const totalAccompanying = activities.reduce(
      (sum, a) => sum + (a.learnerInclusion?.accompanyingPersonsCount || 0),
      0,
    );
    const uniqueCountries = Array.from(
      new Set(activities.map((a) => a.targetCountry).filter(Boolean)),
    );
    return {
      ...prev,
      activityType: primary?.activityType || 'ADULT_GROUP_MOBILITY',
      activityGoalSummary: primary?.activityGoalSummary || prev.activityGoalSummary,
      targetCountries: uniqueCountries.length > 0 ? uniqueCountries : prev.targetCountries,
      hostKnown: primary ? primary.hostKnown : prev.hostKnown,
      hostName: primary?.hostName ?? prev.hostName,
      hostCountry: primary?.targetCountry || prev.hostCountry,
      totalParticipants: totalParticipants || prev.totalParticipants,
      standardDurationDays: primary?.durationDays || prev.standardDurationDays,
      accompanyingRequired: totalAccompanying > 0,
      accompanyingCount: totalAccompanying,
      accompanyingDays: primary?.durationDays || prev.accompanyingDays,
    };
  };

  const activateAduSectorState = () => {
    store.setApplicationDraft((prev) => {
      const nextActivities =
        prev.aduActivities && prev.aduActivities.length > 0
          ? prev.aduActivities
          : defaultAduActivities();
      const firstInclusion =
        nextActivities.find((a) => isAduLearnerActivity(a.activityType) && a.learnerInclusion)
          ?.learnerInclusion ||
        prev.aduLearnerInclusion || { ...DEFAULT_KA122_ADU_LEARNER_INCLUSION };
      const usesOnlyDefaultTopic =
        prev.qualityTeam.priorityTopics.length === 1 &&
        (prev.qualityTeam.priorityTopics[0] === PRIORITY_TOPIC_OPTIONS[0] ||
          prev.qualityTeam.priorityTopics[0] === SCH_PRIORITY_TOPIC_OPTIONS[0]);

      return {
        ...prev,
        formType: 'KA122',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA122',
          sectorCode: 'ADU',
          actionCode: 'KA122-ADU',
        },
        aduOrgProfile: prev.aduOrgProfile || { ...DEFAULT_KA122_ADU_ORG_PROFILE },
        aduPedagogicalPlan: prev.aduPedagogicalPlan || defaultAduPedagogicalPlan(),
        aduActivities: nextActivities,
        aduLearnerInclusion: firstInclusion,
        aduDissemination: prev.aduDissemination || { ...DEFAULT_KA122_ADU_DISSEMINATION },
        activityDetails: buildActivityDetailsFromAdu(nextActivities, prev.activityDetails),
        qualityTeam: {
          ...prev.qualityTeam,
          priorityTopics: usesOnlyDefaultTopic
            ? [ADU_PRIORITY_TOPIC_OPTIONS[0]]
            : prev.qualityTeam.priorityTopics,
        },
      };
    });
  };

  const activateKa151YouState = () => {
    store.setApplicationDraft((prev) => {
      const syncedPlan = syncKa151AccreditationFromProfile(
        store.currentOrg,
        store.currentHost,
        prev.ka151YouPlan || {
          ...DEFAULT_KA151_YOU_PLAN,
          accreditationCode: prev.context.accreditationCode || '',
        },
      );
      const nextYouthpass: Ka151YouYouthpassPlan = prev.ka151Youthpass || {
        ...DEFAULT_KA151_YOU_YOUTHPASS,
        competences: DEFAULT_KA151_YOU_YOUTHPASS.competences.map((c) => ({ ...c })),
      };
      return {
        ...prev,
        formType: 'KA151',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA151',
          sectorCode: 'YOU',
          actionCode: 'KA151-YOU',
          applicantName: store.currentOrg?.name || prev.context.applicantName,
          applicantOid: store.currentOrg?.oid || prev.context.applicantOid,
          applicantCity: store.currentOrg?.city || prev.context.applicantCity,
          accreditationCode: syncedPlan.accreditationCode || prev.context.accreditationCode || '',
          projectDurationMonths: prev.context.projectDurationMonths || 15,
        },
        ka151YouPlan: syncedPlan,
        ka151Youthpass: nextYouthpass,
      };
    });
  };

  const handleSyncKa151ToOrgProfile = (
    accreditationCode: string,
    validUntil: string,
    role: Ka151YouOrganisationRole,
  ) => {
    if (!store.currentOrg) {
      triggerToast(
        locale === 'tr'
          ? 'Önce Kurum Profili sayfasından kurum kaydınızı oluşturun.'
          : 'Please create an organisation profile first.',
      );
      return;
    }
    const existingSectors: string[] = Array.isArray(store.currentOrg.sectors)
      ? store.currentOrg.sectors
      : [];
    const nextSectors = existingSectors.includes('YOU')
      ? existingSectors
      : [...existingSectors, 'YOU'];
    const existingCaps: string[] = Array.isArray(store.currentOrg.capabilities)
      ? store.currentOrg.capabilities
      : [];
    const nextCapsSet = new Set(existingCaps);
    if (role === 'SENDING' || role === 'BOTH') nextCapsSet.add('SENDING');
    if (role === 'HOSTING' || role === 'BOTH') nextCapsSet.add('HOSTING');

    const updatedOrg = {
      ...store.currentOrg,
      sectors: nextSectors,
      capabilities: Array.from(nextCapsSet),
      sectorAccreditations: {
        ...(store.currentOrg.sectorAccreditations || {}),
        YOU: {
          status: 'YES' as const,
          accreditationCode,
          ...(validUntil ? { validUntil } : {}),
        },
      },
    };
    store.setCurrentOrg(updatedOrg, store.userRole || 'ORG_ADMIN');
    triggerToast(
      locale === 'tr'
        ? '✓ KA150-YOU akreditasyon bilgisi Kurum Profiline (YOU) senkronize edildi.'
        : '✓ KA150-YOU accreditation synced to Organisation Profile (YOU).',
    );
  };

  const activateKa152YouState = () => {
    store.setApplicationDraft((prev) => {
      const nextPlan: Ka152YouProjectPlan = prev.ka152YouPlan || {
        ...DEFAULT_KA152_YOU_PLAN,
        partnerGroups: DEFAULT_KA152_YOU_PLAN.partnerGroups.map((g) => ({ ...g })),
        apv: { ...DEFAULT_KA152_YOU_PLAN.apv },
        dailyProgramme: DEFAULT_KA152_YOU_PLAN.dailyProgramme.map((s) => ({ ...s })),
      };
      const nextYouthpass: Ka151YouYouthpassPlan = prev.ka151Youthpass || {
        ...DEFAULT_KA151_YOU_YOUTHPASS,
        competences: DEFAULT_KA151_YOU_YOUTHPASS.competences.map((c) => ({ ...c })),
      };
      return {
        ...prev,
        formType: 'KA152',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA152',
          sectorCode: 'YOU',
          actionCode: 'KA152-YOU',
          applicantName: store.currentOrg?.name || prev.context.applicantName,
          applicantOid: store.currentOrg?.oid || prev.context.applicantOid,
          applicantCity: store.currentOrg?.city || prev.context.applicantCity,
          projectDurationMonths: prev.context.projectDurationMonths || 12,
        },
        ka152YouPlan: nextPlan,
        ka151Youthpass: nextYouthpass,
      };
    });
  };

  const activateKa153YouState = () => {
    store.setApplicationDraft((prev) => {
      const nextPlan: Ka153YouProjectPlan = prev.ka153YouPlan || {
        ...DEFAULT_KA153_YOU_PLAN,
        partnerCountries: [...DEFAULT_KA153_YOU_PLAN.partnerCountries],
      };
      const nextYouthpass: Ka151YouYouthpassPlan = prev.ka151Youthpass || {
        ...DEFAULT_KA151_YOU_YOUTHPASS,
        competences: DEFAULT_KA151_YOU_YOUTHPASS.competences.map((c) => ({ ...c })),
      };
      return {
        ...prev,
        formType: 'KA153',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA153',
          sectorCode: 'YOU',
          actionCode: 'KA153-YOU',
          applicantName: store.currentOrg?.name || prev.context.applicantName,
          applicantOid: store.currentOrg?.oid || prev.context.applicantOid,
          applicantCity: store.currentOrg?.city || prev.context.applicantCity,
          projectDurationMonths: prev.context.projectDurationMonths || 12,
        },
        ka153YouPlan: nextPlan,
        ka151Youthpass: nextYouthpass,
      };
    });
  };

  const activateKa154YouState = () => {
    store.setApplicationDraft((prev) => {
      const nextPlan: Ka154YouProjectPlan = prev.ka154YouPlan || {
        ...DEFAULT_KA154_YOU_PLAN,
        targetDecisionMakers: [...DEFAULT_KA154_YOU_PLAN.targetDecisionMakers],
        partnerCountryCodes: [...DEFAULT_KA154_YOU_PLAN.partnerCountryCodes],
        timeline: DEFAULT_KA154_YOU_PLAN.timeline.map((m) => ({ ...m })),
      };
      const nextYouthpass: Ka151YouYouthpassPlan = prev.ka151Youthpass || {
        ...DEFAULT_KA151_YOU_YOUTHPASS,
        competences: DEFAULT_KA151_YOU_YOUTHPASS.competences.map((c) => ({ ...c })),
      };
      return {
        ...prev,
        formType: 'KA154',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA154',
          sectorCode: 'YOU',
          actionCode: 'KA154-YOU',
          applicantName: store.currentOrg?.name || prev.context.applicantName,
          applicantOid: store.currentOrg?.oid || prev.context.applicantOid,
          applicantCity: store.currentOrg?.city || prev.context.applicantCity,
          projectDurationMonths: nextPlan.projectDurationMonths || prev.context.projectDurationMonths || 12,
        },
        ka154YouPlan: nextPlan,
        ka151Youthpass: nextYouthpass,
      };
    });
  };

  const ad = t.applicationDraft;

  // Sections configuration based on formType
  const SECTIONS = isKa154
    ? [
      { id: 'context', label: locale === 'tr' ? '1. Kurum ve Proje Bağlamı' : '1. Organisation & Context', icon: '🏛️' },
      { id: 'ka154Participation', label: locale === 'tr' ? '2. KA154-YOU Kapsam, Karar Alıcı & Bütçe' : '2. KA154-YOU Scope, Dialogue & Budget', icon: '🗳️' },
      { id: 'ka151Youthpass', label: locale === 'tr' ? '3. Youthpass 8 Yetkinlik' : '3. Youthpass 8 Competences', icon: '🎓' },
      { id: 'qualityTeam', label: locale === 'tr' ? '4. Kalite Standartları ve Ekip' : '4. Quality Standards & Team', icon: '👥' },
      { id: 'declarations', label: locale === 'tr' ? '5. Resmi Beyanlar' : '5. Official Declarations', icon: '⚖️' },
      { id: 'aiQuestions', label: locale === 'tr' ? '6. Taslak Metin Asistanı' : '6. Draft Narrative Assistant', icon: '📝' },
    ]
    : isKa153
      ? [
        { id: 'context', label: locale === 'tr' ? '1. Kurum ve Proje Bağlamı' : '1. Organisation & Context', icon: '🏛️' },
        { id: 'ka153ActivityQuality', label: locale === 'tr' ? '2. KA153-YOU Format, Kalite & Ev Sahibi Eşleştirme' : '2. KA153-YOU Format, Quality & Matching', icon: '🧭' },
        { id: 'ka151Youthpass', label: locale === 'tr' ? '3. Youthpass 8 Yetkinlik' : '3. Youthpass 8 Competences', icon: '🎓' },
        { id: 'qualityTeam', label: locale === 'tr' ? '4. Kalite Standartları ve Ekip' : '4. Quality Standards & Team', icon: '👥' },
        { id: 'declarations', label: locale === 'tr' ? '5. Resmi Beyanlar' : '5. Official Declarations', icon: '⚖️' },
        { id: 'aiQuestions', label: locale === 'tr' ? '6. Taslak Metin Asistanı' : '6. Draft Narrative Assistant', icon: '📝' },
      ]
      : isKa152
        ? [
          { id: 'context', label: locale === 'tr' ? '1. Kurum ve Proje Bağlamı' : '1. Organisation & Context', icon: '🏛️' },
          { id: 'ka152Groups', label: locale === 'tr' ? '2. Ulusal Gruplar, 18+ Liderler & 5–21 Gün' : '2. Groups, 18+ Leaders & 5–21 Days', icon: '🧑‍🤝‍🧑' },
          { id: 'ka152ApvProgramme', label: locale === 'tr' ? '3. Opsiyonel APV, Bütçe & Günlük Program' : '3. Optional APV, Budget & Schedule', icon: '🗓️' },
          { id: 'ka151Youthpass', label: locale === 'tr' ? '4. Youthpass 8 Yetkinlik' : '4. Youthpass 8 Competences', icon: '🎓' },
          { id: 'qualityTeam', label: locale === 'tr' ? '5. Kalite Standartları ve Ekip' : '5. Quality Standards & Team', icon: '👥' },
          { id: 'declarations', label: locale === 'tr' ? '6. Resmi Beyanlar' : '6. Official Declarations', icon: '⚖️' },
          { id: 'aiQuestions', label: locale === 'tr' ? '7. Taslak Metin Asistanı' : '7. Draft Narrative Assistant', icon: '📝' },
        ]
        : isKa151
          ? [
            { id: 'context', label: locale === 'tr' ? '1. Kurum ve KA150-YOU Bağlamı' : '1. Organisation & KA150-YOU Context', icon: '🏛️' },
            { id: 'ka151YouPlan', label: locale === 'tr' ? '2. KA151-YOU Faaliyet, 13–30 Yaş & Kapsayıcılık' : '2. KA151-YOU Activities, 13–30 & Inclusion', icon: '🌍' },
            { id: 'ka151Youthpass', label: locale === 'tr' ? '3. Youthpass 8 Yetkinlik & Yaygın Eğitim' : '3. Youthpass 8 Competences & Non-Formal', icon: '🎓' },
            { id: 'qualityTeam', label: locale === 'tr' ? '4. Kalite Standartları ve Ekip' : '4. Quality Standards & Team', icon: '👥' },
            { id: 'declarations', label: locale === 'tr' ? '5. Resmi Beyanlar' : '5. Official Declarations', icon: '⚖️' },
            { id: 'aiQuestions', label: locale === 'tr' ? '6. Taslak Metin Asistanı' : '6. Draft Narrative Assistant', icon: '📝' },
          ]
          : isKa121
            ? [
              { id: 'context', label: ad.sectionContextKa121, icon: '🏛️' },
              { id: 'activityDetails', label: ad.sectionActivitiesKa121, icon: '✈️' },
              { id: 'declarations', label: ad.sectionDeclarationsKa121, icon: '⚖️' },
              { id: 'aiQuestions', label: ad.sectionAiQuestionsKa121, icon: '📝' },
            ]
            : [
              { id: 'context', label: ad.sectionContextKa122, icon: '🏛️' },
              { id: 'orgProfile', label: ad.sectionOrgProfileKa122, icon: '🏢' },
              { id: 'needsObjectives', label: ad.sectionNeedsObjectivesKa122, icon: '🎯' },
              { id: 'activityDetails', label: ad.sectionActivitiesKa122, icon: '✈️' },
              { id: 'qualityTeam', label: ad.sectionQualityTeamKa122, icon: '👥' },
              { id: 'declarations', label: ad.sectionDeclarationsKa122, icon: '⚖️' },
              { id: 'aiQuestions', label: ad.sectionAiQuestionsKa122, icon: '📝' },
            ];

  const currentSectionIndex = SECTIONS.findIndex((s) => s.id === activeSection);

  const handleFormTypeChange = (newType: FormType, nextSector?: DraftSectorCode) => {
    if (newType === formType && (!nextSector || nextSector === sectorCode)) return;

    if (newType === 'KA154') {
      activateKa154YouState();
      setActiveSection('context');
      triggerToast(
        locale === 'tr'
          ? 'KA154-YOU Gençlik Katılımı Faaliyetleri (Ulusal & Uluslararası) taslağı yüklendi'
          : 'KA154-YOU Youth Participation Activities (National & International) draft loaded',
      );
      return;
    }

    if (newType === 'KA153') {
      activateKa153YouState();
      setActiveSection('context');
      triggerToast(
        locale === 'tr'
          ? 'KA153-YOU Gençlik Çalışanlarının Hareketliliği taslağı yüklendi'
          : 'KA153-YOU Mobility of Youth Workers draft loaded',
      );
      return;
    }

    if (newType === 'KA152') {
      activateKa152YouState();
      setActiveSection('context');
      triggerToast(
        locale === 'tr'
          ? 'KA152-YOU Gençlik Değişimi (13–30 yaş) ve APV taslağı yüklendi'
          : 'KA152-YOU Youth Exchange (ages 13–30) & APV draft loaded',
      );
      return;
    }

    if (newType === 'KA151') {
      activateKa151YouState();
      setActiveSection('context');
      triggerToast(
        locale === 'tr'
          ? 'KA151-YOU Akredite Gençlik ve Youthpass taslağı yüklendi'
          : 'KA151-YOU Accredited Youth & Youthpass draft loaded',
      );
      return;
    }

    // Inconsistency warning between accreditation status and selected form type
    if (store.schoolProfile?.accredited === 'yes' && newType === 'KA122') {
      const targetCode = `KA122-${nextSector || sectorCode}`;
      const confirmed = window.confirm(
        locale === 'tr'
          ? `Uyarı: Kurumunuz Erasmus Akreditasyonuna (KA120) sahiptir. Akredite kurumlar için KA121 Yıllık Hibe başvurusu önerilir. ${targetCode} kısa dönemli proje formunu açmak istediğinizden emin misiniz?`
          : `Notice: Your institution holds Erasmus Accreditation (KA120). KA121 Annual Grant is recommended. Are you sure you want to open the ${targetCode} short-term form?`
      );
      if (!confirmed) return;
    } else if (store.schoolProfile?.accredited === 'no' && newType === 'KA121') {
      const confirmed = window.confirm(
        locale === 'tr'
          ? 'Uyarı: Kurumunuz akredite değildir (KA120 akreditasyonu bulunmuyor). KA121 formu yalnızca akredite kurumlara açıktır. Yine de KA121 taslağını incelemek istiyor musunuz?'
          : 'Notice: Your institution is not accredited. KA121 is reserved for accredited institutions. Do you still want to preview the KA121 draft?'
      );
      if (!confirmed) return;
    } else if (store.schoolProfile?.accredited === 'unknown' && newType === 'KA121') {
      const confirmed = window.confirm(
        locale === 'tr'
          ? 'Uyarı: Kurumunuzun KA120 akreditasyon durumu henüz doğrulanmamıştır. KA121 hibe talebi yalnızca resmi akredite kurumlara açıktır. Yine de KA121 taslağını incelemek istiyor musunuz?'
          : 'Notice: Your KA120 accreditation status is unconfirmed. KA121 is reserved for accredited institutions. Do you still want to preview the KA121 draft?'
      );
      if (!confirmed) return;
    }

    store.syncPipelineToDraft(newType);
    if (newType === 'KA122' && nextSector === 'SCH') {
      activateSchSectorState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA122-SCH Okul Eğitimi şablonu yüklendi' : 'KA122-SCH School Education template loaded');
      return;
    }
    if (newType === 'KA122' && nextSector === 'ADU') {
      activateAduSectorState();
      setActiveSection('context');
      triggerToast(locale === 'tr' ? 'KA122-ADU Yetişkin Eğitimi şablonu yüklendi' : 'KA122-ADU Adult Education template loaded');
      return;
    }
    if (newType === 'KA122' && nextSector === 'VET') {
      store.setApplicationDraft((prev) => ({
        ...prev,
        formType: 'KA122',
        lastUpdated: new Date().toISOString(),
        context: {
          ...prev.context,
          formType: 'KA122',
          sectorCode: 'VET',
          actionCode: 'KA122-VET',
        },
        activityDetails: {
          ...prev.activityDetails,
          activityType: SECTOR_ACTIVITY_OPTIONS.VET.some((a) => a.value === prev.activityDetails.activityType)
            ? prev.activityDetails.activityType
            : 'VET_SHORT_TERM',
        },
      }));
    }
    setActiveSection('context');
    triggerToast(`${newType} ${ad.templateLoadedToast}`);
  };

  const handleSchActivitiesChange = (activities: Ka122SchActivityItem[]) => {
    const firstPupilSafety =
      activities.find((a) => isSchPupilActivity(a.activityType) && a.pupilSafety)?.pupilSafety ||
      draft.schPupilSafety || { ...DEFAULT_KA122_SCH_PUPIL_SAFETY };

    store.setApplicationDraft((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      schActivities: activities,
      schPupilSafety: firstPupilSafety,
      activityDetails: buildActivityDetailsFromSch(activities, prev.activityDetails),
    }));
  };

  const handleAduActivitiesChange = (activities: Ka122AduActivityItem[]) => {
    const firstInclusion =
      activities.find((a) => isAduLearnerActivity(a.activityType) && a.learnerInclusion)
        ?.learnerInclusion ||
      draft.aduLearnerInclusion || { ...DEFAULT_KA122_ADU_LEARNER_INCLUSION };

    store.setApplicationDraft((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      aduActivities: activities,
      aduLearnerInclusion: firstInclusion,
      activityDetails: buildActivityDetailsFromAdu(activities, prev.activityDetails),
    }));
  };

  const handleSyncPipeline = () => {
    store.syncPipelineToDraft();
    triggerToast(ad.syncSuccessToast);
  };

  const handleLoadPreset = (presetId: string) => {
    store.loadDraftDemoPreset(presetId);
    const preset = DRAFT_DEMO_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      triggerToast(
        locale === 'en'
          ? `✓ ${preset.name} (${preset.formType}) demo data loaded successfully!`
          : `✓ ${preset.name} (${preset.formType}) test verileri başarıyla yüklendi!`,
      );
    }
  };

  const handleResetDraft = () => {
    if (window.confirm(ad.resetConfirm)) {
      store.resetDraft(formType);
      setActiveSection('context');
      triggerToast(ad.resetToast);
    }
  };

  const handlePurgeDraftStorage = () => {
    const confirmMsg =
      locale === 'tr'
        ? 'DİKKAT: Tarayıcınızda (localStorage) saklanan tüm taslak başvuru verileri ve okul bilgileri kalıcı olarak silinecektir.\n\nOrtak veya paylaşılan bir bilgisayarda çalışıyorsanız bu işlem gizliliğinizi korumak için önerilir. Devam etmek istiyor musunuz?'
        : 'ATTENTION: All application draft data stored in local browser storage will be permanently wiped.\n\nRecommended for privacy if you are on a shared or public computer. Do you want to proceed?';

    if (window.confirm(confirmMsg)) {
      store.clearLocalDraftStorage();
      setActiveSection('context');
      triggerToast(
        locale === 'tr'
          ? '✓ Yerel taslak depolaması başarıyla temizlendi.'
          : '✓ Local draft storage successfully purged.',
      );
    }
  };

  const handleExportJson = () => {
    const activeSectorCode = draft.context.sectorCode || 'VET';
    const actionCode =
      draft.context.actionCode || `${draft.formType}-${activeSectorCode}`;
    const exportPayload = {
      ...draft,
      sectorCode: activeSectorCode,
      actionCode,
    };
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `ErasmusMobility_${actionCode}_Draft_${new Date().toISOString().split('T')[0]}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast(locale === 'tr' ? 'JSON dosyası indirildi' : 'JSON file downloaded');
  };

  const escapeHtml = (value: unknown): string => {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const handleExportPdf = () => {
    if (typeof window === 'undefined') return;
    const printWindow = window.open('', '_blank', 'width=960,height=800');
    if (!printWindow) {
      triggerToast(
        locale === 'tr'
          ? 'Yazdırma penceresi tarayıcı tarafından engellendi; lütfen açılır pencerelere izin verin.'
          : 'Print window was blocked by your browser; please allow pop-ups.',
      );
      return;
    }

    const activeSectorCode = draft.context.sectorCode || 'VET';
    const actionCode =
      draft.context.actionCode || `${draft.formType}-${activeSectorCode}`;
    const questions = resolveNarrativeQuestions(draft).map((dq) => {
      const existing = draft.generatedAnswers?.find((a) => a.id === dq.id);
      return existing || dq;
    });

    const schProfile = draft.schOrgProfile;
    const schLevelMeta = schProfile?.primarySchoolLevel
      ? SCHOOL_EDUCATION_LEVELS[schProfile.primarySchoolLevel]
      : undefined;

    const schActivitiesHtml =
      isSch && draft.schActivities && draft.schActivities.length > 0
        ? `<h2>${escapeHtml(locale === 'tr' ? 'KA122-SCH Faaliyet Listesi' : 'KA122-SCH Planned Activities')}</h2>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(locale === 'tr' ? 'Faaliyet' : 'Activity')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Katılımcı' : 'Participants')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Süre' : 'Duration')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Ülke' : 'Country')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Güvenlik / Refakatçi' : 'Safety / Accompanying')}</th>
              </tr>
            </thead>
            <tbody>
              ${draft.schActivities
          .map((act) => {
            const cfg = OFFICIAL_SCH_ACTIVITIES[act.activityType];
            const safetyText = isSchPupilActivity(act.activityType)
              ? `${act.pupilSafety?.accompanyingTeachersCount ?? 0} ${locale === 'tr' ? 'refakatçi' : 'teachers'
              } | ${escapeHtml(act.pupilSafety?.accommodationType || '-')}`
              : locale === 'tr'
                ? 'Personel faaliyeti'
                : 'Staff mobility';
            return `<tr>
                    <td>${escapeHtml(locale === 'tr' ? cfg.nameTr : cfg.nameEn)}</td>
                    <td>${escapeHtml(act.participantCount)}</td>
                    <td>${escapeHtml(act.durationDays)} ${escapeHtml(locale === 'tr' ? 'gün' : 'days')}</td>
                    <td>${escapeHtml(act.targetCountry)}</td>
                    <td>${escapeHtml(safetyText)}</td>
                  </tr>`;
          })
          .join('')}
            </tbody>
          </table>`
        : '';

    const aduProfile = draft.aduOrgProfile;
    const aduOrgMeta = aduProfile?.organisationType
      ? ADULT_EDUCATION_ORG_TYPES[aduProfile.organisationType]
      : undefined;
    const aduDissemination = draft.aduDissemination;

    const aduActivitiesHtml =
      isAdu && draft.aduActivities && draft.aduActivities.length > 0
        ? `<h2>${escapeHtml(locale === 'tr' ? 'KA122-ADU Yetişkin Eğitimi Faaliyetleri' : 'KA122-ADU Adult Education Activities')}</h2>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(locale === 'tr' ? 'Faaliyet' : 'Activity')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Katılımcı' : 'Participants')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Süre' : 'Duration')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Ülke' : 'Country')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Kapsayıcılık / Refakat' : 'Inclusion / Accompanying')}</th>
              </tr>
            </thead>
            <tbody>
              ${draft.aduActivities
          .map((act) => {
            const cfg = OFFICIAL_ADU_ACTIVITIES[act.activityType];
            const inclusionText = isAduLearnerActivity(act.activityType)
              ? `${act.learnerInclusion?.accompanyingPersonsCount ?? 0} ${locale === 'tr' ? 'refakatçi' : 'accompanying'
              } | ${act.learnerInclusion?.learningAgreementAndRecognitionConfirmed
                ? locale === 'tr'
                  ? 'Tanınma Onaylı'
                  : 'Recognition Confirmed'
                : '-'
              }`
              : locale === 'tr'
                ? 'Personel faaliyeti'
                : 'Staff mobility';
            return `<tr>
                    <td>${escapeHtml(locale === 'tr' ? cfg.nameTr : cfg.nameEn)}</td>
                    <td>${escapeHtml(act.participantCount)}</td>
                    <td>${escapeHtml(act.durationDays)} ${escapeHtml(locale === 'tr' ? 'gün' : 'days')}</td>
                    <td>${escapeHtml(act.targetCountry)}</td>
                    <td>${escapeHtml(inclusionText)}</td>
                  </tr>`;
          })
          .join('')}
            </tbody>
          </table>`
        : '';

    const ka151Plan = draft.ka151YouPlan;
    const ka151Youthpass = draft.ka151Youthpass;
    const ka151Html =
      isKa151 && ka151Plan
        ? `<h2>${escapeHtml(locale === 'tr' ? 'KA151-YOU Akredite Gençlik Planı ve Youthpass Özeti' : 'KA151-YOU Accredited Youth Plan & Youthpass Summary')}</h2>
          <div class="meta">
            <p><strong>${escapeHtml(locale === 'tr' ? 'KA150-YOU Akreditasyon Kodu:' : 'KA150-YOU Accreditation Code:')}</strong> ${escapeHtml(ka151Plan.accreditationCode || '-')}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Kuruluş Rolü:' : 'Organisation Role:')}</strong> ${escapeHtml(ka151Plan.organisationRole)}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Faaliyet Dağılımı:' : 'Activity Mix:')}</strong> ${escapeHtml(locale === 'tr' ? 'Gençlik Değişimi' : 'Youth Exchanges')}: ${escapeHtml(ka151Plan.activityDistribution.youthExchangesCount)} (${escapeHtml(ka151Plan.activityDistribution.youthExchangesParticipants)} pax) • ${escapeHtml(locale === 'tr' ? 'Gençlik Çalışanı' : 'Youth Workers')}: ${escapeHtml(ka151Plan.activityDistribution.youthWorkerMobilitiesCount)} (${escapeHtml(ka151Plan.activityDistribution.youthWorkerParticipants)} pax) • APV: ${escapeHtml(ka151Plan.activityDistribution.apvCount)} (${escapeHtml(ka151Plan.apvDays)}d)</p>
            <p><strong>${escapeHtml(locale === 'tr' ? '13–30 Yaş Dağılımı:' : '13–30 Age Distribution:')}</strong> 13–17: ${escapeHtml(ka151Plan.ageGroupDistribution.age13to17)} | 18–24: ${escapeHtml(ka151Plan.ageGroupDistribution.age18to24)} | 25–30: ${escapeHtml(ka151Plan.ageGroupDistribution.age25to30)} • ${escapeHtml(locale === 'tr' ? 'İmkanı Kısıtlı Gençler:' : 'Fewer Opportunities:')} ${escapeHtml(ka151Plan.fewerOpportunitiesCount)} (${escapeHtml(ka151Plan.fewerOpportunitiesPercentage)}%)</p>
            <p><strong>Youthpass (8 ${escapeHtml(locale === 'tr' ? 'Anahtar Yetkinlik' : 'Key Competences')}):</strong> ${escapeHtml(
          (ka151Youthpass?.competences || [])
            .filter((c) => c.enabled)
            .map((c) => {
              const meta = YOUTHPASS_KEY_COMPETENCES.find((m) => m.code === c.code);
              return meta ? (locale === 'tr' ? meta.labelTr : meta.labelEn) : c.code;
            })
            .join(', ') || '-',
        )}</p>
          </div>`
        : '';

    const ka152Plan = draft.ka152YouPlan;
    const ka152Budget = isKa152 && ka152Plan ? calculateKa152BudgetSummary(ka152Plan) : null;
    const ka152Html =
      isKa152 && ka152Plan && ka152Budget
        ? `<h2>${escapeHtml(locale === 'tr' ? 'KA152-YOU Gençlik Değişimi, Gruplar, APV ve Günlük Program' : 'KA152-YOU Youth Exchange, Groups, APV & Daily Programme')}</h2>
          <div class="meta">
            <p><strong>${escapeHtml(locale === 'tr' ? 'Tema ve Mekan:' : 'Theme & Venue:')}</strong> ${escapeHtml(ka152Plan.exchangeTheme || '-')} • ${escapeHtml(ka152Plan.venueCity || '-')} (${escapeHtml(ka152Plan.hostCountryCode)})</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Süre ve Katılımcı:' : 'Duration & Participants:')}</strong> ${escapeHtml(ka152Plan.activityDurationDays)} ${escapeHtml(locale === 'tr' ? 'gün' : 'days')} (+${escapeHtml(ka152Plan.travelDays)}d) • ${escapeHtml(ka152Budget.mainYoungParticipants)} ${escapeHtml(locale === 'tr' ? 'genç' : 'youth')} + ${escapeHtml(ka152Budget.mainLeadersAndAccompanying)} ${escapeHtml(locale === 'tr' ? 'lider/refakatçi' : 'leaders/acc.')}</p>
            <p><strong>APV:</strong> ${escapeHtml(ka152Budget.apvEnabled ? `${ka152Plan.apv.durationDays}d, ${ka152Budget.apvParticipants} pax, ${ka152Budget.apvSubtotalEur} EUR` : (locale === 'tr' ? 'Kapalı' : 'Disabled'))} • <strong>${escapeHtml(locale === 'tr' ? 'Genel Toplam Bütçe:' : 'Grand Total Est. Budget:')}</strong> ${escapeHtml(ka152Budget.grandTotalEur)} EUR</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(locale === 'tr' ? 'Gün' : 'Day')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Oturum Türü' : 'Session Type')}</th>
                <th>${escapeHtml(locale === 'tr' ? 'Başlık' : 'Title')}</th>
              </tr>
            </thead>
            <tbody>
              ${(ka152Plan.dailyProgramme || [])
          .map((s) => {
            const cfg = KA152_PROGRAMME_SESSION_TYPES[s.sessionType];
            return `<tr>
                    <td>${escapeHtml(s.dayNumber)} (${escapeHtml(s.timeSlot)})</td>
                    <td>${escapeHtml(locale === 'tr' ? cfg.labelTr : cfg.labelEn)}</td>
                    <td>${escapeHtml(s.title || '-')}</td>
                  </tr>`;
          })
          .join('')}
            </tbody>
          </table>`
        : '';

    const ka153Plan = draft.ka153YouPlan;
    const ka153FormatCfg = ka153Plan ? KA153_ACTIVITY_FORMATS[ka153Plan.activityFormat] : null;
    const ka153Html =
      isKa153 && ka153Plan && ka153FormatCfg
        ? `<h2>${escapeHtml(locale === 'tr' ? 'KA153-YOU Gençlik Çalışanlarının Hareketliliği Özeti' : 'KA153-YOU Mobility of Youth Workers Summary')}</h2>
          <div class="meta">
            <p><strong>${escapeHtml(locale === 'tr' ? 'Faaliyet Formatı:' : 'Activity Format:')}</strong> ${escapeHtml(locale === 'tr' ? ka153FormatCfg.labelTr : ka153FormatCfg.labelEn)}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Süre ve Katılımcı:' : 'Duration & Participants:')}</strong> ${escapeHtml(ka153Plan.durationDays)} ${escapeHtml(locale === 'tr' ? 'gün' : 'days')} (+${escapeHtml(ka153Plan.travelDays)}d) • ${escapeHtml(ka153Plan.participantCount)} ${escapeHtml(locale === 'tr' ? 'gençlik çalışanı (yaş üst sınırı yok)' : 'youth workers (no upper age limit)')}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Ev Sahibi Kurum / Ülke:' : 'Host / Country:')}</strong> ${escapeHtml(ka153Plan.selectedMatchedHostName || '-')} (${escapeHtml(ka153Plan.venueCity || '-')}, ${escapeHtml(ka153Plan.hostCountryCode)})</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Gençlik Çalışması Kalite Hedefleri:' : 'Youth Work Quality Objectives:')}</strong> ${escapeHtml(ka153Plan.youthWorkQualityObjectives || '-')}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Eğitmen / Kolaylaştırıcı Profili:' : 'Trainer / Facilitator Profile:')}</strong> ${escapeHtml(ka153Plan.trainerFacilitatorProfile || '-')}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Sistem Düzeyinde Etki:' : 'System-Level Impact:')}</strong> ${escapeHtml(ka153Plan.systemLevelImpactAndDissemination || '-')}</p>
          </div>`
        : '';

    const ka154Plan = draft.ka154YouPlan;
    const ka154FormatCfg = ka154Plan
      ? KA154_EVENT_FORMAT_OPTIONS.find((item) => item.code === ka154Plan.eventFormat)
      : null;
    const ka154Budget = ka154Plan ? calculateKa154BudgetSummary(ka154Plan) : null;
    const ka154Html =
      isKa154 && ka154Plan && ka154Budget
        ? `<h2>${escapeHtml(locale === 'tr' ? 'KA154-YOU Gençlik Katılımı Faaliyetleri Özeti' : 'KA154-YOU Youth Participation Activities Summary')}</h2>
          <div class="meta">
            <p><strong>${escapeHtml(locale === 'tr' ? 'Kapsam:' : 'Scope:')}</strong> ${escapeHtml(ka154Plan.scope === 'INTERNATIONAL' ? (locale === 'tr' ? 'Uluslararası' : 'International') : (locale === 'tr' ? 'Ulusal (Tek Ülke)' : 'National (Single Country)'))}${ka154Plan.scope === 'INTERNATIONAL' ? ` (${escapeHtml((ka154Plan.partnerCountryCodes || []).join(', ') || '-')})` : ''}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Etkinlik Formatı:' : 'Event Format:')}</strong> ${escapeHtml(ka154FormatCfg ? (locale === 'tr' ? ka154FormatCfg.labelTr : ka154FormatCfg.labelEn) : ka154Plan.eventFormat)}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Karar Alıcı Kurumlar:' : 'Target Decision-Makers:')}</strong> ${escapeHtml((ka154Plan.targetDecisionMakers || []).join(', ') || '-')}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Fiziksel Hareketlilik:' : 'Physical Mobility:')}</strong> ${escapeHtml(ka154Plan.hasPhysicalMobility ? `${ka154Plan.physicalEventParticipants} pax / ${ka154Plan.physicalEventDays}d (${ka154Plan.physicalVenueCity || '-'}, ${ka154Plan.physicalVenueCountryCode})` : (locale === 'tr' ? 'Dijital / Yerel (Yurt dışı ev sahibi gerekmez)' : 'Digital / Local (No foreign host required)'))}</p>
            <p><strong>${escapeHtml(locale === 'tr' ? 'Tahmini Hibe Bütçesi:' : 'Estimated Grant Budget:')}</strong> ${escapeHtml(ka154Budget.projectManagementEur)} EUR (${escapeHtml(ka154Budget.months)}m × 500) + ${escapeHtml(ka154Budget.coachingSupportEur)} EUR (${escapeHtml(ka154Budget.coachingDaysCapped)}d × 241) + ${escapeHtml(ka154Budget.physicalEventsSupportEur)} EUR + ${escapeHtml(ka154Budget.inclusionSupportEur)} EUR = <strong>${escapeHtml(ka154Budget.estimatedTotalEur)} EUR</strong></p>
          </div>`
        : '';

    const html = `<!doctype html>
<html lang="${locale === 'tr' ? 'tr' : 'en'}">
<head>
  <meta charset="utf-8" />
  <title>Erasmus+ ${escapeHtml(actionCode)} Draft</title>
  <style>
    body { font-family: Inter, Arial, sans-serif; color: #0f172a; margin: 28px; font-size: 12px; line-height: 1.55; }
    h1 { font-size: 18px; color: #013399; margin: 0 0 6px; }
    h2 { font-size: 14px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 18px 0 8px; }
    .meta { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 14px; }
    .meta p { margin: 3px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 11px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; }
    .qa { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; page-break-inside: avoid; }
    .qa-title { font-weight: 700; color: #0f172a; margin-bottom: 4px; }
    .qa-body { white-space: pre-wrap; color: #334155; }
    @media print { body { margin: 14px; } }
  </style>
</head>
<body>
  <h1>Erasmus+ ${escapeHtml(actionCode)} ${escapeHtml(locale === 'tr' ? 'Başvuru Taslağı Özeti' : 'Application Draft Dossier')}</h1>
  <div class="meta">
    <p><strong>${escapeHtml(locale === 'tr' ? 'Kurum:' : 'Organisation:')}</strong> ${escapeHtml(draft.context.applicantName || '-')} (OID: ${escapeHtml(draft.context.applicantOid || '-')})</p>
    <p><strong>${escapeHtml(locale === 'tr' ? 'Proje Başlığı:' : 'Project Title:')}</strong> ${escapeHtml(draft.context.projectTitle || '-')}</p>
    <p><strong>${escapeHtml(locale === 'tr' ? 'Süre ve Başlangıç:' : 'Duration & Start:')}</strong> ${escapeHtml(draft.context.projectDurationMonths)} ${escapeHtml(locale === 'tr' ? 'ay' : 'months')} (${escapeHtml(draft.context.projectStartDate)})</p>
    ${isSch && schLevelMeta
        ? `<p><strong>${escapeHtml(locale === 'tr' ? 'Okul Kademesi:' : 'School Level:')}</strong> ${escapeHtml(locale === 'tr' ? schLevelMeta.labelTr : schLevelMeta.labelEn)} (ISCED ${escapeHtml(schLevelMeta.iscedLevel)}) • ${escapeHtml(schProfile?.totalPupilsCount ?? 0)} ${escapeHtml(locale === 'tr' ? 'öğrenci' : 'pupils')} / ${escapeHtml(schProfile?.totalTeachersCount ?? 0)} ${escapeHtml(locale === 'tr' ? 'öğretmen' : 'teachers')}</p>`
        : ''
      }
    ${isAdu && aduOrgMeta
        ? `<p><strong>${escapeHtml(locale === 'tr' ? 'Yetişkin Eğitimi Kurum Türü:' : 'Adult Education Org Type:')}</strong> ${escapeHtml(locale === 'tr' ? aduOrgMeta.labelTr : aduOrgMeta.labelEn)} • ${escapeHtml(aduProfile?.annualAdultLearnersCount ?? 0)} ${escapeHtml(locale === 'tr' ? 'yıllık öğrenici' : 'annual learners')} / ${escapeHtml(aduProfile?.educatorsAndTrainersCount ?? 0)} ${escapeHtml(locale === 'tr' ? 'eğitici' : 'educators')}</p>
           <p><strong>${escapeHtml(locale === 'tr' ? 'EPALE & Yaygınlaştırma:' : 'EPALE & Dissemination:')}</strong> ${escapeHtml(aduDissemination?.epalePublicationPlanned !== false ? 'EPALE Planlı' : 'Planlı Değil')} • ${escapeHtml((aduDissemination?.localLifelongLearningChannels || []).join(', ') || '-')}</p>`
        : ''
      }
  </div>
  ${schActivitiesHtml}
  ${aduActivitiesHtml}
  ${ka151Html}
  ${ka152Html}
  ${ka153Html}
  ${ka154Html}
  <h2>${escapeHtml(locale === 'tr' ? 'Zorunlu Resmi Belgeler Kontrol Listesi' : 'Required Official Documents Checklist')}</h2>
  <ul>
    ${liveEligibility.requiredDocuments
      .map(
        (d) =>
          `<li><strong>${escapeHtml(locale === 'tr' ? d.titleTr : d.titleEn)}</strong> (${escapeHtml(d.stage)})</li>`,
      )
      .join('')}
  </ul>
  <h2>${escapeHtml(locale === 'tr' ? 'Başvuru Soruları ve Taslak Metinler' : 'Application Questions & Draft Narratives')}</h2>
  ${questions
        .map(
          (q, i) => `<div class="qa">
        <div class="qa-title">${i + 1}. ${escapeHtml(locale === 'en' ? q.questionEn || q.question : q.question)}</div>
        <div class="qa-body">${escapeHtml(q.answer || (locale === 'tr' ? '(Henüz yanıt üretilmedi)' : '(Not generated yet)'))}</div>
      </div>`,
        )
        .join('')}
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleKa120FileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset value so same file can be re-selected if needed
    e.target.value = '';

    setUploadError(null);

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setUploadError(ad.uploadPdfOnly);
      return;
    }

    const MAX_BYTES = 8 * 1024 * 1024; // 8 MB limit
    if (file.size > MAX_BYTES) {
      setUploadError(ad.uploadSizeLimit);
      return;
    }

    setIsUploadingKa120(true);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const res = await fetch('/api/extract-ka120', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              base64Pdf: base64Data,
              fileName: file.name,
            }),
          });

          const json = await res.json();
          if (!res.ok || !json.success) {
            setUploadError(
              json.error || ad.uploadParseError,
            );
            setIsUploadingKa120(false);
            return;
          }

          setUploadedFileName(file.name);
          setExtractedKa120Data(json.data);
          setIsUploadingKa120(false);
          setIsKa120ModalOpen(true);
        } catch (apiErr: any) {
          setUploadError(apiErr.message || (locale === 'en' ? 'A network error occurred while analyzing the document.' : 'Belge analiz edilirken bir bağlantı hatası oluştu.'));
          setIsUploadingKa120(false);
        }
      };

      reader.onerror = () => {
        setUploadError(ad.uploadReadError);
        setIsUploadingKa120(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setUploadError(err?.message || (locale === 'tr' ? 'Dosya yükleme hatası.' : 'File upload error.'));
      setIsUploadingKa120(false);
    }
  };

  const handleConfirmKa120Import = (confirmedData: Ka120ExtractedData) => {
    store.applyKa120Data(confirmedData);
    setIsKa120ModalOpen(false);
    triggerToast(
      locale === 'tr'
        ? 'KA120 akreditasyon verileri taslağa başarıyla aktarıldı.'
        : 'KA120 accreditation data successfully applied to draft.'
    );
  };

  const triggerToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  };

  const { sectionPercentages } = calculateDraftCompletion(draft);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <AppHeader />

      {/* Hero Breadcrumb / Navigation */}
      <section className="bg-slate-900 text-white py-6 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <Link href="/" className="hover:text-white transition-colors">
                  {locale === 'tr' ? 'Anasayfa' : 'Home'}
                </Link>
                <span>/</span>
                <Link href="/school/pipeline" className="hover:text-white transition-colors">
                  {locale === 'tr' ? 'Hareket Planı (Pipeline)' : 'Mobility Pipeline'}
                </Link>
                <span>/</span>
                <span className="text-blue-400 font-semibold">
                  {locale === 'tr' ? 'Başvuru Taslağı Modülü' : 'Application Draft Assistant'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>📋</span>
                <span>{locale === 'tr' ? 'Hizmet Alan Kuruluş Başvuru Taslağı' : 'Sending School Application Draft Assistant'}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
                {locale === 'tr'
                  ? 'Resmi KA121 ve KA122 (VET, Okul Eğitimi SCH ve Yetişkin Eğitimi ADU) soru ve karar matrislerine dayalı, hızlı seçenekli taslak hazırlama ekranı.'
                  : 'Official KA121 and KA122 (VET, School Education SCH & Adult Education ADU) aligned drafting workspace with automated guidance.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/school/pipeline"
                className="px-3.5 py-2 text-xs font-bold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-all border border-slate-700 flex items-center gap-1.5"
              >
                {locale === 'tr' ? "Pipeline'a Dön" : 'Back to Pipeline'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 focus:outline-none">
        {/* 1. Okul Bilgi Paneli (Giriş Yapmış Okul vs Demo Misafir Modu) */}
        {mounted && (store.currentOrg?.name || store.schoolProfile?.schoolName) && (
          <div
            className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs ${isSignedIn && store.currentOrg
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
              : 'bg-blue-50/90 border-blue-200 text-blue-950'
              }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <span className="text-xl">🏛️</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${isSignedIn && store.currentOrg
                      ? 'text-emerald-700 bg-emerald-100 border-emerald-200'
                      : 'text-blue-700 bg-blue-100 border-blue-200'
                      }`}
                  >
                    {isSignedIn && store.currentOrg
                      ? (locale === 'tr' ? '✓ Aktif Giriş Yapan Okul' : '✓ Active Logged-in School')
                      : (locale === 'tr' ? 'Demo Okul Profili (Misafir Modu)' : 'Demo School Profile (Guest Mode)')}
                  </span>
                  <strong className="text-sm font-bold">
                    {store.currentOrg?.name || store.schoolProfile?.schoolName}
                  </strong>
                </div>
                <div className="text-[11px] mt-1 flex flex-wrap items-center gap-2 opacity-90">
                  <span>
                    <strong>OID:</strong>{' '}
                    <span className="font-mono">
                      {store.currentOrg?.oid || store.schoolProfile?.oid || (locale === 'tr' ? 'Belirtilmedi' : 'Not provided')}
                    </span>
                  </span>
                  <span>•</span>
                  <span>
                    <strong>{locale === 'tr' ? 'Şehir:' : 'City:'}</strong> {store.currentOrg?.city || store.schoolProfile?.city}
                  </span>
                  <span>•</span>
                  <span>
                    <strong>{locale === 'tr' ? 'Akreditasyon:' : 'Accreditation:'}</strong>{' '}
                    {(store.currentOrg?.accreditationStatus === 'YES' || store.schoolProfile?.accredited === 'yes')
                      ? (locale === 'tr' ? 'KA120 Akredite' : 'KA120 Accredited')
                      : (locale === 'tr' ? 'Akreditasyonsuz' : 'Non-accredited')}
                  </span>
                  <span>•</span>
                  <span className="font-semibold">
                    {isSignedIn && store.currentOrg
                      ? (locale === 'tr' ? '✓ Bilgiler taslağa otomatik aktarıldı' : '✓ Details synced to draft')
                      : (locale === 'tr' ? 'Önizleme verileri yerel oturumda tutulmaktadır' : 'Preview data in local session')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
              {!isSignedIn && (
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🔐</span> {locale === 'tr' ? 'Giriş Yap' : 'Sign In'}
                  </button>
                </SignInButton>
              )}
              <button
                type="button"
                onClick={handleSyncPipeline}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shadow-xs flex items-center gap-1.5 ${isSignedIn && store.currentOrg
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'
                  }`}
                title={locale === 'tr' ? "Giriş yapılan okulun ve pipeline'ın güncel verilerini taslağa aktarır" : 'Syncs active school and pipeline details to draft'}
              >
                <span>🔄</span> {locale === 'tr' ? 'Okul Bilgilerini Yenile' : 'Refresh School Data'}
              </button>
            </div>
          </div>
        )}

        {/* Accreditation & Form Type Mismatch Alerts */}
        {mounted && store.schoolProfile?.accredited === 'yes' && formType === 'KA122' && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 shadow-xs">
            <div className="flex items-start sm:items-center gap-3">
              <span className="text-xl shrink-0">⚠️</span>
              <div>
                <strong className="font-bold text-amber-900">
                  {locale === 'tr' ? 'Akreditasyon Uyarısı:' : 'Accreditation Notice:'}
                </strong>{' '}
                <span>
                  {locale === 'tr'
                    ? 'Kurumunuz Erasmus Akreditasyonuna (KA120) sahiptir. Akredite kurumların yıllık bütçe tahsisatı için KA121-VET formunu doldurması önerilir. Şu anda kısa dönemli KA122-VET formu açıktır.'
                    : 'Your institution holds Erasmus Accreditation (KA120). Accredited institutions should submit KA121-VET for annual grants. Currently viewing KA122-VET.'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleFormTypeChange('KA121')}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg whitespace-nowrap shadow-xs cursor-pointer transition-colors"
            >
              {locale === 'tr' ? 'Önerilen KA121-VET Formuna Geç' : 'Switch to KA121-VET Form'}
            </button>
          </div>
        )}

        {mounted && store.schoolProfile?.accredited === 'no' && formType === 'KA121' && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 shadow-xs">
            <div className="flex items-start sm:items-center gap-3">
              <span className="text-xl shrink-0">⚠️</span>
              <div>
                <strong className="font-bold text-amber-900">
                  {locale === 'tr' ? 'Akreditasyon Uyarısı:' : 'Accreditation Notice:'}
                </strong>{' '}
                <span>
                  {locale === 'tr'
                    ? 'Kurumunuz akredite değildir. KA121-VET formu yalnızca KA120 akreditasyonu olan kurumlar içindir. Akreditasyonsuz kurumların KA122-VET formunu kullanması gerekmektedir.'
                    : 'Your institution is non-accredited. KA121-VET is only for KA120 accredited bodies. Non-accredited institutions should use KA122-VET.'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleFormTypeChange('KA122')}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg whitespace-nowrap shadow-xs cursor-pointer transition-colors"
            >
              {locale === 'tr' ? 'Önerilen KA122-VET Formuna Geç' : 'Switch to KA122-VET Form'}
            </button>
          </div>
        )}

        {/* 2. Hızlı Test & 3 Demo Senaryosu Toolbar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <span className="text-base">⚡</span>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                {locale === 'tr' ? 'Test İçin Otomatik Doldurma (3 Farklı Okul Senaryosu)' : 'Quick-Fill Demo Scenarios (3 School Profiles)'}
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">
              {locale === 'tr'
                ? 'Tek tıkla tüm soruları ve okul profilini gerçekçi Erasmus+ verileriyle doldurun'
                : 'Populate all questions and profiles with realistic Erasmus+ sample datasets'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {DRAFT_DEMO_PRESETS.map((preset, idx) => {
              const isTemplate = Boolean(preset.isDemoTemplate);
              const isSameOid =
                !isTemplate &&
                store.schoolProfile.oid === preset.schoolProfile.oid &&
                draft.context.applicantOid === preset.schoolProfile.oid;
              const isSameFormType = draft.formType === preset.formType;
              const isSameParticipantCount =
                draft.activityDetails.totalParticipants === preset.draftData.activityDetails.totalParticipants;
              const isSameDuration =
                draft.activityDetails.standardDurationDays === preset.draftData.activityDetails.standardDurationDays;

              const isExactMatch = isTemplate
                ? mounted &&
                draft.formType === 'KA122' &&
                draft.context.sectorCode === preset.sectorCode &&
                draft.context.projectAcronym === preset.draftData.context.projectAcronym
                : mounted && isSameOid && isSameFormType && isSameParticipantCount && isSameDuration;
              const isModifiedPreset =
                !isTemplate && mounted && isSameOid && isSameFormType && (!isSameParticipantCount || !isSameDuration);

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all hover:shadow-md hover:-translate-y-0.5 group relative ${isExactMatch
                    ? 'bg-blue-50/80 border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
                    : isModifiedPreset
                      ? 'bg-amber-50/70 border-amber-400 ring-2 ring-amber-400/20 shadow-xs'
                      : 'bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      {isTemplate
                        ? locale === 'tr'
                          ? 'Boş Şablon'
                          : 'Guidance'
                        : `${locale === 'tr' ? 'Senaryo' : 'Scenario'} ${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-1">
                      {isModifiedPreset && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                          {locale === 'tr' ? 'Özelleştirildi' : 'Modified'}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${isTemplate
                          ? preset.sectorCode === 'ADU'
                            ? 'bg-teal-50 text-teal-800 border-teal-200'
                            : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                          : preset.formType === 'KA121'
                            ? 'bg-blue-100 text-blue-900 border-blue-300'
                            : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          }`}
                      >
                        {locale === 'en' && preset.badgeEn ? preset.badgeEn : preset.badge}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {locale === 'en' && preset.nameEn ? preset.nameEn : preset.name}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 font-medium line-clamp-2">
                    {locale === 'en' && preset.shortDescEn ? preset.shortDescEn : preset.shortDesc}
                  </div>

                  <div className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1.5 font-medium">
                    <span>
                      {isTemplate ? (preset.sectorCode === 'ADU' ? '📚' : '🏫') : '📍'}{' '}
                      {isTemplate
                        ? preset.sectorCode === 'ADU'
                          ? locale === 'tr'
                            ? 'Yetişkin Eğitimi (ADU)'
                            : 'Adult Education'
                          : locale === 'tr'
                            ? 'Okul Eğitimi (SCH)'
                            : 'School Education'
                        : preset.schoolProfile.city}
                    </span>
                    <span>•</span>
                    <span>{preset.participantProfile.participantCount} {locale === 'tr' ? 'Katılımcı' : 'Pax'}</span>
                  </div>

                  <div className={`mt-2.5 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-bold ${isExactMatch
                    ? 'text-blue-700'
                    : isModifiedPreset
                      ? 'text-amber-800'
                      : 'text-slate-600 group-hover:text-blue-700'
                    }`}>
                    <span>
                      {isExactMatch
                        ? (locale === 'tr' ? `✓ Aktif (${preset.draftData.activityDetails.totalParticipants} Katılımcı)` : `✓ Active (${preset.draftData.activityDetails.totalParticipants} Pax)`)
                        : isModifiedPreset
                          ? (locale === 'tr' ? `✏️ Özelleştirilmiş (${draft.activityDetails.totalParticipants} Katılımcı)` : `✏️ Customised (${draft.activityDetails.totalParticipants} Pax)`)
                          : isTemplate
                            ? (locale === 'tr' ? 'Boş Şablonu Aç' : 'Open Guidance Template')
                            : (locale === 'tr' ? 'Bu Senaryoyu Yükle' : 'Load This Scenario')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Seçimi ve Özet Kartı */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Sol Kolon: Form Type Selector */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between h-full">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                {locale === 'tr' ? 'HEDEF ERASMUS+ HİBE FORMU' : 'TARGET ERASMUS+ GRANT CALL'}
              </span>
              <h2 className="text-sm font-bold text-slate-900 mb-3">
                {locale === 'tr' ? 'Hangi resmi hibe formu için taslak hazırlıyorsunuz?' : 'Which official grant application are you preparing?'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA122', 'VET')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA122' && sectorCode !== 'SCH' && sectorCode !== 'ADU'
                    ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA122-VET</span>
                    {formType === 'KA122' && sectorCode !== 'SCH' && sectorCode !== 'ADU' && (
                      <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Short-term VET' : 'Mesleki Eğitim'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en' ? 'Non-accredited VET schools' : 'Akreditasyonsuz meslek okulları'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA122', 'SCH')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA122' && sectorCode === 'SCH'
                    ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA122-SCH</span>
                    {formType === 'KA122' && sectorCode === 'SCH' && (
                      <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'School Education' : 'Okul Eğitimi'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en' ? 'K-12 & general schools' : 'Anaokulu, ilkokul, ortaokul, lise'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA122', 'ADU')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA122' && sectorCode === 'ADU'
                    ? 'bg-teal-50 border-teal-600 ring-2 ring-teal-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA122-ADU</span>
                    {formType === 'KA122' && sectorCode === 'ADU' && (
                      <span className="h-2 w-2 rounded-full bg-teal-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Adult Education' : 'Yetişkin Eğitimi'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en' ? 'HEM, municipal, NGO, lifelong' : 'Halk eğitimi, enstitü, STK, belediye'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA121')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA121'
                    ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA121</span>
                    {formType === 'KA121' && (
                      <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Accredited Grant' : 'Akredite Hibe'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en' ? 'KA120 accredited (VET/SCH/ADU)' : 'KA120 akredite (VET/SCH/ADU)'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA151', 'YOU')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA151'
                    ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA151-YOU</span>
                    {formType === 'KA151' && (
                      <span className="h-2 w-2 rounded-full bg-emerald-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Accredited Youth' : 'Akredite Gençlik'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en' ? 'KA150-YOU & Youthpass' : 'KA150-YOU ve Youthpass'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA152', 'YOU')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA152'
                    ? 'bg-purple-50 border-purple-600 ring-2 ring-purple-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA152-YOU</span>
                    {formType === 'KA152' && (
                      <span className="h-2 w-2 rounded-full bg-purple-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Youth Exchanges' : 'Gençlik Değişimleri'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en' ? 'Ages 13–30, 5–21d, 16–60, APV' : '13–30 yaş, 5–21g, 16–60 kişi, APV'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA153', 'YOU')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA153'
                    ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA153-YOU</span>
                    {formType === 'KA153' && (
                      <span className="h-2 w-2 rounded-full bg-amber-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Mobility of Youth Workers' : 'Gençlik Çalışanlarının Hareketliliği'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en'
                      ? 'Training, Seminar, PBA, Job Shadowing (2–60d, no age cap)'
                      : 'Eğitim, Seminer, PBA, İşbaşı Gözlem (2–60g, yaş sınırı yok)'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFormTypeChange('KA154', 'YOU')}
                  className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${formType === 'KA154'
                    ? 'bg-teal-50 border-teal-600 ring-2 ring-teal-600/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">KA154-YOU</span>
                    {formType === 'KA154' && (
                      <span className="h-2 w-2 rounded-full bg-teal-600"></span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    {locale === 'en' ? 'Youth Participation Activities' : 'Gençlik Katılımı Faaliyetleri'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {locale === 'en'
                      ? 'National / International, Decision-Makers, 500 EUR/mo'
                      : 'Ulusal / Uluslararası, Karar Alıcılar, 500 EUR/ay'}
                  </div>
                </button>
              </div>

              {/* KA121 Özel: KA120 VET Akreditasyon Formu Yükleme Kutusu */}
              {formType === 'KA121' && (
                <div className="mt-4 p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📄</span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {locale === 'tr' ? 'KA120 VET Akreditasyon Belgesi (İsteğe Bağlı)' : 'KA120 VET Accreditation Document (Optional)'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {locale === 'tr' ? 'Maks. 8 MB • PDF formatı' : 'Max 8 MB • PDF format'}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded uppercase">
                      {locale === 'tr' ? 'AI Aktarım' : 'AI Extract'}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {locale === 'tr'
                      ? 'Daha önce onaylanan KA120 VET formunuzu yüklerseniz; kurum bilgileriniz, kalite taahhütleriniz ve hedefleriniz taslağa otomatik aktarılır.'
                      : 'Uploading your approved KA120 VET form automatically populates your organisation details, quality commitments, and strategic objectives.'}
                  </p>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleKa120FileSelect}
                    accept="application/pdf,.pdf"
                    className="hidden"
                  />

                  {isUploadingKa120 ? (
                    <div className="p-3 bg-white rounded-lg border border-blue-200 flex items-center justify-center gap-2 text-xs font-semibold text-blue-800">
                      <svg
                        className="animate-spin h-4 w-4 text-blue-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                      <span>{locale === 'tr' ? 'KA120 VET belgesi taranıyor ve veriler çıkarılıyor...' : 'Analyzing KA120 VET document and extracting data...'}</span>
                    </div>
                  ) : uploadError ? (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg space-y-2">
                      <div className="flex items-start gap-2 text-xs text-rose-800 font-medium leading-tight">
                        <span className="text-rose-600 font-bold shrink-0">⚠️</span>
                        <span>{uploadError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-1.5 px-3 bg-white hover:bg-rose-100/50 text-rose-800 border border-rose-300 rounded text-xs font-bold transition cursor-pointer"
                      >
                        {locale === 'tr' ? 'Farklı Bir Dosya Seç' : 'Choose a Different File'}
                      </button>
                    </div>
                  ) : uploadedFileName ? (
                    <div className="p-3 bg-white border border-emerald-200 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 truncate max-w-[200px]">
                          <span>✓</span> {uploadedFileName}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {locale === 'tr' ? 'Aktarıldı' : 'Extracted'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsKa120ModalOpen(true)}
                          className="py-1.5 px-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-bold transition text-center shadow-xs cursor-pointer"
                        >
                          {locale === 'tr' ? 'Önizle ve Düzenle' : 'Preview & Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded text-[11px] font-semibold transition text-center cursor-pointer"
                        >
                          {locale === 'tr' ? 'Yeniden Yükle' : 'Re-upload'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2.5 px-3 border border-dashed border-blue-400 hover:border-blue-600 bg-white hover:bg-blue-50/70 rounded-lg text-xs font-bold text-blue-700 transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>📤</span>
                      <span>{locale === 'tr' ? 'KA120 VET PDF Belgesi Yükle (Maks. 8 MB)' : 'Upload KA120 VET PDF Document (Max 8 MB)'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span suppressHydrationWarning>
                {locale === 'tr' ? 'Son Değişiklik:' : 'Last Modified:'}{' '}
                {mounted && draft.lastUpdated
                  ? new Date(draft.lastUpdated).toLocaleTimeString(locale === 'tr' ? 'tr-TR' : 'en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                  : (locale === 'tr' ? 'Otomatik' : 'Auto')}
              </span>
              <span className="text-emerald-700 font-semibold">
                {locale === 'tr' ? '✓ Otomatik Kayıt Açık' : '✓ Auto-Save Active'}
              </span>
            </div>
          </div>

          {/* Sağ Kolon: Summary Card */}
          <div className="lg:col-span-7">
            <DraftSummaryCard
              draft={draft}
              eligibilityResult={liveEligibility}
              onResetDraft={handleResetDraft}
              onPurgeStorage={handlePurgeDraftStorage}
              onExportJson={handleExportJson}
              onExportPdf={handleExportPdf}
            />
          </div>
        </div>

        {/* Canlı Uygunluk ve Kural Kontrolü Karar Motoru Banner'ı (PKG-EXP-27) */}
        <DecisionEngineCard
          eligibilityResult={liveEligibility}
          onApplyRecommendedAction={handleApplyRecommendedAction}
          compact
        />

        {/* Güvenlik & Yerel Veri Gizliliği Bildirimi (Ortak / Paylaşımlı Bilgisayarlar) */}
        <div className="bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-sm">🔒</span>
            <span>
              <strong>{locale === 'tr' ? 'Veri Gizliliği Güvencesi:' : 'Data Privacy Guarantee:'}</strong>{' '}
              {locale === 'tr'
                ? 'Taslak yanıtlarınız ve kurum verileriniz yalnızca tarayıcınızın yerel depolama alanında (localStorage) tutulur, sunucuda saklanmaz. Ortak okul bilgisayarlarında oturumunuz bittiğinde verilerinizi silmek için "Yerel Belleği Temizle" seçeneğini kullanabilirsiniz.'
                : 'Your draft answers and school data are retained solely in local browser storage (localStorage) and never stored on remote servers. Use "Purge Storage" after finishing on shared school computers.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handlePurgeDraftStorage}
            className="text-[11px] font-bold text-amber-700 hover:text-amber-800 hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            {locale === 'tr' ? 'Şimdi Temizle' : 'Purge Now'}
          </button>
        </div>

        {/* Horizontal Wizard Stepper / Tabs */}
        <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-xs overflow-x-auto">
          <div className="flex items-center min-w-max gap-1">
            {SECTIONS.map((section, idx) => {
              const isActive = section.id === activeSection;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${isActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                >
                  <span>{section.icon}</span>
                  <span>{section.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Section Content Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          {activeSection === 'context' && (
            <ContextSection
              data={draft.context}
              formType={formType}
              onChange={(updated) => {
                const nextContext = { ...draft.context, ...updated };
                if (updated.sectorCode) {
                  const allowed = SECTOR_ACTIVITY_OPTIONS[updated.sectorCode] || [];
                  const isCurrentValid = allowed.some(
                    (a) => a.value === draft.activityDetails.activityType
                  );
                  if (!isCurrentValid && allowed.length > 0) {
                    store.setApplicationDraft({
                      context: nextContext,
                      activityDetails: {
                        ...draft.activityDetails,
                        activityType: allowed[0].value,
                      },
                    });
                    return;
                  }
                }
                store.setApplicationDraft({
                  context: nextContext,
                  ...(isKa151 && updated.accreditationCode !== undefined
                    ? {
                      ka151YouPlan: {
                        ...(draft.ka151YouPlan || DEFAULT_KA151_YOU_PLAN),
                        accreditationCode: updated.accreditationCode,
                      },
                    }
                    : {}),
                  ...(isKa154 && updated.projectDurationMonths !== undefined
                    ? {
                      ka154YouPlan: {
                        ...(draft.ka154YouPlan || DEFAULT_KA154_YOU_PLAN),
                        projectDurationMonths: updated.projectDurationMonths,
                      },
                    }
                    : {}),
                });
              }}
              isPipelineSynced={!!store.schoolProfile.schoolName}
              ka120ImportedFields={draft.ka120ImportedFields}
            />
          )}

          {activeSection === 'ka151YouPlan' && isKa151 && (
            <Ka151YouAccreditationSection
              plan={draft.ka151YouPlan || DEFAULT_KA151_YOU_PLAN}
              youthpass={draft.ka151Youthpass || DEFAULT_KA151_YOU_YOUTHPASS}
              orgProfile={store.currentOrg}
              hostProfile={store.currentHost}
              onChange={(updatedPlan: Ka151YouAccreditationPlan) =>
                store.setApplicationDraft({
                  ka151YouPlan: updatedPlan,
                  context: {
                    ...draft.context,
                    accreditationCode: updatedPlan.accreditationCode,
                  },
                })
              }
              onSyncToOrgProfile={handleSyncKa151ToOrgProfile}
            />
          )}

          {activeSection === 'ka152Groups' && isKa152 && (
            <Ka152YouGroupsAndRulesSection
              plan={draft.ka152YouPlan || DEFAULT_KA152_YOU_PLAN}
              onChange={(updatedPlan: Ka152YouProjectPlan) =>
                store.setApplicationDraft({
                  ka152YouPlan: updatedPlan,
                })
              }
            />
          )}

          {activeSection === 'ka152ApvProgramme' && isKa152 && (
            <Ka152YouApvAndProgrammeSection
              plan={draft.ka152YouPlan || DEFAULT_KA152_YOU_PLAN}
              onChange={(updatedPlan: Ka152YouProjectPlan) =>
                store.setApplicationDraft({
                  ka152YouPlan: updatedPlan,
                })
              }
            />
          )}

          {activeSection === 'ka153ActivityQuality' && isKa153 && (
            <Ka153YouActivityAndQualitySection
              plan={draft.ka153YouPlan || DEFAULT_KA153_YOU_PLAN}
              sendingCountryCode={store.currentOrg?.countryCode || 'TR'}
              onChange={(updatedPlan: Ka153YouProjectPlan) =>
                store.setApplicationDraft({
                  ka153YouPlan: updatedPlan,
                })
              }
            />
          )}

          {activeSection === 'ka154Participation' && isKa154 && (
            <Ka154YouParticipationSection
              plan={draft.ka154YouPlan || DEFAULT_KA154_YOU_PLAN}
              applicantName={draft.context.applicantName || store.currentOrg?.name || ''}
              applicantOid={draft.context.applicantOid || store.currentOrg?.oid || ''}
              applicantCountryCode={store.currentOrg?.countryCode || 'TR'}
              projectTitle={draft.context.projectTitle || ''}
              onChange={(updatedPlan: Ka154YouProjectPlan) =>
                store.setApplicationDraft({
                  ka154YouPlan: updatedPlan,
                  context: {
                    ...draft.context,
                    projectDurationMonths: updatedPlan.projectDurationMonths,
                  },
                })
              }
            />
          )}

          {activeSection === 'ka151Youthpass' && (isKa151 || isKa152 || isKa153 || isKa154) && (
            <Ka151YouYouthpassSection
              context={draft.context}
              plan={draft.ka151YouPlan || DEFAULT_KA151_YOU_PLAN}
              youthpass={draft.ka151Youthpass || DEFAULT_KA151_YOU_YOUTHPASS}
              coordinatorName={draft.qualityTeam.coordinatorName}
              legalRepresentativeName={draft.qualityTeam.legalRepresentativeName}
              onChange={(updatedYouthpass: Ka151YouYouthpassPlan) =>
                store.setApplicationDraft({
                  ka151Youthpass: updatedYouthpass,
                })
              }
            />
          )}

          {activeSection === 'orgProfile' && !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && (
            isSch ? (
              <Ka122SchOrgProfileSection
                data={draft.schOrgProfile || DEFAULT_KA122_SCH_ORG_PROFILE}
                onChange={(updated: Partial<Ka122SchOrgProfile>) =>
                  store.setApplicationDraft({
                    schOrgProfile: {
                      ...(draft.schOrgProfile || DEFAULT_KA122_SCH_ORG_PROFILE),
                      ...updated,
                    },
                  })
                }
                onSwitchToKa121={() => handleFormTypeChange('KA121')}
              />
            ) : isAdu ? (
              <Ka122AduOrgProfileSection
                data={draft.aduOrgProfile || DEFAULT_KA122_ADU_ORG_PROFILE}
                onChange={(updated: Partial<Ka122AduOrgProfile>) =>
                  store.setApplicationDraft({
                    aduOrgProfile: {
                      ...(draft.aduOrgProfile || DEFAULT_KA122_ADU_ORG_PROFILE),
                      ...updated,
                    },
                  })
                }
                onSwitchToKa121={() => handleFormTypeChange('KA121')}
              />
            ) : (
              <OrgProfileSection
                data={draft.orgProfile}
                onChange={(updated) =>
                  store.setApplicationDraft({
                    orgProfile: { ...draft.orgProfile, ...updated },
                  })
                }
                ka120ImportedFields={draft.ka120ImportedFields}
              />
            )
          )}

          {activeSection === 'needsObjectives' && !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && (
            isSch ? (
              <Ka122SchNeedsPedagogySection
                plan={draft.schPedagogicalPlan || defaultSchPedagogicalPlan()}
                needs={draft.needs}
                objectives={draft.objectives}
                priorityTopics={draft.qualityTeam.priorityTopics}
                onChangePlan={(updated) =>
                  store.setApplicationDraft({
                    schPedagogicalPlan: {
                      ...(draft.schPedagogicalPlan || defaultSchPedagogicalPlan()),
                      ...updated,
                    },
                  })
                }
                onChangeNeeds={(needs) => store.setApplicationDraft({ needs })}
                onChangeObjectives={(objectives) => store.setApplicationDraft({ objectives })}
                onChangePriorityTopics={(priorityTopics) =>
                  store.setApplicationDraft({
                    qualityTeam: { ...draft.qualityTeam, priorityTopics },
                  })
                }
              />
            ) : isAdu ? (
              <Ka122AduNeedsDisseminationSection
                plan={draft.aduPedagogicalPlan || defaultAduPedagogicalPlan()}
                dissemination={draft.aduDissemination || DEFAULT_KA122_ADU_DISSEMINATION}
                needs={draft.needs}
                objectives={draft.objectives}
                priorityTopics={draft.qualityTeam.priorityTopics}
                onChangePlan={(updated: Partial<Ka122AduPedagogicalPlan>) =>
                  store.setApplicationDraft({
                    aduPedagogicalPlan: {
                      ...(draft.aduPedagogicalPlan || defaultAduPedagogicalPlan()),
                      ...updated,
                    },
                  })
                }
                onChangeDissemination={(updated: Partial<Ka122AduDisseminationCriteria>) =>
                  store.setApplicationDraft({
                    aduDissemination: {
                      ...(draft.aduDissemination || DEFAULT_KA122_ADU_DISSEMINATION),
                      ...updated,
                    },
                  })
                }
                onChangeNeeds={(needs) => store.setApplicationDraft({ needs })}
                onChangeObjectives={(objectives) => store.setApplicationDraft({ objectives })}
                onChangePriorityTopics={(priorityTopics) =>
                  store.setApplicationDraft({
                    qualityTeam: { ...draft.qualityTeam, priorityTopics },
                  })
                }
              />
            ) : (
              <NeedsObjectivesSection
                needs={draft.needs}
                objectives={draft.objectives}
                priorityTopics={draft.qualityTeam.priorityTopics}
                onChangeNeeds={(needs) => store.setApplicationDraft({ needs })}
                onChangeObjectives={(objectives) => store.setApplicationDraft({ objectives })}
                onChangePriorityTopics={(priorityTopics) =>
                  store.setApplicationDraft({
                    qualityTeam: { ...draft.qualityTeam, priorityTopics },
                  })
                }
                ka120ImportedFields={draft.ka120ImportedFields}
              />
            )
          )}

          {activeSection === 'activityDetails' && (
            isSch ? (
              <Ka122SchActivitiesSection
                activities={
                  draft.schActivities && draft.schActivities.length > 0
                    ? draft.schActivities
                    : defaultSchActivities()
                }
                orgProfile={draft.schOrgProfile || DEFAULT_KA122_SCH_ORG_PROFILE}
                projectDurationMonths={draft.context.projectDurationMonths || 12}
                pedagogicalPlan={draft.schPedagogicalPlan}
                onChangeActivities={handleSchActivitiesChange}
              />
            ) : isAdu ? (
              <Ka122AduActivitiesSection
                activities={
                  draft.aduActivities && draft.aduActivities.length > 0
                    ? draft.aduActivities
                    : defaultAduActivities()
                }
                orgProfile={draft.aduOrgProfile || DEFAULT_KA122_ADU_ORG_PROFILE}
                projectDurationMonths={draft.context.projectDurationMonths || 12}
                pedagogicalPlan={draft.aduPedagogicalPlan}
                dissemination={draft.aduDissemination || DEFAULT_KA122_ADU_DISSEMINATION}
                onChangeActivities={handleAduActivitiesChange}
              />
            ) : (
              <ActivityDetailsSection
                data={draft.activityDetails}
                formType={formType}
                sectorCode={draft.context.sectorCode || 'VET'}
                onChange={(updated) =>
                  store.setApplicationDraft({
                    activityDetails: { ...draft.activityDetails, ...updated },
                  })
                }
              />
            )
          )}

          {activeSection === 'qualityTeam' && !isKa121 && (
            <QualityTeamSection
              data={draft.qualityTeam}
              onChange={(updated) =>
                store.setApplicationDraft({
                  qualityTeam: { ...draft.qualityTeam, ...updated },
                })
              }
              ka120ImportedFields={draft.ka120ImportedFields}
            />
          )}

          {activeSection === 'declarations' && (
            <DeclarationsSection
              data={draft.declarations}
              formType={formType}
              onChange={(updated) =>
                store.setApplicationDraft({
                  declarations: { ...draft.declarations, ...updated },
                })
              }
            />
          )}

          {activeSection === 'aiQuestions' && (
            <AiOfficialQuestionsSection
              draft={draft}
              schoolProfile={store.schoolProfile}
              onChangeAnswers={(answers) =>
                store.setApplicationDraft({
                  generatedAnswers: answers,
                })
              }
              onExportJson={handleExportJson}
              onExportPdf={handleExportPdf}
            />
          )}

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-200">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                if (currentSectionIndex > 0) {
                  setActiveSection(SECTIONS[currentSectionIndex - 1].id);
                  window.scrollTo({ top: 150, behavior: 'smooth' });
                }
              }}
              disabled={currentSectionIndex === 0}
              className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${currentSectionIndex === 0
                ? 'opacity-40 cursor-not-allowed bg-slate-50 text-slate-400 border-slate-200'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
            >
              {locale === 'tr' ? 'Önceki Bölüm' : 'Previous Section'}
            </button>

            <span className="text-xs text-slate-500 font-semibold" suppressHydrationWarning>
              {locale === 'tr' ? 'Bölüm' : 'Section'} {currentSectionIndex + 1} / {SECTIONS.length}
            </span>

            {currentSectionIndex < SECTIONS.length - 1 ? (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setActiveSection(SECTIONS[currentSectionIndex + 1].id);
                  window.scrollTo({ top: 150, behavior: 'smooth' });
                }}
                className="px-5 py-2 rounded-lg text-xs font-bold bg-blue-700 text-white hover:bg-blue-800 transition-all shadow-xs"
              >
                {locale === 'tr' ? 'Sonraki Bölüm' : 'Next Section'}
              </button>
            ) : (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  window.scrollTo({ top: 300, behavior: 'smooth' });
                  triggerToast(locale === 'tr' ? 'Tüm taslak bölümleri hazır. Resmi form sorularını yukarıdan inceleyebilirsiniz.' : 'All draft sections are prepared. You can review official form answers above.');
                }}
                className="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 transition-all shadow-xs flex items-center gap-1.5"
              >
                <span>✓</span> {locale === 'tr' ? 'Taslak Tamamlandı' : 'Draft Completed'}
              </button>
            )}
          </div>

          {/* Help & Support Notice for Application Draft */}
          <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span>💡</span>
              <span>
                {locale === 'tr'
                  ? 'Taslak hazırlığı veya resmi form maddeleriyle ilgili yardıma mı ihtiyacınız var?'
                  : 'Need help with draft preparation or official application questions?'}
              </span>
            </div>
            <div>
              <span>{locale === 'tr' ? 'Destek masası: ' : 'Need help? Contact: '}</span>
              <a href="mailto:info@erasmusmobility.com" className="font-bold text-blue-700 hover:underline">
                info@erasmusmobility.com
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-slate-800 animate-in fade-in slide-in-from-bottom duration-200 flex items-center gap-2">
          <span>ℹ️</span>
          <span>{saveToast}</span>
        </div>
      )}

      <AppFooter />

      {/* KA120 Preview & Edit Modal */}
      <Ka120ImportPreviewModal
        isOpen={isKa120ModalOpen}
        extractedData={extractedKa120Data}
        onClose={() => setIsKa120ModalOpen(false)}
        onConfirm={handleConfirmKa120Import}
      />
    </div>
  );
}
