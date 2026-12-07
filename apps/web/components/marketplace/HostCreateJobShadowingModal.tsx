'use client';

import React, { useState } from 'react';
import {
  CreateJobShadowingOfferDto,
  SectorCode,
  YouthMarketplaceAccommodationType,
  YouthMarketplaceMetadata,
} from '@mobility-nexus/types';
import { X, Briefcase, CheckCircle, AlertCircle, Eye, Users, Calendar, Globe } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import {
  HOST_SELECTABLE_SECTORS,
  deriveMarketplaceActions,
  formatActionPairBadges,
  getMarketplaceSectorMeta,
} from '@/lib/marketplace-sector-helpers';

interface HostCreateJobShadowingModalProps {
  isOpen: boolean;
  onClose: () => void;
  hostId: string;
  hostName: string;
  hostCountry: string;
  hostCity: string;
  onSuccess: () => void;
}

const COMMON_ISCED_FIELDS = [
  { code: '0923', nameTr: 'Gençlik Çalışması ve Yaygın Eğitim (YOU)', nameEn: 'Youth Work & Non-Formal Education (YOU)' },
  { code: '011', nameTr: 'Okul Eğitimi ve K-12 Sınıf Pedagojisi', nameEn: 'School Education & K-12 Pedagogy' },
  { code: '092', nameTr: 'Yetişkin Eğitimi, Halk Eğitimi ve Yaşam Boyu Öğrenme', nameEn: 'Adult Education & Lifelong Learning' },
  { code: '0714', nameTr: 'Elektronik ve Otomasyon', nameEn: 'Electronics and Automation' },
  { code: '0716', nameTr: 'Motorlu Araçlar ve Otomotiv', nameEn: 'Motor Vehicles and Automotive' },
  { code: '0713', nameTr: 'Elektrik ve Yenilenebilir Enerji', nameEn: 'Electricity and Renewable Energy' },
  { code: '0613', nameTr: 'Yazılım ve Web Geliştirme', nameEn: 'Software and Applications Development' },
  { code: '0715', nameTr: 'Mekanik ve Metal İşleme', nameEn: 'Mechanics and Metal Trades' },
  { code: '0722', nameTr: 'Ahşap ve Mobilya İmalatı', nameEn: 'Materials (Wood, Paper, Glass)' },
  { code: '1041', nameTr: 'Lojistik ve Tedarik Zinciri', nameEn: 'Transport and Logistics' },
  { code: '1012', nameTr: 'Gıda İşleme ve Mutfak Sanatları', nameEn: 'Food Processing' },
];

