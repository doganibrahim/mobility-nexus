'use client';

import React from 'react';
import {
  ADULT_EDUCATION_ORG_TYPES,
  ADULT_LEARNER_PROFILES,
  AdultEducationOrgType,
  AdultLearnerProfileCode,
  KA122_ADU_RULES,
  Ka122AduOrgProfile,
} from '../../../lib/application-draft-schema';
import { useTranslation } from '../../../lib/i18n';

interface Ka122AduOrgProfileSectionProps {
  data: Ka122AduOrgProfile;
  onChange: (updated: Partial<Ka122AduOrgProfile>) => void;
  onSwitchToKa121?: () => void;
}

const ORG_TYPE_KEYS = Object.keys(ADULT_EDUCATION_ORG_TYPES) as AdultEducationOrgType[];
const PROFILE_KEYS = Object.keys(ADULT_LEARNER_PROFILES) as AdultLearnerProfileCode[];

export default function Ka122AduOrgProfileSection({
  data,
  onChange,
  onSwitchToKa121,
}: Ka122AduOrgProfileSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const toggleLearnerProfile = (profile: AdultLearnerProfileCode) => {
    const exists = data.adultLearnerProfiles.includes(profile);
    if (exists) {
      if (data.adultLearnerProfiles.length === 1) return;
      onChange({
        adultLearnerProfiles: data.adultLearnerProfiles.filter((p) => p !== profile),
      });
    } else {
      onChange({
        adultLearnerProfiles: [...data.adultLearnerProfiles, profile],
      });
    }
  };

  const hitGrantCap = data.pastKa122AduGrantsCount >= KA122_ADU_RULES.maxPastGrantsIn5Years;
  const hasQualifyingProfile = data.adultLearnerProfiles.some(
    (code) => ADULT_LEARNER_PROFILES[code]?.qualifiesForAdultLearnerMobility,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🏛️</span>
            <span>
              {isTr
                ? 'Bölüm 2: Yetişkin Eğitimi Kurum Profili ve Öğrenici Kitlesi'
                : 'Section 2: Adult Education Organisation Profile & Learner Cohorts'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTr
              ? 'Kurum türü, örgün olmayan eğitim deneyimi, hedef yetişkin öğrenici profilleri ve 5 yıllık KA122-ADU proje kotası'
              : 'Organisation type, non-formal education experience, target adult learner profiles, and 5-year KA122-ADU grant quota'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 self-start sm:self-auto">
          KA122-ADU
        </span>
      </div>

      {/* KA120-ADU Akreditasyon Uyarisi */}
      {data.hasKa120AduAccreditation && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <span className="text-lg leading-none">⚠️</span>
            <div>
              <strong className="font-bold text-amber-900 block">
                {isTr ? 'KA120-ADU Akreditasyonu Aktif' : 'KA120-ADU Accreditation Detected'}
              </strong>
              <span>
                {isTr
                  ? 'Kurumunuz KA120-ADU Yetişkin Eğitimi akreditasyonuna sahipse kısa dönemli KA122-ADU yerine yıllık bütçe talebi için KA121-ADU kullanmalıdır.'
                  : 'Organisations holding KA120-ADU accreditation must apply via KA121-ADU annual grant allocation rather than KA122-ADU.'}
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
        <div
          role="alert"
          className="bg-rose-50 border border-rose-300 rounded-xl p-4 flex items-start gap-2.5 text-xs text-rose-950"
        >
          <span className="text-lg leading-none">🚫</span>
          <div>
            <strong className="font-bold text-rose-900 block">
              {isTr
                ? '5 Yılda Maksimum 3 KA122-ADU Proje Limiti Aşıldı'
                : '5-Year Maximum 3 KA122-ADU Projects Cap Reached'}
            </strong>
            <span>
              {isTr
                ? 'Resmi Erasmus+ kurallarına göre bir kurum 5 ardışık çağrı yılında en fazla 3 kez KA122-ADU hibesi alabilir. Yeni dönem için KA120-ADU Akreditasyonu önerilir.'
                : 'Per official Erasmus+ rules, an organisation may receive at most 3 KA122-ADU grants in 5 consecutive call years. Please pursue KA120-ADU Accreditation.'}
            </span>
          </div>
        </div>
      )}

      {/* 1. Kurum Turu Secimi */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-800">
          {isTr
            ? 'Yetişkin Eğitimi Kurum Türü (Örgün Olmayan Eğitim Sağlayıcısı) *'
            : 'Adult Education Organisation Type (Non-Formal Provider) *'}
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ORG_TYPE_KEYS.map((key) => {
            const cfg = ADULT_EDUCATION_ORG_TYPES[key];
            const selected = data.organisationType === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ organisationType: key })}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  selected
                    ? 'bg-teal-50/70 border-teal-600 ring-2 ring-teal-600/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    {isTr ? cfg.labelTr : cfg.labelEn}
                  </span>
                  <span
                    className={`h-4 w-4 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      selected
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                  {isTr ? cfg.descriptionTr : cfg.descriptionEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Hedef Yetiskin Ogrenici Profilleri (7 secenek) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-800">
            {isTr
              ? 'Hedef Yetişkin Öğrenici Profilleri (Çoklu Seçim) *'
              : 'Target Adult Learner Profiles (Multi-Select) *'}
          </label>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              hasQualifyingProfile
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {hasQualifyingProfile
              ? isTr
                ? '✓ Öğrenici Hareketliliği Kapsayıcılık Kriteri Karşılandı'
                : '✓ Adult Learner Mobility Inclusion Criterion Met'
              : isTr
                ? '⚠️ Öğrenici hareketliliği için kapsayıcılık/temel beceri grubu ekleyin'
                : '⚠️ Add a fewer-opportunities or basic-skills profile for learner mobility'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {PROFILE_KEYS.map((key) => {
            const cfg = ADULT_LEARNER_PROFILES[key];
            const isSelected = data.adultLearnerProfiles.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleLearnerProfile(key)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-600 ring-2 ring-blue-600/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isSelected
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-slate-900">
                        {isTr ? cfg.labelTr : cfg.labelEn}
                      </span>
                      {cfg.qualifiesForAdultLearnerMobility && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {isTr ? 'Öğrenici Hareketliliğine Uygun' : 'Learner Mobility Eligible'}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {isTr ? cfg.descriptionTr : cfg.descriptionEn}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Kurum Olcegi & Yaygin Egitim Deneyimi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="adu-nonformal-years" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Yaygın Eğitim Deneyimi (Yıl) *' : 'Non-Formal Experience (Years) *'}
          </label>
          <input
            id="adu-nonformal-years"
            type="number"
            min={1}
            max={150}
            value={data.nonFormalEducationYears}
            onChange={(e) =>
              onChange({ nonFormalEducationYears: Math.max(1, Number(e.target.value)) })
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="adu-annual-learners" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Yıllık Yetişkin Öğrenici Sayısı *' : 'Annual Adult Learners Count *'}
          </label>
          <input
            id="adu-annual-learners"
            type="number"
            min={1}
            value={data.annualAdultLearnersCount}
            onChange={(e) =>
              onChange({ annualAdultLearnersCount: Math.max(0, Number(e.target.value)) })
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="adu-educators-count" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'Yetişkin Eğiticisi / Usta Öğretici *' : 'Adult Educators / Trainers *'}
          </label>
          <input
            id="adu-educators-count"
            type="number"
            min={1}
            value={data.educatorsAndTrainersCount}
            onChange={(e) =>
              onChange({ educatorsAndTrainersCount: Math.max(0, Number(e.target.value)) })
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="adu-admin-staff" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr ? 'İdari ve Rehberlik Personeli' : 'Administrative & Support Staff'}
          </label>
          <input
            id="adu-admin-staff"
            type="number"
            min={0}
            value={data.administrativeStaffCount ?? 0}
            onChange={(e) =>
              onChange({ administrativeStaffCount: Math.max(0, Number(e.target.value)) })
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 4. Kapsayicilik Orani, 5 Yillik Kota ve Akreditasyon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div>
          <label htmlFor="adu-inclusion-pct" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr
              ? 'İmkanı Kısıtlı / Düşük Becerili Öğrenici Oranı (%)'
              : 'Fewer-Opportunities / Low-Skills Share (%)'}
          </label>
          <input
            id="adu-inclusion-pct"
            type="number"
            min={0}
            max={100}
            value={data.fewerOpportunitiesPercentage ?? 30}
            onChange={(e) =>
              onChange({
                fewerOpportunitiesPercentage: Math.min(100, Math.max(0, Number(e.target.value))),
              })
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="adu-past-grants" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr
              ? 'Son 5 Yılda Onaylanan KA122-ADU Projesi'
              : 'Past KA122-ADU Grants (Last 5 Years)'}
          </label>
          <select
            id="adu-past-grants"
            value={data.pastKa122AduGrantsCount}
            onChange={(e) => onChange({ pastKa122AduGrantsCount: Number(e.target.value) })}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value={0}>
              {isTr ? '0 proje (Yeni Katılımcı / Newcomer önceliği)' : '0 grants (Newcomer priority)'}
            </option>
            <option value={1}>{isTr ? '1 proje (2 hak kaldı)' : '1 grant (2 remaining)'}</option>
            <option value={2}>{isTr ? '2 proje (Son 1 hak kaldı)' : '2 grants (1 remaining)'}</option>
            <option value={3}>
              {isTr ? '3+ proje (Limit doldu — KA120-ADU gerekli)' : '3+ grants (Cap reached — KA120-ADU required)'}
            </option>
          </select>
        </div>

        <div className="flex flex-col justify-center space-y-2">
          <span className="text-xs font-bold text-slate-800">
            {isTr ? 'KA120-ADU Akreditasyon Kontrolü' : 'KA120-ADU Accreditation Check'}
          </span>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(data.hasKa120AduAccreditation)}
              onChange={(e) => onChange({ hasKa120AduAccreditation: e.target.checked })}
              className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
            />
            <span>
              {isTr
                ? 'Kurumumuzun aktif KA120-ADU akreditasyonu var'
                : 'Organisation already holds KA120-ADU accreditation'}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
