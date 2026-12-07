'use client';

import React, { useState } from 'react';
import type { Ka154EventFormat, Ka154TimelineMilestone } from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../../lib/countries';
import {
  calculateKa154BudgetSummary,
  KA154_DECISION_MAKER_PRESETS,
  KA154_EVENT_FORMAT_OPTIONS,
  KA154_YOU_RULES,
  Ka154YouProjectPlan,
  validateKa154YouPlan,
} from '../../../lib/ka154-you-helpers';
import { useTranslation } from '../../../lib/i18n';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Coins,
  FolderPlus,
  Globe2,
  Landmark,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';

interface Ka154YouParticipationSectionProps {
  plan: Ka154YouProjectPlan;
  applicantName?: string;
  applicantOid?: string;
  applicantCountryCode?: string;
  projectTitle?: string;
  onChange: (updated: Ka154YouProjectPlan) => void;
}

export default function Ka154YouParticipationSection({
  plan,
  applicantName = '',
  applicantOid = '',
  applicantCountryCode = 'TR',
  projectTitle = '',
  onChange,
}: Ka154YouParticipationSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const [customDecisionMaker, setCustomDecisionMaker] = useState('');
  const [newMilestoneMonth, setNewMilestoneMonth] = useState(6);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [isSavingDossier, setIsSavingDossier] = useState(false);
  const [dossierNotice, setDossierNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const validation = validateKa154YouPlan(plan, applicantCountryCode);
  const budget = calculateKa154BudgetSummary(plan);

  const toggleDecisionMaker = (label: string) => {
    const exists = plan.targetDecisionMakers.includes(label);
    onChange({
      ...plan,
      targetDecisionMakers: exists
        ? plan.targetDecisionMakers.filter((item) => item !== label)
        : [...plan.targetDecisionMakers, label],
    });
  };

  const handleAddCustomDecisionMaker = () => {
    const clean = customDecisionMaker.trim();
    if (!clean) return;
    if (!plan.targetDecisionMakers.includes(clean)) {
      onChange({
        ...plan,
        targetDecisionMakers: [...plan.targetDecisionMakers, clean],
      });
    }
    setCustomDecisionMaker('');
  };

  const togglePartnerCountry = (code: string) => {
    const exists = plan.partnerCountryCodes.includes(code);
    onChange({
      ...plan,
      partnerCountryCodes: exists
        ? plan.partnerCountryCodes.filter((c) => c !== code)
        : [...plan.partnerCountryCodes, code],
    });
  };

  const handleAddMilestone = () => {
    const title = newMilestoneTitle.trim();
    if (!title) return;
    const nextItem: Ka154TimelineMilestone = {
      month: Math.max(1, Math.min(plan.projectDurationMonths || 24, newMilestoneMonth)),
      titleTr: title,
      titleEn: title,
      activityType: 'DIALOGUE',
      isPhysical: plan.hasPhysicalMobility,
    };
    onChange({
      ...plan,
      timeline: [...plan.timeline, nextItem].sort((a, b) => a.month - b.month),
    });
    setNewMilestoneTitle('');
  };

  const handleRemoveMilestone = (index: number) => {
    onChange({
      ...plan,
      timeline: plan.timeline.filter((_, idx) => idx !== index),
    });
  };

  const handleSaveToDossiers = async () => {
    setIsSavingDossier(true);
    setDossierNotice(null);
    try {
      const response = await fetch('/api/dossiers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolName: applicantName || (isTr ? 'Gençlik Katılımı Kuruluşu' : 'Youth Participation Org'),
          schoolOid: applicantOid || undefined,
          hostName: plan.hasPhysicalMobility
            ? plan.physicalHostName || plan.physicalVenueCity || 'Youth Participation Event Venue'
            : isTr
              ? 'Ulusal / Dijital Katılım (Fiziksel Host Zorunlu Değil)'
              : 'National / Digital Participation (No Foreign Host Required)',
          hostCountry: plan.hasPhysicalMobility
            ? plan.physicalVenueCountryCode || applicantCountryCode
            : applicantCountryCode,
          mobilityCode: `KA154-YOU-${plan.scope}`,
          mobilityType: `KA154-YOU (${plan.eventFormat})`,
          vetFieldName:
            projectTitle ||
            plan.civicParticipationTheme ||
            (isTr ? 'Gençlik Katılımı Faaliyeti' : 'Youth Participation Activity'),
          iscedCode: '0000',
          escoSkills: plan.targetDecisionMakers,
          participantCount: plan.estimatedYoungParticipants,
          durationDays: plan.projectDurationMonths * 30,
          status: 'ACTIVE',
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setDossierNotice({
          type: 'error',
          message:
            payload.message ||
            (isTr ? 'Dosya kaydı oluşturulamadı.' : 'Failed to save KA154 dossier.'),
        });
        return;
      }
      setDossierNotice({
        type: 'success',
        message: isTr
          ? 'KA154-YOU Gençlik Katılımı planı resmi Hareketlilik Dosyalarına kaydedildi.'
          : 'KA154-YOU Youth Participation plan saved to Mobility Dossiers.',
      });
    } catch {
      setDossierNotice({
        type: 'error',
        message: isTr ? 'Bağlantı hatası oluştu.' : 'Network error saving dossier.',
      });
    } finally {
      setIsSavingDossier(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            {isTr ? 'Kapsam Modu' : 'Project Scope'}
          </div>
          <div className="text-sm font-black text-blue-900 mt-0.5">
            {plan.scope === 'NATIONAL'
              ? isTr
                ? 'Ulusal (Tek Ülke)'
                : 'National (1 Country)'
              : isTr
                ? `Uluslararası (${validation.foreignPartnerCountries.length + 1} Ülke)`
                : `International (${validation.foreignPartnerCountries.length + 1} Countries)`}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            {isTr ? 'Proje Süresi' : 'Project Duration'}
          </div>
          <div className="text-sm font-black text-slate-900 mt-0.5">
            {plan.projectDurationMonths} {isTr ? 'Ay' : 'Months'}{' '}
            <span className="text-[11px] font-normal text-slate-500">(3–24)</span>
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            {isTr ? 'Fiziksel Host Zorunluluğu' : 'Foreign Host Rule'}
          </div>
          <div className="text-sm font-black mt-0.5">
            {plan.scope === 'NATIONAL' || !plan.hasPhysicalMobility ? (
              <span className="text-emerald-700">
                {isTr ? 'Opsiyonel / Gerekmez' : 'Optional / Not Required'}
              </span>
            ) : (
              <span className="text-amber-700">
                {isTr ? 'Fiziksel Etkinlik Aktif' : 'Physical Event Active'}
              </span>
            )}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 shadow-2xs">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-800">
            {isTr ? 'Tahmini Bütçe' : 'Estimated Grant'}
          </div>
          <div className="text-sm font-black text-blue-950 mt-0.5">
            {budget.estimatedTotalEur.toLocaleString('tr-TR')} EUR
          </div>
        </div>
      </div>

      {/* 1. Scope Selector: NATIONAL vs INTERNATIONAL */}
      <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
          <Globe2 className="w-4 h-4 text-blue-700" />
          <span>{isTr ? '1. KA154-YOU Proje Kapsamı (Ulusal vs. Uluslararası)' : '1. KA154-YOU Scope (National vs. International)'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...plan,
                scope: 'NATIONAL',
                partnerCountryCodes: [],
              })
            }
            className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
              plan.scope === 'NATIONAL'
                ? 'border-emerald-600 bg-emerald-50/60 shadow-xs'
                : 'border-slate-200 bg-slate-50/40 hover:bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-slate-900">
                {isTr ? 'Ulusal Gençlik Katılımı (NATIONAL)' : 'National Youth Participation (NATIONAL)'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                {isTr ? 'Tek Ülke' : '1 Country'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1.5 m-0 leading-relaxed">
              {isTr
                ? 'Tek ülkede (örn. yalnızca Türkiye içinde) yerel/ulusal karar alma süreçlerine gençlik katılımı. Yurt dışı ortak veya yabancı ev sahibi zorunluluğu yoktur.'
                : 'Local or national youth participation within a single country. No foreign partner or international host is required.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...plan, scope: 'INTERNATIONAL' })}
            className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
              plan.scope === 'INTERNATIONAL'
                ? 'border-blue-600 bg-blue-50/60 shadow-xs'
                : 'border-slate-200 bg-slate-50/40 hover:bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-slate-900">
                {isTr ? 'Uluslararası Gençlik Katılımı (INTERNATIONAL)' : 'International Youth Participation (INTERNATIONAL)'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                {isTr ? 'En Az 2 Ülke' : 'Min 2 Countries'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1.5 m-0 leading-relaxed">
              {isTr
                ? 'Başvuran ülke dışında en az 1 farklı program ülkesinden ortak gençlik grubu veya kuruluşuyla sınır ötesi demokratik katılım projesi.'
                : 'Cross-border civic participation requiring at least 1 foreign partner country in addition to the applicant country.'}
            </p>
          </button>
        </div>

        {/* Foreign Partner Countries (Shown only for INTERNATIONAL) */}
        {plan.scope === 'INTERNATIONAL' && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">
                {isTr
                  ? 'Yabancı Ortak Ülkeleri Seçin * (En az 1 ülke zorunludur)'
                  : 'Select Foreign Partner Countries * (At least 1 required)'}
              </label>
              <span className="text-xs font-bold text-blue-700">
                {validation.foreignPartnerCountries.length}{' '}
                {isTr ? 'yabancı ortak ülke' : 'foreign partner(s)'}
              </span>
            </div>
            <div className="max-h-36 overflow-y-auto p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap gap-1.5">
              {ERASMUS_COUNTRIES.filter(
                (c) => c.code.toUpperCase() !== applicantCountryCode.toUpperCase(),
              ).map((country) => {
                const active = plan.partnerCountryCodes.includes(country.code);
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => togglePartnerCountry(country.code)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <span>{country.flagEmoji}</span>
                    <span>{isTr ? country.nameTr : country.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Event Format & Target Decision-Makers */}
      <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
          <Landmark className="w-4 h-4 text-blue-700" />
          <span>{isTr ? '2. Etkinlik Formatı ve Karar Alıcı Kurumlar' : '2. Event Format & Target Decision-Makers'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {KA154_EVENT_FORMAT_OPTIONS.map((fmt) => {
            const active = plan.eventFormat === fmt.code;
            return (
              <button
                key={fmt.code}
                type="button"
                onClick={() => onChange({ ...plan, eventFormat: fmt.code as Ka154EventFormat })}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-slate-50/40 hover:bg-white'
                }`}
              >
                <div className="text-xs font-extrabold text-slate-900">
                  {isTr ? fmt.labelTr : fmt.labelEn}
                </div>
                <p className="text-[11px] text-slate-600 mt-1 m-0 leading-snug">
                  {isTr ? fmt.descTr : fmt.descEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* Decision-makers chips */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">
            {isTr
              ? 'Hedeflenen Karar Alıcı Kurumlar & Demokratik Mekanizmalar'
              : 'Target Decision-Makers & Democratic Institutions'}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {KA154_DECISION_MAKER_PRESETS.map((dm) => {
              const label = isTr ? dm.labelTr : dm.labelEn;
              const active = plan.targetDecisionMakers.includes(label);
              return (
                <button
                  key={dm.id}
                  type="button"
                  onClick={() => toggleDecisionMaker(label)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customDecisionMaker}
              onChange={(e) => setCustomDecisionMaker(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomDecisionMaker();
                }
              }}
              placeholder={
                isTr
                  ? 'Özel karar alıcı ekle (örn. Büyükşehir İklim Komisyonu)'
                  : 'Add custom decision-maker (e.g. City Climate Committee)'
              }
              className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={handleAddCustomDecisionMaker}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isTr ? 'Ekle' : 'Add'}</span>
            </button>
          </div>
        </div>

        {/* Scale & Theme */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isTr ? 'Gençlik Grubu Sayısı' : 'Youth Groups'}
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={plan.youthGroupCount}
              onChange={(e) =>
                onChange({ ...plan, youthGroupCount: Math.max(1, Number(e.target.value) || 1) })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isTr ? 'Genç Katılımcı (13–30 Yaş)' : 'Young Participants (13–30)'}
            </label>
            <input
              type="number"
              min={4}
              max={2000}
              value={plan.estimatedYoungParticipants}
              onChange={(e) =>
                onChange({
                  ...plan,
                  estimatedYoungParticipants: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isTr ? 'İmkanı Kısıtlı Genç' : 'Fewer Opportunities'}
            </label>
            <input
              type="number"
              min={0}
              max={plan.estimatedYoungParticipants}
              value={plan.fewerOpportunitiesCount}
              onChange={(e) =>
                onChange({
                  ...plan,
                  fewerOpportunitiesCount: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isTr ? 'Ana Katılım Teması' : 'Main Civic Theme'}
            </label>
            <input
              type="text"
              value={plan.civicParticipationTheme}
              onChange={(e) => onChange({ ...plan, civicParticipationTheme: e.target.value })}
              placeholder={isTr ? 'Örn. İklim, Dijital Demokrasi' : 'e.g. Climate, Digital Civic Rights'}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            />
          </div>
        </div>
      </div>

      {/* 3. Conditional Physical Mobility (Youth Participation Events) */}
      <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
            <MapPin className="w-4 h-4 text-blue-700" />
            <span>
              {isTr
                ? '3. Fiziksel Etkinlik Bileşeni (Youth Participation Events)'
                : '3. Physical Event Component (Youth Participation Events)'}
            </span>
          </div>

          <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={plan.hasPhysicalMobility}
              onChange={(e) =>
                onChange({
                  ...plan,
                  hasPhysicalMobility: e.target.checked,
                  physicalEventParticipants: e.target.checked
                    ? Math.max(10, plan.physicalEventParticipants || 20)
                    : 0,
                  physicalEventDays: e.target.checked
                    ? Math.max(1, plan.physicalEventDays || 2)
                    : 0,
                })
              }
              className="rounded border-slate-300 text-blue-700"
            />
            <span>
              {isTr
                ? 'Fiziksel Gençlik Katılımı Etkinliği İçeriyor'
                : 'Includes Physical Youth Participation Events'}
            </span>
          </label>
        </div>

        {!plan.hasPhysicalMobility ? (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isTr
                ? 'Yalnızca dijital / yerel katılım seçildi: Fiziksel ev sahipliği (host) ve uluslararası seyahat lojistiği adımları bu proje için opsiyoneldir ve zorunlu tutulmaz.'
                : 'Digital / local-only mode active: Physical hosting and international travel logistics steps remain optional and are not required.'}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-blue-50/50 border border-blue-200">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isTr ? 'Etkinlik Ülkesi' : 'Event Country'}
              </label>
              <select
                value={plan.physicalVenueCountryCode}
                onChange={(e) =>
                  onChange({ ...plan, physicalVenueCountryCode: e.target.value })
                }
                className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                {ERASMUS_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flagEmoji} {isTr ? c.nameTr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isTr ? 'Etkinlik Şehri' : 'Event City'}
              </label>
              <input
                type="text"
                value={plan.physicalVenueCity}
                onChange={(e) => onChange({ ...plan, physicalVenueCity: e.target.value })}
                placeholder={isTr ? 'Örn. Ankara / İzmir / Berlin' : 'e.g. Ankara / Berlin'}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isTr ? 'Fiziksel Katılımcı Sayısı' : 'Physical Participants'}
              </label>
              <input
                type="number"
                min={4}
                max={500}
                value={plan.physicalEventParticipants}
                onChange={(e) =>
                  onChange({
                    ...plan,
                    physicalEventParticipants: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isTr ? 'Fiziksel Etkinlik Süresi (Gün)' : 'Physical Event Days'}
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={plan.physicalEventDays}
                onChange={(e) =>
                  onChange({
                    ...plan,
                    physicalEventDays: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-700" />
                <span>{isTr ? 'Ev Sahibi Kurum / Mekan Adı' : 'Host Organisation / Venue Name'}</span>
              </label>
              <input
                type="text"
                value={plan.physicalHostName}
                onChange={(e) => onChange({ ...plan, physicalHostName: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {isTr ? 'Seyahat & Konaklama Lojistiği Özeti' : 'Travel & Accommodation Logistics'}
              </label>
              <input
                type="text"
                value={plan.physicalLogisticsSummary}
                onChange={(e) => onChange({ ...plan, physicalLogisticsSummary: e.target.value })}
                placeholder={
                  isTr
                    ? 'Salon erişilebilirliği, yemek, ulaşım ve güvenlik planı'
                    : 'Venue accessibility, catering, travel, and safety arrangements'
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Project Duration, Coaching & Live KA154 Budget Summary */}
      <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
          <Coins className="w-4 h-4 text-emerald-700" />
          <span>
            {isTr
              ? '4. Aylık Proje Yönetimi, Koçluk ve KA154-YOU Bütçe Özeti'
              : '4. Monthly Project Management, Coaching & KA154-YOU Budget Summary'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isTr
                ? `Proje Süresi (Ay, ${KA154_YOU_RULES.minDurationMonths}–${KA154_YOU_RULES.maxDurationMonths} ay • 500 EUR/ay)`
                : `Project Duration (Months, ${KA154_YOU_RULES.minDurationMonths}–${KA154_YOU_RULES.maxDurationMonths} mo • 500 EUR/mo)`}
            </label>
            <input
              type="number"
              min={3}
              max={24}
              value={plan.projectDurationMonths}
              onChange={(e) =>
                onChange({
                  ...plan,
                  projectDurationMonths: Math.max(1, Number(e.target.value) || 3),
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isTr
                ? `Koçluk Gün Sayısı (Maks. ${KA154_YOU_RULES.maxCoachingDays} gün • ${KA154_YOU_RULES.coachingDailyEur} EUR/gün)`
                : `Coaching Days (Max ${KA154_YOU_RULES.maxCoachingDays} days • ${KA154_YOU_RULES.coachingDailyEur} EUR/day)`}
            </label>
            <input
              type="number"
              min={0}
              max={30}
              value={plan.coachingDays}
              onChange={(e) =>
                onChange({
                  ...plan,
                  coachingDays: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-50 rounded-xl border border-slate-200 p-4 text-xs">
          <div>
            <span className="text-slate-500 block">{isTr ? 'Aylık Yönetim' : 'Project Mgmt'}</span>
            <strong className="text-slate-900 text-sm">
              {budget.projectManagementEur.toLocaleString('tr-TR')} EUR
            </strong>
          </div>
          <div>
            <span className="text-slate-500 block">{isTr ? 'Koçluk Desteği' : 'Coaching Costs'}</span>
            <strong className="text-slate-900 text-sm">
              {budget.coachingSupportEur.toLocaleString('tr-TR')} EUR
            </strong>
          </div>
          <div>
            <span className="text-slate-500 block">{isTr ? 'Fiziksel Etkinlik' : 'Physical Events'}</span>
            <strong className="text-slate-900 text-sm">
              {budget.physicalEventsSupportEur.toLocaleString('tr-TR')} EUR
            </strong>
          </div>
          <div>
            <span className="text-slate-500 block">{isTr ? 'Kapsayıcılık' : 'Inclusion'}</span>
            <strong className="text-slate-900 text-sm">
              {budget.inclusionSupportEur.toLocaleString('tr-TR')} EUR
            </strong>
          </div>
          <div className="bg-blue-700 text-white rounded-lg p-2.5">
            <span className="text-blue-100 block text-[10px] uppercase font-bold">
              {isTr ? 'Tahmini Toplam' : 'Estimated Total'}
            </span>
            <strong className="text-sm">
              {budget.estimatedTotalEur.toLocaleString('tr-TR')} EUR
            </strong>
          </div>
        </div>
      </div>

      {/* 5. Timeline & Save to Dossiers */}
      <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
            <Calendar className="w-4 h-4 text-blue-700" />
            <span>{isTr ? '5. Katılım Takvimi (Zaman Çizelgesi)' : '5. Participation Timeline'}</span>
          </div>
          <button
            type="button"
            disabled={isSavingDossier}
            onClick={handleSaveToDossiers}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer disabled:opacity-60"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>
              {isSavingDossier
                ? isTr
                  ? 'Kaydediliyor...'
                  : 'Saving...'
                : isTr
                  ? 'KA154 Dosyası Oluştur'
                  : 'Save KA154 Dossier'}
            </span>
          </button>
        </div>

        {dossierNotice && (
          <div
            className={`p-3 rounded-lg text-xs font-semibold border ${
              dossierNotice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {dossierNotice.message}
          </div>
        )}

        <div className="space-y-2">
          {plan.timeline.map((item, idx) => (
            <div
              key={`${item.month}-${idx}`}
              className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 font-bold text-[11px]">
                  {isTr ? `${item.month}. Ay` : `Month ${item.month}`}
                </span>
                <span className="font-semibold text-slate-800">
                  {isTr ? item.titleTr : item.titleEn}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveMilestone(idx)}
                aria-label={isTr ? 'Aşamayı sil' : 'Remove milestone'}
                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <input
            type="number"
            min={1}
            max={plan.projectDurationMonths || 24}
            value={newMilestoneMonth}
            onChange={(e) => setNewMilestoneMonth(Number(e.target.value) || 1)}
            className="w-20 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
            aria-label={isTr ? 'Ay' : 'Month'}
          />
          <input
            type="text"
            value={newMilestoneTitle}
            onChange={(e) => setNewMilestoneTitle(e.target.value)}
            placeholder={
              isTr ? 'Yeni etkinlik / diyalog aşaması ekle...' : 'Add timeline milestone...'
            }
            className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
          />
          <button
            type="button"
            onClick={handleAddMilestone}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isTr ? 'Ekle' : 'Add'}</span>
          </button>
        </div>
      </div>

      {/* Live Rule Validation Issues */}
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
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{isTr ? issue.messageTr : issue.messageEn}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