export function HostCreateJobShadowingModal({
  isOpen,
  onClose,
  hostId,
  hostName,
  hostCountry,
  hostCity,
  onSuccess,
}: HostCreateJobShadowingModalProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const [supportedSectors, setSupportedSectors] = useState<SectorCode[]>(['VET']);
  const [youthApvSupported, setYouthApvSupported] = useState<boolean>(false);
  const [youthAccommodation, setYouthAccommodation] = useState<YouthMarketplaceAccommodationType>('YOUTH_CENTER');
  const [youthpassCertified, setYouthpassCertified] = useState<boolean>(true);
  const [titleTr, setTitleTr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [selectedIsced, setSelectedIsced] = useState(COMMON_ISCED_FIELDS[0].code);
  const [customVetField, setCustomVetField] = useState(
    isTr ? COMMON_ISCED_FIELDS[0].nameTr : COMMON_ISCED_FIELDS[0].nameEn
  );
  const [descriptionTr, setDescriptionTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [durationDays, setDurationDays] = useState(5);
  const [maxCapacity, setMaxCapacity] = useState(4);
  const [staffTypesInput, setStaffTypesInput] = useState('Teachers, Adult Educators, Workshop Instructors');
  const [languagesInput, setLanguagesInput] = useState('English');
  const [workEnvDetails, setWorkEnvDetails] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  if (!isOpen) return null;

  const toggleSector = (sector: SectorCode) => {
    setSupportedSectors((prev) => {
      if (prev.includes(sector)) {
        return prev.length <= 1 ? prev : prev.filter((s) => s !== sector);
      }
      return [...prev, sector];
    });
  };

  const isYouthSelected = supportedSectors.includes('YOU');
  const derivedActions = deriveMarketplaceActions(supportedSectors);
  const actionBadges = formatActionPairBadges(supportedSectors, derivedActions);

  const handleIscedChange = (code: string) => {
    setSelectedIsced(code);
    const found = COMMON_ISCED_FIELDS.find((f) => f.code === code);
    if (found) {
      setCustomVetField(isTr ? found.nameTr : found.nameEn);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const eligibleStaffTypes = staffTypesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const languages = languagesInput
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

    const youthMetadata: YouthMarketplaceMetadata | undefined = isYouthSelected
      ? {
          youthProgramType: 'KA153-YOU',
          ageRangeLabel: 'NO_AGE_LIMIT',
          apvSupported: youthApvSupported,
          accommodationType: youthAccommodation,
          youthpassCertified,
          ka153ActivityFormat: 'JOB_SHADOWING',
        }
      : undefined;

    const payload: CreateJobShadowingOfferDto = {
      hostId,
      hostName,
      country: hostCountry,
      city: hostCity,
      vetField: customVetField,
      iscedCode: selectedIsced,
      titleTr,
      titleEn: titleEn || titleTr,
      descriptionTr,
      descriptionEn: descriptionEn || descriptionTr,
      eligibleStaffTypes: eligibleStaffTypes.length > 0 ? eligibleStaffTypes : ['Teachers', 'Educators'],
      durationDays: Number(durationDays),
      maxCapacityPerSlot: Number(maxCapacity),
      languages: languages.length > 0 ? languages : ['English'],
      workingEnvironmentDetails: workEnvDetails || undefined,
      supportedSectors,
      supportedActions: derivedActions,
      youthMetadata,
    };

    try {
      const res = await fetch('/api/marketplace/job-shadowing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || (isTr ? 'İşbaşı gözlem ilanı oluşturulamadı.' : 'Failed to create job shadowing offer.'));
      }

      setIsDone(true);
      setTimeout(() => {
        setSupportedSectors(['VET']);
        onSuccess();
        onClose();
        setIsDone(false);
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || (isTr ? 'Bir hata oluştu.' : 'An error occurred.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600 text-white">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">{isTr ? 'Yeni İşbaşı Gözlem (Job Shadowing) Slotu Tanımla' : 'Define New Job Shadowing Slot'}</h2>
              <p className="text-xs text-slate-300">
                {isTr ? 'Ev Sahibi Kurum:' : 'Host Institution:'} <strong>{hostName}</strong> ({hostCity}, {hostCountry})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isDone ? (
          <div className="p-10 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-bounce">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{isTr ? 'İşbaşı Gözlem İlanı Yayında!' : 'Job Shadowing Offer is Live!'}</h3>
            <p className="text-xs text-slate-600 max-w-sm">
              {isTr
                ? 'Öğretmen ve mesleki eğitmenler kurumunuzdaki atölye ve laboratuvarları incelemek üzere talep gönderebilecek.'
                : 'Teachers and vocational trainers can now discover and apply for observation at your workshops.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Target Sectors Multi-Selector */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-800">
                  {isTr
                    ? 'Hedef Erasmus+ Sektörleri (Çoklu Seçim) *'
                    : 'Target Erasmus+ Sectors (Multi-Select) *'}
                </span>
                <div className="flex flex-wrap gap-1">
                  {actionBadges.map((badge) => (
                    <span
                      key={badge}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {HOST_SELECTABLE_SECTORS.map((sec) => {
                  const meta = getMarketplaceSectorMeta(sec);
                  const active = supportedSectors.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => toggleSector(sec)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700 shadow-2xs'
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

            {isYouthSelected && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isTr ? 'KA153-YOU Konaklama Tipi' : 'KA153-YOU Accommodation Type'}
                  </label>
                  <select
                    value={youthAccommodation}
                    onChange={(e) => setYouthAccommodation(e.target.value as YouthMarketplaceAccommodationType)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  >
                    <option value="YOUTH_CENTER">{isTr ? 'Gençlik Merkezi' : 'Youth Centre'}</option>
                    <option value="YOUTH_HOSTEL">{isTr ? 'Gençlik Hosteli' : 'Youth Hostel'}</option>
                    <option value="HOTEL">{isTr ? 'Otel / Pansiyon' : 'Hotel / Guesthouse'}</option>
                    <option value="CAMPUS">{isTr ? 'Kampüs / Yurt' : 'Campus / Residence'}</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end gap-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={youthApvSupported}
                      onChange={(e) => setYouthApvSupported(e.target.checked)}
                      className="h-4 w-4 rounded accent-blue-700"
                    />
                    <span>{isTr ? 'APV Ön Hazırlık Ziyareti Destekli' : 'APV Supported'}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={youthpassCertified}
                      onChange={(e) => setYouthpassCertified(e.target.checked)}
                      className="h-4 w-4 rounded accent-purple-700"
                    />
                    <span>{isTr ? 'Youthpass Sertifikası Verilir' : 'Youthpass Certified'}</span>
                  </label>
                </div>
              </div>
            )}

            {/* Title TR */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-800 flex items-center justify-between">
                <span>{isTr ? 'İşbaşı Gözlem Başlığı (Türkçe) *' : 'Job Shadowing Title (Turkish) *'}</span>
                <span className="text-[11px] text-slate-400">{isTr ? 'Koordinatörlerin göreceği ana başlık' : 'Main title visible to coordinators'}</span>
              </label>
              <input
                type="text"
                required
                value={titleTr}
                onChange={(e) => setTitleTr(e.target.value)}
                placeholder={isTr ? 'Örn: Halk Eğitim İşbaşı Gözlem veya Okul Eğitimi STEM Gözlemi' : 'e.g. Adult Learning Center Observation or K-12 STEM Job Shadowing'}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
              />
            </div>

            {/* Title EN */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-800 flex items-center justify-between">
                <span>{isTr ? 'Program Başlığı (İngilizce) *' : 'Program Title (English) *'}</span>
                <span className="text-[11px] text-slate-400">{isTr ? 'Resmi Erasmus+ / Europass başlığı' : 'Formal Erasmus+ / Europass title'}</span>
              </label>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder={isTr ? 'Örn: Adult Education & Non-Formal Pedagogy Job Shadowing' : 'e.g. Adult Education & Non-Formal Pedagogy Job Shadowing'}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
              />
            </div>

            {/* ISCED Field and Sector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-800">{isTr ? 'ISCED Alan Kodu' : 'ISCED Field Code'}</label>
                <select
                  value={selectedIsced}
                  onChange={(e) => handleIscedChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs bg-white"
                >
                  {COMMON_ISCED_FIELDS.map((f) => (
                    <option key={f.code} value={f.code}>
                      ISCED {f.code} - {isTr ? f.nameTr : f.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-800">{isTr ? 'Sektör / Branş / Uygulama Alanı *' : 'Sector / Field / Practice Area *'}</label>
                <input
                  type="text"
                  required
                  value={customVetField}
                  onChange={(e) => setCustomVetField(e.target.value)}
                  placeholder={isTr ? 'Örn: Yaygın Eğitim, Okul Eğitimi veya Mekatronik' : 'e.g. Non-Formal Adult Education, School STEM, or Mechatronics'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>
            </div>

            {/* Duration and Capacity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isTr ? 'Önerilen Süre (Gün) *' : 'Recommended Duration (Days) *'}</span>
                </label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  required
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
                <p className="text-[10px] text-slate-500">
                  {isTr
                    ? 'Erasmus+ Personel İşbaşı Gözlemi 2 ile 60 gün arasındadır (standart 5 gün).'
                    : 'Erasmus+ Staff Job Shadowing is between 2 and 60 days (standard 5 days).'}
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isTr ? 'Slot Başı Maks. Katılımcı Kapasitesi *' : 'Max Capacity Per Slot *'}</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  required
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
                <p className="text-[10px] text-slate-500">
                  {isTr ? 'Tek seferde kabul edebileceğiniz gözlemci öğretmen sayısı.' : 'Number of visiting teachers you can host simultaneously.'}
                </p>
              </div>
            </div>

            {/* Eligible Staff Types & Languages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isTr ? 'Hedef Personel Türleri (Virgülle ayırın)' : 'Eligible Staff Profiles (comma-separated)'}</span>
                </label>
                <input
                  type="text"
                  value={staffTypesInput}
                  onChange={(e) => setStaffTypesInput(e.target.value)}
                  placeholder="Vocational Teachers, Lab Leads, Instructors"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isTr ? 'Çalışma & İletişim Dilleri' : 'Working & Communication Languages'}</span>
                </label>
                <input
                  type="text"
                  value={languagesInput}
                  onChange={(e) => setLanguagesInput(e.target.value)}
                  placeholder="English, German, Italian"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>
            </div>

            {/* Description TR */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-800">{isTr ? 'Gözlem & Faaliyet Açıklaması (Türkçe) *' : 'Observation & Activity Description (Turkish) *'}</label>
              <textarea
                required
                rows={3}
                value={descriptionTr}
                onChange={(e) => setDescriptionTr(e.target.value)}
                placeholder={isTr ? 'Öğretmenler işletmenizde hangi atölye süreçlerini, emniyet tedbirlerini, test ve cihazları gözlemleyecek?' : 'Describe workshop activities, safety measures, equipment...'}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
              />
            </div>

            {/* Description EN */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-800">{isTr ? 'İşbaşı Gözlem Kapsamı & Görevler (İngilizce)' : 'Job Shadowing Scope & Tasks (English)'}</label>
              <textarea
                rows={2}
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                placeholder="Describe observation benches, diagnostic procedures, and mentored workshop activities..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
              />
            </div>

            {/* Working Environment Details */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-800">{isTr ? 'Çalışma / Atölye Ortamı & Ekipman Notları' : 'Working Environment & Equipment Notes'}</label>
              <input
                type="text"
                value={workEnvDetails}
                onChange={(e) => setWorkEnvDetails(e.target.value)}
                placeholder={isTr ? 'Örn: Tier-1 sanayi tesisi, yüksek gerilim batarya laboratuvarı, Siemens PLC istasyonları.' : 'e.g. Tier-1 manufacturing facility, high-voltage battery lab, Siemens PLC stations.'}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {isTr ? 'İptal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-semibold transition-all shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>{isTr ? 'Kaydediliyor...' : 'Saving...'}</span>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>{isTr ? 'İşbaşı Gözlem İlanını Yayınla' : 'Publish Job Shadowing Offer'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
