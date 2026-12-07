'use client';

import React, { useEffect, useState } from 'react';
import type { Ka131StudyCycle, Ka131TraineeshipOffer } from '@mobility-nexus/types';
import {
  KA131_ISCED_F_OPTIONS,
  KA131_STUDY_CYCLES,
} from '../../lib/ka131-hed-helpers';
import { PARTNER_SEARCH_WORKING_LANGUAGES } from '../../lib/partner-search-ui-helpers';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Plus,
  X,
} from 'lucide-react';

interface HostCreateKa131TraineeshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: 'tr' | 'en';
  hostId: string;
  hostName?: string;
  hostCountry?: string;
  hostCity?: string;
  onCreated: (offer: Ka131TraineeshipOffer) => void;
}

export function HostCreateKa131TraineeshipModal({
  isOpen,
  onClose,
  locale,
  hostId,
  hostName = '',
  hostCountry = 'DE',
  hostCity = '',
  onCreated,
}: HostCreateKa131TraineeshipModalProps) {
  const isTr = locale === 'tr';

  const [titleTr, setTitleTr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionTr, setDescriptionTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [iscedFCodes, setIscedFCodes] = useState<string[]>(['0613']);
  const [escoSkillsInput, setEscoSkillsInput] = useState('');
  const [eligibleStudyCycles, setEligibleStudyCycles] = useState<Ka131StudyCycle[]>([
    'BACHELOR',
    'MASTER',
    'RECENT_GRADUATE',
  ]);
  const [durationMinMonths, setDurationMinMonths] = useState(2);
  const [durationMaxMonths, setDurationMaxMonths] = useState(6);
  const [acceptsShortTermDoctoral, setAcceptsShortTermDoctoral] = useState(true);
  const [acceptsBip, setAcceptsBip] = useState(false);
  const [olaReady, setOlaReady] = useState(true);
  const [stipendAvailable, setStipendAvailable] = useState(false);
  const [stipendDetails, setStipendDetails] = useState('');
  const [weeklyHours, setWeeklyHours] = useState(35);
  const [mentorTitle, setMentorTitle] = useState('');
  const [workingLanguages, setWorkingLanguages] = useState<string[]>(['EN']);
  const [availableSlots, setAvailableSlots] = useState(2);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleIsced = (code: string) => {
    setIscedFCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const toggleCycle = (cycle: Ka131StudyCycle) => {
    setEligibleStudyCycles((prev) =>
      prev.includes(cycle) ? prev.filter((c) => c !== cycle) : [...prev, cycle],
    );
  };

  const toggleLang = (lang: string) => {
    setWorkingLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (titleTr.trim().length < 5 || titleEn.trim().length < 5) {
      setErrorMsg(
        isTr
          ? 'Türkçe ve İngilizce staj başlıkları en az 5 karakter olmalıdır.'
          : 'Both Turkish and English titles must be at least 5 characters.',
      );
      return;
    }

    if (iscedFCodes.length === 0) {
      setErrorMsg(
        isTr
          ? 'En az bir ISCED-F çalışma alanı seçmelisiniz.'
          : 'Select at least one ISCED-F field.',
      );
      return;
    }

    const escoSkills = escoSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/marketplace/traineeships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostId,
          hostName,
          hostCountry,
          hostCity,
          titleTr: titleTr.trim(),
          titleEn: titleEn.trim(),
          descriptionTr: descriptionTr.trim() || undefined,
          descriptionEn: descriptionEn.trim() || undefined,
          iscedFCodes,
          escoSkills,
          eligibleStudyCycles,
          durationMinMonths,
          durationMaxMonths,
          acceptsShortTermDoctoral,
          acceptsBip,
          acceptsRecentGraduates: eligibleStudyCycles.includes('RECENT_GRADUATE'),
          olaReady,
          stipendAvailable,
          stipendDetails: stipendAvailable ? stipendDetails.trim() || undefined : undefined,
          weeklyHours,
          mentorTitle: mentorTitle.trim() || undefined,
          workingLanguages: workingLanguages.length > 0 ? workingLanguages : ['EN'],
          availableSlots,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success || !payload.data) {
        setErrorMsg(payload.message || 'Staj ilanı kaydedilemedi.');
        return;
      }

      setTitleTr('');
      setTitleEn('');
      setDescriptionTr('');
      setDescriptionEn('');
      setEscoSkillsInput('');
      setMentorTitle('');
      setStipendDetails('');
      onCreated(payload.data);
      onClose();
    } catch {
      setErrorMsg(
        isTr
          ? 'Sunucu bağlantısı kurulurken hata oluştu.'
          : 'Network error while saving traineeship offer.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-ka131-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-3xl my-8 overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="create-ka131-modal-title" className="text-lg font-bold flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-purple-300" />
              <span>
                {isTr
                  ? 'Üniversite Stajyeri Kabul İlanı Oluştur (KA131-HED)'
                  : 'Publish University Traineeship Offer (KA131-HED)'}
              </span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {isTr
                ? 'ISCED-F, ESCO becerileri, mentor unvanı, haftalık saat, ücret/destek ve OLA dijital imza uyumluluğuyla staj kontenjanı açın.'
                : 'Open KA131-HED traineeship slots with ISCED-F, ESCO skills, mentor title, weekly hours, stipend, and OLA compatibility.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isTr ? 'Kapat' : 'Close'}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Bilingual Titles & Descriptions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTr ? 'Staj İlanı Başlığı (Türkçe) *' : 'Offer Title (Turkish) *'}
              </label>
              <input
                type="text"
                required
                value={titleTr}
                onChange={(e) => setTitleTr(e.target.value)}
                placeholder={isTr ? 'Örn. Yazılım Geliştirme Üniversite Stajyeri' : 'Turkish title'}
                className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTr ? 'Staj İlanı Başlığı (İngilizce) *' : 'Offer Title (English) *'}
              </label>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Full-Stack Software Engineering Erasmus+ Trainee"
                className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTr ? 'Görev ve Öğrenme Programı (Türkçe)' : 'Programme Summary (Turkish)'}
              </label>
              <textarea
                rows={2}
                value={descriptionTr}
                onChange={(e) => setDescriptionTr(e.target.value)}
                className="w-full px-3 py-2 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTr ? 'Görev ve Öğrenme Programı (İngilizce)' : 'Programme Summary (English)'}
              </label>
              <textarea
                rows={2}
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="w-full px-3 py-2 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* ISCED-F Multi-Select */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isTr ? 'ISCED-F Çalışma Alanları *' : 'ISCED-F Study Fields *'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {KA131_ISCED_F_OPTIONS.map((opt) => {
                const active = iscedFCodes.includes(opt.code);
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => toggleIsced(opt.code)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-purple-700 text-white border-purple-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-purple-400'
                    }`}
                  >
                    {isTr ? opt.labelTr : opt.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ESCO Skills */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {isTr
                ? 'ESCO Becerileri (virgülle ayırarak yazın)'
                : 'ESCO Skills (comma-separated)'}
            </label>
            <input
              type="text"
              value={escoSkillsInput}
              onChange={(e) => setEscoSkillsInput(e.target.value)}
              placeholder={
                isTr
                  ? 'Örn. Python, Veri Analizi, CAD Tasarım, Proje Yönetimi'
                  : 'e.g. Python, Data Analysis, CAD Design, Project Management'
              }
              className="w-full px-3 py-2 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Study Cycles */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isTr ? 'Kabul Edilen Öğrenim Kademeleri' : 'Eligible Study Cycles'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {KA131_STUDY_CYCLES.map((cycle) => {
                const active = eligibleStudyCycles.includes(cycle.code);
                return (
                  <button
                    key={cycle.code}
                    type="button"
                    onClick={() => toggleCycle(cycle.code)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    {isTr ? cycle.labelTr : cycle.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration, Mentor, Weekly Hours & Slots */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Min. Süre (Ay)' : 'Min Months'}
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={durationMinMonths}
                onChange={(e) => setDurationMinMonths(Number(e.target.value) || 2)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Maks. Süre (Ay)' : 'Max Months'}
              </label>
              <input
                type="number"
                min={2}
                max={12}
                value={durationMaxMonths}
                onChange={(e) => setDurationMaxMonths(Number(e.target.value) || 6)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Haftalık Saat (15–45)' : 'Weekly Hours (15–45)'}
              </label>
              <input
                type="number"
                min={15}
                max={45}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value) || 35)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Kontenjan' : 'Open Slots'}
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={availableSlots}
                onChange={(e) => setAvailableSlots(Number(e.target.value) || 2)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTr ? 'Staj Mentoru Unvanı' : 'Supervisor / Mentor Title'}
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mentorTitle}
                  onChange={(e) => setMentorTitle(e.target.value)}
                  placeholder={isTr ? 'Örn. Kıdemli Yazılım Mimarı / Ar-Ge Lideri' : 'e.g. Senior Engineering Lead'}
                  className="w-full pl-9 pr-3 py-2 text-xs text-slate-800 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTr ? 'Çalışma Dilleri' : 'Working Languages'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PARTNER_SEARCH_WORKING_LANGUAGES.slice(0, 6).map((lang) => {
                  const active = workingLanguages.includes(lang.code);
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => toggleLang(lang.code)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {lang.code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* OLA, Doctoral, BIP & Stipend Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 rounded-xl border border-slate-200 p-3.5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={olaReady}
                onChange={(e) => setOlaReady(e.target.checked)}
                className="rounded border-slate-300 text-blue-700"
              />
              <span>
                {isTr
                  ? 'Online Learning Agreement (OLA) Dijital İmza Uyumlu'
                  : 'Online Learning Agreement (OLA) Digital Signature Ready'}
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={acceptsShortTermDoctoral}
                onChange={(e) => setAcceptsShortTermDoctoral(e.target.checked)}
                className="rounded border-slate-300 text-blue-700"
              />
              <span>
                {isTr
                  ? 'Kısa Dönem Doktora Stajı (5–30 gün) Kabul Edilir'
                  : 'Accepts Short-Term Doctoral (5–30 days)'}
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={acceptsBip}
                onChange={(e) => setAcceptsBip(e.target.checked)}
                className="rounded border-slate-300 text-blue-700"
              />
              <span>
                {isTr
                  ? 'Karma Yoğun Program (BIP / 5–30 gün) Uygun'
                  : 'Blended Intensive Programme (BIP) Eligible'}
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={stipendAvailable}
                onChange={(e) => setStipendAvailable(e.target.checked)}
                className="rounded border-slate-300 text-blue-700"
              />
              <span>
                {isTr
                  ? 'Stajyer Ücret / Yemek / Ulaşım Desteği Mevcut'
                  : 'Trainee Stipend / Contribution Available'}
              </span>
            </label>

            {stipendAvailable && (
              <div className="sm:col-span-2 pt-1">
                <input
                  type="text"
                  value={stipendDetails}
                  onChange={(e) => setStipendDetails(e.target.value)}
                  placeholder={
                    isTr
                      ? 'Örn. Aylık 400 EUR destek + öğle yemeği / ulaşım kartı'
                      : 'e.g. 400 EUR/month contribution + meal/transport voucher'
                  }
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              {isTr ? 'Vazgeç' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:opacity-60 rounded-lg shadow-xs cursor-pointer"
            >
              {isSubmitting ? (
                <Plus className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>
                {isSubmitting
                  ? isTr
                    ? 'Yayınlanıyor...'
                    : 'Publishing...'
                  : isTr
                    ? 'KA131-HED Staj İlanını Yayınla'
                    : 'Publish KA131-HED Offer'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
