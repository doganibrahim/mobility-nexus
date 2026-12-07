'use client';

import React, { useState, useEffect } from 'react';
import {
  CreateCourseDto,
  SectorCode,
  YouthMarketplaceAccommodationType,
  YouthMarketplaceMetadata,
} from '@mobility-nexus/types';
import { X, Plus, BookPlus, Euro, AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslation } from '../../lib/i18n';
import {
  HOST_SELECTABLE_SECTORS,
  deriveMarketplaceActions,
  formatActionPairBadges,
  getMarketplaceSectorMeta,
} from '@/lib/marketplace-sector-helpers';

interface HostCreateCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  hostId: string;
  hostName: string;
  hostCountry: string;
  hostCity: string;
  hostOid?: string;
  onSuccess: () => void;
}

const COURSE_QUICK_ISCED_OPTIONS = [
  { code: '0923', nameTr: 'Gençlik Çalışması ve Yaygın Eğitim (YOU)', nameEn: 'Youth Work & Non-Formal Education (YOU)' },
  { code: '011', nameTr: 'Okul Eğitimi ve Pedagoji', nameEn: 'School Education & Pedagogy' },
  { code: '092', nameTr: 'Yetişkin Eğitimi ve Yaşam Boyu Öğrenme', nameEn: 'Adult Education & Lifelong Learning' },
  { code: '0714', nameTr: 'Elektronik ve Otomasyon', nameEn: 'Electronics & Automation' },
  { code: '0613', nameTr: 'Bilişim ve Yazılım Geliştirme', nameEn: 'ICT & Software Development' },
];

