'use client';

import React from 'react';
import {
  ADULT_LEARNER_PROFILES,
  AdultLearnerProfileCode,
  DEFAULT_KA122_ADU_LEARNER_INCLUSION,
  KA122_ADU_RULES,
  Ka122AduActivityItem,
  Ka122AduActivityTypeCode,
  Ka122AduDisseminationCriteria,
  Ka122AduLearnerInclusionSupport,
  Ka122AduOrgProfile,
  Ka122AduPedagogicalPlan,
  OFFICIAL_ADU_ACTIVITIES,
  evaluateKa122AduDecisionMatrix,
  isAduLearnerActivity,
  validateKa122AduActivity,
} from '../../../lib/application-draft-schema';
import { ERASMUS_COUNTRIES } from '../../../lib/countries';
import { useTranslation } from '../../../lib/i18n';

interface Ka122AduActivitiesSectionProps {
  activities: Ka122AduActivityItem[];
  orgProfile: Ka122AduOrgProfile;
  projectDurationMonths: number;
  pedagogicalPlan?: Ka122AduPedagogicalPlan;
  dissemination?: Ka122AduDisseminationCriteria;
  onChangeActivities: (activities: Ka122AduActivityItem[]) => void;
}

const STAFF_ACTIVITY_CODES: Ka122AduActivityTypeCode[] = [
  'JOB_SHADOWING',
  'STAFF_COURSES',
  'TEACHING_TRAINING_ASSIGNMENT',
];

const LEARNER_ACTIVITY_CODES: Ka122AduActivityTypeCode[] = [
  'ADULT_GROUP_MOBILITY',
  'ADULT_INDIVIDUAL_MOBILITY',
];

const QUALIFYING_INCLUSION_KEYS = (
  Object.keys(ADULT_LEARNER_PROFILES) as AdultLearnerProfileCode[]
).filter((key) => ADULT_LEARNER_PROFILES[key].qualifiesForAdultLearnerMobility);

