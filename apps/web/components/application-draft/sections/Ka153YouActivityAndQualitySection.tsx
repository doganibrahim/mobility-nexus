'use client';

import React, { useState } from 'react';
import {
  KA153_ACTIVITY_FORMATS,
  KA153_YOU_RULES,
  Ka153ActivityFormat,
  Ka153YouProjectPlan,
  validateKa153YouPlan,
} from '../../../lib/application-draft-schema';
import { ERASMUS_COUNTRIES, getCountryFlagLabel } from '../../../lib/countries';
import { useTranslation } from '../../../lib/i18n';
import type { HostMatchCandidate } from '@mobility-nexus/types';
import { ZeroResultDemandCard } from '../../demand-pool/ZeroResultDemandCard';
import { buildDemandSnapshotFromMatching } from '../../../lib/demand-pool-ui-helpers';

interface Ka153YouActivityAndQualitySectionProps {
  plan: Ka153YouProjectPlan;
  sendingCountryCode?: string;
  onChange: (updated: Ka153YouProjectPlan) => void;
}

export default function Ka153YouActivityAndQualitySection({
  plan,
  sendingCountryCode = 'TR',
  onChange,
}: Ka153YouActivityAndQualitySectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const [isMatching, setIsMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchedHosts, setMatchedHosts] = useState<HostMatchCandidate[] | null>(null);

  const validation = validateKa153YouPlan(plan);
  const activeFormatMeta = KA153_ACTIVITY_FORMATS[plan.activityFormat];

  const durationValid =
    plan.durationDays >= KA153_YOU_RULES.minDurationDays &&
    plan.durationDays <= KA153_YOU_RULES.maxDurationDays;
  const paxValid =
    plan.participantCount >= KA153_YOU_RULES.minParticipants &&
    plan.participantCount <= KA153_YOU_RULES.maxParticipants;

  const togglePartnerCountry = (code: string) => {
    const exists = plan.partnerCountries.includes(code);
    onChange({
      ...plan,
      partnerCountries: exists
        ? plan.partnerCountries.filter((c) => c !== code)
        : [...plan.partnerCountries, code],
    });
  };

  const handleFindMatchingHosts = async () => {
    setIsMatching(true);
    setMatchError(null);
    try {
      const targetCountries = plan.hostCountryCode
        ? [plan.hostCountryCode]
        : plan.partnerCountries.filter((c) => c !== sendingCountryCode);
      const response = await fetch('/api/hosts/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType: 'KA122',
          targetSector: 'YOU',
          actionCode: 'KA153-YOU',
          sendingCountryCode,
          targetCountries: targetCountries.length > 0 ? targetCountries : ['ANY'],
          mobilityGoal: activeFormatMeta.matchingMobilityGoal,
          participantType: 'staff',
          participantCount: Math.max(1, Math.min(50, plan.participantCount || 1)),
          accompanyingPersonsCount: 0,
          ageGroup: '18_plus',
          durationDays: plan.durationDays,
          languages: ['EN'],
          vetField: 'Youth Work',
        }),
      });
      if (!response.ok) {
        throw new Error(isTr ? 'Eşleştirme servisi yanıt vermedi.' : 'Matching service did not respond.');
      }
      const data = await response.json();
      setMatchedHosts(Array.isArray(data.matches) ? data.matches : []);
    } catch (err: any) {
      setMatchError(
        err?.message ||
          (isTr
            ? 'KA153-YOU ev sahibi eşleştirmesi çalıştırılamadı.'
            : 'Failed to run KA153-YOU host matching.'),
      );
      setMatchedHosts([]);
    } finally {
      setIsMatching(false);
    }
  };

  const handleSelectMatchedHost = (candidate: HostMatchCandidate) => {
    onChange({
      ...plan,
      hostCountryCode: candidate.countryCode || plan.hostCountryCode,
      venueCity: candidate.city || plan.venueCity,
      selectedMatchedHostId: candidate.hostId,
      selectedMatchedHostName: candidate.hostName,
      selectedMatchedHostCountry: candidate.countryCode,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🧭</span>
            <span>
              {isTr
                ? 'KA153-YOU Gençlik Çalışanlarının Hareketliliği: Format, Kalite & Ev Sahibi Eşleştirme'
                : 'KA153-YOU Mobility of Youth Workers: Format, Quality & Host Matching'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isTr
              ? 'Gençlik çalışanları, eğitmenler ve STK liderleri için 2–60 gün (seyahat hariç), maks. 50 katılımcı ve yaş üst sınırı olmadan mesleki gelişim akışı.'
              : 'Professional development for youth workers, trainers, and NGO leaders: 2–60 days (excluding travel), max 50 participants, no upper age limit.'}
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
              ? '✓ KA153-YOU Kurallarına Uygun'
              : '✓ KA153-YOU Compliant'
            : isTr
              ? `${validation.issues.filter((i) => i.severity === 'error').length} Kural Hatası`
              : `${validation.issues.filter((i) => i.severity === 'error').length} Rule Errors`}
        </span>
      </div>

      {/* Live Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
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
            {plan.durationDays} {isTr ? 'Gün' : 'Days'}
          </strong>
          <span className="text-[10px] opacity-80">
            {isTr ? 'Resmi sınır: 2–60 gün' : 'Official limit: 2–60 days'}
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
            {isTr ? 'Katılımcı Kapasitesi' : 'Participants'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {plan.participantCount} / 50
          </strong>
          <span className="text-[10px] opacity-80">
            {isTr ? 'Maks. 50 katılımcı' : 'Max 50 participants'}
          </span>
        </div>

        <div className="p-3 rounded-xl border bg-blue-50/70 border-blue-200 text-blue-950">
          <span className="text-[10px] font-bold uppercase block opacity-75">
            {isTr ? 'Yaş Kısıtlaması' : 'Age Policy'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {isTr ? 'Yaş Üst Sınırı Yok' : 'No Upper Age Limit'}
          </strong>
          <span className="text-[10px] opacity-80">
            {isTr ? 'Gençlik çalışanları & STK' : 'Youth workers & NGO leaders'}
          </span>
        </div>

        <div className="p-3 rounded-xl border bg-slate-50 border-slate-200 text-slate-900">
          <span className="text-[10px] font-bold uppercase text-slate-500 block">
            {isTr ? 'Ülke Sayısı' : 'Countries'}
          </span>
          <strong className="text-sm font-black mt-0.5 block">
            {validation.distinctCountriesCount} {isTr ? 'Ülke' : 'Countries'}
          </strong>
          <span className="text-[10px] text-slate-500">
            {isTr ? 'En az 2 ülke' : 'Min 2 countries'}
          </span>
        </div>
      </div>

      {/* 1. 5 Official KA153-YOU Activity Formats */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
          {isTr ? '1. KA153-YOU Faaliyet Formatı Seçimi' : '1. KA153-YOU Activity Format Selection'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {(Object.keys(KA153_ACTIVITY_FORMATS) as Ka153ActivityFormat[]).map((code) => {
            const cfg = KA153_ACTIVITY_FORMATS[code];
            const selected = plan.activityFormat === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChange({ ...plan, activityFormat: code })}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selected
                    ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-blue-300'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {isTr ? cfg.shortLabelTr : cfg.shortLabelEn}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                    {isTr ? cfg.descriptionTr : cfg.descriptionEn}
                  </p>
                </div>
                <span className="mt-2 inline-block text-[10px] font-bold text-blue-700">
                  {cfg.matchingMobilityGoal === 'JOB_SHADOWING'
                    ? isTr
                      ? 'Eşleştirme: İşbaşı Gözlem'
                      : 'Match: Job Shadowing'
                    : isTr
                      ? 'Eşleştirme: Eğitim Kursu'
                      : 'Match: Training Course'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Duration, Capacity, Host Country & Partner Countries */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
          {isTr ? '2. Süre (2–60 Gün), Katılımcı (Maks. 50) ve Ülke Planı' : '2. Duration (2–60 Days), Capacity (Max 50) & Countries'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="ka153-duration" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Faaliyet Süresi (Gün, Seyahat Hariç)' : 'Duration (Days, Excl. Travel)'} *
            </label>
            <input
              id="ka153-duration"
              type="number"
              min={1}
              max={120}
              value={plan.durationDays}
              onChange={(e) =>
                onChange({ ...plan, durationDays: Math.max(0, Number(e.target.value) || 0) })
              }
              className={`w-full text-xs px-3 py-2 border rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 ${
                durationValid
                  ? 'border-slate-300 focus:ring-blue-600'
                  : 'border-rose-500 focus:ring-rose-500 bg-rose-50/40'
              }`}
            />
          </div>

          <div>
            <label htmlFor="ka153-participants" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Katılımcı Sayısı (1–50, Yaş Sınırı Yok)' : 'Participants (1–50, No Age Limit)'} *
            </label>
            <input
              id="ka153-participants"
              type="number"
              min={1}
              max={100}
              value={plan.participantCount}
              onChange={(e) =>
                onChange({ ...plan, participantCount: Math.max(0, Number(e.target.value) || 0) })
              }
              className={`w-full text-xs px-3 py-2 border rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 ${
                paxValid
                  ? 'border-slate-300 focus:ring-blue-600'
                  : 'border-rose-500 focus:ring-rose-500 bg-rose-50/40'
              }`}
            />
          </div>

          <div>
            <label htmlFor="ka153-host-country" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Ev Sahibi Ülke' : 'Host Country'}
            </label>
            <select
              id="ka153-host-country"
              value={plan.hostCountryCode}
              onChange={(e) => onChange({ ...plan, hostCountryCode: e.target.value })}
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
            <label htmlFor="ka153-venue-city" className="block text-xs font-bold text-slate-700 mb-1">
              {isTr ? 'Etkinlik Şehri' : 'Venue City'}
            </label>
            <input
              id="ka153-venue-city"
              type="text"
              value={plan.venueCity}
              onChange={(e) => onChange({ ...plan, venueCity: e.target.value })}
              placeholder={isTr ? 'Örn: Berlin / Barselona / Ankara' : 'e.g. Berlin / Barcelona / Ankara'}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-bold text-slate-700">
            {isTr ? 'Katılımcı / Ortak Ülkeler' : 'Participating Partner Countries'}
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-white border border-slate-200 rounded-lg">
            {ERASMUS_COUNTRIES.slice(0, 20).map((c) => {
              const active = plan.partnerCountries.includes(c.code);
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => togglePartnerCountry(c.code)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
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

      {/* 3. Youth Work Quality, Trainer Profile & System-Level Impact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ka153-quality" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Gençlik Çalışması Kalitesini Artırma Hedefleri' : 'Youth Work Quality Improvement Objectives'} *
          </label>
          <textarea
            id="ka153-quality"
            rows={3}
            value={plan.youthWorkQualityObjectives}
            onChange={(e) => onChange({ ...plan, youthWorkQualityObjectives: e.target.value })}
            placeholder={
              isTr
                ? 'Gençlik çalışanlarının kapsayıcılık, dijital gençlik çalışması, yaygın eğitim yöntemleri ve mentörlük kapasitesinin nasıl geliştirileceğini açıklayın...'
                : 'Explain how youth workers will strengthen non-formal methods, inclusion, digital youth work, and mentoring quality...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="ka153-trainer" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Eğitmen / Kolaylaştırıcı Profili ve Yetkinlikleri' : 'Trainer / Facilitator Profile & Competences'} *
          </label>
          <textarea
            id="ka153-trainer"
            rows={3}
            value={plan.trainerFacilitatorProfile}
            onChange={(e) => onChange({ ...plan, trainerFacilitatorProfile: e.target.value })}
            placeholder={
              isTr
                ? 'Eğitmenlerin uluslararası gençlik eğitimi deneyimi, yaygın eğitim uzmanlığı, Youthpass kolaylaştırıcılığı ve ekip rol dağılımı...'
                : 'Describe trainers international youth work track record, non-formal facilitation expertise, Youthpass mentoring, and team roles...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="ka153-target-profile" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Katılımcı Gençlik Çalışanı / STK Lideri Profili' : 'Target Youth Worker / NGO Leader Profile'}
          </label>
          <textarea
            id="ka153-target-profile"
            rows={3}
            value={plan.targetYouthWorkerProfile}
            onChange={(e) => onChange({ ...plan, targetYouthWorkerProfile: e.target.value })}
            placeholder={
              isTr
                ? 'Gençlik merkezi çalışanları, gönüllü koordinatörler, proje yöneticileri, belediye gençlik birimi uzmanları (yaş üst sınırı olmadan)...'
                : 'Youth centre staff, volunteer coordinators, NGO project managers, municipal youth specialists (no upper age limit)...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="ka153-system-impact" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Yaygınlaştırma ve Sistem Düzeyinde Etki Planı' : 'Dissemination & System-Level Impact Plan'} *
          </label>
          <textarea
            id="ka153-system-impact"
            rows={3}
            value={plan.systemLevelImpactAndDissemination}
            onChange={(e) =>
              onChange({ ...plan, systemLevelImpactAndDissemination: e.target.value })
            }
            placeholder={
              isTr
                ? 'Açık erişimli eğitim kılavuzları, SALTO-YOUTH / Eurodesk / yerel gençlik ağları paylaşımı ve kurum içi yeni gençlik programlarına aktarım...'
                : 'Open-access toolkits, SALTO-YOUTH / Eurodesk / local youth network workshops, and transfer into ongoing youth programmes...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 4. Live KA153-YOU Host Matching Panel */}
      <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-blue-950">
              {isTr
                ? '3. KA153-YOU Destekli Ev Sahibi Kurum Eşleştirmesi (Gerçek Kayıtlar)'
                : '3. KA153-YOU Compatible Host Organisation Matching (Registered Hosts)'}
            </h3>
            <p className="text-[11px] text-blue-900/80 mt-0.5">
              {isTr
                ? `Seçili format (${activeFormatMeta.shortLabelTr}) için YOU sektörünü ve KA153-YOU eylemini destekleyen kayıtlı ev sahibi kurumları arar.`
                : `Searches registered YOU-sector host organisations supporting KA153-YOU for ${activeFormatMeta.shortLabelEn}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleFindMatchingHosts}
            disabled={isMatching}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer shrink-0"
          >
            {isMatching
              ? isTr
                ? 'Eşleştiriliyor...'
                : 'Matching...'
              : isTr
                ? '🔎 YOU Ev Sahibi Kurumları Ara'
                : '🔎 Find YOU Host Organisations'}
          </button>
        </div>

        {plan.selectedMatchedHostName && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs text-emerald-950">
            <div>
              <strong>{isTr ? 'Taslağa Bağlanan Ev Sahibi:' : 'Selected Host in Draft:'}</strong>{' '}
              {plan.selectedMatchedHostName} (
              {getCountryFlagLabel(plan.selectedMatchedHostCountry || plan.hostCountryCode, locale)})
            </div>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...plan,
                  selectedMatchedHostId: undefined,
                  selectedMatchedHostName: undefined,
                  selectedMatchedHostCountry: undefined,
                })
              }
              className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
            >
              {isTr ? 'Kaldır' : 'Clear'}
            </button>
          </div>
        )}

        {matchError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900">
            ⚠️ {matchError}
          </div>
        )}

        {matchedHosts !== null && (
          matchedHosts.length === 0 ? (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-600">
                {isTr
                  ? 'Şu anda bu filtrelerle eşleşen kayıtlı YOU (KA153-YOU) ev sahibi kuruluş bulunamadı. Farklı bir hedef ülke deneyebilir veya aşağıdaki kartla talebinizi doğrudan Talep Havuzunda yayınlayabilirsiniz.'
                  : 'No registered YOU (KA153-YOU) host organisations currently match these criteria. Try another country or publish your criteria to the Open Demand Pool below.'}
              </div>
              <ZeroResultDemandCard
                locale={locale as 'tr' | 'en'}
                compact
                draft={buildDemandSnapshotFromMatching({
                  projectType: 'KA153-YOU',
                  sectorCode: 'YOU',
                  actionCode: 'KA153-YOU',
                  sendingCountry: sendingCountryCode,
                  targetCountries: plan.hostCountryCode ? [plan.hostCountryCode] : [],
                  activityFormat: plan.activityFormat,
                  participantType: 'youth_worker',
                  participantCount: plan.participantCount,
                  durationDays: plan.durationDays,
                  venueCity: plan.venueCity,
                  logisticsRequired: { accommodation: true, meals: false, transfers: false },
                })}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {matchedHosts.map((host) => {
                const isSelected = plan.selectedMatchedHostId === host.hostId;
                return (
                  <div
                    key={host.hostId}
                    className={`p-3 rounded-xl border bg-white flex items-center justify-between gap-3 text-xs ${
                      isSelected ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{host.hostName}</div>
                      <div className="text-[11px] text-slate-500">
                        {getCountryFlagLabel(host.countryCode, locale)} • {host.city} •{' '}
                        {isTr ? 'Uyum Puanı:' : 'Score:'} <strong>{host.compositeScore}/100</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectMatchedHost(host)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {isSelected ? (isTr ? '✓ Seçildi' : '✓ Selected') : isTr ? 'Seç' : 'Select'}
                    </button>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Validation Issues */}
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
