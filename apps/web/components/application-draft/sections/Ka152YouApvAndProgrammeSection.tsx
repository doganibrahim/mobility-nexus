'use client';

import React from 'react';
import {
  KA152_PROGRAMME_SESSION_TYPES,
  KA152_YOU_RULES,
  Ka152DailyScheduleSession,
  Ka152PartnerGroup,
  Ka152SessionTypeCode,
  Ka152YouProjectPlan,
  buildStarterKa152DailyProgramme,
  calculateKa152BudgetSummary,
} from '../../../lib/application-draft-schema';
import { getCountryFlagLabel } from '../../../lib/countries';
import { useTranslation } from '../../../lib/i18n';

interface Ka152YouApvAndProgrammeSectionProps {
  plan: Ka152YouProjectPlan;
  onChange: (updated: Ka152YouProjectPlan) => void;
}

const CORE_SESSION_PILLARS: Ka152SessionTypeCode[] = [
  'ICEBREAKER',
  'THEMATIC_WORKSHOP',
  'INTERCULTURAL_NIGHT',
  'REFLECTION_EVALUATION',
  'YOUTHPASS_SESSION',
];

export default function Ka152YouApvAndProgrammeSection({
  plan,
  onChange,
}: Ka152YouApvAndProgrammeSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const budget = calculateKa152BudgetSummary(plan);

  const updateApv = (patch: Partial<Ka152YouProjectPlan['apv']>) => {
    onChange({
      ...plan,
      apv: { ...plan.apv, ...patch },
    });
  };

  const updateGroupApv = (groupId: string, patch: Partial<Ka152PartnerGroup>) => {
    onChange({
      ...plan,
      partnerGroups: plan.partnerGroups.map((g) =>
        g.id === groupId ? { ...g, ...patch } : g,
      ),
    });
  };

  const updateSession = (
    sessionId: string,
    patch: Partial<Ka152DailyScheduleSession>,
  ) => {
    onChange({
      ...plan,
      dailyProgramme: plan.dailyProgramme.map((s) =>
        s.id === sessionId ? { ...s, ...patch } : s,
      ),
    });
  };

  const addSession = () => {
    const maxDay = plan.dailyProgramme.reduce((m, s) => Math.max(m, s.dayNumber), 1);
    const nextDay = Math.min(Math.max(1, plan.activityDurationDays || 7), maxDay);
    const newSession: Ka152DailyScheduleSession = {
      id: `ka152-ses-${Date.now()}`,
      dayNumber: nextDay,
      timeSlot: 'AFTERNOON',
      sessionType: 'THEMATIC_WORKSHOP',
      title: '',
      learningFocus: '',
    };
    onChange({
      ...plan,
      dailyProgramme: [...plan.dailyProgramme, newSession],
    });
  };

  const removeSession = (sessionId: string) => {
    onChange({
      ...plan,
      dailyProgramme: plan.dailyProgramme.filter((s) => s.id !== sessionId),
    });
  };

  const regenerateStarterSchedule = () => {
    onChange({
      ...plan,
      dailyProgramme: buildStarterKa152DailyProgramme(
        plan.activityDurationDays || 7,
        isTr ? 'tr' : 'en',
      ),
    });
  };

  const presentSessionTypes = new Set(plan.dailyProgramme.map((s) => s.sessionType));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🗓️</span>
            <span>
              {isTr
                ? 'Ön Hazırlık Ziyareti (APV), Bütçe Hesabı & Yaygın Eğitim Günlük Programı'
                : 'Advance Planning Visit (APV), Budget Calculator & Non-Formal Daily Programme'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isTr
              ? 'Opsiyonel 1–2 günlük APV planlayın (katılımcı ve seyahat bütçesine otomatik yansır) ve günlük yaygın eğitim çizelgesini kurgulayın.'
              : 'Configure an optional 1–2 day APV (automatically reflected in headcount and travel budget) and build the non-formal daily timetable.'}
          </p>
        </div>
        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 self-start sm:self-auto">
          {isTr ? 'Tahmini Toplam:' : 'Est. Total:'} {budget.grandTotalEur.toLocaleString('tr-TR')} EUR
        </span>
      </div>

      {/* 1. Optional APV Card */}
      <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-blue-950">
              {isTr
                ? '1. Opsiyonel Ön Hazırlık Ziyareti (APV — Advance Planning Visit)'
                : '1. Optional Advance Planning Visit (APV)'}
            </h3>
            <p className="text-[11px] text-blue-900/80 mt-0.5">
              {isTr
                ? 'Etkinlik öncesinde 1–2 gün; ortak ülke başına 1 grup lideri/temsilci (+ isteğe bağlı 1 genç katılımcı, maks. 2 kişi).'
                : '1–2 days before the exchange; 1 leader/representative per group (+ optional 1 young participant, max 2 per group).'}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-blue-300 cursor-pointer text-xs font-bold text-blue-900 shrink-0">
            <input
              type="checkbox"
              checked={plan.apv.enabled}
              onChange={(e) => updateApv({ enabled: e.target.checked })}
              className="h-4 w-4 rounded accent-blue-700"
            />
            <span>{isTr ? 'APV Planlamasını Aktif Et' : 'Enable APV'}</span>
          </label>
        </div>

        {plan.apv.enabled && (
          <div className="space-y-4 pt-2 border-t border-blue-200/70">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="ka152-apv-days" className="block text-xs font-bold text-slate-700 mb-1">
                  {isTr ? 'APV Süresi (1–2 Gün)' : 'APV Duration (1–2 Days)'} *
                </label>
                <select
                  id="ka152-apv-days"
                  value={plan.apv.durationDays}
                  onChange={(e) => updateApv({ durationDays: Number(e.target.value) === 1 ? 1 : 2 })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value={1}>1 {isTr ? 'Gün' : 'Day'}</option>
                  <option value={2}>2 {isTr ? 'Gün' : 'Days'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="ka152-apv-date" className="block text-xs font-bold text-slate-700 mb-1">
                  {isTr ? 'Planlanan APV Tarihi' : 'Planned APV Date'}
                </label>
                <input
                  id="ka152-apv-date"
                  type="date"
                  value={plan.apv.plannedDate}
                  onChange={(e) => updateApv({ plannedDate: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label htmlFor="ka152-apv-city" className="block text-xs font-bold text-slate-700 mb-1">
                  {isTr ? 'APV Şehri / Mekan' : 'APV Venue City'}
                </label>
                <input
                  id="ka152-apv-city"
                  type="text"
                  value={plan.apv.venueCity}
                  onChange={(e) => updateApv({ venueCity: e.target.value })}
                  placeholder={plan.venueCity || (isTr ? 'Etkinlik mekanı' : 'Exchange venue')}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Per-group APV Slots */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-700">
                {isTr
                  ? 'Ülke Bazlı APV Katılımcıları (Grup Başına 1 Temsilci + 1 Genç Katılımcı)'
                  : 'APV Participants by Group (1 Representative + Optional 1 Young Participant)'}
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {plan.partnerGroups.map((grp) => (
                  <div
                    key={grp.id}
                    className="p-3 rounded-lg bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="font-bold text-slate-800">
                      {getCountryFlagLabel(grp.countryCode, locale)}
                      {grp.isHostCountry && (
                        <span className="ml-1.5 text-[10px] font-bold text-emerald-700">
                          ({isTr ? 'Ev Sahibi' : 'Host'})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={grp.apvLeaderCount === 1}
                          onChange={(e) =>
                            updateGroupApv(grp.id, { apvLeaderCount: e.target.checked ? 1 : 0 })
                          }
                          className="h-3.5 w-3.5 accent-blue-700"
                        />
                        <span>{isTr ? '1 Lider' : '1 Leader'}</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={grp.apvYouthParticipantIncluded}
                          onChange={(e) =>
                            updateGroupApv(grp.id, {
                              apvYouthParticipantIncluded: e.target.checked,
                            })
                          }
                          className="h-3.5 w-3.5 accent-blue-700"
                        />
                        <span>{isTr ? '+1 Genç Katılımcı' : '+1 Youth'}</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ka152-apv-objectives" className="block text-xs font-bold text-slate-700 mb-1">
                {isTr ? 'APV Hedefleri ve Mekan/Güvenlik Gündemi' : 'APV Objectives & Safety/Venue Agenda'}
              </label>
              <textarea
                id="ka152-apv-objectives"
                rows={2}
                value={plan.apv.objectives}
                onChange={(e) => updateApv({ objectives: e.target.value })}
                placeholder={
                  isTr
                    ? 'Örn: Konaklama ve erişilebilirlik denetimi, 13–17 yaş güvenlik protokolü, günlük atölye programının gençlerle ortaklaştırılması...'
                    : 'e.g. Accommodation and accessibility check, safeguarding protocol for minors, co-designing workshops with young participants...'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. Live Budget & APV Inclusion Summary */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {isTr ? '2. Canlı Katılımcı & Tahmini Bütçe Özeti (APV Dahil)' : '2. Live Headcount & Estimated Budget Summary (Incl. APV)'}
          </h3>
          <span className="text-[11px] font-semibold text-slate-500">
            {isTr
              ? `APV Birim Desteği: ${KA152_YOU_RULES.apvUnitSupportEurPerParticipant} EUR/kişi + Mesafe Bandı Seyahat`
              : `APV Unit Support: ${KA152_YOU_RULES.apvUnitSupportEurPerParticipant} EUR/pax + Distance Band Travel`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[10px] font-extrabold uppercase text-slate-500">
              {isTr ? 'Ana Gençlik Değişimi' : 'Main Youth Exchange'}
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'Katılımcı (Genç + Lider/Ref.)' : 'Pax (Youth + Leaders)'}</span>
              <strong>{budget.mainTotalParticipants}</strong>
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'Organizasyon Desteği' : 'Organisational Support'}</span>
              <strong>{budget.mainOrgSupportEur.toLocaleString('tr-TR')} €</strong>
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'Ana Seyahat Bütçesi' : 'Main Travel Budget'}</span>
              <strong>{budget.mainTravelEur.toLocaleString('tr-TR')} €</strong>
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'Kapsayıcılık Desteği' : 'Inclusion Support'}</span>
              <strong>{budget.mainInclusionSupportEur.toLocaleString('tr-TR')} €</strong>
            </div>
          </div>

          <div
            className={`p-3.5 rounded-xl border space-y-1 ${
              budget.apvEnabled
                ? 'bg-blue-50/70 border-blue-200'
                : 'bg-slate-50/60 border-slate-200 opacity-70'
            }`}
          >
            <div className="text-[10px] font-extrabold uppercase text-blue-800">
              {isTr ? 'APV Hazırlık Ziyareti' : 'Advance Planning Visit (APV)'}
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'APV Durumu' : 'APV Status'}</span>
              <strong>
                {budget.apvEnabled
                  ? isTr
                    ? `Aktif (${plan.apv.durationDays} gün)`
                    : `Active (${plan.apv.durationDays}d)`
                  : isTr
                    ? 'Kapalı'
                    : 'Disabled'}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'APV Katılımcı Sayısı' : 'APV Participants'}</span>
              <strong>{budget.apvParticipants}</strong>
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'APV Birim Desteği' : 'APV Unit Support'}</span>
              <strong>{budget.apvOrgSupportEur.toLocaleString('tr-TR')} €</strong>
            </div>
            <div className="flex justify-between">
              <span>{isTr ? 'APV Seyahat Bütçesi' : 'APV Travel Budget'}</span>
              <strong>{budget.apvTravelEur.toLocaleString('tr-TR')} €</strong>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-[10px] font-extrabold uppercase text-emerald-800">
                {isTr ? 'Genel Toplam (Değişim + APV)' : 'Grand Total (Exchange + APV)'}
              </div>
              <div className="flex justify-between">
                <span>{isTr ? 'Toplam Katılımcı (APV Dahil)' : 'Total Pax (Incl. APV)'}</span>
                <strong>{budget.totalParticipantsIncludingApv}</strong>
              </div>
              <div className="flex justify-between">
                <span>{isTr ? 'APV Katkısı' : 'APV Addition'}</span>
                <strong>+{budget.apvSubtotalEur.toLocaleString('tr-TR')} €</strong>
              </div>
            </div>
            <div className="pt-2 mt-2 border-t border-emerald-200 flex items-baseline justify-between">
              <span className="font-bold text-emerald-950">
                {isTr ? 'Tahmini Hibe' : 'Est. Grant'}
              </span>
              <span className="text-base font-black text-emerald-800">
                {budget.grandTotalEur.toLocaleString('tr-TR')} EUR
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Non-Formal Daily Programme Timetable */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              {isTr ? '3. Yaygın Eğitim (Non-Formal) Günlük Program Çizelgesi' : '3. Non-Formal Education Daily Programme Schedule'}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isTr
                ? 'Buz kırıcılar, tematik atölyeler, kültür geceleri, günlük yansıtma ve Youthpass oturumlarını gün bazında düzenleyin.'
                : 'Organise icebreakers, thematic workshops, intercultural nights, daily reflection, and Youthpass sessions by day.'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={regenerateStarterSchedule}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer"
            >
              🔄 {isTr ? `${plan.activityDurationDays} Günlük İskelet Oluştur` : `Build ${plan.activityDurationDays}-Day Skeleton`}
            </button>
            <button
              type="button"
              onClick={addSession}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-xs cursor-pointer"
            >
              + {isTr ? 'Oturum Ekle' : 'Add Session'}
            </button>
          </div>
        </div>

        {/* Core 5 Non-Formal Pillars Coverage */}
        <div className="flex flex-wrap gap-2">
          {CORE_SESSION_PILLARS.map((code) => {
            const cfg = KA152_PROGRAMME_SESSION_TYPES[code];
            const covered = presentSessionTypes.has(code);
            return (
              <span
                key={code}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                  covered
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {covered ? '✓ ' : '○ '}
                {isTr ? cfg.labelTr : cfg.labelEn}
              </span>
            );
          })}
        </div>

        {/* Editable Timetable Rows */}
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {plan.dailyProgramme
            .slice()
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((session) => {
              const typeCfg = KA152_PROGRAMME_SESSION_TYPES[session.sessionType];
              return (
                <div
                  key={session.id}
                  className="p-3 rounded-xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center text-xs"
                >
                  <div className="md:col-span-1">
                    <label className="sr-only">{isTr ? 'Gün' : 'Day'}</label>
                    <input
                      type="number"
                      min={1}
                      max={21}
                      value={session.dayNumber}
                      onChange={(e) =>
                        updateSession(session.id, {
                          dayNumber: Math.max(1, Math.min(21, Number(e.target.value) || 1)),
                        })
                      }
                      className="w-full text-xs font-bold px-2 py-1.5 border border-slate-300 rounded-lg text-center"
                      title={isTr ? 'Gün Numarası' : 'Day Number'}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <select
                      value={session.timeSlot}
                      onChange={(e) =>
                        updateSession(session.id, {
                          timeSlot: e.target.value as Ka152DailyScheduleSession['timeSlot'],
                        })
                      }
                      className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="MORNING">{isTr ? 'Sabah' : 'Morning'}</option>
                      <option value="AFTERNOON">{isTr ? 'Öğleden Sonra' : 'Afternoon'}</option>
                      <option value="EVENING">{isTr ? 'Akşam' : 'Evening'}</option>
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <select
                      value={session.sessionType}
                      onChange={(e) =>
                        updateSession(session.id, {
                          sessionType: e.target.value as Ka152SessionTypeCode,
                        })
                      }
                      className={`w-full text-xs font-semibold px-2 py-1.5 border rounded-lg ${typeCfg.badgeClass}`}
                    >
                      {Object.values(KA152_PROGRAMME_SESSION_TYPES).map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {isTr ? opt.labelTr : opt.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <input
                      type="text"
                      value={session.title}
                      onChange={(e) => updateSession(session.id, { title: e.target.value })}
                      placeholder={isTr ? 'Oturum başlığı' : 'Session title'}
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <input
                      type="text"
                      value={session.learningFocus}
                      onChange={(e) => updateSession(session.id, { learningFocus: e.target.value })}
                      placeholder={isTr ? 'Öğrenme odağı' : 'Learning focus'}
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>

                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeSession(session.id)}
                      className="text-rose-600 hover:text-rose-800 px-2 py-1 rounded hover:bg-rose-50 cursor-pointer"
                      title={isTr ? 'Oturumu Sil' : 'Delete Session'}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
