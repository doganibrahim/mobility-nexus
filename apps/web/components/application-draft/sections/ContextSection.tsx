'use client';

import React from 'react';
import {
  ApplicationDraftContext,
  DraftActionCode,
  DraftSectorCode,
  FormType,
  Ka121ActionCode,
  Ka121SectorCode,
} from '../../../lib/application-draft-schema';
import { useAppStore } from '../../../lib/store';
import { useTranslation } from '../../../lib/i18n';

const KA121_SECTORS: Array<{
  code: Ka121SectorCode;
  actionCode: Ka121ActionCode;
  labelTr: string;
  labelEn: string;
}> = [
  {
    code: 'VET',
    actionCode: 'KA121-VET',
    labelTr: 'Mesleki Eğitim (VET)',
    labelEn: 'Vocational Education (VET)',
  },
  {
    code: 'SCH',
    actionCode: 'KA121-SCH',
    labelTr: 'Okul Eğitimi (SCH)',
    labelEn: 'School Education (SCH)',
  },
  {
    code: 'ADU',
    actionCode: 'KA121-ADU',
    labelTr: 'Yetişkin Eğitimi (ADU)',
    labelEn: 'Adult Education (ADU)',
  },
];

interface ContextSectionProps {
  data: ApplicationDraftContext;
  formType: FormType;
  onChange: (updated: Partial<ApplicationDraftContext>) => void;
  isPipelineSynced?: boolean;
  ka120ImportedFields?: Record<string, boolean>;
}

