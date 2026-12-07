'use client';

import React from 'react';
import {
  KA151_YOU_INCLUSION_BARRIERS,
  KA151_YOU_RULES,
  Ka151YouAccreditationPlan,
  Ka151YouInclusionBudgetMode,
  Ka151YouOrganisationRole,
  Ka151YouYouthpassPlan,
  OrgProfileForKa151Sync,
  syncKa151AccreditationFromProfile,
  validateKa151YouPlan,
} from '../../../lib/application-draft-schema';
import { ERASMUS_COUNTRIES } from '../../../lib/countries';
import { useTranslation } from '../../../lib/i18n';

interface Ka151YouAccreditationSectionProps {
  plan: Ka151YouAccreditationPlan;
  youthpass?: Ka151YouYouthpassPlan;
  orgProfile?: OrgProfileForKa151Sync | null;
  hostProfile?: OrgProfileForKa151Sync | null;
  onChange: (updated: Ka151YouAccreditationPlan) => void;
  onSyncToOrgProfile?: (accreditationCode: string, validUntil: string, role: Ka151YouOrganisationRole) => void;
}

export default function Ka151YouAccreditationSection({
  plan,
  youthpass,
  orgProfile,
  hostProfile,
  onChange,
  onSyncToOrgProfile,
}: Ka151YouAccreditationSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const validation = validateKa151YouPlan(plan, youthpass);
  const profileYouAcc =
    orgProfile?.sectorAccreditations?.YOU || hostProfile?.sectorAccreditations?.YOU;

  const updatePlan = (patch: Partial<Ka151YouAccreditationPlan>) => {
    const merged: Ka151YouAccreditationPlan = {
      ...plan,
      ...patch,
      activityDistribution: {
        ...plan.activityDistribution,
        ...(patch.activityDistribution || {}),
      },
      ageGroupDistribution: {
        ...plan.ageGroupDistribution,
        ...(patch.ageGroupDistribution || {}),
      },
    };

    const totalAge =
      (merged.ageGroupDistribution.age13to17 || 0) +
      (merged.ageGroupDistribution.age18to24 || 0) +
      (merged.ageGroupDistribution.age25to30 || 0);
    const totalMob =
      (merged.activityDistribution.youthExchangesParticipants || 0) +
      (merged.activityDistribution.youthWorkerParticipants || 0);
    const denom = totalAge > 0 ? totalAge : totalMob;
    const pct =
      denom > 0
        ? Math.min(100, Math.round((Math.max(0, merged.fewerOpportunitiesCount || 0) / denom) * 100))
        : 0;

    onChange({
      ...merged,
      fewerOpportunitiesPercentage: pct,
      inclusionSupportEstimatedEur:
        merged.inclusionSupportBudgetMode === 'UNIT_COST'
          ? Math.max(0, merged.activityDistribution.inclusionSupportParticipants || 0) *
            KA151_YOU_RULES.inclusionSupportOrgUnitEurPerParticipant
          : merged.inclusionSupportEstimatedEur,
    });
  };

  const handlePullFromProfile = () => {
    const synced = syncKa151AccreditationFromProfile(orgProfile, hostProfile, plan);
    onChange(synced);
  };

  const toggleBarrier = (code: string) => {
    const exists = plan.inclusionBarriers.includes(code);
    updatePlan({
      inclusionBarriers: exists
        ? plan.inclusionBarriers.filter((b) => b !== code)
        : [...plan.inclusionBarriers, code],
    });
  };

  const toggleCountry = (code: string) => {
    const exists = plan.targetPartnerCountries.includes(code);
    updatePlan({
      targetPartnerCountries: exists
        ? plan.targetPartnerCountries.filter((c) => c !== code)
        : [...plan.targetPartnerCountries, code],
    });
  };

  const roleOptions: Array<{
    value: Ka151YouOrganisationRole;
    labelTr: string;
    labelEn: string;
    descTr: string;
    descEn: string;
  }> = [
    {
      value: 'SENDING',
      labelTr: 'Gönderen Kuruluş (Sending)',
      labelEn: 'Sending Organisation',
      descTr: 'Gençleri ve gençlik çalışanlarını yurt dışına gönderir',
      descEn: 'Sends young people and youth workers abroad',
    },
    {
      value: 'HOSTING',
      labelTr: 'Ev Sahibi Kuruluş (Hosting)',
      labelEn: 'Hosting Organisation',
      descTr: 'Uluslararası gençlik değişimi ve eğitimlere ev sahipliği yapar',
      descEn: 'Hosts international youth exchanges and trainings',
    },
    {
      value: 'BOTH',
      labelTr: 'Gönderen + Ev Sahibi',
      labelEn: 'Sending & Hosting',
      descTr: 'Yıllık akredite planda hem gönderen hem ev sahibi rolü',
      descEn: 'Acts as both sending and hosting organisation',
    },
  ];

  const budgetModes: Array<{
    value: Ka151YouInclusionBudgetMode;
    labelTr: string;
    labelEn: string;
  }> = [
    {
      value: 'UNIT_COST',
      labelTr: `Birim Maliyet (${KA151_YOU_RULES.inclusionSupportOrgUnitEurPerParticipant} EUR / kişi)`,
      labelEn: `Unit Cost (${KA151_YOU_RULES.inclusionSupportOrgUnitEurPerParticipant} EUR / pax)`,
    },
    {
      value: 'REAL_COST',
      labelTr: 'Gerçek Maliyet (%100 Kapsayıcılık Desteği)',
      labelEn: 'Real Cost (100% Inclusion Support)',
    },
    {
      value: 'COMBINED',
      labelTr: 'Karma (Birim + Gerçek Maliyet)',
      labelEn: 'Combined (Unit + Real Cost)',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🌍</span>
            <span>
              {isTr
                ? 'KA151-YOU Akredite Gençlik Planı, 13–30 Yaş ve Kapsayıcılık'
                : 'KA151-YOU Accredited Youth Plan, Ages 13–30 & Inclusion'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isTr
              ? 'KA150-YOU akreditasyonu, faaliyet türü dağılımı (Gençlik Değişimi, Gençlik Çalışanı, Kapsayıcılık, APV) ve 13–30 yaş grubu planlaması'
              : 'KA150-YOU youth accreditation, activity mix (Youth Exchanges, Youth Workers, Inclusion Support, APV) and 13–30 age group distribution'}
          </p>
        </div>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border self-start sm:self-auto ${
            validation.isReady
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {validation.isReady
            ? isTr
              ? '✓ KA151-YOU Planı Hazır'
              : '✓ KA151-YOU Plan Ready'
            : isTr
              ? `${validation.issues.filter((i) => i.severity === 'error').length} Eksik Kontrol`
              : `${validation.issues.filter((i) => i.severity === 'error').length} Checks Pending`}
        </span>
      </div>

      {/* 1. KA150-YOU Akreditasyon & Kurum Profili Senkronizasyonu */}
      <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black text-blue-950 uppercase tracking-wider">
              {isTr
                ? '1. KA150-YOU Gençlik Akreditasyonu ve Kurum Profili Senkronizasyonu'
                : '1. KA150-YOU Youth Accreditation & Organisation Profile Sync'}
            </h3>
            <p className="text-[11px] text-blue-900/80 mt-0.5">
              {isTr
                ? 'Kuruluşunuz gönderen veya ev sahibi rolde olsun, kurum profilindeki YOU akreditasyonu ile çift yönlü senkronize çalışır.'
                : 'Synchronizes bidirectionally with your organisation profile YOU accreditation regardless of sending or hosting role.'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {profileYouAcc && (
              <button
                type="button"
                onClick={handlePullFromProfile}
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white hover:bg-blue-100 text-blue-800 border border-blue-300 transition-colors cursor-pointer"
              >
                🔄 {isTr ? 'Profilden (YOU) Çek' : 'Pull from Profile (YOU)'}
              </button>
            )}
            {onSyncToOrgProfile && plan.accreditationCode.trim() && (
              <button
                type="button"
                onClick={() =>
                  onSyncToOrgProfile(
                    plan.accreditationCode.trim(),
                    plan.accreditationValidUntil.trim(),
                    plan.organisationRole,
                  )
                }
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
              >
                💾 {isTr ? 'Kurum Profiline (YOU) Kaydet' : 'Save to Org Profile (YOU)'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label htmlFor="ka151-acc-code" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Gençlik Akreditasyon Numarası (KA150-YOU)' : 'Youth Accreditation Number (KA150-YOU)'} *
            </label>
            <input
              id="ka151-acc-code"
              type="text"
              value={plan.accreditationCode}
              onChange={(e) =>
                updatePlan({
                  accreditationCode: e.target.value,
                  accreditationStatus: e.target.value.trim() ? 'YES' : plan.accreditationStatus,
                })
              }
              placeholder={isTr ? 'Örn: 2024-1-TR01-KA150-YOU-000123456' : 'e.g. 2024-1-TR01-KA150-YOU-000123456'}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="ka151-acc-valid" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Akreditasyon Bitiş Tarihi' : 'Accreditation Valid Until'}
            </label>
            <input
              id="ka151-acc-valid"
              type="date"
              value={plan.accreditationValidUntil}
              onChange={(e) => updatePlan({ accreditationValidUntil: e.target.value })}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Role Selector (Sending / Hosting / Both) */}
        <div className="space-y-1.5">
          <span className="block text-xs font-bold text-slate-700">
            {isTr ? 'Kuruluşun KA151-YOU Rolü' : 'Organisation Role in KA151-YOU'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {roleOptions.map((opt) => {
              const active = plan.organisationRole === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updatePlan({ organisationRole: opt.value })}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-white border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
                      : 'bg-white/70 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">
                    {isTr ? opt.labelTr : opt.labelEn}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {isTr ? opt.descTr : opt.descEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Faaliyet Türü Dağılımı */}
      <div className="space-y-3">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {isTr ? '2. Yıllık Faaliyet Türü Dağılımı' : '2. Annual Activity Type Distribution'}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isTr
              ? 'Gençlik Değişimi, Gençlik Çalışanı Hareketliliği, Kapsayıcılık Desteği ve APV sayılarını belirleyin.'
              : 'Define annual counts for Youth Exchanges, Youth Worker Mobility, Inclusion Support, and APVs.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Youth Exchanges */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                🤝 {isTr ? 'Gençlik Değişimi (5–21 gün)' : 'Youth Exchanges (5–21 days)'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                13–30 {isTr ? 'yaş' : 'yrs'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ka151-ye-count" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Faaliyet Sayısı' : 'Number of Activities'}
                </label>
                <input
                  id="ka151-ye-count"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.youthExchangesCount}
                  onChange={(e) =>
                    updatePlan({
                      activityDistribution: {
                        ...plan.activityDistribution,
                        youthExchangesCount: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ka151-ye-pax" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Genç Katılımcı Sayısı' : 'Young Participants'}
                </label>
                <input
                  id="ka151-ye-pax"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.youthExchangesParticipants}
                  onChange={(e) =>
                    updatePlan({
                      activityDistribution: {
                        ...plan.activityDistribution,
                        youthExchangesParticipants: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Youth Worker Mobility */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                🧭 {isTr ? 'Gençlik Çalışanı Hareketliliği (2–60 gün)' : 'Youth Worker Mobility (2–60 days)'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                {isTr ? 'Yaş sınırı yok' : 'No age limit'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ka151-yw-count" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Faaliyet Sayısı' : 'Number of Activities'}
                </label>
                <input
                  id="ka151-yw-count"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.youthWorkerMobilitiesCount}
                  onChange={(e) =>
                    updatePlan({
                      activityDistribution: {
                        ...plan.activityDistribution,
                        youthWorkerMobilitiesCount: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ka151-yw-pax" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Gençlik Çalışanı Sayısı' : 'Youth Workers'}
                </label>
                <input
                  id="ka151-yw-pax"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.youthWorkerParticipants}
                  onChange={(e) =>
                    updatePlan({
                      activityDistribution: {
                        ...plan.activityDistribution,
                        youthWorkerParticipants: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Inclusion Support */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                💙 {isTr ? 'İmkanı Kısıtlı Gençler Kapsayıcılık Desteği' : 'Inclusion Support (Fewer Opportunities)'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                {validation.computedFewerOpportunitiesPercent}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ka151-inc-pax" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Desteklenen Katılımcı' : 'Supported Participants'}
                </label>
                <input
                  id="ka151-inc-pax"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.inclusionSupportParticipants}
                  onChange={(e) => {
                    const count = Math.max(0, Number(e.target.value) || 0);
                    updatePlan({
                      fewerOpportunitiesCount: count,
                      activityDistribution: {
                        ...plan.activityDistribution,
                        inclusionSupportParticipants: count,
                      },
                    });
                  }}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ka151-inc-mode" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Bütçe Destek Türü' : 'Budget Support Mode'}
                </label>
                <select
                  id="ka151-inc-mode"
                  value={plan.inclusionSupportBudgetMode}
                  onChange={(e) =>
                    updatePlan({
                      inclusionSupportBudgetMode: e.target.value as Ka151YouInclusionBudgetMode,
                    })
                  }
                  className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {budgetModes.map((m) => (
                    <option key={m.value} value={m.value}>
                      {isTr ? m.labelTr : m.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-[11px] text-slate-500">
              {isTr ? 'Tahmini Kapsayıcılık Bütçesi:' : 'Estimated Inclusion Support:'}{' '}
              <strong className="text-slate-800">{plan.inclusionSupportEstimatedEur} EUR</strong>
            </div>
          </div>

          {/* APV */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                🗓️ {isTr ? 'Ön Hazırlık Ziyareti (APV)' : 'Advance Planning Visit (APV)'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                1–2 {isTr ? 'gün' : 'days'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="ka151-apv-count" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'APV Sayısı' : 'APVs'}
                </label>
                <input
                  id="ka151-apv-count"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.apvCount}
                  onChange={(e) =>
                    updatePlan({
                      activityDistribution: {
                        ...plan.activityDistribution,
                        apvCount: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ka151-apv-pax" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Katılımcı' : 'Pax'}
                </label>
                <input
                  id="ka151-apv-pax"
                  type="number"
                  min={0}
                  value={plan.activityDistribution.apvParticipants}
                  onChange={(e) =>
                    updatePlan({
                      activityDistribution: {
                        ...plan.activityDistribution,
                        apvParticipants: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="ka151-apv-days" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {isTr ? 'Süre' : 'Days'}
                </label>
                <select
                  id="ka151-apv-days"
                  value={plan.apvDays}
                  onChange={(e) => updatePlan({ apvDays: Number(e.target.value) === 1 ? 1 : 2 })}
                  className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value={1}>1 {isTr ? 'Gün' : 'Day'}</option>
                  <option value={2}>2 {isTr ? 'Gün' : 'Days'}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 13-30 Yaş Grubu Dağılımı & Kapsayıcılık Detayları */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              {isTr ? '3. 13–30 Yaş Hedef Kitle Dağılımı ve Kapsayıcılık Planı' : '3. Ages 13–30 Target Distribution & Inclusion Plan'}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isTr
                ? 'Gençlik katılımcılarını yaş dilimlerine ayırın; 13–17 yaş için reşit olmayan koruma kuralı otomatik hatırlatılır.'
                : 'Break down youth participants by age band; minor safeguarding reminders trigger automatically for ages 13–17.'}
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800">
            {isTr ? '13–30 Toplam:' : '13–30 Total:'} {validation.totalYouthAgeParticipants}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <label htmlFor="ka151-age-13-17" className="block text-xs font-bold text-slate-800 mb-1">
              13–17 {isTr ? 'Yaş (Reşit Olmayan)' : 'Years (Minors)'}
            </label>
            <input
              id="ka151-age-13-17"
              type="number"
              min={0}
              value={plan.ageGroupDistribution.age13to17}
              onChange={(e) =>
                updatePlan({
                  ageGroupDistribution: {
                    ...plan.ageGroupDistribution,
                    age13to17: Math.max(0, Number(e.target.value) || 0),
                  },
                })
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <label htmlFor="ka151-age-18-24" className="block text-xs font-bold text-slate-800 mb-1">
              18–24 {isTr ? 'Yaş (Genç Yetişkin)' : 'Years (Young Adults)'}
            </label>
            <input
              id="ka151-age-18-24"
              type="number"
              min={0}
              value={plan.ageGroupDistribution.age18to24}
              onChange={(e) =>
                updatePlan({
                  ageGroupDistribution: {
                    ...plan.ageGroupDistribution,
                    age18to24: Math.max(0, Number(e.target.value) || 0),
                  },
                })
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <label htmlFor="ka151-age-25-30" className="block text-xs font-bold text-slate-800 mb-1">
              25–30 {isTr ? 'Yaş (Genç Profesyonel)' : 'Years (Young Professionals)'}
            </label>
            <input
              id="ka151-age-25-30"
              type="number"
              min={0}
              value={plan.ageGroupDistribution.age25to30}
              onChange={(e) =>
                updatePlan({
                  ageGroupDistribution: {
                    ...plan.ageGroupDistribution,
                    age25to30: Math.max(0, Number(e.target.value) || 0),
                  },
                })
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Inclusion Barriers */}
        <div className="space-y-2">
          <span className="block text-xs font-bold text-slate-700">
            {isTr ? 'Kapsayıcılık Engel Kategorileri (İmkanı Kısıtlı Gençler)' : 'Inclusion Barrier Categories (Fewer Opportunities)'}
          </span>
          <div className="flex flex-wrap gap-2">
            {KA151_YOU_INCLUSION_BARRIERS.map((barrier) => {
              const selected = plan.inclusionBarriers.includes(barrier.code);
              return (
                <button
                  key={barrier.code}
                  type="button"
                  onClick={() => toggleBarrier(barrier.code)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                    selected
                      ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {isTr ? barrier.labelTr : barrier.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="ka151-inc-notes" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Kapsayıcılık ve Bütçe Destek Gerekçesi' : 'Inclusion & Budget Support Notes'}
            </label>
            <textarea
              id="ka151-inc-notes"
              rows={2}
              value={plan.inclusionSupportNotes}
              onChange={(e) => updatePlan({ inclusionSupportNotes: e.target.value })}
              placeholder={
                isTr
                  ? 'Örn: Kırsal kesimden katılan gençler için ön hazırlık mentorluğu, erişilebilir ulaşım ve çeviri desteği...'
                  : 'e.g. Pre-departure mentoring, accessible transport, and language facilitation for rural youth...'
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="ka151-apv-notes" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'APV Hazırlık Ziyareti ve Ortak Ülke Notları' : 'APV Purpose & Partner Cooperation Notes'}
            </label>
            <textarea
              id="ka151-apv-notes"
              rows={2}
              value={plan.apvPurposeNotes}
              onChange={(e) => updatePlan({ apvPurposeNotes: e.target.value })}
              placeholder={
                isTr
                  ? 'Örn: Konaklama ve mekan erişilebilirlik kontrolü, program tasarımı ve 13–17 yaş güvenlik protokolü uyumu...'
                  : 'e.g. Venue accessibility check, programme co-design, and safeguarding protocol alignment...'
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Partner Countries Quick Multi-Select */}
        <div className="space-y-1.5">
          <span className="block text-xs font-bold text-slate-700">
            {isTr ? 'Planlanan Ortak Ülkeler' : 'Target Partner Countries'}
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-white border border-slate-200 rounded-lg">
            {ERASMUS_COUNTRIES.slice(0, 20).map((c) => {
              const selected = plan.targetPartnerCountries.includes(c.code);
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => toggleCountry(c.code)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {c.flagEmoji} {c.code}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Validation Alerts */}
      {validation.issues.length > 0 && (
        <div className="space-y-2">
          {validation.issues.map((issue) => (
            <div
              key={issue.code}
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                issue.severity === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <span>{issue.severity === 'error' ? '⛔' : '⚠️'}</span>
              <span>{isTr ? issue.messageTr : issue.messageEn}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
