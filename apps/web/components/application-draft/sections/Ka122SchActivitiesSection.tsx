'use client';

import React from 'react';
import {
  DEFAULT_KA122_SCH_PUPIL_SAFETY,
  KA122_SCH_RULES,
  Ka122SchActivityItem,
  Ka122SchActivityTypeCode,
  Ka122SchOrgProfile,
  Ka122SchPedagogicalPlan,
  Ka122SchPupilSafetyAndSupervision,
  OFFICIAL_SCH_ACTIVITIES,
  SchAccommodationType,
  evaluateKa122SchDecisionMatrix,
  getRecommendedMaxPupilsPerTeacher,
  isSchPupilActivity,
  validateKa122SchActivity,
} from '../../../lib/application-draft-schema';
import { ERASMUS_COUNTRIES } from '../../../lib/countries';
import { useTranslation } from '../../../lib/i18n';

interface Ka122SchActivitiesSectionProps {
  activities: Ka122SchActivityItem[];
  orgProfile: Ka122SchOrgProfile;
  projectDurationMonths: number;
  pedagogicalPlan?: Ka122SchPedagogicalPlan;
  onChangeActivities: (activities: Ka122SchActivityItem[]) => void;
}

const STAFF_ACTIVITY_CODES: Ka122SchActivityTypeCode[] = [
  'JOB_SHADOWING',
  'STAFF_COURSES',
  'TEACHING_ASSIGNMENT',
];

const PUPIL_ACTIVITY_CODES: Ka122SchActivityTypeCode[] = [
  'SCHOOL_GROUP_MOBILITY',
  'SHORT_TERM_PUPIL_MOBILITY',
  'LONG_TERM_PUPIL_MOBILITY',
];

