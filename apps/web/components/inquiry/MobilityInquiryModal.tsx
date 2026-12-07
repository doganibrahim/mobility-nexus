'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useUser } from '@clerk/nextjs';
import { useTranslation } from '../../lib/i18n';
import { useAppStore, MobilityInquiry } from '../../lib/store';
import { validateYouthApplicationOrInquiry } from '../../lib/marketplace-sector-helpers';
import {
  KA131_ISCED_F_OPTIONS,
  KA131_STUDY_CYCLES,
  KA131_TRAINEESHIP_MODES,
  Ka131TraineeshipMode,
  validateKa131TraineeshipPlan,
} from '../../lib/ka131-hed-helpers';
import type {
  AccreditationStatus,
  ActionCode,
  EligibilityDecisionInput,
  EligibilityRecommendedAction,
  Ka131StudyCycle,
} from '@mobility-nexus/types';
import DecisionEngineCard from '../gateway/DecisionEngineCard';
import InquiryStepIndicator from './InquiryStepIndicator';
import PostSubmissionRoadmap from './PostSubmissionRoadmap';

interface MobilityInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetHost: {
    hostId?: string;
    hostName: string;
    hostCountry: string;
    organisationType?: string;
    oid?: string;
  };
  initialProjectType?: MobilityInquiry['projectType'];
  onSuccess?: (inquiry: MobilityInquiry) => void;
  onNavigateToSent?: () => void;
}

