'use client';

import React from 'react';
import {
  KA152_TRAVEL_DISTANCE_BANDS,
  KA152_YOU_RULES,
  Ka152PartnerGroup,
  Ka152TravelDistanceBand,
  Ka152YouProjectPlan,
  validateKa152YouPlan,
} from '../../../lib/application-draft-schema';
import { ERASMUS_COUNTRIES } from '../../../lib/countries';
import { useTranslation } from '../../../lib/i18n';

interface Ka152YouGroupsAndRulesSectionProps {
  plan: Ka152YouProjectPlan;
  onChange: (updated: Ka152YouProjectPlan) => void;
}

export default function Ka152YouGroupsAndRulesSection({
  plan,
  onChange,
}: Ka152YouGroupsAndRulesSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const validation = validateKa152YouPlan(plan);

  const updateGroup = (groupId: string, patch: Partial<Ka152PartnerGroup>) => {
    const nextGroups = plan.partnerGroups.map((g) =>
      g.id === groupId ? { ...g, ...patch } : g,
    );
    onChange({ ...plan, partnerGroups: nextGroups });
  };

  const setHostGroup = (groupId: string) => {
    const target = plan.partnerGroups.find((g) => g.id === groupId);
    const nextGroups = plan.partnerGroups.map((g) => ({
      ...g,
      isHostCountry: g.id === groupId,
    }));
    onChange({
      ...plan,
      hostCountryCode: target?.countryCode || plan.hostCountryCode,
      partnerGroups: nextGroups,
    });
  };

  const addPartnerGroup = () => {
    const used = new Set(plan.partnerGroups.map((g) => g.countryCode));
    const candidate =
      ERASMUS_COUNTRIES.find((c) => !used.has(c.code))?.code || 'ES';
    const nextGroup: Ka152PartnerGroup = {
      id: `ka152-grp-${Date.now()}`,
      countryCode: candidate,
      partnerName: '',
      partnerOid: '',
      isHostCountry: false,
      youngParticipantsCount: 6,
      age13to17Count: 0,
      fewerOpportunitiesCount: 2,
      groupLeadersCount: 1,
      minGroupLeaderAge: 24,
      accompanyingPersonsCount: 0,
      travelDistanceBand: 'BAND_500_1999',
      usesGreenTravel: false,
      apvLeaderCount: 1,
      apvYouthParticipantIncluded: true,
    };
    onChange({
      ...plan,
      partnerGroups: [...plan.partnerGroups, nextGroup],
    });
  };

  const removePartnerGroup = (groupId: string) => {
    if (plan.partnerGroups.length <= 1) return;
    onChange({
      ...plan,
      partnerGroups: plan.partnerGroups.filter((g) => g.id !== groupId),
    });
  };

  const durationValid =
    plan.activityDurationDays >= KA152_YOU_RULES.minDurationDays &&
    plan.activityDurationDays <= KA152_YOU_RULES.maxDurationDays;
  const paxValid =
    validation.totalYoungParticipants >= KA152_YOU_RULES.minTotalYoungParticipants &&
    validation.totalYoungParticipants <= KA152_YOU_RULES.maxTotalYoungParticipants;
  const countriesValid =
    validation.distinctCountriesCount >= KA152_YOU_RULES.minDistinctCountries;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🧑‍🤝‍🧑</span>
            <span>
              {isTr
                ? 'KA152-YOU Gençlik Değişimi: Ulusal Gruplar, 18+ Grup Liderleri & Resmi Sınırlar'
                : 'KA152-YOU Youth Exchange: National Groups, 18+ Group Leaders & Official Rules'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isTr
              ? 'Resmi kurallar: 13–30 yaş, 5–21 gün (seyahat hariç), 16–60 genç katılımcı, en az 2 farklı ülke ve her grupta 18+ Grup Lideri.'
              : 'Official rules: ages 13–30, 5–21 days (excluding travel), 16–60 young participants, min 2 countries, and 18+ Group Leader per group.'}
          </p>
        </div>

        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border self-start sm:self-auto ${
            validation.isValid
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {validation.isValid
            ? isTr
              ? '✓ Resmi Kurallara Uygun'
              : '✓ Compliant with Rules'
            : isTr
              ? `${validation.issues.filter((i) => i.severity === 'error').length} Kural Uyarısı`
              : `${validation.issues.filter((i) => i.severity === 'error').length} Rule Errors`}
        </span>
      </div>

      {/* Live Rule Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <div
          className={`p-3 rounded-xl border ${
            durationValid
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <span className="text-[10px] font-bold uppercase block opacity-75">
            {isTr ? 'Etkinlik Süresi' : 'Duration'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {plan.activityDurationDays} {isTr ? 'Gün' : 'Days'}
          </strong>
          <span className="text-[10px] opacity-80">
            {isTr ? 'Sınır: 5–21 gün' : 'Limit: 5–21 days'}
          </span>
        </div>

        <div
          className={`p-3 rounded-xl border ${
            paxValid
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <span className="text-[10px] font-bold uppercase block opacity-75">
            {isTr ? 'Genç Katılımcı (13–30)' : 'Young Pax (13–30)'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {validation.totalYoungParticipants} {isTr ? 'Kişi' : 'Pax'}
          </strong>
          <span className="text-[10px] opacity-80">
            {isTr ? 'Sınır: 16–60 genç' : 'Limit: 16–60 youth'}
          </span>
        </div>

        <div
          className={`p-3 rounded-xl border ${
            countriesValid
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <span className="text-[10px] font-bold uppercase block opacity-75">
            {isTr ? 'Farklı Ülke' : 'Countries'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {validation.distinctCountriesCount} {isTr ? 'Ülke' : 'Countries'}
          </strong>
          <span className="text-[10px] opacity-80">
            {isTr ? 'En az 2 ülke' : 'Min 2 countries'}
          </span>
        </div>

        <div className="p-3 rounded-xl border bg-slate-50 border-slate-200 text-slate-900">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">
            {isTr ? 'Grup Lideri (18+)' : 'Group Leaders (18+)'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {validation.totalGroupLeaders} {isTr ? 'Lider' : 'Leaders'}
          </strong>
          <span className="text-[10px] text-slate-500">
            {isTr ? 'Grup başı min. 1' : 'Min 1 per group'}
          </span>
        </div>

        <div className="p-3 rounded-xl border bg-slate-50 border-slate-200 text-slate-900">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">
            {isTr ? 'Refakatçi / 13–17 Yaş' : 'Accompanying / Minors'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {validation.totalAccompanyingPersons} / {validation.totalMinors13to17}
          </strong>
          <span className="text-[10px] text-slate-500">
            {isTr ? 'Reşit olmayan koruma' : 'Minor safeguarding'}
          </span>
        </div>
      </div>

      {/* Core Exchange Settings */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
          {isTr ? '1. Etkinlik Süresi, Mekan ve Tema' : '1. Exchange Duration, Venue & Theme'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label htmlFor="ka152-duration-days" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Etkinlik Süresi (Gün, Seyahat Hariç)' : 'Activity Duration (Days, Excl. Travel)'} *
            </label>
            <input
              id="ka152-duration-days"
              type="number"
              min={1}
              max={60}
              value={plan.activityDurationDays}
              onChange={(e) =>
                onChange({
                  ...plan,
                  activityDurationDays: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className={`w-full text-xs px-3 py-2 border rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 ${
                durationValid
                  ? 'border-slate-300 focus:ring-blue-600'
                  : 'border-rose-500 focus:ring-rose-500 bg-rose-50/40'
              }`}
            />
          </div>

          <div>
            <label htmlFor="ka152-travel-days" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Seyahat Günleri' : 'Travel Days'}
            </label>
            <select
              id="ka152-travel-days"
              value={plan.travelDays}
              onChange={(e) => onChange({ ...plan, travelDays: Number(e.target.value) || 0 })}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value={0}>0 {isTr ? 'Gün' : 'Days'}</option>
              <option value={2}>2 {isTr ? 'Gün (Standart)' : 'Days (Standard)'}</option>
              <option value={4}>4 {isTr ? 'Gün (Yeşil Seyahat)' : 'Days (Green Travel)'}</option>
              <option value={6}>6 {isTr ? 'Gün (Uzun Yeşil Seyahat)' : 'Days (Extended Green)'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="ka152-venue-city" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Etkinlik Şehri / Mekan' : 'Venue City / Location'} *
            </label>
            <input
              id="ka152-venue-city"
              type="text"
              value={plan.venueCity}
              onChange={(e) => onChange({ ...plan, venueCity: e.target.value })}
              placeholder={isTr ? 'Örn: Antalya / İzmir / Berlin' : 'e.g. Antalya / Izmir / Berlin'}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="ka152-theme" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Değişimin Ana Teması' : 'Main Exchange Theme'} *
            </label>
            <input
              id="ka152-theme"
              type="text"
              value={plan.exchangeTheme}
              onChange={(e) => onChange({ ...plan, exchangeTheme: e.target.value })}
              placeholder={
                isTr
                  ? 'Örn: İklim Eylemi, Dijital Medya Okuryazarlığı, Kapsayıcılık'
                  : 'e.g. Climate Action, Digital Media Literacy, Youth Inclusion'
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Partner Country Groups */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              {isTr ? '2. Ülke Bazlı Ulusal Gruplar ve 18+ Grup Liderleri' : '2. Participating National Groups & 18+ Group Leaders'}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isTr
                ? 'Her ulusal grupta en az 1 adet 18+ Grup Lideri bulunmalı, toplam genç sayısı 16–60 aralığında olmalıdır.'
                : 'Each national group requires at least 1 Group Leader aged 18+; total young people must be 16–60.'}
            </p>
          </div>
          <button
            type="button"
            onClick={addPartnerGroup}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors cursor-pointer"
          >
            + {isTr ? 'Ortak Ülke Grubu Ekle' : 'Add Partner Country Group'}
          </button>
        </div>

        <div className="space-y-3">
          {plan.partnerGroups.map((group, idx) => {
            const leaderInvalid =
              group.groupLeadersCount < 1 ||
              group.minGroupLeaderAge < KA152_YOU_RULES.minGroupLeaderAge;
            return (
              <div
                key={group.id}
                className={`p-4 rounded-xl border bg-white space-y-3 ${
                  leaderInvalid ? 'border-rose-300 ring-1 ring-rose-200' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900">
                      {isTr ? `Ulusal Grup #${idx + 1}` : `National Group #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHostGroup(group.id)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer transition-colors ${
                        group.isHostCountry
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {group.isHostCountry
                        ? isTr
                          ? '✓ Ev Sahibi Ülke'
                          : '✓ Host Country'
                        : isTr
                          ? 'Ev Sahibi Yap'
                          : 'Set as Host'}
                    </button>
                  </div>

                  {plan.partnerGroups.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePartnerGroup(group.id)}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      🗑️ {isTr ? 'Grubu Kaldır' : 'Remove'}
                    </button>
                  )}
                </div>

                {/* Row 1: Country, Partner Name, OID, Travel Band */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {isTr ? 'Ülke' : 'Country'} *
                    </label>
                    <select
                      value={group.countryCode}
                      onChange={(e) => updateGroup(group.id, { countryCode: e.target.value })}
                      className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {ERASMUS_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flagEmoji} {isTr ? c.nameTr : c.nameEn} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {isTr ? 'Ortak Kuruluş Adı (İsteğe Bağlı)' : 'Partner Organisation Name (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={group.partnerName}
                      onChange={(e) => updateGroup(group.id, { partnerName: e.target.value })}
                      placeholder={isTr ? 'Ortak dernek / gençlik grubu adı' : 'Partner NGO / informal youth group'}
                      className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {isTr ? 'Mesafe Bandı (Seyahat Bütçesi)' : 'Travel Distance Band'}
                    </label>
                    <select
                      value={group.travelDistanceBand}
                      disabled={group.isHostCountry}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          travelDistanceBand: e.target.value as Ka152TravelDistanceBand,
                        })
                      }
                      className="w-full text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {Object.values(KA152_TRAVEL_DISTANCE_BANDS).map((band) => (
                        <option key={band.code} value={band.code}>
                          {isTr ? band.labelTr : band.labelEn} ({band.standardEur}€ / 🌿{band.greenEur}€)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 w-full cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        disabled={group.isHostCountry}
                        checked={group.usesGreenTravel}
                        onChange={(e) => updateGroup(group.id, { usesGreenTravel: e.target.checked })}
                        className="h-4 w-4 rounded accent-emerald-600"
                      />
                      <span className="font-semibold text-slate-700">
                        🌿 {isTr ? 'Yeşil Seyahat' : 'Green Travel'}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Row 2: Participant Counts & 18+ Leader */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      {isTr ? 'Genç (13–30)' : 'Youth (13–30)'} *
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={group.youngParticipantsCount}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          youngParticipantsCount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      {isTr ? '13–17 Yaş (Reşit Değil)' : 'Ages 13–17 (Minors)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={group.youngParticipantsCount}
                      value={group.age13to17Count}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          age13to17Count: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      {isTr ? 'İmkanı Kısıtlı Genç' : 'Fewer Opp.'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={group.youngParticipantsCount}
                      value={group.fewerOpportunitiesCount}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          fewerOpportunitiesCount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      {isTr ? 'Grup Lideri (Min 1)' : 'Group Leaders'} *
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={group.groupLeadersCount}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          groupLeadersCount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className={`w-full text-xs px-2.5 py-1.5 border rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 ${
                        group.groupLeadersCount < 1
                          ? 'border-rose-500 focus:ring-rose-500'
                          : 'border-slate-300 focus:ring-blue-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      {isTr ? 'En Genç Lider Yaşı (18+)' : 'Min Leader Age (18+)'} *
                    </label>
                    <input
                      type="number"
                      min={13}
                      max={99}
                      value={group.minGroupLeaderAge}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          minGroupLeaderAge: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className={`w-full text-xs px-2.5 py-1.5 border rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 ${
                        group.minGroupLeaderAge < 18
                          ? 'border-rose-500 focus:ring-rose-500'
                          : 'border-slate-300 focus:ring-blue-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      {isTr ? 'Refakatçi (Özel/13–17)' : 'Accompanying'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={group.accompanyingPersonsCount}
                      onChange={(e) =>
                        updateGroup(group.id, {
                          accompanyingPersonsCount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minor Safeguarding Confirmation */}
      {validation.totalMinors13to17 > 0 && (
        <label className="flex items-start gap-3 p-4 rounded-xl border border-amber-300 bg-amber-50/70 cursor-pointer text-xs">
          <input
            type="checkbox"
            checked={plan.minorSafeguardingConfirmed}
            onChange={(e) => onChange({ ...plan, minorSafeguardingConfirmed: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded accent-blue-700"
          />
          <div>
            <div className="font-bold text-amber-950">
              {isTr
                ? `13–17 Yaş Reşit Olmayan Katılımcılar İçin Koruma ve Veli İzni Onayı (${validation.totalMinors13to17} Genç)`
                : `Minor Safeguarding & Parental Consent Confirmation (${validation.totalMinors13to17} Minors Aged 13–17)`}
            </div>
            <p className="text-[11px] text-amber-900 mt-0.5">
              {isTr
                ? 'Tüm 18 yaş altı gençler için yazılı veli/vasi onayı, 18+ grup lideri gözetimi, güvenli konaklama ve 7/24 acil durum iletişim protokolü sağlanacaktır.'
                : 'Written parental/guardian consent, 18+ group leader supervision, safe accommodation, and 24/7 emergency contacts will be enforced for all participants under 18.'}
            </p>
          </div>
        </label>
      )}

      {/* Instant Rule Alerts */}
      {validation.issues.length > 0 && (
        <div className="space-y-2">
          {validation.issues.map((issue) => (
            <div
              key={issue.code}
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                issue.severity === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900 font-semibold'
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
