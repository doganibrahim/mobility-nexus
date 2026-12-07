'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type {
  EligibilityDecisionInput,
  EligibilityDecisionResult,
  EligibilityDocumentStage,
  EligibilityRecommendedAction,
  MobilityDirection,
} from '@mobility-nexus/types';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import NeoCard from '../ui/NeoCard';
import { DECISION_WEIGHTS } from '../../lib/constants';
import { DecisionEngineResult } from '../../lib/calculations';
import { evaluateEligibility } from '../../lib/eligibility-decision-engine';
import { resolveLibraryResourceForDocument } from '../../lib/knowledge-library-data';
import { useTranslation } from '../../lib/i18n';

interface DecisionEngineCardProps {
  /** Legacy 8-factor gateway decision props (kept for backwards compatibility) */
  decision?: DecisionEngineResult | null;
  onMakeDecision?: () => void;

  /** PKG-EXP-27 Real-Time Eligibility Decision Engine props */
  eligibilityInput?: EligibilityDecisionInput | null;
  eligibilityResult?: EligibilityDecisionResult | null;
  onApplyRecommendedAction?: (rec: EligibilityRecommendedAction) => void;
  compact?: boolean;
  showRequiredDocuments?: boolean;
  className?: string;
}

const DIRECTION_LABELS: Record<MobilityDirection, { tr: string; en: string }> = {
  TR_TO_EU: { tr: 'TR → Avrupa', en: 'TR → Europe' },
  EU_TO_TR: { tr: 'Avrupa → TR', en: 'Europe → TR' },
  EU_TO_EU: { tr: 'Avrupa ↔ Avrupa', en: 'Europe ↔ Europe' },
  NATIONAL: { tr: 'Ulusal (Tek Ülke)', en: 'National (Single Country)' },
};

const STAGE_LABELS: Record<EligibilityDocumentStage, { tr: string; en: string }> = {
  PRE_APPLICATION: { tr: 'Başvuru Öncesi', en: 'Pre-Application' },
  PRE_MOBILITY: { tr: 'Hareketlilik Öncesi', en: 'Pre-Mobility' },
  DURING_MOBILITY: { tr: 'Faaliyet Sürecinde', en: 'During Mobility' },
  POST_MOBILITY: { tr: 'Sonuç & Tanınma', en: 'Post-Mobility' },
};