export default function MobilityInquiryModal({
  isOpen,
  onClose,
  targetHost,
  initialProjectType,
  onSuccess,
  onNavigateToSent,
}: MobilityInquiryModalProps) {
  const { t, locale } = useTranslation();
  const store = useAppStore();
  const { isSignedIn } = useUser();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isEn = locale === 'en';

  // Step Management: 1 = Mobility Type & Participants, 2 = Logistics & Contact
  const [step, setStep] = useState<1 | 2>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form State initialized from active store (no silent mock fallbacks)
  const schoolName = store.schoolProfile.schoolName || store.currentOrg?.name || '';
  const schoolCity = store.schoolProfile.city || store.currentOrg?.city || '';
  const schoolOid = store.schoolProfile.oid || store.currentOrg?.oid || '';
  const [projectType, setProjectType] = useState<MobilityInquiry['projectType']>(
    initialProjectType || (store.schoolProfile.accredited === 'yes' ? 'KA121' : 'KA122'),
  );
  useEffect(() => {
    if (initialProjectType) {
      setProjectType(initialProjectType);
    }
  }, [initialProjectType, isOpen]);
  const isYouthInquiry = projectType.endsWith('-YOU');
  const isKa152Inquiry = projectType === 'KA152-YOU';
  const isHedInquiry = projectType === 'KA131-HED';

  // KA131-HED Traineeship state (prefilled from HED ECHE profile if available)
  const hedAccred = store.currentOrg?.sectorAccreditations?.HED;
  const [hedStudyCycle, setHedStudyCycle] = useState<Ka131StudyCycle>('BACHELOR');
  const [hedMode, setHedMode] = useState<Ka131TraineeshipMode>('LONG_TERM_SMP');
  const [hedDurationMonths, setHedDurationMonths] = useState(3);
  const [hedIscedF, setHedIscedF] = useState('0613');
  const [hedEscoSkillsInput, setHedEscoSkillsInput] = useState('');
  const [hedEcheCode, setHedEcheCode] = useState(
    hedAccred?.echeCode || hedAccred?.accreditationCode || '',
  );
  const [hedErasmusCode, setHedErasmusCode] = useState(hedAccred?.erasmusCode || '');
  const [hedOlaRequired, setHedOlaRequired] = useState(true);

  // Step 1: Mobility Parameters
  const [vetField, setVetField] = useState(store.escoIsced.vetField || '');
  const [participantCount, setParticipantCount] = useState(
    store.participantProfile.participantCount || 1,
  );
  const [accompanyingCount, setAccompanyingCount] = useState(
    store.participantProfile.accompanyingPersonsCount || 0,
  );
  const [durationDays, setDurationDays] = useState(14);
  const [startDate, setStartDate] = useState(store.participantProfile.startDate || '');
  const [endDate, setEndDate] = useState(store.participantProfile.endDate || '');
  const [youthAgeRange, setYouthAgeRange] = useState('13-30');
  const [groupLeaderName, setGroupLeaderName] = useState('');
  const [groupLeaderAge, setGroupLeaderAge] = useState(24);
  const [groupLeaderEmail, setGroupLeaderEmail] = useState('');
  const [apvRequested, setApvRequested] = useState(false);

  // Step 2: Logistics & Contact Info
  const [reqAccommodation, setReqAccommodation] = useState(true);
  const [reqMeals, setReqMeals] = useState(true);
  const [reqTransfers, setReqTransfers] = useState(false);
  const [reqInclusion, setReqInclusion] = useState(false);

  const [contactName, setContactName] = useState(
    store.currentOrg?.settings?.userFullName || '',
  );
  const [contactEmail, setContactEmail] = useState(
    store.currentOrg?.settings?.userEmail || '',
  );
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdInquiry, setCreatedInquiry] = useState<MobilityInquiry | null>(null);

  if (!isOpen || !mounted) return null;

  // Validate step 1 before proceeding to step 2
  const handleNextStep = () => {
    if (!vetField || vetField.trim() === '') {
      setValidationError(
        locale === 'tr'
          ? 'Lütfen mesleki eğitim alanını / bölümünü belirtin.'
          : 'Please specify the vocational field / sector.',
      );
      return;
    }
    if (participantCount < 1) {
      setValidationError(
        locale === 'tr'
          ? 'Katılımcı sayısı en az 1 olmalıdır.'
          : 'Learner count must be at least 1.',
      );
      return;
    }
    if (durationDays < 1) {
      setValidationError(
        locale === 'tr'
          ? 'Hareketlilik süresi en az 1 gün olmalıdır.'
          : 'Mobility duration must be at least 1 day.',
      );
      return;
    }
    if (!startDate || !endDate) {
      setValidationError(
        locale === 'tr'
          ? 'Lütfen hedef başlangıç ve bitiş tarihlerini seçin.'
          : 'Please select both target start and end dates.',
      );
      return;
    }

    const youthCheck = validateYouthApplicationOrInquiry({
      projectType,
      groupSize: participantCount,
      groupLeaderName,
      groupLeaderAge,
      locale: isEn ? 'en' : 'tr',
    });
    if (!youthCheck.isValid) {
      setValidationError(youthCheck.error || null);
      return;
    }

    if (isHedInquiry) {
      const hedCheck = validateKa131TraineeshipPlan({
        echeCode: hedEcheCode,
        erasmusCode: hedErasmusCode,
        studyCycle: hedStudyCycle,
        traineeshipMode: hedMode,
        durationMonths: hedDurationMonths,
        durationDays,
        hasVirtualComponent: hedMode === 'BLENDED_BIP',
        iscedFCode: hedIscedF,
        olaRequired: hedOlaRequired,
      });
      if (!hedCheck.isValid) {
        const firstErr = hedCheck.issues.find((i) => i.severity === 'error');
        setValidationError(
          firstErr ? (isEn ? firstErr.messageEn : firstErr.messageTr) : null,
        );
        return;
      }
    }

    setValidationError(null);
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim() || !targetHost.hostId || !contactName.trim() || !contactEmail.trim()) {
      setValidationError(
        isEn
          ? 'Please complete your school profile and provide contact name & email before submitting.'
          : 'Göndermeden önce okul profilinizi tamamlayın ve iletişim adı ile e-posta adresini girin.',
      );
      return;
    }
    setValidationError(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const fullNotes = reqInclusion
        ? `${notes}\n[${isEn ? 'Inclusion Support / Special Accessibility Requested' : 'Engelsiz Erişim / Inclusion Desteği Talep Edildi'}]`
        : notes;

      const inquiry = store.sendInquiry({
        isMock: false,
        schoolName,
        schoolCity,
        schoolOid,
        schoolContactName: contactName,
        schoolContactEmail: contactEmail,
        projectType,
        hostId: targetHost.hostId || '',
        hostName: targetHost.hostName,
        hostCountry: targetHost.hostCountry,
        vetField,
        iscedCode: store.escoIsced.iscedCode || '',
        participantCount: Number(participantCount),
        accompanyingPersonsCount: Number(accompanyingCount),
        durationDays: Number(durationDays),
        targetStartDate: startDate,
        targetEndDate: endDate,
        logisticsRequired: {
          accommodation: reqAccommodation,
          meals: reqMeals,
          transfers: reqTransfers,
        },
        ...(isYouthInquiry
          ? {
              youthGroupDetails: {
                youthActionCode: projectType as 'KA151-YOU' | 'KA152-YOU' | 'KA153-YOU',
                groupSize: Number(participantCount),
                ageRange: projectType === 'KA153-YOU' ? 'NO_AGE_LIMIT' : youthAgeRange,
                groupLeaderName: groupLeaderName.trim() || undefined,
                groupLeaderAge: isKa152Inquiry ? Number(groupLeaderAge) : undefined,
                groupLeaderEmail: groupLeaderEmail.trim() || undefined,
                apvRequested,
              },
            }
          : {}),
        ...(isHedInquiry
          ? {
              hedTraineeshipDetails: {
                studyCycle: hedStudyCycle,
                traineeshipMode: hedMode,
                durationMonths: hedMode === 'LONG_TERM_SMP' ? hedDurationMonths : undefined,
                iscedFCode: hedIscedF,
                escoSkills: hedEscoSkillsInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                echeCode: hedEcheCode.trim() || undefined,
                erasmusCode: hedErasmusCode.trim() || undefined,
                olaRequired: hedOlaRequired,
              },
            }
          : {}),
        notes: fullNotes,
      });

      setIsSubmitting(false);
      setIsSuccess(true);
      setCreatedInquiry(inquiry);
      if (onSuccess) onSuccess(inquiry);
    }, 400);
  };

  const handleViewSentInquiries = () => {
    onClose();
    if (onNavigateToSent) {
      onNavigateToSent();
    } else {
      const el = document.getElementById('sent-inquiries');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else if (typeof window !== 'undefined') {
        window.location.href = '/school/pipeline#sent-inquiries';
      }
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white border-2 border-slate-300 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-start justify-between gap-4 border-b border-slate-800 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">✉️</span>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                {locale === 'tr' ? 'Resmi Ön Talep İletişimi' : 'Institutional Mobility Inquiry'}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1 m-0">
              {t.inquiry.modalTitle}
            </h3>
            <p className="text-xs text-slate-300 mt-1 m-0 leading-relaxed">
              {t.inquiry.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 text-xl font-bold leading-none cursor-pointer"
            aria-label={t.inquiry.closeBtn}
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs text-slate-800">
          {isSuccess && createdInquiry ? (
            /* Post-Submission Visual 3-Phase Roadmap */
            <PostSubmissionRoadmap
              inquiry={createdInquiry}
              targetHost={targetHost}
              onClose={onClose}
              onNavigateToDashboard={handleViewSentInquiries}
              isSignedIn={isSignedIn}
            />
          ) : (
            /* 2-Step Multi-Step Inquiry Form */
            <div className="space-y-5">
              {/* Interactive Step Indicator */}
              <InquiryStepIndicator
                currentStep={step}
                onStepClick={(targetStep) => {
                  if (targetStep === 1) {
                    setStep(1);
                  } else {
                    handleNextStep();
                  }
                }}
              />

              {/* Validation Warning Alert */}
              {validationError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center justify-between animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{validationError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setValidationError(null)}
                    className="text-amber-700 hover:text-amber-950 font-bold ml-2 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* STEP 1: Mobility Type, Dates & Participants */}
              {step === 1 && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Partner Overview Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50">
                      <span className="text-[10px] font-bold uppercase text-blue-800 block mb-1">
                        🏛️ {t.inquiry.senderOrgTitle}
                      </span>
                      <div className="font-bold text-slate-900 truncate">{schoolName}</div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {schoolCity} • OID:{' '}
                        <span className="font-mono font-bold text-slate-800">{schoolOid}</span> (
                        {projectType})
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50">
                      <span className="text-[10px] font-bold uppercase text-emerald-800 block mb-1">
                        🏢 {t.inquiry.targetHostTitle}
                      </span>
                      <div className="font-bold text-slate-900 truncate">
                        {targetHost.hostName}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {targetHost.hostCountry} • {targetHost.organisationType || 'Enterprise'}{' '}
                        {targetHost.oid ? `• OID: ${targetHost.oid}` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Canlı Uygunluk Karar Motoru Şeridi (PKG-EXP-27) */}
                  {(() => {
                    const resolvedAction: ActionCode =
                      projectType === 'KA121'
                        ? 'KA121-VET'
                        : projectType === 'KA122'
                          ? 'KA122-VET'
                          : (projectType as ActionCode);
                    const accStatus: AccreditationStatus =
                      store.currentOrg?.accreditationStatus ||
                      (store.schoolProfile.accredited === 'yes'
                        ? 'YES'
                        : store.schoolProfile.accredited === 'no'
                          ? 'NO'
                          : 'UNKNOWN');
                    const hostCountryCode =
                      targetHost.hostCountry && targetHost.hostCountry.trim().length === 2
                        ? targetHost.hostCountry.trim().toUpperCase()
                        : undefined;
                    const inquiryEligibilityInput: EligibilityDecisionInput = {
                      actionCode: resolvedAction,
                      sendingCountryCode: store.currentOrg?.countryCode || 'TR',
                      receivingCountryCode: hostCountryCode,
                      accreditationStatus: accStatus,
                      hasEche: isHedInquiry ? Boolean(hedEcheCode.trim()) : undefined,
                      echeCode: isHedInquiry ? hedEcheCode : undefined,
                      ka131TraineeshipMode: isHedInquiry ? hedMode : undefined,
                      durationMonths: isHedInquiry && hedMode === 'LONG_TERM_SMP' ? hedDurationMonths : undefined,
                      durationDays: !isHedInquiry || hedMode !== 'LONG_TERM_SMP' ? durationDays : undefined,
                      participantCount,
                      groupLeaderAge: isKa152Inquiry ? groupLeaderAge : undefined,
                      apvEnabled: isYouthInquiry ? apvRequested : undefined,
                      organisationCapabilities: store.currentOrg?.capabilities,
                      requestedRole: 'SENDING',
                    };
                    return (
                      <DecisionEngineCard
                        eligibilityInput={inquiryEligibilityInput}
                        onApplyRecommendedAction={(rec: EligibilityRecommendedAction) => {
                          if (rec.actionCode.startsWith('KA122-')) {
                            setProjectType('KA122');
                          } else if (rec.actionCode.startsWith('KA121-')) {
                            setProjectType('KA121');
                          } else if (
                            rec.actionCode === 'KA151-YOU' ||
                            rec.actionCode === 'KA152-YOU' ||
                            rec.actionCode === 'KA153-YOU' ||
                            rec.actionCode === 'KA131-HED'
                          ) {
                            setProjectType(rec.actionCode);
                          }
                        }}
                        compact
                      />
                    );
                  })()}

                  {/* Mobility Parameters Card */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                    <span className="font-bold text-slate-900 block text-xs border-b border-slate-200 pb-2 flex items-center justify-between">
                      <span>📋 {t.inquiry.mobilityDetailsTitle}</span>
                      <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {t.inquiry.stepBadge} 1/2
                      </span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-3">
                        <label className="font-semibold text-slate-700 block mb-1">
                          📑 {locale === 'tr' ? 'Erasmus+ Eylem Türü' : 'Erasmus+ Action Type'}
                        </label>
                        <select
                          value={projectType}
                          onChange={(e) => {
                            setProjectType(e.target.value as MobilityInquiry['projectType']);
                            if (validationError) setValidationError(null);
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          <option value="KA121">KA121 — {locale === 'tr' ? 'Akredite Hareketlilik (VET/SCH/ADU)' : 'Accredited Mobility (VET/SCH/ADU)'}</option>
                          <option value="KA122">KA122 — {locale === 'tr' ? 'Kısa Dönemli Proje (VET/SCH/ADU)' : 'Short-term Project (VET/SCH/ADU)'}</option>
                          <option value="KA131-HED">KA131-HED — {locale === 'tr' ? 'Üniversite Staj Hareketliliği (SMP / Doktora / BIP / OLA)' : 'Higher Education Traineeships (SMP / Doctoral / BIP / OLA)'}</option>
                          <option value="KA151-YOU">KA151-YOU — {locale === 'tr' ? 'Akredite Gençlik Kuruluşu' : 'Accredited Youth Organisation'}</option>
                          <option value="KA152-YOU">KA152-YOU — {locale === 'tr' ? 'Gençlik Değişimleri (13–30 Yaş)' : 'Youth Exchanges (Ages 13–30)'}</option>
                          <option value="KA153-YOU">KA153-YOU — {locale === 'tr' ? 'Gençlik Çalışanlarının Hareketliliği (Yaş Sınırı Yok)' : 'Mobility of Youth Workers (No Age Cap)'}</option>
                        </select>
                      </div>

                      {isHedInquiry && (
                        <div className="sm:col-span-3 p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 space-y-3">
                          <div className="text-[11px] font-black uppercase tracking-wider text-purple-900">
                            🎓 {locale === 'tr' ? 'KA131-HED Üniversite Staj & OLA Parametreleri' : 'KA131-HED University Traineeship & OLA Parameters'}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                {locale === 'tr' ? 'Öğrenim Kademesi' : 'Study Cycle'}
                              </label>
                              <select
                                value={hedStudyCycle}
                                onChange={(e) => setHedStudyCycle(e.target.value as Ka131StudyCycle)}
                                className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs"
                              >
                                {KA131_STUDY_CYCLES.map((c) => (
                                  <option key={c.code} value={c.code}>
                                    {locale === 'tr' ? c.labelTr : c.labelEn}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                {locale === 'tr' ? 'Staj Süre Modu' : 'Traineeship Mode'}
                              </label>
                              <select
                                value={hedMode}
                                onChange={(e) => {
                                  const next = e.target.value as Ka131TraineeshipMode;
                                  setHedMode(next);
                                  if (next === 'LONG_TERM_SMP') setDurationDays(hedDurationMonths * 30);
                                  else if (durationDays > 30 || durationDays < 5) setDurationDays(14);
                                }}
                                className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs"
                              >
                                {KA131_TRAINEESHIP_MODES.map((m) => (
                                  <option key={m.code} value={m.code}>
                                    {locale === 'tr' ? `${m.labelTr} (${m.boundsTr})` : `${m.labelEn} (${m.boundsEn})`}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                {locale === 'tr' ? 'ECHE Belge Numarası *' : 'ECHE Charter Code *'}
                              </label>
                              <input
                                type="text"
                                value={hedEcheCode}
                                onChange={(e) => setHedEcheCode(e.target.value)}
                                placeholder="220001-EPP-1-2021-1-TR-EPPKA1-ECHE"
                                className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                {locale === 'tr' ? 'Erasmus Kodu' : 'Erasmus Code'}
                              </label>
                              <input
                                type="text"
                                value={hedErasmusCode}
                                onChange={(e) => setHedErasmusCode(e.target.value.toUpperCase())}
                                placeholder="TR ANKARA01"
                                className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                {locale === 'tr' ? 'ISCED-F Alanı' : 'ISCED-F Field'}
                              </label>
                              <select
                                value={hedIscedF}
                                onChange={(e) => setHedIscedF(e.target.value)}
                                className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs"
                              >
                                {KA131_ISCED_F_OPTIONS.map((o) => (
                                  <option key={o.code} value={o.code}>
                                    {locale === 'tr' ? o.labelTr : o.labelEn}
                                  </option>
                                ))}
                              </select>
                            </div>
                            {hedMode === 'LONG_TERM_SMP' && (
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                  {locale === 'tr' ? 'Staj Süresi (Ay, 2–12)' : 'Duration (Months, 2–12)'}
                                </label>
                                <input
                                  type="number"
                                  min={2}
                                  max={12}
                                  value={hedDurationMonths}
                                  onChange={(e) => {
                                    const m = Number(e.target.value) || 2;
                                    setHedDurationMonths(m);
                                    setDurationDays(m * 30);
                                  }}
                                  className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs"
                                />
                              </div>
                            )}
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                {locale === 'tr' ? 'ESCO Becerileri (virgülle)' : 'ESCO Skills (comma-separated)'}
                              </label>
                              <input
                                type="text"
                                value={hedEscoSkillsInput}
                                onChange={(e) => setHedEscoSkillsInput(e.target.value)}
                                placeholder="Python, CAD, Data Analysis"
                                className="w-full p-2 rounded-lg border border-purple-200 bg-white text-xs"
                              />
                            </div>
                            <label className="sm:col-span-2 inline-flex items-center gap-2 text-[11px] font-bold text-purple-900 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={hedOlaRequired}
                                onChange={(e) => setHedOlaRequired(e.target.checked)}
                                className="rounded border-purple-300 text-purple-700"
                              />
                              <span>
                                {locale === 'tr'
                                  ? 'Online Learning Agreement (OLA) dijital imza süreci talep ediyorum'
                                  : 'Request Online Learning Agreement (OLA) digital sign-off'}
                              </span>
                            </label>
                          </div>
                        </div>
                      )}

                      <div className="sm:col-span-3">
                        <label className="font-semibold text-slate-700 block mb-1">
                          {isYouthInquiry
                            ? locale === 'tr'
                              ? 'Gençlik Projesi Teması / Eğitim Alanı *'
                              : 'Youth Project Theme / Training Topic *'
                            : `${t.inquiry.fieldLabel} *`}
                        </label>
                        <input
                          type="text"
                          value={vetField}
                          onChange={(e) => {
                            setVetField(e.target.value);
                            if (validationError) setValidationError(null);
                          }}
                          placeholder={
                            locale === 'tr'
                              ? 'Örn: Bilişim Teknolojileri / CNC Torna / Gastronomi'
                              : 'e.g. Information Technologies / CNC Machining / Culinary Arts'
                          }
                          required
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">
                          👥 {t.inquiry.participantsLabel} *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={participantCount}
                          onChange={(e) => setParticipantCount(Number(e.target.value))}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">
                          🧑‍🏫 {locale === 'tr' ? 'Refakatçi Personel' : 'Accompanying Staff'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={10}
                          value={accompanyingCount}
                          onChange={(e) => setAccompanyingCount(Number(e.target.value))}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">
                          ⏱️ {t.inquiry.durationLabel} *
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            max={90}
                            value={durationDays}
                            onChange={(e) => setDurationDays(Number(e.target.value))}
                            className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                          <span className="text-slate-500 font-bold shrink-0">
                            {locale === 'tr' ? 'Gün' : 'Days'}
                          </span>
                        </div>
                      </div>

                      <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">
                            📅 {locale === 'tr' ? 'Hedef Başlangıç' : 'Target Start Date'} *
                          </label>
                          <input
                            type="date"
                            value={startDate}
                            onChange={(e) => {
                              setStartDate(e.target.value);
                              if (validationError) setValidationError(null);
                            }}
                            className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">
                            📅 {locale === 'tr' ? 'Hedef Bitiş' : 'Target End Date'} *
                          </label>
                          <input
                            type="date"
                            value={endDate}
                            onChange={(e) => {
                              setEndDate(e.target.value);
                              if (validationError) setValidationError(null);
                            }}
                            className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                      </div>

                      {/* Youth Group Size & 18+ Group Leader Information */}
                      {isYouthInquiry && (
                        <div className="sm:col-span-3 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                          <div className="font-bold text-amber-950 text-xs">
                            🌍{' '}
                            {locale === 'tr'
                              ? 'Gençlik Grubu Büyüklüğü ve Grup Lideri Bilgileri'
                              : 'Youth Group Size & Group Leader Details'}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="font-semibold text-slate-700 block mb-1">
                                {locale === 'tr' ? 'Grup Lideri Adı Soyadı' : 'Group Leader Full Name'}
                                {isKa152Inquiry ? ' *' : ''}
                              </label>
                              <input
                                type="text"
                                value={groupLeaderName}
                                onChange={(e) => setGroupLeaderName(e.target.value)}
                                placeholder={locale === 'tr' ? '18+ Grup lideri adı' : '18+ Group leader name'}
                                className="w-full p-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-slate-700 block mb-1">
                                {locale === 'tr' ? 'Grup Lideri E-posta' : 'Group Leader Email'}
                              </label>
                              <input
                                type="email"
                                value={groupLeaderEmail}
                                onChange={(e) => setGroupLeaderEmail(e.target.value)}
                                placeholder="leader@organisation.org"
                                className="w-full p-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-slate-700 block mb-1">
                                {locale === 'tr' ? 'Grup Lideri Yaşı (18+)' : 'Group Leader Age (18+)'}
                                {isKa152Inquiry ? ' *' : ''}
                              </label>
                              <input
                                type="number"
                                min={18}
                                max={99}
                                value={groupLeaderAge}
                                onChange={(e) => setGroupLeaderAge(Number(e.target.value) || 18)}
                                className="w-full p-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-slate-700 block mb-1">
                                {locale === 'tr' ? 'Katılımcı Yaş Aralığı' : 'Participant Age Range'}
                              </label>
                              <input
                                type="text"
                                disabled={projectType === 'KA153-YOU'}
                                value={
                                  projectType === 'KA153-YOU'
                                    ? locale === 'tr'
                                      ? 'Yaş Sınırı Yok'
                                      : 'No Upper Age Limit'
                                    : youthAgeRange
                                }
                                onChange={(e) => setYouthAgeRange(e.target.value)}
                                placeholder="13-30"
                                className="w-full p-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100 text-xs text-slate-900"
                              />
                            </div>
                          </div>
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={apvRequested}
                              onChange={(e) => setApvRequested(e.target.checked)}
                              className="h-4 w-4 rounded accent-blue-700"
                            />
                            <span>
                              {locale === 'tr'
                                ? 'Ön Hazırlık Ziyareti (APV — 1–2 Gün) talep ediyoruz'
                                : 'Request Advance Planning Visit (APV — 1–2 Days)'}
                            </span>
                          </label>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 1 Actions */}
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      {t.inquiry.cancelBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <span>{t.inquiry.nextStepBtn}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Logistics Preferences & Contact */}
              {step === 2 && (
                <form onSubmit={handleSubmit} className="space-y-4 animate-fadeIn">
                  {/* Step 1 Recap Summary Banner */}
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5 truncate">
                      <div className="font-bold text-slate-900 truncate">
                        <span>{vetField}</span>
                        <span className="text-slate-500 font-normal">
                          {' '}
                          • {participantCount} {locale === 'tr' ? 'Öğrenci' : 'Learners'}
                          {accompanyingCount > 0 &&
                            ` (+${accompanyingCount} ${locale === 'tr' ? 'refakatçi' : 'staff'})`}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">
                        📅 {startDate} → {endDate} ({durationDays} {locale === 'tr' ? 'Gün' : 'Days'})
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[11px] font-bold text-blue-700 hover:text-blue-900 underline shrink-0 cursor-pointer"
                    >
                      {locale === 'tr' ? '✏️ Değiştir' : '✏️ Edit'}
                    </button>
                  </div>

                  {/* Logistics Requirements */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <span className="font-bold text-slate-900 block text-xs border-b border-slate-200 pb-2 flex items-center justify-between">
                      <span>🏨 {t.inquiry.logisticsLabel}</span>
                      <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {t.inquiry.stepBadge} 2/2
                      </span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={reqAccommodation}
                          onChange={(e) => setReqAccommodation(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                        />
                        <span className="font-medium text-slate-800">
                          🏨 {locale === 'tr' ? 'Konaklama Hizmeti Şartı' : 'Accommodation Required'}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={reqMeals}
                          onChange={(e) => setReqMeals(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                        />
                        <span className="font-medium text-slate-800">
                          🍽️ {locale === 'tr' ? 'Yemek Hizmeti Desteği' : 'Meals Required'}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={reqTransfers}
                          onChange={(e) => setReqTransfers(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                        />
                        <span className="font-medium text-slate-800">
                          🚗 {locale === 'tr' ? 'Transfer & Yerel Ulaşım' : 'Airport & Local Transfer'}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={reqInclusion}
                          onChange={(e) => setReqInclusion(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                        />
                        <span className="font-medium text-slate-800">
                          ♿ {t.inquiry.reqInclusionLabel}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* School Coordinator Contact & Institutional Note */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <span className="font-bold text-slate-900 block text-xs border-b border-slate-200 pb-2">
                      👤 {locale === 'tr' ? 'İletişim & Koordinatör Bilgileri' : 'Contact & Coordinator Info'}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">
                          {locale === 'tr' ? 'Yetkili Adı / Unvanı' : 'Coordinator Name'} *
                        </label>
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          required
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">
                          {locale === 'tr' ? 'İletişim E-Postası' : 'Contact Email'} *
                        </label>
                        <input
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          required
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        💬 {t.inquiry.notesLabel}
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.inquiry.notesPlaceholder}
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Step 2 Actions */}
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      {t.inquiry.prevStepBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <span>{isSubmitting ? '⏳' : '✉️'}</span>
                      <span>
                        {isSubmitting
                          ? locale === 'tr'
                            ? 'İletiliyor...'
                            : 'Sending...'
                          : t.inquiry.submitBtn}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
