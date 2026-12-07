'use client';

import React from 'react';
import Link from 'next/link';
import NeoCard from '../ui/NeoCard';
import { calculateReadinessScore } from '../../lib/calculations';
import { useTranslation } from '../../lib/i18n';
import { useAppStore } from '../../lib/store';

interface SchoolProfileCardProps {
  data: {
    schoolName: string;
    city: string;
    accredited: 'yes' | 'no' | 'unknown';
    oid: string;
    erasmusPlan: string;
    institutionNeed: string;
  };
  onChange: (field: string, value: string) => void;
}

export default function SchoolProfileCard({
  data,
  onChange,
}: SchoolProfileCardProps) {
  const { t, locale } = useTranslation();
  const { currentOrg, isOnboarded } = useAppStore();
  const { score: readinessScore } = calculateReadinessScore(data);

  return (
    <NeoCard
      id="school"
      title={t.school.title}
      badge={locale === 'en' ? `Readiness Score: ${readinessScore}%` : `Hazırlık Skoru: %${readinessScore}`}
      badgeType={readinessScore >= 70 ? 'good' : 'warn'}
      featured
    >
      <div className="space-y-4">
        {isOnboarded && currentOrg && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold flex items-center gap-1.5">
                <span>🏛️</span>
                <span>{locale === 'tr' ? 'Kayıtlı Kurum:' : 'Registered Organisation:'} <strong>{currentOrg.name}</strong></span>
              </span>
              {(currentOrg.capabilities || ['SENDING']).map((cap: string) => (
                <span
                  key={cap}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                    cap === 'HOSTING'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : cap === 'PARTNER'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-blue-50 text-blue-800 border-blue-200'
                  }`}
                >
                  {cap === 'SENDING'
                    ? locale === 'tr' ? 'Gönderici' : 'Sending'
                    : cap === 'HOSTING'
                      ? locale === 'tr' ? 'Ev Sahibi' : 'Host'
                      : locale === 'tr' ? 'Ortak' : 'Partner'}
                </span>
              ))}
              {(currentOrg.sectors || []).map((sec: string) => (
                <span
                  key={sec}
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200/70 text-slate-700"
                >
                  {sec}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className="text-[11px] font-bold text-blue-700 hover:underline"
              >
                {locale === 'tr' ? 'Rol & Sektör Yönet' : 'Manage Roles'}
              </Link>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                {locale === 'tr' ? 'Aktif Profil' : 'Active Profile'}
              </span>
            </div>
          </div>
        )}
        {/* Row 1: School Name & City */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-8">
            <label htmlFor="sp-school-name" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.school.nameLabel}
            </label>
            <input
              id="sp-school-name"
              name="schoolName"
              type="text"
              className="edu-input font-medium"
              placeholder={t.school.namePlaceholder}
              value={data.schoolName}
              onChange={(e) => onChange('schoolName', e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="sp-city" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.school.cityLabel}
            </label>
            <input
              id="sp-city"
              name="city"
              type="text"
              className="edu-input"
              placeholder={t.school.cityPlaceholder}
              value={data.city}
              onChange={(e) => onChange('city', e.target.value)}
            />
          </div>
        </div>

        {/* Row 2: Accreditation Status & OID Code */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-7">
            <label htmlFor="sp-accredited" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.school.accLabel}
            </label>
            <select
              id="sp-accredited"
              name="accredited"
              className="edu-input bg-white cursor-pointer font-medium"
              value={data.accredited}
              onChange={(e) => onChange('accredited', e.target.value)}
            >
              <option value="unknown">{t.school.accUnknown}</option>
              <option value="yes">{t.school.accYes}</option>
              <option value="no">{t.school.accNo}</option>
            </select>
          </div>
          <div className="md:col-span-5">
            <label htmlFor="sp-oid" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.school.oidLabel}
            </label>
            <input
              id="sp-oid"
              name="oid"
              type="text"
              aria-describedby="sp-oid-hint"
              className="edu-input font-semibold tracking-wider text-slate-900"
              placeholder={locale === 'tr' ? 'Örn: E10123456' : 'e.g. E10123456'}
              value={data.oid}
              onChange={(e) => onChange('oid', e.target.value)}
            />
            <span id="sp-oid-hint" className="sr-only">
              {locale === 'tr' ? 'Avrupa Komisyonu Kurumsal Kimlik Numarası (OID)' : 'European Commission Organisation ID'}
            </span>
          </div>
        </div>

        {/* Row 3: Erasmus Plan Objectives */}
        <div>
          <label htmlFor="sp-erasmus-plan" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.school.planLabel}
          </label>
          <input
            id="sp-erasmus-plan"
            name="erasmusPlan"
            type="text"
            className="edu-input text-xs"
            placeholder={t.school.planPlaceholder}
            value={data.erasmusPlan}
            onChange={(e) => onChange('erasmusPlan', e.target.value)}
          />
        </div>

        {/* Row 4: Institutional Need & Concrete Challenge */}
        <div>
          <label htmlFor="sp-institution-need" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.school.needLabel}
          </label>
          <textarea
            id="sp-institution-need"
            name="institutionNeed"
            className="edu-input min-h-[85px] resize-y text-xs leading-relaxed"
            placeholder={t.school.needPlaceholder}
            value={data.institutionNeed}
            onChange={(e) => onChange('institutionNeed', e.target.value)}
          />
        </div>

        {/* Readiness Meter Bar (Friendly Soft Progress) */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-slate-700">
              {t.school.readinessTitle}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {readinessScore >= 70
                ? (locale === 'tr' ? 'Kurum profili başvuru için yeterli seviyede.' : 'Institution profile is ready for application.')
                : (locale === 'tr' ? 'Temel alanları doldurarak skoru yükseltin.' : 'Complete the basic fields to improve your score.')}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-32 sm:w-44 h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  readinessScore >= 70
                    ? 'bg-emerald-500'
                    : readinessScore >= 40
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${readinessScore}%` }}
              />
            </div>
            <span className="text-sm font-bold text-slate-900 min-w-[45px] text-right">
              %{readinessScore}
            </span>
          </div>
        </div>
      </div>
    </NeoCard>
  );
}