export default function Ka122AduActivitiesSection({
  activities,
  orgProfile,
  projectDurationMonths,
  pedagogicalPlan,
  dissemination,
  onChangeActivities,
}: Ka122AduActivitiesSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const decision = evaluateKa122AduDecisionMatrix({
    orgProfile,
    projectDurationMonths,
    activities,
    pedagogicalPlan,
    dissemination,
  });

  // Proje duzeyinde STAFF_COURSES 10 gun / 20 gun kurs harci tavan kontrolu
  const staffCourseActivities = activities.filter((a) => a.activityType === 'STAFF_COURSES');
  const totalRequestedCoursePersonDays = staffCourseActivities.reduce(
    (sum, act) => sum + Math.max(0, act.durationDays) * Math.max(0, act.participantCount),
    0,
  );
  const totalFundedCourseDays = staffCourseActivities.reduce(
    (sum, act) =>
      sum +
      Math.min(Math.max(0, act.durationDays), KA122_ADU_RULES.staffCourseFeeCapDaysPerParticipant) *
        Math.max(0, act.participantCount),
    0,
  );
  const exceedsProjectCourseTwentyDayWarning =
    totalRequestedCoursePersonDays > KA122_ADU_RULES.staffCourseFeeProjectWarningDays ||
    totalFundedCourseDays > KA122_ADU_RULES.staffCourseFeeProjectWarningDays;
  const anyStaffCourseExceedsTenDays = staffCourseActivities.some(
    (a) => a.durationDays > KA122_ADU_RULES.staffCourseFeeCapDaysPerParticipant,
  );

  const addActivity = (type: Ka122AduActivityTypeCode) => {
    const cfg = OFFICIAL_ADU_ACTIVITIES[type];
    const isLearner = cfg.isAdultLearnerActivity;
    const defaultDays = type === 'ADULT_INDIVIDUAL_MOBILITY' ? 14 : 7;
    const newItem: Ka122AduActivityItem = {
      id: `adu-act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      activityType: type,
      participantCount: type === 'ADULT_GROUP_MOBILITY' ? 6 : 2,
      durationDays: defaultDays,
      targetCountry: isLearner ? 'ES' : 'FI',
      hostKnown: false,
      hostName: '',
      activityGoalSummary: '',
      ...(isLearner
        ? {
            learnerInclusion: {
              ...DEFAULT_KA122_ADU_LEARNER_INCLUSION,
              accompanyingPersonsRequired: type === 'ADULT_GROUP_MOBILITY',
              accompanyingPersonsCount: type === 'ADULT_GROUP_MOBILITY' ? 1 : 0,
            },
          }
        : {}),
    };
    onChangeActivities([...activities, newItem]);
  };

  const removeActivity = (id: string) => {
    if (activities.length <= 1) return;
    onChangeActivities(activities.filter((a) => a.id !== id));
  };

  const updateActivity = (id: string, patch: Partial<Ka122AduActivityItem>) => {
    onChangeActivities(
      activities.map((act) => {
        if (act.id !== id) return act;
        const nextType = patch.activityType ?? act.activityType;
        const needsInclusion = isAduLearnerActivity(nextType);
        const nextParticipants =
          patch.activityType === 'ADULT_GROUP_MOBILITY' && act.participantCount < 2
            ? 2
            : (patch.participantCount ?? act.participantCount);
        const cfg = OFFICIAL_ADU_ACTIVITIES[nextType];
        const clampedDays =
          patch.activityType && (act.durationDays < cfg.minDays || act.durationDays > cfg.maxDays)
            ? cfg.minDays
            : (patch.durationDays ?? act.durationDays);

        return {
          ...act,
          ...patch,
          participantCount: nextParticipants,
          durationDays: clampedDays,
          learnerInclusion: needsInclusion
            ? patch.learnerInclusion ||
              act.learnerInclusion || {
                ...DEFAULT_KA122_ADU_LEARNER_INCLUSION,
                accompanyingPersonsRequired: nextType === 'ADULT_GROUP_MOBILITY',
                accompanyingPersonsCount: nextType === 'ADULT_GROUP_MOBILITY' ? 1 : 0,
              }
            : undefined,
        };
      }),
    );
  };

  const updateLearnerInclusion = (
    activityId: string,
    patch: Partial<Ka122AduLearnerInclusionSupport>,
  ) => {
    onChangeActivities(
      activities.map((act) => {
        if (act.id !== activityId) return act;
        return {
          ...act,
          learnerInclusion: {
            ...(act.learnerInclusion || DEFAULT_KA122_ADU_LEARNER_INCLUSION),
            ...patch,
          },
        };
      }),
    );
  };

  const toggleInclusionCategory = (activityId: string, code: AdultLearnerProfileCode) => {
    const target = activities.find((a) => a.id === activityId);
    const current =
      target?.learnerInclusion?.fewerOpportunitiesCategories ||
      DEFAULT_KA122_ADU_LEARNER_INCLUSION.fewerOpportunitiesCategories;
    const exists = current.includes(code);
    const next = exists ? current.filter((c) => c !== code) : [...current, code];
    updateLearnerInclusion(activityId, { fewerOpportunitiesCategories: next });
  };

  const destinationCountries = ERASMUS_COUNTRIES.filter((c) => c.code !== 'TR');
  const blockingChecks = decision.checks.filter((c) => !c.passed);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>✈️</span>
            <span>
              {isTr
                ? 'Bölüm 4: Yetişkin Eğitimi Faaliyetleri, Kapsayıcılık ve Refakatçi Desteği'
                : 'Section 4: Adult Education Activities, Inclusion & Accompanying Support'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTr
              ? 'Personel işbaşı gözlem, kurslar, eğitim verme görevi ile kapsayıcılık gerekçeli yetişkin öğrenici hareketlilikleri'
              : 'Staff job shadowing, courses, teaching assignments & inclusion-eligible adult learner mobilities'}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${
            decision.isEligible
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : decision.recommendedPathway === 'NEEDS_CORRECTION'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
        >
          <span>{decision.isEligible ? '✓' : '⚠️'}</span>
          <span>{isTr ? decision.summaryTitleTr : decision.summaryTitleEn}</span>
        </span>
      </div>

      {/* Canli Karar Matrisi Ozeti */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white p-3 rounded-lg border border-slate-200/80">
            <div className="text-[11px] text-slate-500 font-semibold">
              {isTr ? 'Toplam Katılımcı Kotası' : 'Total Participant Quota'}
            </div>
            <div
              className={`text-sm font-extrabold mt-0.5 ${
                decision.totalParticipants > KA122_ADU_RULES.maxTotalParticipants
                  ? 'text-rose-700'
                  : 'text-slate-900'
              }`}
            >
              {decision.totalParticipants} / {KA122_ADU_RULES.maxTotalParticipants}{' '}
              {isTr ? 'Kişi' : 'Participants'}
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg border border-slate-200/80">
            <div className="text-[11px] text-slate-500 font-semibold">
              {isTr ? 'KA122-ADU Hazırlık Puanı' : 'KA122-ADU Readiness Score'}
            </div>
            <div className="text-sm font-extrabold text-blue-700 mt-0.5">
              {decision.readinessScore} / 100
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg border border-slate-200/80">
            <div className="text-[11px] text-slate-500 font-semibold">
              {isTr ? 'Önerilen Başvuru Yolu' : 'Recommended Pathway'}
            </div>
            <div className="text-sm font-extrabold text-slate-900 mt-0.5">
              {decision.recommendedPathway}
            </div>
          </div>
        </div>

        {blockingChecks.length > 0 && (
          <div className="space-y-1.5">
            {blockingChecks.map((chk) => (
              <div
                key={chk.id}
                className={`text-xs px-3 py-2 rounded-lg border font-medium ${
                  chk.status === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {chk.status === 'warning' ? '⚠️ ' : '⛔ '}
                <strong>{isTr ? chk.titleTr : chk.titleEn}:</strong>{' '}
                {isTr ? chk.messageTr : chk.messageEn}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Canli Personel Kursu Butce Uyarisi (10 gun / 20 gun toplam) */}
      {(anyStaffCourseExceedsTenDays || exceedsProjectCourseTwentyDayWarning) && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950"
        >
          <span className="text-lg leading-none shrink-0">💶</span>
          <div className="space-y-1">
            <strong className="font-bold text-amber-900 block">
              {isTr
                ? 'Personel Kursu Bütçe Tavanı Uyarısı (Maks. 10 Gün Kurs Harcı / 20 Gün Proje Eşiği)'
                : 'Staff Course Fee Cap Warning (Max 10 Days/Person / 20 Total Project Days)'}
            </strong>
            <p className="text-amber-900 leading-relaxed">
              {isTr
                ? `Erasmus+ kurallarına göre kurs harcı desteği katılımcı başına günlük 80 EUR ve en fazla 10 gün (800 EUR) ödenir. Mevcut proje toplamınız ${totalRequestedCoursePersonDays} kişi-gün kurs talebi içeriyor (fonlanan gün: ${totalFundedCourseDays}). 20 gün eşiğini aşan durumlarda bütçe dağılımını işbaşı gözlem (Job Shadowing) ile dengelemeniz önerilir.`
                : `Under Erasmus+ rules, course fees are funded at 80 EUR/day up to 10 days (800 EUR) per person. Your plan totals ${totalRequestedCoursePersonDays} person-days (funded: ${totalFundedCourseDays}), exceeding the 20-day project course-fee warning threshold.`}
            </p>
          </div>
        </div>
      )}

      {/* Hizli Faaliyet Ekleme Dugmeleri */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
        <span className="text-xs font-bold text-slate-800">
          {isTr ? 'Yeni Yetişkin Eğitimi Faaliyeti Ekle:' : 'Add Adult Education Activity:'}
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => addActivity('JOB_SHADOWING')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 transition-colors cursor-pointer"
          >
            + {isTr ? 'İşbaşı Gözlem' : 'Job Shadowing'}
          </button>
          <button
            type="button"
            onClick={() => addActivity('STAFF_COURSES')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 transition-colors cursor-pointer"
          >
            + {isTr ? 'Personel Kursu' : 'Staff Course'}
          </button>
          <button
            type="button"
            onClick={() => addActivity('TEACHING_TRAINING_ASSIGNMENT')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-teal-50 text-teal-800 border border-teal-200 transition-colors cursor-pointer"
          >
            + {isTr ? 'Eğitim Verme Görevi' : 'Teaching Assignment'}
          </button>
          <button
            type="button"
            onClick={() => addActivity('ADULT_GROUP_MOBILITY')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
          >
            + {isTr ? 'Yetişkin Öğrenici Grubu' : 'Adult Learner Group'}
          </button>
          <button
            type="button"
            onClick={() => addActivity('ADULT_INDIVIDUAL_MOBILITY')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer"
          >
            + {isTr ? 'Bireysel Öğrenici' : 'Individual Learner'}
          </button>
        </div>
      </div>

      {/* Dinamik Faaliyet Kartlari */}
      <div className="space-y-4">
        {activities.map((act, index) => {
          const cfg = OFFICIAL_ADU_ACTIVITIES[act.activityType];
          const validation = validateKa122AduActivity({
            activityType: act.activityType,
            participantCount: act.participantCount,
            durationDays: act.durationDays,
            learnerInclusion: act.learnerInclusion,
          });
          const inclusion = act.learnerInclusion || DEFAULT_KA122_ADU_LEARNER_INCLUSION;

          return (
            <div
              key={act.id}
              className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm space-y-4"
            >
              {/* Kart Basligi */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                    #{index + 1}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      cfg.isAdultLearnerActivity
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {isTr ? cfg.categoryLabelTr : cfg.categoryLabelEn}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      validation.isValid
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {validation.isValid
                      ? isTr
                        ? '✓ Kurallara Uygun'
                        : '✓ Compliant'
                      : isTr
                        ? `${validation.errors.length} Eksik / Kural Hatası`
                        : `${validation.errors.length} Validation Issue(s)`}
                  </span>
                </div>

                {activities.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeActivity(act.id)}
                    className="text-xs font-semibold text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 transition-colors cursor-pointer"
                  >
                    {isTr ? 'Faaliyeti Kaldır' : 'Remove'}
                  </button>
                )}
              </div>

              {/* Faaliyet Parametreleri */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {isTr ? 'Faaliyet Türü *' : 'Activity Type *'}
                  </label>
                  <select
                    value={act.activityType}
                    onChange={(e) =>
                      updateActivity(act.id, {
                        activityType: e.target.value as Ka122AduActivityTypeCode,
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <optgroup
                      label={isTr ? 'Yetişkin Eğitimi Personeli' : 'Adult Education Staff'}
                    >
                      {STAFF_ACTIVITY_CODES.map((code) => (
                        <option key={code} value={code}>
                          {isTr
                            ? OFFICIAL_ADU_ACTIVITIES[code].nameTr
                            : OFFICIAL_ADU_ACTIVITIES[code].nameEn}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup
                      label={isTr ? 'Yetişkin Öğrenici Hareketliliği' : 'Adult Learner Mobility'}
                    >
                      {LEARNER_ACTIVITY_CODES.map((code) => (
                        <option key={code} value={code}>
                          {isTr
                            ? OFFICIAL_ADU_ACTIVITIES[code].nameTr
                            : OFFICIAL_ADU_ACTIVITIES[code].nameEn}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {isTr ? 'Katılımcı Sayısı *' : 'Participants *'}{' '}
                    <span className="font-normal text-slate-500">
                      (min {cfg.minParticipants})
                    </span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={act.participantCount}
                    onChange={(e) =>
                      updateActivity(act.id, {
                        participantCount: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {isTr ? 'Süre (Gün) *' : 'Duration (Days) *'}{' '}
                    <span className="font-normal text-slate-500">
                      ({cfg.minDays}–{cfg.maxDays})
                    </span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={act.durationDays}
                    onChange={(e) =>
                      updateActivity(act.id, {
                        durationDays: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Hedef Ulke & Ev Sahibi */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isTr ? 'Hedef Ülke' : 'Destination Country'}
                  </label>
                  <select
                    value={act.targetCountry}
                    onChange={(e) => updateActivity(act.id, { targetCountry: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {destinationCountries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flagEmoji} {isTr ? c.nameTr : c.nameEn} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isTr ? 'Ortak Kurum / Kurs Sağlayıcı' : 'Partner Org / Course Provider'}
                  </label>
                  <input
                    type="text"
                    value={act.hostName || ''}
                    onChange={(e) =>
                      updateActivity(act.id, {
                        hostName: e.target.value,
                        hostKnown: Boolean(e.target.value.trim()),
                      })
                    }
                    placeholder={
                      isTr
                        ? 'Henüz net değilse boş bırakılabilir'
                        : 'Optional if partner is not yet confirmed'
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isTr ? 'Faaliyet Özeti / Odak Konusu' : 'Activity Summary / Focus'}
                  </label>
                  <input
                    type="text"
                    value={act.activityGoalSummary || ''}
                    onChange={(e) =>
                      updateActivity(act.id, { activityGoalSummary: e.target.value })
                    }
                    placeholder={
                      isTr
                        ? 'Örn: Temel dijital okuryazarlık ve andragoji atölyesi'
                        : 'e.g. Foundational digital literacy & andragogy workshops'
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* STAFF_COURSES Kurs Harci Hesabi */}
              {act.activityType === 'STAFF_COURSES' && validation.courseFeeBudgetInfo && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-amber-900">
                    <span>
                      {isTr
                        ? 'Kurs Harcı Bütçe Hesabı (80 EUR/gün, Kişi Başı Maks. 10 Gün)'
                        : 'Course Fee Grant Calculation (80 EUR/day, Max 10 Days/Person)'}
                    </span>
                    <span>
                      {validation.courseFeeBudgetInfo.totalEstimatedCourseFeeEur} EUR{' '}
                      {isTr ? 'Tahmini Hibe' : 'Est. Fee Grant'}
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-900">
                    {isTr
                      ? `Katılımcı başı fonlanan gün: ${validation.courseFeeBudgetInfo.fundedDaysPerParticipant} gün (${validation.courseFeeBudgetInfo.maxFeePerParticipantEur} EUR) • Toplam kişi-gün: ${validation.courseFeeBudgetInfo.totalRequestedCourseDays}`
                      : `Funded days/participant: ${validation.courseFeeBudgetInfo.fundedDaysPerParticipant} days (${validation.courseFeeBudgetInfo.maxFeePerParticipantEur} EUR) • Total person-days: ${validation.courseFeeBudgetInfo.totalRequestedCourseDays}`}
                  </div>
                </div>
              )}

              {/* Zorunlu Yetiskin Ogrenici Kapsayicilik, Dusuk Temel Beceri & Refakatci Paneli */}
              {cfg.isAdultLearnerActivity && (
                <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-teal-950">
                        {isTr
                          ? '🤝 Zorunlu Kapsayıcılık / Düşük Temel Beceri Gerekçesi, Refakatçi Desteği ve Tanınma'
                          : '🤝 Mandatory Inclusion / Low Basic Skills Justification, Accompanying & Recognition'}
                      </h4>
                      <p className="text-[11px] text-teal-800 mt-0.5">
                        {isTr
                          ? 'KA122-ADU yetişkin öğrenici hareketliliği yalnızca imkanı kısıtlı veya düşük temel becerili yetişkinler için uygundur.'
                          : 'Adult learner mobility under KA122-ADU requires fewer-opportunities or low-basic-skills justification.'}
                      </p>
                    </div>
                  </div>

                  {/* Hedef kapsayicilik kategorileri */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800">
                      {isTr
                        ? 'Uygun Kapsayıcılık / Temel Beceri Grupları *'
                        : 'Qualifying Inclusion / Basic-Skills Categories *'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {QUALIFYING_INCLUSION_KEYS.map((code) => {
                        const meta = ADULT_LEARNER_PROFILES[code];
                        const active = inclusion.fewerOpportunitiesCategories.includes(code);
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => toggleInclusionCategory(act.id, code)}
                            className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                              active
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {isTr ? meta.labelTr : meta.labelEn}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Kapsayicilik gerekcesi */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      {isTr
                        ? `Kapsayıcılık ve Düşük Temel Beceri Gerekçesi (En az ${KA122_ADU_RULES.minInclusionJustificationChars} karakter) *`
                        : `Inclusion & Low Basic Skills Justification (Min ${KA122_ADU_RULES.minInclusionJustificationChars} chars) *`}
                    </label>
                    <textarea
                      rows={2}
                      value={inclusion.inclusionAndBasicSkillsJustification}
                      onChange={(e) =>
                        updateLearnerInclusion(act.id, {
                          inclusionAndBasicSkillsJustification: e.target.value,
                        })
                      }
                      placeholder={
                        isTr
                          ? 'Katılımcı yetişkinlerin ekonomik/sosyal engelleri, okuryazarlık veya temel dijital beceri açıklarını ve bu hareketlilikle sağlanacak güçlenmeyi açıklayın...'
                          : 'Explain learners socio-economic barriers, low literacy/digital skills needs, and how mobility empowers them...'
                      }
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  {/* Refakatci ve Erisilebilirlik */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-800">
                        {isTr ? 'Refakatçi Eğitici / Destek Sayısı *' : 'Accompanying Educators Count *'}
                      </label>
                      <input
                        type="number"
                        min={act.activityType === 'ADULT_GROUP_MOBILITY' ? 1 : 0}
                        max={20}
                        value={inclusion.accompanyingPersonsCount}
                        onChange={(e) => {
                          const count = Math.max(0, Number(e.target.value));
                          updateLearnerInclusion(act.id, {
                            accompanyingPersonsCount: count,
                            accompanyingPersonsRequired:
                              act.activityType === 'ADULT_GROUP_MOBILITY' || count > 0,
                          });
                        }}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer pt-0.5">
                        <input
                          type="checkbox"
                          checked={inclusion.accompanyingPersonsRequired}
                          onChange={(e) =>
                            updateLearnerInclusion(act.id, {
                              accompanyingPersonsRequired: e.target.checked,
                            })
                          }
                          className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
                        />
                        <span>
                          {isTr ? 'Refakatçi Desteği Gerekli' : 'Accompanying Support Required'}
                        </span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        {isTr ? 'Refakatçi Gereklilik Gerekçesi *' : 'Accompanying Rationale *'}
                      </label>
                      <input
                        type="text"
                        value={inclusion.accompanyingJustification || ''}
                        onChange={(e) =>
                          updateLearnerInclusion(act.id, {
                            accompanyingJustification: e.target.value,
                          })
                        }
                        placeholder={
                          isTr
                            ? 'Örn: Dil engeli desteği, erişilebilirlik ve grup kolaylaştırıcılığı'
                            : 'e.g. Language facilitation, accessibility assistance & group coordination'
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        {isTr
                          ? 'Erişilebilirlik ve Uyum Önlemleri'
                          : 'Accessibility & Support Measures'}
                      </label>
                      <input
                        type="text"
                        value={inclusion.accessibilityAndSupportMeasures}
                        onChange={(e) =>
                          updateLearnerInclusion(act.id, {
                            accessibilityAndSupportMeasures: e.target.value,
                          })
                        }
                        placeholder={
                          isTr
                            ? 'Örn: Fiziksel erişilebilir mekan, tercümanlık ve kültürel hazırlık'
                            : 'e.g. Accessible venue, interpretation support & intercultural prep'
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={inclusion.learningAgreementAndRecognitionConfirmed}
                      onChange={(e) =>
                        updateLearnerInclusion(act.id, {
                          learningAgreementAndRecognitionConfirmed: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
                    />
                    <span>
                      {isTr
                        ? 'Yetişkin Öğrenici Öğrenme Anlaşması ve Europass / Kurumsal Kazanım Tanınması Onaylı'
                        : 'Learning Agreement & Europass / Non-Formal Recognition Confirmed'}
                    </span>
                  </label>
                </div>
              )}

              {/* Kart Hata ve Uyarilari */}
              {(validation.errors.length > 0 || validation.warnings.length > 0) && (
                <div className="space-y-2">
                  {validation.errors.map((err) => (
                    <div
                      key={err.code}
                      className="text-xs px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-medium"
                    >
                      ⛔ {isTr ? err.messageTr : err.messageEn}
                    </div>
                  ))}
                  {validation.warnings.map((warn) => (
                    <div
                      key={warn.code}
                      className="text-xs px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-medium"
                    >
                      ⚠️ {isTr ? warn.messageTr : warn.messageEn}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
