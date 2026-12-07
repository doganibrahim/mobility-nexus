'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import type { DemandPoolRequest } from '@mobility-nexus/types';
import { useAppStore } from '../../lib/store';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import type { DemandPoolPrefillDraft } from '../../lib/demand-pool-ui-helpers';
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Globe2,
  Inbox,
  Send,
  SlidersHorizontal,
  Users,
} from 'lucide-react';

interface ZeroResultDemandCardProps {
  draft: DemandPoolPrefillDraft;
  locale: 'tr' | 'en';
  compact?: boolean;
  onPublished?: (created: DemandPoolRequest) => void;
}

const COUNTRY_LOOKUP = new Map(ERASMUS_COUNTRIES.map((c) => [c.code.toUpperCase(), c]));

export function ZeroResultDemandCard({
  draft,
  locale,
  compact = false,
  onPublished,
}: ZeroResultDemandCardProps) {
  const isTr = locale === 'tr';
  const { user } = useUser();
  const { currentOrg, currentHost, schoolProfile } = useAppStore();

  const [participantCount, setParticipantCount] = useState(draft.participantCount);
  const [durationDays, setDurationDays] = useState(draft.durationDays);
  const [startWindow, setStartWindow] = useState(draft.startWindow || '');
  const [notes, setNotes] = useState(draft.notes || '');
  const [showFineTune, setShowFineTune] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<DemandPoolRequest | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Sync draft updates cleanly whenever user alters search filters
  const draftSignature = JSON.stringify(draft);
  useEffect(() => {
    setParticipantCount(draft.participantCount);
    setDurationDays(draft.durationDays);
    setStartWindow(draft.startWindow || '');
    setNotes(draft.notes || '');
    setErrorMsg(null);
    setCreatedRecord(null);
  }, [draftSignature]);

  const requesterOrgId = useMemo(
    () =>
      currentOrg?.id ||
      currentHost?.id ||
      (user?.id ? `org-${user.id}` : 'org-guest-session'),
    [currentOrg?.id, currentHost?.id, user?.id],
  );

  const requesterOrgName = useMemo(
    () =>
      currentOrg?.legalName ||
      currentOrg?.name ||
      currentHost?.name ||
      schoolProfile?.schoolName ||
      '',
    [currentOrg, currentHost, schoolProfile],
  );

  const requesterOid = useMemo(
    () => currentOrg?.oid || currentHost?.oid || schoolProfile?.oid || '',
    [currentOrg, currentHost, schoolProfile],
  );

  const supportLabels = useMemo(() => {
    const list: string[] = [];
    if (draft.supportNeeds?.accommodation) {
      list.push(isTr ? 'Konaklama' : 'Accommodation');
    }
    if (draft.supportNeeds?.meals) {
      list.push(isTr ? 'Yemek' : 'Meals');
    }
    if (draft.supportNeeds?.transfers) {
      list.push(isTr ? 'Transfer' : 'Transfers');
    }
    if (draft.supportNeeds?.inclusionSupport) {
      list.push(isTr ? 'Kapsayıcılık / Erişilebilirlik' : 'Inclusion / Accessibility');
    }
    if (draft.supportNeeds?.greenTravel) {
      list.push(isTr ? 'Yeşil Seyahat' : 'Green Travel');
    }
    if (draft.supportNeeds?.apvNeeded) {
      list.push('APV');
    }
    return list;
  }, [draft.supportNeeds, isTr]);

  const snapshotHighlights = useMemo(() => {
    const entries: Array<{ label: string; value: string }> = [];
    const snap = draft.filterSnapshot || {};
    if (snap.search || snap.searchTerm) {
      entries.push({
        label: isTr ? 'Arama' : 'Search',
        value: String(snap.search || snap.searchTerm),
      });
    }
    if (snap.selectedCity) {
      entries.push({
        label: isTr ? 'İl' : 'City',
        value: String(snap.selectedCity),
      });
    }
    if (snap.activeCategory) {
      entries.push({
        label: isTr ? 'Kategori' : 'Category',
        value: String(snap.activeCategory),
      });
    }
    if (snap.vetField) {
      entries.push({
        label: isTr ? 'Alan' : 'Field',
        value: String(snap.vetField),
      });
    }
    if (snap.callRound) {
      entries.push({
        label: isTr ? 'Çağrı' : 'Call',
        value: String(snap.callRound),
      });
    }
    if (snap.workingLanguage && snap.workingLanguage !== 'ALL') {
      entries.push({
        label: isTr ? 'Dil' : 'Language',
        value: String(snap.workingLanguage),
      });
    }
    return entries;
  }, [draft.filterSnapshot, isTr]);

  const handlePublish = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/demand-pool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterOrgId,
          requesterOrgName: requesterOrgName || undefined,
          requesterOid:
            requesterOid && /^E\d{8}$/i.test(requesterOid) ? requesterOid : undefined,
          actionCode: draft.actionCode,
          sectorCode: draft.sectorCode,
          sendingCountry: draft.sendingCountry,
          preferredTargetCountries: draft.preferredTargetCountries,
          participantType: draft.participantType,
          participantCount: Number(participantCount) || draft.participantCount,
          startWindow: startWindow.trim() || undefined,
          durationDays: Number(durationDays) || draft.durationDays,
          supportNeeds: draft.supportNeeds,
          filterSnapshot: {
            ...draft.filterSnapshot,
            capturedAt: new Date().toISOString(),
          },
          sourceContext: draft.sourceContext,
          notes: notes.trim() || undefined,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success || !payload.data) {
        setErrorMsg(
          payload.message ||
            (isTr
              ? 'Talep havuzuna kaydedilirken doğrulama hatası oluştu.'
              : 'Validation error while publishing to Demand Pool.'),
        );
        return;
      }

      setCreatedRecord(payload.data);
      if (onPublished) {
        onPublished(payload.data);
      }
    } catch {
      setErrorMsg(
        isTr
          ? 'Sunucu ile bağlantı kurulamadı. Lütfen tekrar deneyin.'
          : 'Network error while publishing demand request.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyTrackingCode = () => {
    if (!createdRecord?.trackingCode) return;
    navigator.clipboard?.writeText(createdRecord.trackingCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Success State: OPEN Demand Request + Tracking Number
  if (createdRecord) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-5 text-left shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              {isTr
                ? 'Talebiniz Açık Talep Havuzunda Yayınlandı!'
                : 'Your Request Is Live in the Open Demand Pool!'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <span>OPEN</span>
          </span>
        </div>

        <p className="text-xs text-emerald-800 leading-relaxed">
          {isTr
            ? 'Seçtiğiniz tüm arama filtreleri (filter_snapshot) eksiksiz kaydedildi. Kapasitesi ve sektörü uyan ev sahibi ve proje ortağı kurumlar bu talebe doğrudan teklif ve iş birliği daveti gönderebilir.'
            : 'All active search filters were captured verbatim in filter_snapshot. Eligible host and partner organisations can now respond directly with hosting or partnership offers.'}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-lg border border-emerald-200 px-3.5 py-2.5">
          <div className="text-xs text-slate-700">
            <span className="text-slate-500 font-medium mr-1.5">
              {isTr ? 'Takip Numarası:' : 'Tracking Number:'}
            </span>
            <span className="font-mono font-extrabold text-slate-900 text-sm">
              {createdRecord.trackingCode}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/demand-pool"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
            >
              <span>{isTr ? 'Talep Havuzunu Gör →' : 'View Demand Pool →'}</span>
            </Link>
            <button
              type="button"
              onClick={handleCopyTrackingCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTr ? 'Kopyalandı' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isTr ? 'Kodu Kopyala' : 'Copy Code'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-blue-200/90 bg-white shadow-sm text-left overflow-hidden ${
        compact ? 'mt-3' : 'mt-4'
      }`}
    >
      {/* Institutional Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-400/30 flex items-center justify-center shrink-0">
            <Inbox className="w-4 h-4 text-blue-200" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-snug">
              {isTr
                ? 'Aradığınız Kriterlerde Sonuç Bulunamadı — Tek Tıkla Talep Havuzuna Bırakın'
                : 'No Exact Match Found — Publish Directly to the Demand Pool in 1 Click'}
            </h3>
            <p className="text-[11px] text-slate-300 mt-0.5">
              {isTr
                ? 'Seçili tüm filtreleriniz otomatik olarak dolduruldu; tekrar yazmanıza gerek yok.'
                : 'All your active search criteria are prefilled automatically — no need to re-enter anything.'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-100 border border-amber-400/30">
          {isTr ? '0 Sonuç Yakalayıcı' : 'Zero-Result Interceptor'}
        </span>
      </div>

      {/* Auto-Prefilled Filter Preview */}
      <div className="p-5 space-y-4">
        {errorMsg && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {isTr ? 'Sektör & Eylem' : 'Sector & Action'}
            </div>
            <div className="text-xs font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px]">
                {draft.sectorCode}
              </span>
              <span>{draft.actionCode}</span>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Globe2 className="w-3 h-3 text-blue-700" />
              <span>{isTr ? 'Hedef Ülkeler' : 'Target Countries'}</span>
            </div>
            <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
              {draft.preferredTargetCountries.length > 0
                ? draft.preferredTargetCountries
                    .map((code) => {
                      const c = COUNTRY_LOOKUP.get(code.toUpperCase());
                      return c ? `${c.flagEmoji} ${c.code}` : code;
                    })
                    .join(', ')
                : isTr
                  ? 'Tüm Uygun Program Ülkeleri'
                  : 'All Eligible Countries'}
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Users className="w-3 h-3 text-blue-700" />
              <span>{isTr ? 'Katılımcı & Süre' : 'Participants & Duration'}</span>
            </div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              {participantCount} {isTr ? 'kişi' : 'pax'} • {durationDays}{' '}
              {isTr ? 'gün' : 'days'}
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <CalendarDays className="w-3 h-3 text-blue-700" />
              <span>{isTr ? 'Tarih / Lojistik' : 'Window / Logistics'}</span>
            </div>
            <div className="text-xs font-semibold text-slate-800 mt-0.5 truncate">
              {startWindow ||
                (supportLabels.length > 0
                  ? supportLabels.join(', ')
                  : isTr
                    ? 'Esnek dönem'
                    : 'Flexible window')}
            </div>
          </div>
        </div>

        {/* Extra captured filters + support needs chips */}
        {(supportLabels.length > 0 || snapshotHighlights.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {supportLabels.map((lbl) => (
              <span
                key={`sup-${lbl}`}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200"
              >
                {lbl}
              </span>
            ))}
            {snapshotHighlights.map((item) => (
              <span
                key={`snap-${item.label}`}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
              >
                <span className="text-slate-500">{item.label}:</span>
                <span className="font-semibold text-slate-900">{item.value}</span>
              </span>
            ))}
          </div>
        )}

        {/* Optional Quick Fine-Tune Panel */}
        {showFineTune && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Katılımcı Sayısı (1–200)' : 'Participants (1–200)'}
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={participantCount}
                onChange={(e) => setParticipantCount(Number(e.target.value) || 1)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Süre (Gün, 1–365)' : 'Duration (Days, 1–365)'}
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value) || 1)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Tarih Aralığı / Dönem' : 'Target Date Window'}
              </label>
              <input
                type="text"
                value={startWindow}
                onChange={(e) => setStartWindow(e.target.value)}
                placeholder={isTr ? 'Örn. 2026 Sonbahar' : 'e.g. Autumn 2026'}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                {isTr ? 'Ek Talep Notu (İsteğe Bağlı)' : 'Additional Request Note (Optional)'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isTr
                    ? 'Özel program, konaklama veya erişilebilirlik beklentiniz varsa yazın...'
                    : 'Optional programme, accommodation, or accessibility requirements...'
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowFineTune((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              {showFineTune
                ? isTr
                  ? 'İnce Ayarı Gizle'
                  : 'Hide Adjustments'
                : isTr
                  ? 'Not / Sayı Düzenle (İsteğe Bağlı)'
                  : 'Adjust Details (Optional)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white shadow-xs transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {isSubmitting
                ? isTr
                  ? 'Talep Yayınlanıyor...'
                  : 'Publishing Request...'
                : isTr
                  ? 'Talebi Talep Havuzunda Yayınla'
                  : 'Publish Request to Demand Pool'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
