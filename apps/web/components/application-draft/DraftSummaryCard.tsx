'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import type { EligibilityDecisionResult } from '@mobility-nexus/types';
import { BookOpen, CheckCircle2, ExternalLink } from 'lucide-react';
import {
  ApplicationDraftState,
  KA153_ACTIVITY_FORMATS,
  calculateDraftCompletion,
  calculateKa152BudgetSummary,
  calculateKa154BudgetSummary,
} from '../../lib/application-draft-schema';
import {
  buildEligibilityInputFromDraft,
  evaluateEligibility,
} from '../../lib/eligibility-decision-engine';
import { resolveLibraryResourceForDocument } from '../../lib/knowledge-library-data';
import { getCountryFlagLabel } from '../../lib/countries';
import { useTranslation } from '../../lib/i18n';

interface DraftSummaryCardProps {
  draft: ApplicationDraftState;
  eligibilityResult?: EligibilityDecisionResult | null;
  onResetDraft: () => void;
  onPurgeStorage?: () => void;
  onSyncPipeline?: () => void;
  onExportJson?: () => void;
  onExportPdf?: () => void;
  onGoToQuestions?: () => void;
}

export default function DraftSummaryCard({
  draft,
  eligibilityResult,
  onResetDraft,
  onPurgeStorage,
  onExportJson,
  onExportPdf,
}: DraftSummaryCardProps) {
  const { locale } = useTranslation();
  const resolvedEligibility = useMemo<EligibilityDecisionResult>(() => {
    if (eligibilityResult) return eligibilityResult;
    return evaluateEligibility(buildEligibilityInputFromDraft(draft));
  }, [eligibilityResult, draft]);
  const isKa121 = draft.formType === 'KA121';
  const isKa151 = draft.formType === 'KA151';
  const isKa152 = draft.formType === 'KA152';
  const isKa153 = draft.formType === 'KA153';
  const isKa154 = draft.formType === 'KA154';
  const sectorCode = isKa151 || isKa152 || isKa153 || isKa154 ? 'YOU' : draft.context.sectorCode || 'VET';
  const isSch = !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && sectorCode === 'SCH';
  const isAdu = !isKa121 && !isKa151 && !isKa152 && !isKa153 && !isKa154 && sectorCode === 'ADU';
  const actionCode = isKa154
    ? 'KA154-YOU'
    : isKa153
      ? 'KA153-YOU'
      : isKa152
        ? 'KA152-YOU'
        : isKa151
          ? 'KA151-YOU'
          : draft.context.actionCode || (isKa121 ? `KA121-${sectorCode}` : `KA122-${sectorCode}`);
  const { overallPercentage } = calculateDraftCompletion(draft);
  const ka152Budget = isKa152 ? calculateKa152BudgetSummary(draft.ka152YouPlan) : null;
  const ka154Budget = isKa154 && draft.ka154YouPlan ? calculateKa154BudgetSummary(draft.ka154YouPlan) : null;
  const ka153FormatMeta = isKa153
    ? KA153_ACTIVITY_FORMATS[draft.ka153YouPlan?.activityFormat || 'TRAINING_COURSE']
    : null;

  const countryCode =
    (isKa154 &&
      (draft.ka154YouPlan?.scope === 'INTERNATIONAL'
        ? draft.ka154YouPlan?.partnerCountryCodes?.[0] || draft.ka154YouPlan?.physicalVenueCountryCode
        : draft.ka154YouPlan?.physicalVenueCountryCode || 'TR')) ||
    (isKa153 && draft.ka153YouPlan?.hostCountryCode) ||
    (isKa152 && draft.ka152YouPlan?.hostCountryCode) ||
    (isKa151 && draft.ka151YouPlan?.targetPartnerCountries?.[0]) ||
    (isSch && draft.schActivities?.[0]?.targetCountry) ||
    (isAdu && draft.aduActivities?.[0]?.targetCountry) ||
    draft.activityDetails.hostCountry ||
    draft.activityDetails.targetCountries?.[0] ||
    '';
  const countryLabel = countryCode
    ? getCountryFlagLabel(countryCode, locale) || countryCode
    : locale === 'tr'
      ? 'Seçilmedi'
      : 'Not set';

  const ka151TotalParticipants = isKa151 && draft.ka151YouPlan
    ? (draft.ka151YouPlan.activityDistribution.youthExchangesParticipants || 0) +
      (draft.ka151YouPlan.activityDistribution.youthWorkerParticipants || 0)
    : 0;

  const ka151EnabledCompetences = isKa151 && draft.ka151Youthpass
    ? draft.ka151Youthpass.competences.filter((c) => c.enabled).length
    : 0;

  const totalParticipantsDisplay =
    isKa154
      ? draft.ka154YouPlan?.estimatedYoungParticipants || 0
      : isKa153
        ? draft.ka153YouPlan?.participantCount || 0
        : isKa152 && ka152Budget
          ? ka152Budget.totalParticipantsIncludingApv
          : isKa151
            ? ka151TotalParticipants
            : isSch && draft.schActivities && draft.schActivities.length > 0
              ? draft.schActivities.reduce((sum, a) => sum + (a.participantCount || 0), 0)
              : isAdu && draft.aduActivities && draft.aduActivities.length > 0
                ? draft.aduActivities.reduce((sum, a) => sum + (a.participantCount || 0), 0)
                : draft.activityDetails.totalParticipants;

  const durationDisplay =
    isKa154
      ? draft.ka154YouPlan?.projectDurationMonths || draft.context.projectDurationMonths || 12
      : isKa153
        ? draft.ka153YouPlan?.durationDays || 5
        : isKa152
          ? draft.ka152YouPlan?.activityDurationDays || 7
          : isKa151
            ? draft.context.projectDurationMonths || 15
            : isSch && draft.schActivities && draft.schActivities.length > 0
              ? draft.schActivities[0].durationDays
              : isAdu && draft.aduActivities && draft.aduActivities.length > 0
                ? draft.aduActivities[0].durationDays
                : draft.activityDetails.standardDurationDays;

  const resolvedAccompanyingCount =
    isKa151
      ? draft.ka151YouPlan?.fewerOpportunitiesCount || 0
      : isSch && draft.schActivities && draft.schActivities.length > 0
        ? draft.schActivities.reduce(
            (sum, a) => sum + (a.pupilSafety?.accompanyingTeachersCount || 0),
            0,
          )
        : isAdu && draft.aduActivities && draft.aduActivities.length > 0
          ? draft.aduActivities.reduce(
              (sum, a) => sum + (a.learnerInclusion?.accompanyingPersonsCount || 0),
              0,
            )
          : draft.activityDetails.accompanyingRequired
            ? draft.activityDetails.accompanyingCount
            : 0;

  const accompanyingLabel = isKa154 && ka154Budget
    ? `${ka154Budget.estimatedTotalEur.toLocaleString('tr-TR')} € (${
        draft.ka154YouPlan?.scope === 'INTERNATIONAL'
          ? (locale === 'tr' ? 'Uluslararası' : 'Intl')
          : (locale === 'tr' ? 'Ulusal' : 'National')
      })`
    : isKa153 && ka153FormatMeta
      ? (locale === 'tr' ? ka153FormatMeta.shortLabelTr : ka153FormatMeta.shortLabelEn)
      : isKa152 && ka152Budget
        ? `${ka152Budget.grandTotalEur.toLocaleString('tr-TR')} €${ka152Budget.apvEnabled ? ' (+APV)' : ''}`
        : isKa151
          ? `${ka151EnabledCompetences} / 8 Youthpass`
          : resolvedAccompanyingCount > 0
            ? `${resolvedAccompanyingCount} ${isAdu ? (locale === 'tr' ? 'Eğitici' : 'Staff') : (locale === 'tr' ? 'Öğretmen' : 'Staff')}`
            : (locale === 'tr' ? 'Gerekmiyor' : 'None');

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between h-full">
      <div>
        {/* Üst Başlık ve Sıfırla / Yerel Depolamayı Temizle Aksiyonları */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            {locale === 'tr' ? 'BAŞVURU TASLAĞI DURUMU' : 'APPLICATION DRAFT STATUS'}
          </span>

          <div className="flex items-center gap-1.5">
            {onPurgeStorage && (
              <button
                type="button"
                onClick={onPurgeStorage}
                className="text-[11px] font-semibold text-amber-700 hover:text-amber-800 hover:bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 transition-colors flex items-center gap-1"
                title={locale === 'tr' ? 'Ortak bilgisayarlar için: Tarayıcı yerel depolama alanındaki (localStorage) taslağı tamamen siler' : 'For shared computers: Permanently purges draft from browser localStorage'}
              >
                <span>🛡️</span>
                <span>{locale === 'tr' ? 'Yerel Belleği Temizle' : 'Purge Storage'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetDraft}
              className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg border border-slate-200 transition-colors flex items-center gap-1"
              title={locale === 'tr' ? 'Taslak form verilerini sıfırla' : 'Reset draft form data'}
            >
              <span>🗑️</span>
              <span>{locale === 'tr' ? 'Sıfırla' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Proje / Form Başlığı ve Rozet */}
        <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
          <h2 className="text-sm font-bold text-slate-900 leading-normal">
            {isKa154
              ? (locale === 'tr' ? '🏛️ KA154-YOU Gençlik Katılımı Faaliyetleri' : '🏛️ KA154-YOU Youth Participation Activities')
              : isKa153
                ? (locale === 'tr' ? '🧭 KA153-YOU Gençlik Çalışanlarının Hareketliliği' : '🧭 KA153-YOU Mobility of Youth Workers')
                : isKa152
                  ? (locale === 'tr' ? '🧑‍🤝‍🧑 KA152-YOU Gençlik Değişimleri (13–30 Yaş)' : '🧑‍🤝‍🧑 KA152-YOU Youth Exchanges (Ages 13–30)')
                  : isKa151
                    ? (locale === 'tr' ? '🌍 KA151-YOU Akredite Gençlik Kuruluşu Hibe Talebi' : '🌍 KA151-YOU Accredited Youth Organisation Grant')
                    : isKa121
                      ? (locale === 'tr' ? `📑 ${actionCode} Akredite Kurum Hibe Talebi` : `📑 ${actionCode} Accredited Grant Allocation`)
                      : isSch
                        ? (locale === 'tr' ? '🏫 KA122-SCH Okul Eğitimi Hareketliliği' : '🏫 KA122-SCH School Education Mobility')
                        : isAdu
                          ? (locale === 'tr' ? '📚 KA122-ADU Yetişkin Eğitimi Hareketliliği' : '📚 KA122-ADU Adult Education Mobility')
                          : (locale === 'tr' ? '🚀 KA122-VET Kısa Dönemli Mesleki Hareketlilik' : '🚀 KA122-VET Short-term Mobility Project')}
          </h2>

          {(isKa154 || isKa153 || isKa152 || isKa151 || isKa121 || isSch || isAdu) && (
            <span className="text-[11px] px-2 py-0.5 rounded-md font-extrabold bg-slate-100 text-slate-800 border border-slate-300">
              {sectorCode}
            </span>
          )}

          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-bold border transition-colors ${
              overallPercentage === 100
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : overallPercentage >= 50
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {overallPercentage === 100
              ? (locale === 'tr' ? '✓ %100 Hazır' : '✓ 100% Ready')
              : (locale === 'tr' ? `%${overallPercentage} Tamamlandı` : `${overallPercentage}% Complete`)}
          </span>

          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${
              resolvedEligibility.status === 'BLOCKED'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : resolvedEligibility.status === 'ELIGIBLE_WITH_WARNINGS'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {resolvedEligibility.status === 'BLOCKED'
              ? locale === 'tr'
                ? `✕ ${resolvedEligibility.blockingErrors.length} Kural İhlali`
                : `✕ ${resolvedEligibility.blockingErrors.length} Blocking Rule(s)`
              : resolvedEligibility.status === 'ELIGIBLE_WITH_WARNINGS'
                ? locale === 'tr'
                  ? `⚠ ${resolvedEligibility.warnings.length} Kural Uyarısı`
                  : `⚠ ${resolvedEligibility.warnings.length} Advisory`
                : locale === 'tr'
                  ? '✓ Kurallara Uygun'
                  : '✓ Eligible'}
          </span>
        </div>

        {/* İlerleme Çubuğu */}
        <div className="space-y-1.5 my-3.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span>{locale === 'tr' ? 'Form Hazırlık Seviyesi' : 'Draft Readiness Level'}</span>
            <span className="font-bold text-slate-700">{locale === 'tr' ? `%${overallPercentage}` : `${overallPercentage}%`}</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 transition-all duration-500 rounded-full ${
                overallPercentage === 100
                  ? 'bg-emerald-600'
                  : overallPercentage >= 50
                    ? 'bg-blue-600'
                    : 'bg-amber-500'
              }`}
              style={{ width: `${overallPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Hızlı Özet İstatistikleri (Kusursuz 4'lü Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100 text-xs">
        <div className="p-2.5 bg-slate-50/90 border border-slate-100 rounded-lg">
          <span className="text-[10px] text-slate-500 font-medium block">
            {locale === 'tr' ? 'Toplam Katılımcı' : 'Total Participants'}
          </span>
          <strong className="text-slate-900 font-bold text-xs mt-0.5 block truncate">
            {totalParticipantsDisplay} {locale === 'tr' ? 'Kişi' : 'Pax'}
          </strong>
        </div>

        <div className="p-2.5 bg-slate-50/90 border border-slate-100 rounded-lg">
          <span className="text-[10px] text-slate-500 font-medium block">
            {isKa151 || isKa154
              ? (locale === 'tr' ? 'Proje Süresi' : 'Project Duration')
              : (locale === 'tr' ? 'Faaliyet Süresi' : 'Duration')}
          </span>
          <strong className="text-slate-900 font-bold text-xs mt-0.5 block truncate">
            {durationDisplay} {isKa151 || isKa154 ? (locale === 'tr' ? 'Ay' : 'Months') : (locale === 'tr' ? 'Gün' : 'Days')}
          </strong>
        </div>

        <div className="p-2.5 bg-slate-50/90 border border-slate-100 rounded-lg">
          <span className="text-[10px] text-slate-500 font-medium block">
            {isKa154
              ? (locale === 'tr' ? 'Kapsam / Ülke' : 'Scope / Country')
              : (locale === 'tr' ? 'Hedef Ülke' : 'Destination')}
          </span>
          <strong className="text-slate-900 font-bold text-xs mt-0.5 block truncate">
            {countryLabel}
          </strong>
        </div>

        <div className="p-2.5 bg-slate-50/90 border border-slate-100 rounded-lg">
          <span className="text-[10px] text-slate-500 font-medium block">
            {isKa154
              ? (locale === 'tr' ? 'Tahmini Hibe' : 'Est. Grant')
              : isKa153
                ? (locale === 'tr' ? 'Faaliyet Formatı' : 'Activity Format')
                : isKa152
                  ? (locale === 'tr' ? 'Tahmini Bütçe' : 'Est. Budget')
                  : isKa151
                    ? (locale === 'tr' ? 'Youthpass Yetkinlik' : 'Youthpass Matrix')
                    : (locale === 'tr' ? 'Refakatçi' : 'Accompanying')}
          </span>
          <strong className="text-slate-900 font-bold text-xs mt-0.5 block truncate">
            {accompanyingLabel}
          </strong>
        </div>
      </div>

      {/* Karar Motoru Zorunlu Resmi Belgeler Kontrol Listesi (PKG-EXP-27) */}
      {resolvedEligibility.requiredDocuments.length > 0 && (
        <div className="pt-3 mt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-700" />
              <span>
                {locale === 'tr'
                  ? `Zorunlu Resmi Belgeler (${resolvedEligibility.requiredDocuments.length})`
                  : `Required Official Documents (${resolvedEligibility.requiredDocuments.length})`}
              </span>
            </span>
            <Link
              href="/library"
              className="text-[10px] font-bold text-blue-700 hover:text-blue-900 hover:underline"
            >
              {locale === 'tr' ? 'Belge Kütüphanesi →' : 'Document Library →'}
            </Link>
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {resolvedEligibility.requiredDocuments.map((doc) => {
              const resolved = resolveLibraryResourceForDocument(doc);
              return (
                <div
                  key={doc.docKey}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-slate-800 font-medium truncate" title={locale === 'tr' ? doc.titleTr : doc.titleEn}>
                      {locale === 'tr' ? doc.titleTr : doc.titleEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {resolved.externalUrl && (
                      <a
                        href={resolved.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded border border-slate-200 bg-white text-blue-700 hover:bg-blue-50 transition-colors"
                        title={locale === 'tr' ? 'Resmi Şablonu Aç' : 'Open Official Template'}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <Link
                      href={resolved.libraryHref}
                      className="px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      {locale === 'tr' ? 'Aç' : 'View'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(onExportJson || onExportPdf) && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-100">
          {onExportJson && (
            <button
              type="button"
              onClick={onExportJson}
              className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
            >
              {locale === 'tr' ? 'JSON İndir' : 'Export JSON'}
            </button>
          )}
          {onExportPdf && (
            <button
              type="button"
              onClick={onExportPdf}
              className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
            >
              {locale === 'tr' ? 'PDF / Yazdır' : 'Export PDF / Print'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
