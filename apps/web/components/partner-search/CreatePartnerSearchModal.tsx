'use client';

import React, { useEffect, useState } from 'react';
import type {
  ActionCode,
  EligibilityDecisionInput,
  EligibilityRecommendedAction,
  PartnerSearchListing,
  PartnerSearchPosterRole,
  SectorCode,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import { ALL_ELIGIBILITY_ACTION_CODES } from '../../lib/eligibility-decision-engine';
import DecisionEngineCard from '../gateway/DecisionEngineCard';
import {
  getActionsForSector,
  PARTNER_SEARCH_CALL_ROUNDS,
  PARTNER_SEARCH_PARTNER_TYPES,
  PARTNER_SEARCH_POSTER_ROLE_META,
  PARTNER_SEARCH_PRIORITY_TAGS,
  PARTNER_SEARCH_SECTOR_META,
  PARTNER_SEARCH_WORKING_LANGUAGES,
} from '../../lib/partner-search-ui-helpers';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  X,
} from 'lucide-react';

interface CreatePartnerSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: 'tr' | 'en';
  organisationId: string;
  defaultOrgName?: string;
  defaultOrgCountry?: string;
  defaultOrgOid?: string;
  defaultPosterRole?: PartnerSearchPosterRole;
  onCreated: (listing: PartnerSearchListing) => void;
}