export default function Ka122SchActivitiesSection({
  activities,
  orgProfile,
  projectDurationMonths,
  pedagogicalPlan,
  onChangeActivities,
}: Ka122SchActivitiesSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const decision = evaluateKa122SchDecisionMatrix({
    orgProfile,
    projectDurationMonths,
    activities,
    pedagogicalPlan,
    hasDisseminationPlan: Boolean(pedagogicalPlan?.wholeSchoolDisseminationPlan?.trim()),
  });

  // Proje genelindeki toplam ogretmen kursu gunu hesaplamasi (20 gun uyarisi)
  const staffCourseActivities = activities.filter((a) => a.activityType === 'STAFF_COURSES');
  const totalRequestedCoursePersonDays = staffCourseActivities.reduce(
    (sum, act) => sum + Math.max(0, act.durationDays) * Math.max(0, act.participantCount),
    0,
  );
  const totalFundedCourseDays = staffCourseActivities.reduce(
    (sum, act) =>
      sum +
      Math.min(Math.max(0, act.durationDays), KA122_SCH_RULES.staffCourseFeeCapDaysPerParticipant) *
        Math.max(0, act.participantCount),
    0,
  );
  const exceedsProjectCourseTwentyDayWarning =
    totalRequestedCoursePersonDays > KA122_SCH_RULES.staffCourseFeeProjectWarningDays ||
    totalFundedCourseDays > KA122_SCH_RULES.staffCourseFeeProjectWarningDays;
  const anyStaffCourseExceedsTenDays = staffCourseActivities.some(
    (a) => a.durationDays > KA122_SCH_RULES.staffCourseFeeCapDaysPerParticipant,
  );

  const addActivity = (type: Ka122SchActivityTypeCode) => {
    const cfg = OFFICIAL_SCH_ACTIVITIES[type];
    const isPupil = cfg.isPupilActivity;
    const defaultDays =
      type === 'LONG_TERM_PUPIL_MOBILITY' ? 30 : type === 'SHORT_TERM_PUPIL_MOBILITY' ? 14 : 7;
    const newItem: Ka122SchActivityItem = {
      id: `sch-act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      activityType: type,
      participantCount: type === 'SCHOOL_GROUP_MOBILITY' ? 6 : 2,
      durationDays: defaultDays,
      targetCountry: isPupil ? 'ES' : 'IE',
      hostKnown: false,
      hostName: '',
      activityGoalSummary: '',
      ...(isPupil
        ? {
            pupilSafety: {
              ...DEFAULT_KA122_SCH_PUPIL_SAFETY,
              accompanyingTeachersCount: 1,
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

  const updateActivity = (id: string, patch: Partial<Ka122SchActivityItem>) => {
    onChangeActivities(
      activities.map((act) => {
        if (act.id !== id) return act;
        const nextType = patch.activityType ?? act.activityType;
        const needsSafety = isSchPupilActivity(nextType);
        const nextParticipants =
          patch.activityType === 'SCHOOL_GROUP_MOBILITY' && act.participantCount < 2
            ? 2
            : (patch.participantCount ?? act.participantCount);
        const cfg = OFFICIAL_SCH_ACTIVITIES[nextType];
        const clampedDays =
          patch.activityType && (act.durationDays < cfg.minDays || act.durationDays > cfg.maxDays)
            ? cfg.minDays
            : (patch.durationDays ?? act.durationDays);

        return {
          ...act,
          ...patch,
          participantCount: nextParticipants,
          durationDays: clampedDays,
          pupilSafety: needsSafety
            ? patch.pupilSafety || act.pupilSafety || { ...DEFAULT_KA122_SCH_PUPIL_SAFETY }
            : undefined,
        };
      }),
    );
  };

  const updatePupilSafety = (
    activityId: string,
    patch: Partial<Ka122SchPupilSafetyAndSupervision>,
  ) => {
    onChangeActivities(
      activities.map((act) => {
        if (act.id !== activityId) return act;
        return {
          ...act,
          pupilSafety: {
            ...(act.pupilSafety || DEFAULT_KA122_SCH_PUPIL_SAFETY),
            ...patch,
          },
        };
      }),
    );
  };

  const maxRecommendedRatio = getRecommendedMaxPupilsPerTeacher(orgProfile.primarySchoolLevel);
  const destinationCountries = ERASMUS_COUNTRIES.filter((c) => c.code !== 'TR');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>✈️</span>
            <span>
              {isTr
                ? 'Bölüm 4: Okul Eğitimi Faaliyetleri ve Öğrenci Güvenliği (KA122-SCH)'
                : 'Section 4: School Education Activities & Pupil Safeguarding (KA122-SCH)'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTr
              ? 'Personel işbaşı gözlem, kurslar, öğretmenlik görevlendirmesi ve veli onaylı/refakatçili öğrenci hareketlilikleri'
              : 'Staff job shadowing, courses, teaching assignments, and safeguarded pupil mobilities'}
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div className="bg-white p-3 rounded-lg border border-slate-200/80">
          <div className="text-[11px] text-slate-500 font-semibold">
            {isTr ? 'Toplam Katılımcı Kotası' : 'Total Participant Quota'}
          </div>
          <div
            className={`text-sm font-extrabold mt-0.5 ${
              decision.totalParticipants > KA122_SCH_RULES.maxTotalParticipants
                ? 'text-rose-700'
                : 'text-slate-900'
            }`}
          >
            {decision.totalParticipants} / {KA122_SCH_RULES.maxTotalParticipants}{' '}
            {isTr ? 'Kişi' : 'Participants'}
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg border border-slate-200/80">
          <div className="text-[11px] text-slate-500 font-semibold">
            {isTr ? 'KA122-SCH Hazırlık Puanı' : 'KA122-SCH Readiness Score'}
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

      {/* Canli Ogretmen Kursu Butce Uyarisi (10 gun karsi / 20 gun toplam) */}
      {(anyStaffCourseExceedsTenDays || exceedsProjectCourseTwentyDayWarning) && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950"
        >
          <span className="text-lg leading-none shrink-0">💶</span>
          <div className="space-y-1">
            <strong className="font-bold text-amber-900 block">
              {isTr
                ? 'Öğretmen Kursu Bütçe Tavanı Uyarısı (Maks. 10 Gün Kurs Harcı / 20 Gün Kurs Ücreti)'
                : 'Staff Course Fee Cap Warning (Max 10 Days per Person / 20 Total Course Days)'}
            </strong>
            <p className="text-amber-900 leading-relaxed">
              {isTr
                ? `Erasmus+ kurallarına göre kurs harcı desteği katılımcı başına günlük 80 EUR ve en fazla 10 gün (800 EUR) ödenir. Mevcut proje toplamınız ${totalRequestedCoursePersonDays} kişi-gün kurs talebi içeriyor (fonlanan gün: ${totalFundedCourseDays}). 20 gün kurs ücreti eşiğini aşan durumlarda bütçe dağılımını işbaşı gözlem (Job Shadowing) ile dengelemeniz önerilir.`
                : `Under Erasmus+ rules, course fees are funded at 80 EUR/day up to 10 days (800 EUR) per participant. Your current plan totals ${totalRequestedCoursePersonDays} person-days (funded days: ${totalFundedCourseDays}), exceeding the 20-day project course-fee budget warning threshold.`}
            </p>
          </div>
        </div>
      )}

      {/* Hizli Faaliyet Ekleme Dugmeleri */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
        <span className="text-xs font-bold text-slate-800">
          {isTr ? 'Yeni Hareketlilik Faaliyeti Ekle:' : 'Add Mobility Activity:'}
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
            + {isTr ? 'Öğretmen Kursu' : 'Staff Course'}
          </button>
          <button
            type="button"
            onClick={() => addActivity('SCHOOL_GROUP_MOBILITY')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
          >
            + {isTr ? 'Öğrenci Grup Hareketliliği' : 'Pupil Group Mobility'}
          </button>
          <button
            type="button"
            onClick={() => addActivity('SHORT_TERM_PUPIL_MOBILITY')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer"
          >
            + {isTr ? 'Bireysel Öğrenci' : 'Individual Pupil'}
          </button>
        </div>
      </div>

      {/* Dinamik Faaliyet Kartlari */}
      <div className="space-y-4">
        {activities.map((act, index) => {
          const cfg = OFFICIAL_SCH_ACTIVITIES[act.activityType];
          const validation = validateKa122SchActivity({
            activityType: act.activityType,
            participantCount: act.participantCount,
            durationDays: act.durationDays,
            primarySchoolLevel: orgProfile.primarySchoolLevel,
            pupilSafety: act.pupilSafety,
          });
          const safety = act.pupilSafety || DEFAULT_KA122_SCH_PUPIL_SAFETY;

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
                      cfg.isPupilActivity
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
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
                        activityType: e.target.value as Ka122SchActivityTypeCode,
                      })
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <optgroup label={isTr ? 'Okul Personeli Hareketliliği' : 'School Staff Mobility'}>
                      {STAFF_ACTIVITY_CODES.map((code) => (
                        <option key={code} value={code}>
                          {isTr ? OFFICIAL_SCH_ACTIVITIES[code].nameTr : OFFICIAL_SCH_ACTIVITIES[code].nameEn}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={isTr ? 'Okul Öğrencisi Hareketliliği' : 'School Pupil Mobility'}>
                      {PUPIL_ACTIVITY_CODES.map((code) => (
                        <option key={code} value={code}>
                          {isTr ? OFFICIAL_SCH_ACTIVITIES[code].nameTr : OFFICIAL_SCH_ACTIVITIES[code].nameEn}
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
                    {isTr ? 'Ortak Okul / Kurs Sağlayıcı Adı' : 'Partner School / Course Provider'}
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
                    onChange={(e) => updateActivity(act.id, { activityGoalSummary: e.target.value })}
                    placeholder={
                      isTr
                        ? 'Örn: CLIL ve STEM sınıf içi gözlem programı'
                        : 'e.g. CLIL & STEM classroom observation'
                    }
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* STAFF_COURSES Canli Kurs Harci Hesaplayicisi */}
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
                      ? `Katılımcı başı fonlanan gün: ${validation.courseFeeBudgetInfo.fundedDaysPerParticipant} gün (${validation.courseFeeBudgetInfo.maxFeePerParticipantEur} EUR) • Toplam talep edilen kişi-gün: ${validation.courseFeeBudgetInfo.totalRequestedCourseDays}`
                      : `Funded days/participant: ${validation.courseFeeBudgetInfo.fundedDaysPerParticipant} days (${validation.courseFeeBudgetInfo.maxFeePerParticipantEur} EUR) • Total requested person-days: ${validation.courseFeeBudgetInfo.totalRequestedCourseDays}`}
                  </div>
                </div>
              )}

              {/* Zorunlu Ogrenci Guvenligi ve Refakatci Paneli */}
              {cfg.isPupilActivity && (
                <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-indigo-950">
                        {isTr
                          ? '🛡️ Zorunlu Reşit Olmayan Öğrenci Güvenliği, Veli Onayı ve Konaklama Planı'
                          : '🛡️ Mandatory Minor Safeguarding, Parental Consent & Accommodation Plan'}
                      </h4>
                      <p className="text-[11px] text-indigo-800 mt-0.5">
                        {isTr
                          ? `Seçili okul kademesi için önerilen oran: Maks. ${maxRecommendedRatio} öğrenciye 1 refakatçi öğretmen.`
                          : `Recommended ratio for current school level: Max ${maxRecommendedRatio} pupils per 1 accompanying teacher.`}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-indigo-800 border border-indigo-200">
                      {isTr
                        ? `Önerilen Min. Refakatçi: ${validation.recommendedMinAccompanyingTeachers}`
                        : `Recommended Min Teachers: ${validation.recommendedMinAccompanyingTeachers}`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        {isTr ? 'Refakatçi Öğretmen Sayısı *' : 'Accompanying Teachers *'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={safety.accompanyingTeachersCount}
                        onChange={(e) =>
                          updatePupilSafety(act.id, {
                            accompanyingTeachersCount: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        {isTr ? 'Konaklama Türü *' : 'Accommodation Type *'}
                      </label>
                      <select
                        value={safety.accommodationType}
                        onChange={(e) =>
                          updatePupilSafety(act.id, {
                            accommodationType: e.target.value as SchAccommodationType,
                          })
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="SCHOOL_DORMITORY">
                          {isTr ? 'Ortak Okul Yurdu / Kampüs' : 'Host School Dormitory'}
                        </option>
                        <option value="HOST_FAMILY">
                          {isTr ? 'Ev Sahibi Aile Yanı (Host Family)' : 'Vetted Host Family'}
                        </option>
                        <option value="YOUTH_HOSTEL_SUPERVISED">
                          {isTr ? 'Denetimli Gençlik Yurdu' : 'Supervised Youth Hostel'}
                        </option>
                        <option value="HOTEL_SUPERVISED">
                          {isTr ? 'Refakatçili Otel Konaklaması' : 'Teacher-Supervised Hotel'}
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        {safety.accommodationType === 'HOST_FAMILY'
                          ? isTr
                            ? 'Ev Sahibi Aile Güvenlik / Sicil Protokolü *'
                            : 'Host Family Vetting Protocol *'
                          : isTr
                            ? 'Yurt / Konaklama Gözetim Planı *'
                            : 'Dormitory Supervision Plan *'}
                      </label>
                      <input
                        type="text"
                        value={
                          safety.accommodationType === 'HOST_FAMILY'
                            ? safety.hostFamilyVettingProtocol || ''
                            : safety.dormitorySupervisionPlan || ''
                        }
                        onChange={(e) =>
                          updatePupilSafety(
                            act.id,
                            safety.accommodationType === 'HOST_FAMILY'
                              ? { hostFamilyVettingProtocol: e.target.value }
                              : { dormitorySupervisionPlan: e.target.value },
                          )
                        }
                        placeholder={
                          safety.accommodationType === 'HOST_FAMILY'
                            ? isTr
                              ? 'Adli sicil kontrolü ve ev ziyareti onayı'
                              : 'Criminal background check & home vetting'
                            : isTr
                              ? 'Gece nöbetçi öğretmen ve giriş-çıkış takibi'
                              : 'Overnight teacher supervision & curfew'
                        }
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      {isTr ? 'Okul-Aile İletişim Planı *' : 'School-Family Communication Plan *'}
                    </label>
                    <input
                      type="text"
                      value={safety.schoolFamilyCommunicationPlan}
                      onChange={(e) =>
                        updatePupilSafety(act.id, { schoolFamilyCommunicationPlan: e.target.value })
                      }
                      placeholder={
                        isTr
                          ? 'Örn: Hareketlilik öncesi veli toplantısı, günlük bilgilendirme ve acil irtibat grubu'
                          : 'e.g. Pre-departure parent briefing, daily updates and emergency channel'
                      }
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={safety.parentalConsentProtocolConfirmed}
                        onChange={(e) =>
                          updatePupilSafety(act.id, {
                            parentalConsentRequired: true,
                            parentalConsentProtocolConfirmed: e.target.checked,
                          })
                        }
                        className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
                      />
                      <span>{isTr ? 'Yazılı Veli Muvafakatı Alınacak' : 'Written Parental Consent'}</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={safety.minorSafeguardingPolicyConfirmed}
                        onChange={(e) =>
                          updatePupilSafety(act.id, {
                            minorSafeguardingPolicyConfirmed: e.target.checked,
                          })
                        }
                        className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
                      />
                      <span>{isTr ? 'Çocuk Koruma Politikası Onaylı' : 'Minor Safeguarding Confirmed'}</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={safety.emergencyContact24hAvailable}
                        onChange={(e) =>
                          updatePupilSafety(act.id, {
                            emergencyContact24hAvailable: e.target.checked,
                          })
                        }
                        className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
                      />
                      <span>{isTr ? '7/24 Acil İletişim Hattı Hazır' : '24/7 Emergency Line Ready'}</span>
                    </label>
                  </div>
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
