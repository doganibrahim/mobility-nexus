'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Info,
  Scale,
  ShieldAlert,
  Users,
} from 'lucide-react';
import AppHeader from '../layout/AppHeader';
import AppFooter from '../layout/AppFooter';
import { useTranslation } from '../../lib/i18n';
import {
  INFORMATIONAL_PROGRAMMES,
  InformationalProgrammeGuide,
} from '../../lib/informational-programmes-data';

interface InformationalProgrammeViewProps {
  guide: InformationalProgrammeGuide;
}

export default function InformationalProgrammeView({
  guide,
}: InformationalProgrammeViewProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  useEffect(() => {
    document.title = `${guide.code} — ${
      isTr ? 'Bilgilendirme Rehberi' : 'Informational Guide'
    } | ErasmusMobility`;
  }, [guide.code, isTr]);

  const siblingProgrammes = INFORMATIONAL_PROGRAMMES.filter(
    (item) => item.slug !== guide.slug,
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppHeader />

      {/* Institutional Breadcrumb: Ana Sayfa / Kütüphane / Programlar / [Kod] */}
      <div className="bg-slate-100 border-b border-slate-200 px-4 sm:px-6 py-2.5 text-xs text-slate-600">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <nav
            aria-label={isTr ? 'Sayfa yolu' : 'Breadcrumb'}
            className="flex flex-wrap items-center gap-1.5"
          >
            <Link
              href="/"
              className="font-bold text-blue-700 hover:text-blue-900 transition-colors"
            >
              {isTr ? 'Ana Sayfa' : 'Home'}
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              href="/library"
              className="font-semibold text-blue-700 hover:text-blue-900 transition-colors"
            >
              {isTr ? 'Kütüphane' : 'Library'}
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              href="/library?tab=programmes"
              className="font-semibold text-blue-700 hover:text-blue-900 transition-colors"
            >
              {isTr ? 'Programlar' : 'Programmes'}
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-900 font-mono">{guide.code}</span>
          </nav>

          <Link
            href="/library?tab=programmes"
            className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-blue-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isTr ? 'Tüm Bilgilendirme Programları' : 'All Informational Programmes'}</span>
          </Link>
        </div>
      </div>

      {/* Main Content Canvas */}
      <main
        id="main-content"
        tabIndex={-1}
        className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 w-full space-y-6 focus:outline-hidden"
      >
        {/* Hero Header Card */}
        <section className="bg-white rounded-2xl border-2 border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-900 border border-amber-300">
              <Info className="w-3.5 h-3.5 text-amber-700" />
              <span>{isTr ? 'Salt Bilgilendirme Sayfası' : 'Informational Guide Only'}</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-900 text-white font-mono">
              {guide.code}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${guide.sectorBadge.colorClass}`}
            >
              {isTr ? guide.sectorBadge.labelTr : guide.sectorBadge.labelEn}
            </span>
          </div>

          <div className="space-y-2 max-w-4xl">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight m-0">
              {isTr ? guide.titleTr : guide.titleEn}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
              {isTr ? guide.subtitleTr : guide.subtitleEn}
            </p>
          </div>
        </section>

        {/* 6 Standard Informational Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Bu Program Nedir? */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2 m-0">
                <BookOpen className="w-5 h-5 text-blue-700 shrink-0" />
                <span>{isTr ? '1. Bu Program Nedir?' : '1. What Is This Programme?'}</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed m-0">
                {isTr ? guide.overviewTr : guide.overviewEn}
              </p>
            </section>

            {/* Section 2: Kimler Başvurabilir? */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3.5">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2 m-0">
                <Users className="w-5 h-5 text-blue-700 shrink-0" />
                <span>{isTr ? '2. Kimler Başvurabilir?' : '2. Who Can Apply?'}</span>
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed m-0">
                {isTr ? guide.eligibilityTr : guide.eligibilityEn}
              </p>
              <ul className="space-y-2 pt-1 m-0 p-0 list-none">
                {(isTr ? guide.eligibleApplicantsTr : guide.eligibleApplicantsEn).map(
                  (applicant, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{applicant}</span>
                    </li>
                  ),
                )}
              </ul>
            </section>

            {/* Section 3: Temel Kurallar, Süreler ve Bütçe */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2 m-0">
                  <Scale className="w-5 h-5 text-blue-700 shrink-0" />
                  <span>
                    {isTr
                      ? '3. Temel Kurallar, Süreler ve Bütçe'
                      : '3. Key Rules, Durations & Funding'}
                  </span>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mt-2 mb-0">
                  {isTr ? guide.keyRulesSummaryTr : guide.keyRulesSummaryEn}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {guide.keyRulesAndDurations.map((rule, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-1"
                  >
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      {isTr ? rule.labelTr : rule.labelEn}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                      {isTr ? rule.valueTr : rule.valueEn}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 4: Neden Doğrudan Eşleştirme Dışındadır? */}
            <section className="bg-amber-50/75 rounded-2xl border border-amber-300 p-6 shadow-xs space-y-2.5">
              <h2 className="text-base sm:text-lg font-extrabold text-amber-950 flex items-center gap-2 m-0">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
                <span>
                  {isTr
                    ? '4. Neden Doğrudan Eşleştirme Dışındadır?'
                    : '4. Why Is This Outside Direct Platform Matching?'}
                </span>
              </h2>
              <p className="text-sm text-amber-950/90 leading-relaxed m-0">
                {isTr ? guide.exclusionReasonTr : guide.exclusionReasonEn}
              </p>
            </section>
          </div>

          {/* Right Sidebar: Section 5 (Alternative In-Platform Programme) & Section 6 (Official Links) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Section 5: Platform İçi Alternatif Program Önerisi */}
            {guide.alternativeInPlatformAction && (
              <section className="bg-white rounded-2xl border-2 border-blue-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-700" />
                    <span>
                      {isTr ? '5. Platform İçi Alternatif' : '5. Supported Platform Alternative'}
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-50 text-blue-800 border border-blue-200 font-mono">
                    {guide.alternativeInPlatformAction.actionCode}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-snug m-0">
                  {isTr
                    ? guide.alternativeInPlatformAction.titleTr
                    : guide.alternativeInPlatformAction.titleEn}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed m-0">
                  {isTr
                    ? guide.alternativeInPlatformAction.descriptionTr
                    : guide.alternativeInPlatformAction.descriptionEn}
                </p>
                <Link
                  href={guide.alternativeInPlatformAction.targetUrl}
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <span>
                    {isTr
                      ? guide.alternativeInPlatformAction.ctaLabelTr
                      : guide.alternativeInPlatformAction.ctaLabelEn}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </section>
            )}

            {/* Section 6: Resmi Bağlantılar */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 m-0">
                <ExternalLink className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  {isTr ? '6. Resmi Kaynaklar ve Bağlantılar' : '6. Official Sources & Links'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed m-0">
                {isTr
                  ? 'Güncel çağrı belgeleri, bütçe kuralları ve resmi başvuru portalları için aşağıdaki yetkili bağlantıları inceleyebilirsiniz.'
                  : 'Consult the authoritative links below for current call guides, budgets, and official portals.'}
              </p>
              <ul className="space-y-2.5 p-0 m-0 list-none">
                {guide.officialLinks.map((link, idx) => (
                  <li key={idx}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-blue-50/70 hover:border-blue-300 p-3 transition-all group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-blue-800 group-hover:underline leading-snug">
                          {isTr ? link.titleTr : link.titleEn}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      </div>
                      <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {link.sourceLabel}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {/* Sibling Out-of-Scope Informational Programmes */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 m-0">
              {isTr
                ? 'Diğer Kapsam Dışı Program Bilgilendirme Sayfaları'
                : 'Other Informational Programme Guides'}
            </h2>
            <Link
              href="/library?tab=programmes"
              className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
            >
              {isTr ? 'Kütüphaneye Dön →' : 'Back to Library →'}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {siblingProgrammes.map((prog) => (
              <Link
                key={prog.slug}
                href={`/library/programmes/${prog.slug}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 p-3.5 transition-all flex flex-col justify-between gap-2 group"
              >
                <div className="space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-white text-slate-800 border border-slate-200 font-mono">
                    {prog.code}
                  </span>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-blue-800 leading-snug">
                    {isTr ? prog.titleTr : prog.titleEn}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700">
                  <span>{isTr ? 'Rehberi İncele' : 'Read Guide'}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