export function CreatePartnerSearchModal({
  isOpen,
  onClose,
  locale,
  organisationId,
  defaultOrgName = '',
  defaultOrgCountry = 'TR',
  defaultOrgOid = '',
  defaultPosterRole = 'COORDINATOR',
  onCreated,
}: CreatePartnerSearchModalProps) {
  const isTr = locale === 'tr';
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Program & Organisation
  const [sectorCode, setSectorCode] = useState<SectorCode>('VET');
  const [actionCode, setActionCode] = useState<string>('KA122-VET');
  const [posterRole, setPosterRole] = useState<PartnerSearchPosterRole>(defaultPosterRole);
  const [organisationName, setOrganisationName] = useState(defaultOrgName);
  const [organisationCountry, setOrganisationCountry] = useState(defaultOrgCountry || 'TR');
  const [organisationOid, setOrganisationOid] = useState(defaultOrgOid);

  // Step 2: Bilingual Content
  const [titleTr, setTitleTr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionTr, setDescriptionTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');

  // Step 3: Countries, Priorities, Partner Types & Schedule
  const [targetCountries, setTargetCountries] = useState<string[]>([]);
  const [requiredPartnerTypes, setRequiredPartnerTypes] = useState<string[]>([]);
  const [priorityTags, setPriorityTags] = useState<string[]>(['Inclusion & Diversity']);
  const [customTagInput, setCustomTagInput] = useState('');
  const [workingLanguages, setWorkingLanguages] = useState<string[]>(['EN']);
  const [callRound, setCallRound] = useState<string>('2026-R1');
  const [applicationDeadline, setApplicationDeadline] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErrorMsg(null);
    setOrganisationName(defaultOrgName);
    setOrganisationCountry(defaultOrgCountry || 'TR');
    setOrganisationOid(defaultOrgOid);
    setPosterRole(defaultPosterRole);
  }, [isOpen, defaultOrgName, defaultOrgCountry, defaultOrgOid, defaultPosterRole]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sectorActions = getActionsForSector(sectorCode);

  const handleSectorChange = (nextSector: SectorCode) => {
    setSectorCode(nextSector);
    const nextActions = getActionsForSector(nextSector);
    if (!nextActions.includes(actionCode) && nextActions.length > 0) {
      setActionCode(nextActions[0]);
    }
  };

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleAddCustomTag = () => {
    const clean = customTagInput.trim();
    if (!clean) return;
    if (!priorityTags.includes(clean)) {
      setPriorityTags([...priorityTags, clean]);
    }
    setCustomTagInput('');
  };

  const validateCurrentStep = (currentStep: 1 | 2 | 3): string | null => {
    if (currentStep === 1) {
      if (!organisationName.trim()) {
        return isTr
          ? 'Kurum adınızı belirtin.'
          : 'Please enter your organisation name.';
      }
      if (organisationOid.trim() && !/^E\d{8}$/i.test(organisationOid.trim())) {
        return isTr
          ? 'OID formatı geçersizdir (E harfi ve 8 rakam olmalıdır).'
          : 'Invalid OID format (must be E followed by 8 digits).';
      }
    }
    if (currentStep === 2) {
      if (titleTr.trim().length < 5 || titleEn.trim().length < 5) {
        return isTr
          ? 'Türkçe ve İngilizce başlıkların her biri en az 5 karakter olmalıdır.'
          : 'Both Turkish and English titles must be at least 5 characters.';
      }
      if (descriptionTr.trim().length < 15 || descriptionEn.trim().length < 15) {
        return isTr
          ? 'Türkçe ve İngilizce açıklamaların her biri en az 15 karakter olmalıdır.'
          : 'Both Turkish and English descriptions must be at least 15 characters.';
      }
    }
    if (currentStep === 3) {
      if (targetCountries.length === 0) {
        return isTr
          ? 'En az bir aranan hedef ülke seçmelisiniz.'
          : 'Please select at least one target country.';
      }
      if (workingLanguages.length === 0) {
        return isTr
          ? 'En az bir çalışma dili seçmelisiniz.'
          : 'Please select at least one working language.';
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validateCurrentStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setStep((prev) => (prev === 1 ? 2 : 3));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateCurrentStep(3);
    if (err) {
      setErrorMsg(err);
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/partner-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organisationId,
          organisationName: organisationName.trim(),
          organisationCountry: organisationCountry.trim().toUpperCase(),
          organisationOid: organisationOid.trim()
            ? organisationOid.trim().toUpperCase()
            : undefined,
          actionCode,
          sectorCode,
          posterRole,
          titleTr: titleTr.trim(),
          titleEn: titleEn.trim(),
          descriptionTr: descriptionTr.trim(),
          descriptionEn: descriptionEn.trim(),
          targetCountries,
          requiredPartnerTypes,
          priorityTags,
          callRound: callRound.trim() || undefined,
          applicationDeadline: applicationDeadline.trim() || undefined,
          workingLanguages,
          status: 'OPEN',
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setErrorMsg(
          payload.message ||
            (isTr ? 'İlan yayınlanırken hata oluştu.' : 'Failed to publish listing.'),
        );
        return;
      }

      // Reset form fields for next open
      setTitleTr('');
      setTitleEn('');
      setDescriptionTr('');
      setDescriptionEn('');
      setTargetCountries([]);
      setRequiredPartnerTypes([]);
      setApplicationDeadline('');

      onCreated(payload.data);
      onClose();
    } catch {
      setErrorMsg(
        isTr
          ? 'Sunucu bağlantısı kurulurken hata oluştu. Lütfen tekrar deneyin.'
          : 'Network error while saving listing. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1 as const, label: isTr ? '1. Program & Kurum' : '1. Programme & Org' },
    { num: 2 as const, label: isTr ? '2. İlan Detayı (TR/EN)' : '2. Details (TR/EN)' },
    {
      num: 3 as const,
      label: isTr ? '3. Ülkeler, Öncelikler & Takvim' : '3. Countries, Priorities & Schedule',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-ps-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-3xl my-8 overflow-hidden">
        {/* Official Navy Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="create-ps-modal-title" className="text-lg font-bold">
              {isTr ? 'Yeni Ortak Arama İlanı Oluştur' : 'Create New Partner Search Listing'}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {isTr
                ? 'KA121–KA220 projeleriniz için uluslararası konsorsiyum ve ev sahibi/gönderici ortak arayın.'
                : 'Publish a verified partner search call for your KA121–KA220 Erasmus+ consortium.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isTr ? 'Kapat' : 'Close'}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Horizontal 3-Step Indicator */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {steps.map((s) => {
              const isActive = step === s.num;
              const isCompleted = step > s.num;
              return (
                <div
                  key={s.num}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    isActive
                      ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                      : isCompleted
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-slate-500 border-slate-200'
                  }`}
                >
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {ALL_ELIGIBILITY_ACTION_CODES.includes(actionCode as ActionCode) && (
            <DecisionEngineCard
              eligibilityInput={{
                actionCode: actionCode as ActionCode,
                sectorCode,
                sendingCountryCode: organisationCountry || 'TR',
                receivingCountryCode: targetCountries[0] || undefined,
                partnerCountryCodes: targetCountries,
                ka154Scope:
                  actionCode === 'KA154-YOU'
                    ? targetCountries.some(
                        (c) => c.toUpperCase() !== (organisationCountry || 'TR').toUpperCase(),
                      )
                      ? 'INTERNATIONAL'
                      : 'NATIONAL'
                    : undefined,
                requestedRole: posterRole === 'HOST' ? 'HOSTING' : 'SENDING',
              } satisfies EligibilityDecisionInput}
              onApplyRecommendedAction={(rec: EligibilityRecommendedAction) => {
                setSectorCode(rec.sectorCode);
                setActionCode(rec.actionCode);
              }}
              compact
            />
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'Erasmus+ Sektörü *' : 'Erasmus+ Sector *'}
                  </label>
                  <select
                    value={sectorCode}
                    onChange={(e) => handleSectorChange(e.target.value as SectorCode)}
                    className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {(Object.keys(PARTNER_SEARCH_SECTOR_META) as SectorCode[]).map((code) => (
                      <option key={code} value={code}>
                        {isTr
                          ? PARTNER_SEARCH_SECTOR_META[code].labelTr
                          : PARTNER_SEARCH_SECTOR_META[code].labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'Eylem Kodu *' : 'Action Code *'}
                  </label>
                  <select
                    value={actionCode}
                    onChange={(e) => setActionCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {sectorActions.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr ? 'Kurumunuzun Bu İlandaki Rolü *' : 'Your Organisation Role in This Call *'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(Object.keys(PARTNER_SEARCH_POSTER_ROLE_META) as PartnerSearchPosterRole[]).map(
                    (roleKey) => {
                      const meta = PARTNER_SEARCH_POSTER_ROLE_META[roleKey];
                      const selected = posterRole === roleKey;
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          onClick={() => setPosterRole(roleKey)}
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                            selected
                              ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600'
                              : 'bg-slate-50/70 border-slate-200 hover:bg-white'
                          }`}
                        >
                          <div className="text-xs font-bold text-slate-900">
                            {isTr ? meta.labelTr : meta.labelEn}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                            {isTr ? meta.descTr : meta.descEn}
                          </div>
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'İlanı Açan Kurum Adı *' : 'Organisation Name *'}
                  </label>
                  <input
                    type="text"
                    value={organisationName}
                    onChange={(e) => setOrganisationName(e.target.value)}
                    placeholder={
                      isTr ? 'Kurumunuzun resmi adı' : 'Official legal name of your organisation'
                    }
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'Kurum Ülkesi *' : 'Organisation Country *'}
                  </label>
                  <select
                    value={organisationCountry}
                    onChange={(e) => setOrganisationCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {ERASMUS_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flagEmoji} {isTr ? c.nameTr : c.nameEn} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr
                      ? 'Kurum OID Numarası (İsteğe Bağlı, Örn. E10123456)'
                      : 'Organisation OID (Optional, e.g. E10123456)'}
                  </label>
                  <input
                    type="text"
                    value={organisationOid}
                    onChange={(e) => setOrganisationOid(e.target.value.toUpperCase())}
                    placeholder="E10XXXXXX"
                    className="w-full sm:w-64 px-3 py-2 text-sm font-mono text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'İlan Başlığı (Türkçe) *' : 'Listing Title (Turkish) *'}
                  </label>
                  <input
                    type="text"
                    value={titleTr}
                    onChange={(e) => setTitleTr(e.target.value)}
                    placeholder={
                      isTr
                        ? 'Örn. Yeşil Beceriler ve Mesleki Eğitim KA122-VET Ortağı Aranıyor'
                        : 'Turkish listing title'
                    }
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'İlan Başlığı (İngilizce) *' : 'Listing Title (English) *'}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="e.g. Seeking European VET Host & Sending Partners for Green Skills"
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr
                      ? 'Proje Özeti ve Aranan Ortak Profili (Türkçe) *'
                      : 'Project Summary & Partner Profile (Turkish) *'}
                  </label>
                  <textarea
                    rows={3}
                    value={descriptionTr}
                    onChange={(e) => setDescriptionTr(e.target.value)}
                    placeholder={
                      isTr
                        ? 'Projenin hedeflerini, katılımcı grubunu, beklenen faaliyetleri ve ortak kurumdan beklentilerinizi özetleyin...'
                        : 'Turkish project summary...'
                    }
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr
                      ? 'Proje Özeti ve Aranan Ortak Profili (İngilizce) *'
                      : 'Project Summary & Partner Profile (English) *'}
                  </label>
                  <textarea
                    rows={3}
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    placeholder="Summarize project objectives, target group, planned activities, and expected partner contribution..."
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-5">
              {/* Target Countries Multi-Select */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {isTr ? 'Aranan Hedef Ülkeler *' : 'Target Partner Countries *'}
                  </label>
                  <span className="text-[11px] font-semibold text-blue-700">
                    {targetCountries.length} {isTr ? 'ülke seçildi' : 'selected'}
                  </span>
                </div>
                <div className="max-h-40 overflow-y-auto p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap gap-1.5">
                  {ERASMUS_COUNTRIES.map((country) => {
                    const active = targetCountries.includes(country.code);
                    return (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() =>
                          toggleItem(targetCountries, setTargetCountries, country.code)
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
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

              {/* Erasmus+ Horizontal Priority Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr
                    ? 'Erasmus+ Yatay Öncelik Etiketleri (Kapsayıcılık / Yeşil / Dijital / Katılım)'
                    : 'Erasmus+ Horizontal Priority Tags (Inclusion / Green / Digital / Participation)'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {PARTNER_SEARCH_PRIORITY_TAGS.map((tag) => {
                    const active = priorityTags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleItem(priorityTags, setPriorityTags, tag.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isTr ? tag.labelTr : tag.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                    placeholder={
                      isTr ? 'Özel konu etiketi ekle (örn. Yapay Zeka)' : 'Add custom topic tag'
                    }
                    className="flex-1 px-3 py-1.5 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomTag}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>{isTr ? 'Ekle' : 'Add'}</span>
                  </button>
                </div>
              </div>

              {/* Required Partner Types */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr ? 'Aranan Ortak Kurum Türleri' : 'Required Partner Types'}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PARTNER_SEARCH_PARTNER_TYPES.map((pt) => {
                    const active = requiredPartnerTypes.includes(pt.id);
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() =>
                          toggleItem(requiredPartnerTypes, setRequiredPartnerTypes, pt.id)
                        }
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-700 text-white border-indigo-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        {isTr ? pt.labelTr : pt.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Working Languages, Call Round & Application Deadline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'Çağrı Dönemi' : 'Call Round'}
                  </label>
                  <select
                    value={callRound}
                    onChange={(e) => setCallRound(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="">{isTr ? 'Belirtilmedi' : 'Not specified'}</option>
                    {PARTNER_SEARCH_CALL_ROUNDS.map((round) => (
                      <option key={round} value={round}>
                        {round}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isTr ? 'Son Başvuru Tarihi' : 'Application Deadline'}
                  </label>
                  <input
                    type="date"
                    value={applicationDeadline}
                    onChange={(e) => setApplicationDeadline(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr ? 'Çalışma Dilleri *' : 'Working Languages *'}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PARTNER_SEARCH_WORKING_LANGUAGES.map((lang) => {
                    const active = workingLanguages.includes(lang.code);
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() =>
                          toggleItem(workingLanguages, setWorkingLanguages, lang.code)
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                        }`}
                      >
                        {lang.code}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep((prev) => (prev === 3 ? 2 : 1));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isTr ? 'Önceki Adım' : 'Previous Step'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                {isTr ? 'İptal' : 'Cancel'}
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-xs transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <span>{isTr ? 'Sonraki Adım' : 'Next Step'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg shadow-xs transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? isTr
                        ? 'Yayınlanıyor...'
                        : 'Publishing...'
                      : isTr
                        ? 'İlanı Yayınla'
                        : 'Publish Listing'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