export default function ContextSection({
  data,
  formType,
  onChange,
  isPipelineSynced,
  ka120ImportedFields,
}: ContextSectionProps) {
  const { locale } = useTranslation();
  const { currentOrg, currentHost } = useAppStore();
  const isKa121 = formType === 'KA121';
  const isKa151 = formType === 'KA151';
  const isKa152 = formType === 'KA152';
  const isKa153 = formType === 'KA153';
  const isKa154 = formType === 'KA154';
  const activeSector: DraftSectorCode =
    isKa151 || isKa152 || isKa153 || isKa154 ? 'YOU' : data.sectorCode || 'VET';
  const activeActionCode: DraftActionCode = isKa154
    ? 'KA154-YOU'
    : isKa153
      ? 'KA153-YOU'
      : isKa152
        ? 'KA152-YOU'
        : isKa151
          ? 'KA151-YOU'
          : data.actionCode || (`KA121-${activeSector}` as Ka121ActionCode);
  const profileYouAcc =
    currentOrg?.sectorAccreditations?.YOU || currentHost?.sectorAccreditations?.YOU;

  const handleSectorSelect = (sec: Ka121SectorCode) => {
    const nextAction = `KA121-${sec}` as Ka121ActionCode;
    const savedAccCode = currentOrg?.sectorAccreditations?.[sec]?.accreditationCode;
    onChange({
      sectorCode: sec,
      actionCode: nextAction,
      ...(savedAccCode ? { accreditationCode: savedAccCode } : {}),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🏛️</span>
            <span>
              {locale === 'tr'
                ? 'Bölüm 1: Başvuru ve Kurum Bağlam Bilgileri'
                : 'Section 1: Application and Institutional Context'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isKa154
              ? (locale === 'tr'
                  ? 'KA154-YOU Gençlik Katılımı Faaliyetleri (Ulusal/Uluslararası, 3–24 ay, 500 EUR/ay yönetim, maks. 60.000 EUR) proje bağlamı'
                  : 'Project context for KA154-YOU Youth Participation Activities (National/International, 3–24 months, 500 EUR/mo management, max 60,000 EUR)')
              : isKa153
              ? (locale === 'tr'
                  ? 'KA153-YOU Gençlik Çalışanlarının Hareketliliği (2–60 gün, maks. 50 katılımcı, yaş üst sınırı yok) proje bağlamı'
                  : 'Project context for KA153-YOU Mobility of Youth Workers (2–60 days, max 50 participants, no upper age limit)')
              : isKa152
                ? (locale === 'tr'
                    ? 'KA152-YOU Gençlik Değişimleri (13–30 yaş, 5–21 gün, 16–60 katılımcı) proje başvuru bağlamı'
                    : 'Project context for KA152-YOU Youth Exchanges (ages 13–30, 5–21 days, 16–60 participants)')
              : isKa151
                ? (locale === 'tr'
                    ? 'KA151-YOU Akredite Gençlik Kuruluşu yıllık hibe talebi ve Youthpass başvuru bağlamı'
                    : 'Annual grant context for KA151-YOU Accredited Youth Organisation mobility')
              : isKa121
                ? (locale === 'tr'
                    ? 'KA121 Akredite Kurumlar İçin Hibe Talebi resmi başvuru bağlamı'
                    : 'Official context for KA121 Accredited Grant Allocation')
                : data.sectorCode === 'SCH'
                  ? (locale === 'tr'
                      ? 'KA122-SCH Kısa Dönemli Okul Eğitimi Hareketliliği proje bağlamı'
                      : 'Project context for KA122-SCH Short-term School Education Mobility')
                  : data.sectorCode === 'ADU'
                    ? (locale === 'tr'
                        ? 'KA122-ADU Kısa Dönemli Yetişkin Eğitimi Hareketliliği proje bağlamı'
                        : 'Project context for KA122-ADU Short-term Adult Education Mobility')
                    : (locale === 'tr'
                        ? 'KA122 Kısa Dönemli Mesleki Eğitim Hareketliliği proje bağlamı'
                        : 'Project context for KA122 Short-term VET Mobility')}
          </p>
        </div>

        {isPipelineSynced && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
            <span>✓</span> {locale === 'tr' ? 'Pipeline verileri aktarıldı' : 'Pipeline data synced'}
          </span>
        )}
      </div>

      {/* KA121 Akredite Sektör Seçicisi */}
      {isKa121 && (
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-blue-950 m-0 flex items-center gap-1.5">
                <span>🎯</span>
                <span>
                  {locale === 'tr'
                    ? 'Akredite Sektör Seçicisi (KA121 Eylem Kodu)'
                    : 'Accredited Sector Selector (KA121 Action Code)'}
                </span>
              </h3>
              <p className="text-[11px] text-blue-800 mt-0.5 m-0">
                {locale === 'tr'
                  ? 'Seçilen sektöre göre faaliyet türleri ve hedef kitle seçenekleri otomatik uyarlanır.'
                  : 'Activity types and target audience options adapt automatically to the selected sector.'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-blue-700 text-white">
              {activeActionCode}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {KA121_SECTORS.map((item) => {
              const isSelected = activeSector === item.code;
              const isOrgAccredited =
                currentOrg?.sectorAccreditations?.[item.code]?.status === 'YES' ||
                currentOrg?.sectors?.includes?.(item.code);
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSectorSelect(item.code)}
                  className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-white shadow-xs'
                      : 'border-slate-200 bg-white/70 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-slate-900">{item.actionCode}</span>
                    {isOrgAccredited && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {locale === 'tr' ? 'Kurum Sektörü' : 'Org Sector'}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 mt-1">
                    {locale === 'tr' ? item.labelTr : item.labelEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Kurum Resmi Bilgileri */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <label htmlFor="ad-applicant-name" className="block text-xs font-bold text-slate-700">
              {locale === 'tr' ? 'Kuruluşun Resmi Adı' : 'Applicant Legal Name'} *
            </label>
            {ka120ImportedFields?.['context.applicantName'] && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                {locale === 'tr' ? "KA120'den çekildi" : 'Imported from KA120'}
              </span>
            )}
          </div>
          <input
            id="ad-applicant-name"
            name="applicantName"
            type="text"
            value={data.applicantName}
            onChange={(e) => onChange({ applicantName: e.target.value })}
            placeholder={locale === 'tr' ? 'Örn: Kapadokya Mesleki ve Teknik Anadolu Lisesi' : 'e.g. Cappadocia Vocational and Technical High School'}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <label htmlFor="ad-applicant-oid" className="block text-xs font-bold text-slate-700">
              {locale === 'tr' ? 'Kuruluş Kimlik Kodu (OID)' : 'Organisation ID (OID)'} *
            </label>
            {ka120ImportedFields?.['context.applicantOid'] && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                {locale === 'tr' ? "KA120'den çekildi" : 'Imported from KA120'}
              </span>
            )}
          </div>
          <input
            id="ad-applicant-oid"
            name="applicantOid"
            type="text"
            value={data.applicantOid}
            onChange={(e) => onChange({ applicantOid: e.target.value })}
            placeholder={locale === 'tr' ? 'Örn: E10123456' : 'e.g. E10123456'}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <label htmlFor="ad-applicant-city" className="block text-xs font-bold text-slate-700">
              {locale === 'tr' ? 'Şehir / Konum' : 'City / Location'} *
            </label>
            {ka120ImportedFields?.['context.applicantCity'] && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                {locale === 'tr' ? "KA120'den çekildi" : 'Imported from KA120'}
              </span>
            )}
          </div>
          <input
            id="ad-applicant-city"
            name="applicantCity"
            type="text"
            value={data.applicantCity}
            onChange={(e) => onChange({ applicantCity: e.target.value })}
            placeholder={locale === 'tr' ? 'Örn: Nevşehir' : 'e.g. Nevşehir'}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Akreditasyon / Proje Süre ve Geçmiş Bilgileri */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isKa151 ? (
          <>
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label htmlFor="ad-accreditation-code" className="block text-xs font-bold text-slate-700">
                  {locale === 'tr' ? 'Gençlik Akreditasyon Kodu (KA150-YOU)' : 'Youth Accreditation Code (KA150-YOU)'} *
                </label>
                {profileYouAcc?.accreditationCode && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                    {locale === 'tr' ? 'Profilden (YOU) Senkron' : 'Synced from Profile (YOU)'}
                  </span>
                )}
              </div>
              <input
                id="ad-accreditation-code"
                name="accreditationCode"
                type="text"
                value={data.accreditationCode || ''}
                onChange={(e) => onChange({ accreditationCode: e.target.value })}
                placeholder={locale === 'tr' ? 'Örn: 2024-1-TR01-KA150-YOU-000123456' : 'e.g. 2024-1-TR01-KA150-YOU-000123456'}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                {locale === 'tr'
                  ? 'KA151-YOU başvurusu geçerli KA150-YOU Gençlik Akreditasyonuna sahip gönderen veya ev sahibi kuruluşlar içindir.'
                  : 'KA151-YOU applies to sending or hosting youth organisations holding a valid KA150-YOU Youth Accreditation.'}
              </p>
            </div>
            <div>
              <label id="ad-duration-label" className="block text-xs font-bold text-slate-700 mb-1">
                {locale === 'tr' ? 'Yıllık Hibe Dönemi Süresi (Ay)' : 'Annual Grant Period Duration (Months)'} *
              </label>
              <div role="group" aria-labelledby="ad-duration-label" className="flex items-center gap-2">
                {[12, 15, 24].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChange({ projectDurationMonths: m })}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      data.projectDurationMonths === m
                        ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {m} {locale === 'tr' ? 'Ay' : 'Months'}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {locale === 'tr'
                  ? 'KA151-YOU yıllık hibe anlaşmaları standart olarak 15 ay (gerekirse 24 aya uzatılabilir) sürelidir.'
                  : 'KA151-YOU annual grant agreements typically run for 15 months (extendable up to 24 months).'}
              </p>
            </div>
          </>
        ) : isKa152 || isKa153 || isKa154 ? (
          <div className="md:col-span-2">
            <label id="ad-duration-label" className="block text-xs font-bold text-slate-700 mb-1">
              {isKa154
                ? locale === 'tr'
                  ? 'KA154-YOU Proje Süresi (Ay — 500 EUR/Ay Proje Yönetimi Destek Bazı)'
                  : 'KA154-YOU Project Duration (Months — 500 EUR/Month Management Base)'
                : isKa153
                  ? locale === 'tr'
                    ? 'KA153-YOU Proje Süresi (Ay — Hazırlık, Eğitim/Gözlem & Takip Dahil)'
                    : 'KA153-YOU Project Duration (Months — Incl. Prep, Activity & Follow-up)'
                  : locale === 'tr'
                    ? 'KA152-YOU Proje Süresi (Ay — Hazırlık, APV, Değişim & Takip Dahil)'
                    : 'KA152-YOU Project Duration (Months — Incl. Prep, APV & Follow-up)'}{' '}
              *
            </label>
            <div role="group" aria-labelledby="ad-duration-label" className="flex items-center gap-2">
              {[6, 12, 18, 24].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChange({ projectDurationMonths: m })}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                    data.projectDurationMonths === m
                      ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m} {locale === 'tr' ? 'Ay' : 'Months'}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {isKa154
                ? locale === 'tr'
                  ? 'KA154-YOU projeleri 3–24 ay sürer; Ulusal kapsamda tek ülke yeterlidir ve fiziksel yurt dışı hareketliliği isteğe bağlıdır.'
                  : 'KA154-YOU projects run 3–24 months; National scope requires only 1 country and physical cross-border mobility is optional.'
                : isKa153
                  ? locale === 'tr'
                    ? 'KA153-YOU projeleri 3 ila 24 ay arasında planlanabilir; faaliyet süresi 2–60 gün (seyahat hariç) olup yaş üst sınırı uygulanmaz.'
                    : 'KA153-YOU projects run 3–24 months overall; activities last 2–60 days (excluding travel) with no upper age limit.'
                  : locale === 'tr'
                    ? 'KA152-YOU projeleri 3 ila 24 ay arasında planlanabilir; ana gençlik değişimi faaliyeti ise 5–21 gün sürelidir.'
                    : 'KA152-YOU projects run from 3 to 24 months overall, while the core Youth Exchange lasts 5–21 days.'}
            </p>
          </div>
        ) : isKa121 ? (
          <div className="md:col-span-2">
            <div className="flex items-center justify-between gap-1 mb-1">
              <label htmlFor="ad-accreditation-code" className="block text-xs font-bold text-slate-700">
                {locale === 'tr' ? 'Erasmus Akreditasyon Kodu' : 'Erasmus Accreditation Code'} *
              </label>
              {ka120ImportedFields?.['context.accreditationCode'] && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                  {locale === 'tr' ? "KA120'den çekildi" : 'Imported from KA120'}
                </span>
              )}
            </div>
            <input
              id="ad-accreditation-code"
              name="accreditationCode"
              type="text"
              value={data.accreditationCode || ''}
              onChange={(e) => onChange({ accreditationCode: e.target.value })}
              placeholder={locale === 'tr' ? 'Örn: 2021-1-TR01-KA120-VET-000012' : 'e.g. 2021-1-TR01-KA120-VET-000012'}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              {locale === 'tr'
                ? 'KA121 başvurusu yalnızca geçerli KA120 akreditasyonu olan kurumlarca yapılabilir.'
                : 'KA121 applications can only be submitted by organisations holding a valid KA120 accreditation.'}
            </p>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="ad-past-ka122-count" className="block text-xs font-bold text-slate-700 mb-1">
                {locale === 'tr' ? '5 Ardışık Çağrı Yılında Alınan KA122 Sayısı' : 'Number of KA122 Grants Received in Past 5 Call Years'} *
              </label>
              <select
                id="ad-past-ka122-count"
                name="pastKa122Count"
                value={data.pastKa122Count}
                onChange={(e) => onChange({ pastKa122Count: Number(e.target.value) })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value={0}>
                  {locale === 'tr' ? '0 (İlk başvuru veya geçmiş hibe yok)' : '0 (First application or no past grants)'}
                </option>
                <option value={1}>
                  {locale === 'tr' ? '1 (Daha önce 1 hibe alındı)' : '1 (Previously received 1 grant)'}
                </option>
                <option value={2}>
                  {locale === 'tr' ? '2 (Daha önce 2 hibe alındı)' : '2 (Previously received 2 grants)'}
                </option>
                <option value={3}>
                  {locale === 'tr' ? '3 (Daha önce 3 hibe alındı - Kotayı Doldurdu)' : '3 (Previously received 3 grants - Quota Reached)'}
                </option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                {locale === 'tr'
                  ? 'Resmi kural: Bir kurum 5 ardışık çağrı yılı içinde aynı alanda (VET) en fazla 3 KA122 hibesi alabilir.'
                  : 'Official rule: An organisation can receive a maximum of 3 KA122 grants in the same field within 5 consecutive call years.'}
              </p>
            </div>

            <div>
              <label id="ad-duration-label" className="block text-xs font-bold text-slate-700 mb-1">
                {locale === 'tr' ? 'Proje Süresi (Ay)' : 'Project Duration (Months)'} *
              </label>
              <div role="group" aria-labelledby="ad-duration-label" className="flex items-center gap-2">
                {[6, 12, 18].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChange({ projectDurationMonths: m })}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                      data.projectDurationMonths === m
                        ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {m} {locale === 'tr' ? 'Ay' : 'Months'}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {locale === 'tr'
                  ? 'Erasmus+ Program Rehberi gereği KA122-VET projeleri 6 ila 18 ay arasında seçilmelidir.'
                  : 'Under Erasmus+ Programme guidelines, KA122-VET projects must be 6 to 18 months.'}
              </p>
            </div>
          </>
        )}
      </div>

      {/* KA122 Özel: Proje Başlığı ve Tarihleri */}
      {!isKa121 && (
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏷️</span> {locale === 'tr' ? 'PROJE BAŞLIK VE ZAMAN ÇERÇEVESİ' : 'PROJECT TITLE AND TIMEFRAME'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label htmlFor="ad-project-title" className="block text-xs font-bold text-slate-700">
                  {locale === 'tr' ? 'Projenin Tam Adı (İngilizce)' : 'Full Project Name'} *
                </label>
                {ka120ImportedFields?.['context.projectTitle'] && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                    {locale === 'tr' ? "KA120'den çekildi" : 'Imported from KA120'}
                  </span>
                )}
              </div>
              <input
                id="ad-project-title"
                name="projectTitle"
                type="text"
                value={data.projectTitle}
                onChange={(e) => onChange({ projectTitle: e.target.value })}
                placeholder={locale === 'tr' ? 'Örn: Advancing Industry 4.0 and Smart Automation Competences in VET' : 'e.g. Advancing Industry 4.0 and Smart Automation Competences in VET'}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                {locale === 'tr' ? 'Resmi AB başvuru formunda proje tam adı İngilizce olmalıdır.' : 'Full project title must be in English for official EU applications.'}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label htmlFor="ad-project-acronym" className="block text-xs font-bold text-slate-700">
                  {locale === 'tr' ? 'Proje Kısaltması / Akronim' : 'Project Acronym'} *
                </label>
                {ka120ImportedFields?.['context.projectAcronym'] && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                    {locale === 'tr' ? "KA120'den çekildi" : 'Imported from KA120'}
                  </span>
                )}
              </div>
              <input
                id="ad-project-acronym"
                name="projectAcronym"
                type="text"
                value={data.projectAcronym}
                onChange={(e) => onChange({ projectAcronym: e.target.value })}
                placeholder={locale === 'tr' ? 'Örn: IND4-VET' : 'e.g. IND4-VET'}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600 uppercase"
              />
            </div>

            <div>
              <label htmlFor="ad-project-start-date" className="block text-xs font-bold text-slate-700 mb-1">
                {locale === 'tr' ? 'Tahmini Proje Başlangıç Tarihi' : 'Estimated Project Start Date'} *
              </label>
              <input
                id="ad-project-start-date"
                name="projectStartDate"
                type="date"
                value={data.projectStartDate}
                onChange={(e) => onChange({ projectStartDate: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