export default function DecisionEngineCard({
  decision = null,
  onMakeDecision,
  eligibilityInput = null,
  eligibilityResult = null,
  onApplyRecommendedAction,
  compact = false,
  showRequiredDocuments = true,
  className = '',
}: DecisionEngineCardProps) {
  const { t, locale } = useTranslation();
  const isTr = locale === 'tr';
  const [docsExpanded, setDocsExpanded] = useState(!compact);

  const liveResult = useMemo<EligibilityDecisionResult | null>(() => {
    if (eligibilityResult) return eligibilityResult;
    if (eligibilityInput) return evaluateEligibility(eligibilityInput);
    return null;
  }, [eligibilityResult, eligibilityInput]);

  // ============================================================================
  // MODE A: PKG-EXP-27 Real-Time Inline Eligibility Banner (Green / Amber / Red)
  // ============================================================================
  if (liveResult) {
    const isBlocked = liveResult.status === 'BLOCKED';
    const hasWarnings = liveResult.status === 'ELIGIBLE_WITH_WARNINGS';
    const directionMeta = DIRECTION_LABELS[liveResult.mobilityDirection] || DIRECTION_LABELS.TR_TO_EU;

    const palette = isBlocked
      ? {
          shell: 'bg-rose-50/90 border-rose-300 text-rose-950',
          iconBg: 'bg-rose-100 text-rose-700 border-rose-200',
          badge: 'bg-rose-600 text-white',
          subText: 'text-rose-800',
          itemBox: 'bg-white border-rose-200',
        }
      : hasWarnings
        ? {
            shell: 'bg-amber-50/90 border-amber-300 text-amber-950',
            iconBg: 'bg-amber-100 text-amber-700 border-amber-200',
            badge: 'bg-amber-600 text-white',
            subText: 'text-amber-800',
            itemBox: 'bg-white border-amber-200',
          }
        : {
            shell: 'bg-emerald-50/85 border-emerald-300 text-emerald-950',
            iconBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            badge: 'bg-emerald-600 text-white',
            subText: 'text-emerald-800',
            itemBox: 'bg-white border-emerald-200',
          };

    const statusLabel = isBlocked
      ? isTr
        ? 'Kural İhlali — Düzeltme Gerekli'
        : 'Rule Violation — Action Required'
      : hasWarnings
        ? isTr
          ? 'Uygun (Uyarı / Tavsiye Mevcut)'
          : 'Eligible with Advisories'
        : isTr
          ? 'Program Rehberine Uygun'
          : 'Eligible per Programme Guide';

    const StatusIcon = isBlocked
      ? ShieldAlert
      : hasWarnings
        ? AlertTriangle
        : ShieldCheck;

    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border shadow-xs transition-all ${palette.shell} ${
          compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
        } ${className}`}
      >
        {/* Top Banner Header */}
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${palette.iconBg}`}
            >
              <StatusIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase ${palette.badge}`}
                >
                  {statusLabel}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/90 text-slate-800 border border-slate-200 font-mono">
                  {liveResult.actionCode}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/80 text-slate-700 border border-slate-200">
                  {isTr ? directionMeta.tr : directionMeta.en}
                </span>
              </div>
              <p className={`text-xs mt-1 leading-relaxed ${palette.subText}`}>
                {isBlocked
                  ? isTr
                    ? `${liveResult.blockingErrors.length} bloke edici resmi uygunluk kuralı tespit edildi. Aşağıdaki tek tıkla düzeltme önerilerini kullanabilir veya form alanlarını güncelleyebilirsiniz.`
                    : `${liveResult.blockingErrors.length} blocking Programme Guide rule(s) detected. Use a one-click fix below or update the highlighted fields.`
                  : hasWarnings
                    ? isTr
                      ? `${liveResult.warnings.length} dikkat edilmesi gereken kural tavsiyesi bulunuyor; başvurunuzu güçlendirmek için gözden geçirmeniz önerilir.`
                      : `${liveResult.warnings.length} advisory check(s) found; reviewing these strengthens eligibility compliance.`
                    : isTr
                      ? `Seçili eylem (${liveResult.actionCode}), ülke rotası ve faaliyet parametreleri ${liveResult.checkedRulesCount} resmi kural kontrolünden başarıyla geçti.`
                      : `Selected action (${liveResult.actionCode}), country route, and activity parameters passed ${liveResult.checkedRulesCount} official eligibility checks.`}
              </p>
            </div>
          </div>

          {showRequiredDocuments && liveResult.requiredDocuments.length > 0 && (
            <button
              type="button"
              onClick={() => setDocsExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-blue-700" />
              <span>
                {isTr
                  ? `Zorunlu Belgeler (${liveResult.requiredDocuments.length})`
                  : `Required Docs (${liveResult.requiredDocuments.length})`}
              </span>
              {docsExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>
          )}
        </div>

        {/* Blocking Errors */}
        {liveResult.blockingErrors.length > 0 && (
          <div className="space-y-1.5">
            {liveResult.blockingErrors.map((err) => (
              <div
                key={err.code}
                className="rounded-lg border border-rose-200 bg-white p-2.5 text-xs space-y-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold text-rose-900">
                    {isTr ? err.titleTr : err.titleEn}
                  </span>
                  {err.officialGuideRef && (
                    <span className="text-[10px] font-mono text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100">
                      {err.officialGuideRef}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed m-0">
                  {isTr ? err.messageTr : err.messageEn}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Advisory Warnings */}
        {liveResult.warnings.length > 0 && (
          <div className="space-y-1.5">
            {liveResult.warnings.map((warn) => (
              <div
                key={warn.code}
                className="rounded-lg border border-amber-200 bg-white/95 p-2.5 text-xs space-y-0.5"
              >
                <div className="font-bold text-amber-900">
                  {isTr ? warn.titleTr : warn.titleEn}
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed m-0">
                  {isTr ? warn.messageTr : warn.messageEn}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* One-Click Fix / Recommended Alternative Actions */}
        {liveResult.recommendedActions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {liveResult.recommendedActions.map((rec) =>
              onApplyRecommendedAction ? (
                <button
                  key={rec.actionCode}
                  type="button"
                  onClick={() => onApplyRecommendedAction(rec)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs ${
                    isBlocked
                      ? 'bg-blue-700 hover:bg-blue-800 text-white'
                      : 'bg-white hover:bg-blue-50 text-blue-800 border border-blue-200'
                  }`}
                  title={isTr ? rec.reasonTr : rec.reasonEn}
                >
                  <span>{isTr ? rec.ctaLabelTr : rec.ctaLabelEn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : rec.targetUrl ? (
                <Link
                  key={rec.actionCode}
                  href={rec.targetUrl}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-xs ${
                    isBlocked
                      ? 'bg-blue-700 hover:bg-blue-800 text-white'
                      : 'bg-white hover:bg-blue-50 text-blue-800 border border-blue-200'
                  }`}
                  title={isTr ? rec.reasonTr : rec.reasonEn}
                >
                  <span>{isTr ? rec.ctaLabelTr : rec.ctaLabelEn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : null,
            )}
          </div>
        )}

        {/* Dynamic Official Required Documents Checklist */}
        {showRequiredDocuments && docsExpanded && liveResult.requiredDocuments.length > 0 && (
          <div className="pt-2.5 border-t border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                <span>
                  {isTr
                    ? `${liveResult.actionCode} Resmi Belge Kütüphanesi Kontrol Listesi`
                    : `${liveResult.actionCode} Official Document Library Checklist`}
                </span>
              </span>
              <Link
                href="/library"
                className="text-[11px] font-bold text-blue-700 hover:text-blue-900 hover:underline"
              >
                {isTr ? 'Tüm Kütüphaneyi Aç →' : 'Open Full Library →'}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {liveResult.requiredDocuments.map((doc) => {
                const resolved = resolveLibraryResourceForDocument(doc);
                const stageMeta = STAGE_LABELS[doc.stage];
                return (
                  <div
                    key={doc.docKey}
                    className={`rounded-lg border p-2.5 flex items-start justify-between gap-2 ${palette.itemBox}`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-[11px] font-bold text-slate-900 leading-snug">
                          {isTr ? doc.titleTr : doc.titleEn}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {isTr ? stageMeta.tr : stageMeta.en}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            doc.mandatory
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : 'bg-slate-50 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {doc.mandatory
                            ? isTr
                              ? 'Zorunlu'
                              : 'Mandatory'
                            : isTr
                              ? 'Koşullu'
                              : 'Conditional'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {resolved.externalUrl && (
                        <a
                          href={resolved.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md border border-slate-200 text-blue-700 hover:bg-blue-50 transition-colors"
                          title={isTr ? 'Resmi Şablon / Rehber Bağlantısı' : 'Official Template / Guide'}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <Link
                        href={resolved.libraryHref}
                        className="px-2 py-1 rounded-md border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                        title={isTr ? 'Belge Kütüphanesinde Görüntüle' : 'View in Document Library'}
                      >
                        {isTr ? 'Kütüphane' : 'Library'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // MODE B: Legacy 8-Factor Gateway Decision Model (preserved untouched)
  // ============================================================================
  return (
    <NeoCard
      id="decision"
      title={t.decision.title}
      badge={locale === 'en' ? '8-Factor Decision Model' : '8 Faktörlü Model'}
      badgeType="primary"
      featured
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {DECISION_WEIGHTS.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg border border-slate-200/80 bg-slate-50/50 text-left flex flex-col justify-between"
            >
              <div
                className="text-[11px] font-medium text-slate-500 truncate"
                title={locale === 'en' ? item.labelEn : item.labelTr}
              >
                {locale === 'en' ? item.labelEn : item.labelTr}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">{item.weight}</div>
            </div>
          ))}
        </div>

        {onMakeDecision && (
          <div className="pt-2 no-print">
            <button
              type="button"
              onClick={onMakeDecision}
              className="edu-btn-primary text-xs w-full sm:w-auto"
            >
              ⚡ {t.decision.calcBtn}
            </button>
          </div>
        )}

        {decision ? (
          <div
            className={`rounded-xl border p-5 space-y-4 shadow-sm text-white transition-all ${
              decision.action === 'KA120-VET Erasmus Accreditation Recommended'
                ? 'border-purple-400 bg-purple-950 text-white'
                : decision.action === 'KA121-VET'
                  ? 'border-blue-300 bg-blue-950 text-white'
                  : decision.action === 'KA122-VET'
                    ? 'border-emerald-400 bg-slate-950 text-white'
                    : 'border-amber-400 bg-amber-950 text-white'
            }`}
          >
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 ${
                decision.action === 'KA120-VET Erasmus Accreditation Recommended'
                  ? 'border-purple-800'
                  : decision.action === 'KA121-VET'
                    ? 'border-blue-800'
                    : decision.action === 'KA122-VET'
                      ? 'border-emerald-800'
                      : 'border-amber-800'
              }`}
            >
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-blue-200">
                  {t.decision.proposedPath}
                </div>
                <div className="text-xl sm:text-2xl font-black mt-0.5 flex items-center gap-2">
                  <span>{decision.action}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs text-blue-200">{t.decision.scoreLabel}</div>
                  <div className="text-2xl font-black">{decision.score}/100</div>
                </div>
                <span className="edu-badge bg-white text-slate-900 border-white font-bold">
                  {decision.readiness}
                </span>
              </div>
            </div>

            <div className="text-xs leading-relaxed p-3.5 rounded-lg border bg-slate-900/60 border-slate-700 text-slate-100">
              📌 <strong className="font-semibold text-white">{t.decision.rationaleTitle}</strong>{' '}
              {decision.rationale}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 bg-slate-50/50">
            {t.decision.emptyText}
          </div>
        )}
      </div>
    </NeoCard>
  );
}
