'use client';

import React from 'react';
import {
  KA122_SCH_RULES,
  Ka122SchOrgProfile,
  SCHOOL_EDUCATION_LEVELS,
  SchoolEducationLevel,
} from '../../../lib/application-draft-schema';
import { useTranslation } from '../../../lib/i18n';

interface Ka122SchOrgProfileSectionProps {
  data: Ka122SchOrgProfile;
  onChange: (updated: Partial<Ka122SchOrgProfile>) => void;
  onSwitchToKa121?: () => void;
}

const LEVEL_KEYS = Object.keys(SCHOOL_EDUCATION_LEVELS) as SchoolEducationLevel[];

export default function Ka122SchOrgProfileSection({
  data,
  onChange,
  onSwitchToKa121,
}: Ka122SchOrgProfileSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const toggleSchoolLevel = (level: SchoolEducationLevel) => {
    const exists = data.schoolLevels.includes(level);
    let nextLevels: SchoolEducationLevel[];
    if (exists) {
      if (data.schoolLevels.length === 1) return;
      nextLevels = data.schoolLevels.filter((l) => l !== level);
    } else {
      nextLevels = [...data.schoolLevels, level];
    }

    const nextPrimary = nextLevels.includes(data.primarySchoolLevel)
      ? data.primarySchoolLevel
      : nextLevels[0];

    onChange({
      schoolLevels: nextLevels,
      primarySchoolLevel: nextPrimary,
      pupilAgeRange: SCHOOL_EDUCATION_LEVELS[nextPrimary].typicalAgeRange,
    });
  };

  const handlePrimaryLevelChange = (level: SchoolEducationLevel) => {
    const nextLevels = data.schoolLevels.includes(level)
      ? data.schoolLevels
      : [...data.schoolLevels, level];
    onChange({
      schoolLevels: nextLevels,
      primarySchoolLevel: level,
      pupilAgeRange: SCHOOL_EDUCATION_LEVELS[level].typicalAgeRange,
    });
  };

  const primaryMeta = SCHOOL_EDUCATION_LEVELS[data.primarySchoolLevel];
  const hitGrantCap = data.pastKa122SchGrantsCount >= KA122_SCH_RULES.maxPastGrantsIn5Years;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🏫</span>
            <span>
              {isTr
                ? 'Bölüm 2: Okul Profili, Kademeler ve KA122-SCH Geçmişi'
                : 'Section 2: School Profile, Education Levels & KA122-SCH History'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTr
              ? 'Okul kademesi, öğrenci/öğretmen büyüklüğü, kapsayıcılık durumu ve 5 yıllık KA122-SCH proje limiti'
              : 'School education levels, pupil/teacher headcount, inclusion profile, and 5-year KA122-SCH grant limit'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 self-start sm:self-auto">
          KA122-SCH
        </span>
      </div>

      {/* Akreditasyon Durumu Uyarisi */}
      {data.hasKa120SchAccreditation && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <span className="text-lg leading-none">⚠️</span>
            <div>
              <strong className="font-bold text-amber-900 block">
                {isTr ? 'KA120-SCH Akreditasyonu Aktif' : 'KA120-SCH Accreditation Detected'}
              </strong>
              <span>
                {isTr
                  ? 'Okulunuz KA120-SCH akreditasyonuna sahipse kısa dönemli KA122-SCH yerine yıllık bütçe talebi için KA121-SCH kullanmalıdır.'
                  : 'Schools holding KA120-SCH accreditation should apply through KA121-SCH annual grant allocation instead of KA122-SCH.'}
              </span>
            </div>
          </div>
          {onSwitchToKa121 && (
            <button
              type="button"
              onClick={onSwitchToKa121}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors shrink-0 cursor-pointer"
            >
              {isTr ? 'KA121 Formuna Geç' : 'Switch to KA121'}
            </button>
          )}
        </div>
      )}

      {/* 5 Yilda 3 Proje Kotasi Uyarisi */}
      {hitGrantCap && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-4 flex items-start gap-2.5 text-xs text-rose-950">
          <span className="text-lg leading-none">🚫</span>
          <div>
            <strong className="font-bold text-rose-900 block">
              {isTr
                ? '5 Yılda Maksimum 3 Proje Limiti Aşıldı'
                : '5-Year Maximum 3 Projects Cap Reached'}
            </strong>
            <span>
              {isTr
                ? 'Resmi Erasmus+ kurallarına göre bir okul 5 ardışık çağrı yılında en fazla 3 kez KA122-SCH hibesi alabilir. Yeni başvuru için KA120-SCH Okul Eğitimi Akreditasyonu gereklidir.'
                : 'Per official Erasmus+ rules, a school may receive at most 3 KA122-SCH grants within 5 consecutive call years. Please pursue KA120-SCH Accreditation.'}
            </span>
          </div>
        </div>
      )}

      {/* 1. Okul Kademeleri */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-800">
            {isTr
              ? 'Kurumunuzun Eğitim Verdiği Okul Kademeleri (Çoklu Seçim) *'
              : 'School Education Levels Offered (Multi-Select) *'}
          </label>
          {primaryMeta && (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {isTr
                ? `Ana Kademe Önerilen Refakatçi Oranı: Maks. ${primaryMeta.recommendedMaxPupilsPerTeacher} öğrenci / 1 öğretmen`
                : `Primary Level Supervision Ratio: Max ${primaryMeta.recommendedMaxPupilsPerTeacher} pupils / 1 teacher`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {LEVEL_KEYS.map((key) => {
            const cfg = SCHOOL_EDUCATION_LEVELS[key];
            const isSelected = data.schoolLevels.includes(key);
            const isPrimary = data.primarySchoolLevel === key;

            return (
              <div
                key={key}
                className={`p-3.5 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-600 ring-2 ring-blue-600/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSchoolLevel(key)}
                    className="text-left flex-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 rounded"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                          isSelected
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {isTr ? cfg.labelTr : cfg.labelEn}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 pl-6">
                      ISCED {cfg.iscedLevel} • {isTr ? 'Yaş' : 'Age'} {cfg.typicalAgeRange}
                    </div>
                  </button>
                </div>

                {isSelected && (
                  <div className="mt-2.5 pt-2 border-t border-blue-200/70 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      {isTr ? 'Refakatçi oranı:' : 'Ratio:'} {cfg.recommendedMaxPupilsPerTeacher}:1
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePrimaryLevelChange(key)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full cursor-pointer transition-colors ${
                        isPrimary
                          ? 'bg-blue-700 text-white'
                          : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      {isPrimary
                        ? isTr
                          ? '✓ Ana Kademe'
                          : '✓ Primary Level'
                        : isTr
                          ? 'Ana Kademe Yap'
                          : 'Set Primary'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Ogrenci ve Ogretmen Kapasitesi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="sch-total-pupils" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Toplam Öğrenci Sayısı *' : 'Total Pupils Count *'}
          </label>
          <input
            id="sch-total-pupils"
            type="number"
            min={1}
            value={data.totalPupilsCount}
            onChange={(e) => onChange({ totalPupilsCount: Math.max(0, Number(e.target.value)) })}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="sch-total-teachers" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Toplam Öğretmen Sayısı *' : 'Total Teachers Count *'}
          </label>
          <input
            id="sch-total-teachers"
            type="number"
            min={1}
            value={data.totalTeachersCount}
            onChange={(e) => onChange({ totalTeachersCount: Math.max(0, Number(e.target.value)) })}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="sch-non-teaching" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'İdari / Destek Personeli' : 'Non-Teaching Staff'}
          </label>
          <input
            id="sch-non-teaching"
            type="number"
            min={0}
            value={data.nonTeachingStaffCount ?? 0}
            onChange={(e) => onChange({ nonTeachingStaffCount: Math.max(0, Number(e.target.value)) })}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="sch-years-exp" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Okul Deneyimi (Yıl) *' : 'School Experience (Years) *'}
          </label>
          <input
            id="sch-years-exp"
            type="number"
            min={1}
            max={150}
            value={data.yearsOfSchoolExperience}
            onChange={(e) =>
              onChange({ yearsOfSchoolExperience: Math.max(1, Number(e.target.value)) })
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 3. Yas Araligi, Kapsayicilik ve Gecmis KA122-SCH Limitleri */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div>
          <label htmlFor="sch-age-range" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Hedef Öğrenci Yaş Aralığı *' : 'Target Pupil Age Range *'}
          </label>
          <input
            id="sch-age-range"
            type="text"
            value={data.pupilAgeRange || ''}
            onChange={(e) => onChange({ pupilAgeRange: e.target.value })}
            placeholder={isTr ? 'Örn: 10-14 veya 14-18' : 'e.g. 10-14 or 14-18'}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="sch-past-grants" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr
              ? 'Son 5 Yılda Onaylanan KA122-SCH Projesi'
              : 'Past KA122-SCH Grants (Last 5 Years)'}
          </label>
          <select
            id="sch-past-grants"
            value={data.pastKa122SchGrantsCount}
            onChange={(e) => onChange({ pastKa122SchGrantsCount: Number(e.target.value) })}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value={0}>
              {isTr ? '0 proje (Yeni Katılımcı / Newcomer önceliği)' : '0 grants (Newcomer priority)'}
            </option>
            <option value={1}>{isTr ? '1 proje (2 hak kaldı)' : '1 grant (2 remaining)'}</option>
            <option value={2}>{isTr ? '2 proje (Son 1 hak kaldı)' : '2 grants (1 remaining)'}</option>
            <option value={3}>
              {isTr ? '3+ proje (Limit doldu — KA120 gerekli)' : '3+ grants (Cap reached — KA120 required)'}
            </option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-800">
            {isTr ? 'Kapsayıcılık & Akreditasyon Kontrolü' : 'Inclusion & Accreditation Check'}
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={data.hasFewerOpportunitiesPupils}
              onChange={(e) => onChange({ hasFewerOpportunitiesPupils: e.target.checked })}
              className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
            />
            <span>
              {isTr
                ? 'İmkanı kısıtlı öğrencilerle düzenli çalışıyoruz'
                : 'Regularly working with pupils with fewer opportunities'}
            </span>
          </label>
          {data.hasFewerOpportunitiesPupils && (
            <div className="flex items-center gap-2 pl-5">
              <span className="text-[11px] text-slate-500">
                {isTr ? 'Yaklaşık oran (%):' : 'Approx. share (%):'}
              </span>
              <input
                type="number"
                min={0}
                max={100}
                value={data.fewerOpportunitiesPercentage ?? 15}
                onChange={(e) =>
                  onChange({
                    fewerOpportunitiesPercentage: Math.min(100, Math.max(0, Number(e.target.value))),
                  })
                }
                className="w-20 text-xs px-2 py-1 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(data.hasKa120SchAccreditation)}
              onChange={(e) => onChange({ hasKa120SchAccreditation: e.target.checked })}
              className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
            />
            <span>
              {isTr
                ? 'Okulumuzun aktif KA120-SCH akreditasyonu var'
                : 'School already holds KA120-SCH accreditation'}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