export function HostCreateCourseModal({
  isOpen,
  onClose,
  hostId,
  hostName,
  hostCountry,
  hostCity,
  hostOid,
  onSuccess,
}: HostCreateCourseModalProps) {
  const { locale } = useTranslation();

  const [supportedSectors, setSupportedSectors] = useState<SectorCode[]>(['VET']);
  const [youthProgramType, setYouthProgramType] = useState<'KA151-YOU' | 'KA152-YOU' | 'KA153-YOU'>('KA153-YOU');
  const [youthAgeRange, setYouthAgeRange] = useState<string>('NO_AGE_LIMIT');
  const [youthApvSupported, setYouthApvSupported] = useState<boolean>(true);
  const [youthAccommodation, setYouthAccommodation] = useState<YouthMarketplaceAccommodationType>('YOUTH_CENTER');
  const [youthpassCertified, setYouthpassCertified] = useState<boolean>(true);
  const [exchangeGroupQuota, setExchangeGroupQuota] = useState<number>(20);
  const [ka153Format, setKa153Format] = useState<'TRAINING_COURSE' | 'SEMINAR' | 'PBA' | 'STUDY_VISIT' | 'JOB_SHADOWING'>('TRAINING_COURSE');
  const [titleTr, setTitleTr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionTr, setDescriptionTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [iscedCode, setIscedCode] = useState('0714');
  const [iscedName, setIscedName] = useState('Elektronik ve Otomasyon');
  const [durationDays, setDurationDays] = useState(5);
  const [language, setLanguage] = useState('English');
  const [minLanguageLevel, setMinLanguageLevel] = useState<'A2' | 'B1' | 'B2' | 'C1'>('B1');
  const [targetAudience, setTargetAudience] = useState<'TEACHERS' | 'VET_STAFF' | 'TRAINERS' | 'MIXED'>('TEACHERS');
  const [outcomeTr, setOutcomeTr] = useState('');
  const [outcomeEn, setOutcomeEn] = useState('');
  const [tagsInput, setTagsInput] = useState('Endüstri 4.0, PLC, Otomasyon');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const youthMetadata: YouthMarketplaceMetadata | undefined = isYouthSelected
      ? {
          youthProgramType,
          ageRangeLabel: youthProgramType === 'KA152-YOU' ? '13-30' : youthAgeRange,
          apvSupported: youthApvSupported,
          accommodationType: youthAccommodation,
          youthpassCertified,
          exchangeGroupQuota: youthProgramType === 'KA152-YOU' ? exchangeGroupQuota : undefined,
          ka153ActivityFormat: youthProgramType === 'KA153-YOU' ? ka153Format : undefined,
        }
      : undefined;

    const payload: CreateCourseDto = {
      hostId,
      hostName,
      hostCountry,
      hostCity,
      hostOid,
      titleTr,
      titleEn: titleEn || titleTr,
      descriptionTr,
      descriptionEn: descriptionEn || descriptionTr,
      iscedCode,
      iscedName,
      durationDays,
      dailyFeeEur: 80, // official Erasmus+ rate
      language,
      minLanguageLevel,
      targetAudience,
      tags,
      supportedSectors,
      supportedActions: derivedActions,
      youthMetadata,
      learningOutcomesTr: outcomeTr ? [outcomeTr] : [],
      learningOutcomesEn: outcomeEn ? [outcomeEn] : [outcomeTr],
    };

    try {
      const res = await fetch('/api/marketplace/host/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(
          data.message ||
            (locale === 'tr' ? 'Kurs eklenemedi.' : 'Failed to create course.')
        );
      }

      setIsDone(true);
      setTimeout(() => {
        setSupportedSectors(['VET']);
        onSuccess();
        onClose();
        setIsDone(false);
      }, 1200);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (locale === 'tr' ? 'Bir hata oluştu.' : 'An error occurred.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-course-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150"
    >
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600 text-white">
              <BookPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 id="create-course-title" className="text-base font-bold">
                {locale === 'tr' ? 'Yeni Erasmus+ Kursu Tanımla' : 'Define New Erasmus+ Course'}
              </h2>
              <p className="text-xs text-slate-300">
                {locale === 'tr' ? 'Ev Sahibi Kurum:' : 'Host Institution:'} <strong>{hostName}</strong> ({hostCity}, {hostCountry})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'tr' ? 'Pencereyi kapat' : 'Close window'}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isDone ? (
          <div className="p-10 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-bounce">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {locale === 'tr' ? 'Kurs Kataloğa Eklendi!' : 'Course Added to Catalogue!'}
            </h3>
            <p className="text-xs text-slate-600 max-w-sm">
              {locale === 'tr'
                ? 'Kursunuz tüm Avrupa meslek liseleri ve gönderen kurumlar için pazar yerinde yayına alındı.'
                : 'Your course is now published on the marketplace for European VET schools and sending organisations.'}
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

            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between">
              <span className="font-semibold flex items-center gap-1.5">
                <Euro className="w-4 h-4 text-emerald-700" />
                {locale === 'tr' ? 'Erasmus+ Resmi Kurs Ücreti Standardı:' : 'Erasmus+ Official Course Fee Standard:'}
              </span>
              <span className="font-bold text-xs bg-white px-2.5 py-1 rounded border border-emerald-300">
                {locale === 'tr' ? '80 € / Gün (Katılımcı Başına)' : '80 € / Day (Per Participant)'}
              </span>
            </div>

            <div className="space-y-3">
              {/* Target Sectors Multi-Selector */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">
                    {locale === 'tr'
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
                        {locale === 'tr' ? meta.labelTr : meta.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Youth Programme (KA151/152/153-YOU) Listing Configuration */}
              {isYouthSelected && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-amber-950">
                      🌍{' '}
                      {locale === 'tr'
                        ? 'Gençlik Programı İlan Ayarları (KA151 / KA152 / KA153-YOU)'
                        : 'Youth Programme Listing Options (KA151 / KA152 / KA153-YOU)'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                      Youthpass
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {locale === 'tr' ? 'Gençlik Eylem Türü' : 'Youth Action Type'}
                      </label>
                      <select
                        value={youthProgramType}
                        onChange={(e) => {
                          const next = e.target.value as 'KA151-YOU' | 'KA152-YOU' | 'KA153-YOU';
                          setYouthProgramType(next);
                          setYouthAgeRange(next === 'KA152-YOU' ? '13-30' : 'NO_AGE_LIMIT');
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="KA153-YOU">
                          KA153-YOU — {locale === 'tr' ? 'Gençlik Çalışanı Eğitimi (Yaş Sınırı Yok)' : 'Youth Worker Training (No Age Cap)'}
                        </option>
                        <option value="KA152-YOU">
                          KA152-YOU — {locale === 'tr' ? 'Gençlik Değişimi Ev Sahipliği (13–30 Yaş)' : 'Youth Exchange Hosting (Ages 13–30)'}
                        </option>
                        <option value="KA151-YOU">
                          KA151-YOU — {locale === 'tr' ? 'Akredite Gençlik Kuruluşu' : 'Accredited Youth Organisation'}
                        </option>
                      </select>
                    </div>

                    {youthProgramType === 'KA152-YOU' ? (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {locale === 'tr' ? 'Gençlik Değişimi Kontenjanı (16–60)' : 'Youth Exchange Quota (16–60)'}
                        </label>
                        <input
                          type="number"
                          min={4}
                          max={60}
                          value={exchangeGroupQuota}
                          onChange={(e) => setExchangeGroupQuota(Math.max(4, Number(e.target.value) || 16))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {locale === 'tr' ? 'KA153-YOU Faaliyet Formatı' : 'KA153-YOU Format'}
                        </label>
                        <select
                          value={ka153Format}
                          onChange={(e) => setKa153Format(e.target.value as any)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        >
                          <option value="TRAINING_COURSE">{locale === 'tr' ? 'Eğitim Kursu (Training Course)' : 'Training Course'}</option>
                          <option value="SEMINAR">{locale === 'tr' ? 'Seminer (Seminar)' : 'Seminar'}</option>
                          <option value="PBA">{locale === 'tr' ? 'Ortaklık Kurma (PBA)' : 'Partnership-Building (PBA)'}</option>
                          <option value="STUDY_VISIT">{locale === 'tr' ? 'Çalışma Ziyareti (Study Visit)' : 'Study Visit'}</option>
                          <option value="JOB_SHADOWING">{locale === 'tr' ? 'İşbaşı Gözlem (Job Shadowing)' : 'Job Shadowing'}</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {locale === 'tr' ? 'Konaklama Tipi' : 'Accommodation Type'}
                      </label>
                      <select
                        value={youthAccommodation}
                        onChange={(e) => setYouthAccommodation(e.target.value as YouthMarketplaceAccommodationType)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="YOUTH_CENTER">{locale === 'tr' ? 'Gençlik Merkezi' : 'Youth Centre'}</option>
                        <option value="YOUTH_HOSTEL">{locale === 'tr' ? 'Gençlik Hosteli' : 'Youth Hostel'}</option>
                        <option value="HOTEL">{locale === 'tr' ? 'Otel / Pansiyon' : 'Hotel / Guesthouse'}</option>
                        <option value="CAMPUS">{locale === 'tr' ? 'Kampüs / Yurt' : 'Campus / Residence'}</option>
                        <option value="HOST_FAMILY">{locale === 'tr' ? 'Ev Sahibi Aile' : 'Host Family'}</option>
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
                        <span>{locale === 'tr' ? 'APV Ön Hazırlık Ziyareti Destekli (1–2 Gün)' : 'APV Advance Planning Visit Supported (1–2d)'}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={youthpassCertified}
                          onChange={(e) => setYouthpassCertified(e.target.checked)}
                          className="h-4 w-4 rounded accent-purple-700"
                        />
                        <span>{locale === 'tr' ? 'Youthpass Sertifikası Verilir' : 'Youthpass Certificate Issued'}</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {locale === 'tr' ? 'Kurs Başlığı (Türkçe):' : 'Course Title (Turkish):'}
                </label>
                <input
                  type="text"
                  required
                  value={titleTr}
                  onChange={(e) => setTitleTr(e.target.value)}
                  placeholder={locale === 'tr' ? 'Örn: Okul Eğitimi Öğretmen Kursu veya Endüstri 4.0 Kursu' : 'e.g. School Education Teacher Course or Industry 4.0 Course'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {locale === 'tr' ? 'Kurs Başlığı (İngilizce):' : 'Course Title (English):'}
                </label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. CLIL & Inclusive Pedagogy for School Teachers"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>

              {/* Quick ISCED selector chips for SCH / ADU / VET */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1">
                  {locale === 'tr' ? 'Hızlı ISCED:' : 'Quick ISCED:'}
                </span>
                {COURSE_QUICK_ISCED_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setIscedCode(opt.code);
                      setIscedName(locale === 'tr' ? opt.nameTr : opt.nameEn);
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold transition-colors cursor-pointer ${
                      iscedCode === opt.code
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.code} • {locale === 'tr' ? opt.nameTr : opt.nameEn}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {locale === 'tr' ? 'ISCED Kodu:' : 'ISCED Code:'}
                  </label>
                  <input
                    type="text"
                    required
                    value={iscedCode}
                    onChange={(e) => setIscedCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs font-mono"
                    placeholder="0714"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {locale === 'tr' ? 'Eğitim Süresi:' : 'Training Duration:'}
                  </label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs bg-white"
                  >
                    <option value={5}>{locale === 'tr' ? '5 Gün (400 € Hibe)' : '5 Days (€400 Grant)'}</option>
                    <option value={6}>{locale === 'tr' ? '6 Gün (480 € Hibe)' : '6 Days (€480 Grant)'}</option>
                    <option value={7}>{locale === 'tr' ? '7 Gün (560 € Hibe)' : '7 Days (€560 Grant)'}</option>
                    <option value={10}>{locale === 'tr' ? '10 Gün (800 € Hibe)' : '10 Days (€800 Grant)'}</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {locale === 'tr' ? 'Asgari Dil Düzeyi:' : 'Minimum Language Level:'}
                  </label>
                  <select
                    value={minLanguageLevel}
                    onChange={(e) => setMinLanguageLevel(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs bg-white"
                  >
                    <option value="A2">{locale === 'tr' ? 'A2 - Temel' : 'A2 - Elementary'}</option>
                    <option value="B1">{locale === 'tr' ? 'B1 - Orta (Önerilen)' : 'B1 - Intermediate (Recommended)'}</option>
                    <option value="B2">{locale === 'tr' ? 'B2 - İleri' : 'B2 - Upper-Intermediate'}</option>
                    <option value="C1">{locale === 'tr' ? 'C1 - Yetkin' : 'C1 - Advanced'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {locale === 'tr' ? 'Kurs Açıklaması ve Müfredat Özeti:' : 'Course Description & Curriculum Summary:'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={descriptionTr}
                  onChange={(e) => setDescriptionTr(e.target.value)}
                  placeholder={locale === 'tr'
                    ? 'Meslek öğretmenlerinin atölyelerinde uygulayacağı pedagojik kazanımlar, kullanılacak araçlar...'
                    : 'Pedagogical outcomes to be applied in workshops, tools and methods to be used...'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {locale === 'tr' ? 'Örnek Öğrenme Çıktısı (ESCO Uyumlu):' : 'Sample Learning Outcome (ESCO Compliant):'}
                </label>
                <input
                  type="text"
                  value={outcomeTr}
                  onChange={(e) => setOutcomeTr(e.target.value)}
                  placeholder={locale === 'tr' ? 'Örn: PLC sistemlerine IoT sensör veri akışı entegre edebilme.' : 'e.g. Integrate IoT sensor data flows into PLC systems.'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {locale === 'tr' ? 'Etiketler (Virgülle ayırın):' : 'Tags (Separate with commas):'}
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder={locale === 'tr' ? 'Yapay Zeka, PLC, Otomasyon' : 'AI, PLC, Automation'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-hidden text-xs"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {locale === 'tr' ? 'Vazgeç' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold transition-all shadow-xs disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? (locale === 'tr' ? 'Kaydediliyor...' : 'Saving...')
                    : (locale === 'tr' ? 'Kursu Yayınla' : 'Publish Course')}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
