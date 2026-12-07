'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { DemandPoolOffer, DemandPoolRequest } from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  RefreshCw,
  XCircle,
} from 'lucide-react';

interface SchoolDemandOffersSectionProps {
  requesterOrgId: string;
  locale: 'tr' | 'en';
  onOfferAcceptedInquiryStarted?: () => void;
}

const COUNTRY_LOOKUP = new Map(ERASMUS_COUNTRIES.map((c) => [c.code.toUpperCase(), c]));

export function SchoolDemandOffersSection({
  requesterOrgId,
  locale,
  onOfferAcceptedInquiryStarted,
}: SchoolDemandOffersSectionProps) {
  const isTr = locale === 'tr';
  const [requests, setRequests] = useState<DemandPoolRequest[]>([]);
  const [offersByRequest, setOffersByRequest] = useState<Record<string, DemandPoolOffer[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyOfferId, setBusyOfferId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadMyDemandsAndOffers = useCallback(async () => {
    if (!requesterOrgId) {
      setRequests([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/demand-pool?requesterOrgId=${encodeURIComponent(requesterOrgId)}`,
        { cache: 'no-store' },
      );
      const payload = await res.json();
      if (!res.ok || !payload.success || !Array.isArray(payload.data)) {
        setRequests([]);
        return;
      }

      const myReqs = payload.data as DemandPoolRequest[];
      setRequests(myReqs);

      const offerEntries = await Promise.all(
        myReqs.map(async (req) => {
          try {
            const oRes = await fetch(`/api/demand-pool/${req.id}/offers`, {
              cache: 'no-store',
            });
            const oData = await oRes.json();
            return [req.id, oData.success && Array.isArray(oData.data) ? oData.data : []] as const;
          } catch {
            return [req.id, [] as DemandPoolOffer[]] as const;
          }
        }),
      );

      setOffersByRequest(Object.fromEntries(offerEntries));
    } catch {
      setErrorMsg(
        isTr ? 'Talep havuzu teklifleri yüklenemedi.' : 'Failed to load demand pool offers.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [requesterOrgId, isTr]);

  useEffect(() => {
    loadMyDemandsAndOffers();
  }, [loadMyDemandsAndOffers]);

  const handleDecision = async (
    offerId: string,
    decision: 'ACCEPTED' | 'REJECTED',
  ) => {
    setBusyOfferId(offerId);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const res = await fetch(`/api/demand-pool/offers/${offerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: decision,
          decisionNote:
            decision === 'ACCEPTED'
              ? isTr
                ? 'Teklif kabul edildi ve standart hareketlilik talebi başlatıldı.'
                : 'Offer accepted and standard mobility inquiry started.'
              : isTr
                ? 'Teklif uygun bulunmadı.'
                : 'Offer declined.',
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setErrorMsg(payload.message || 'Karar işlenemedi.');
        return;
      }

      setFeedbackMsg(
        decision === 'ACCEPTED'
          ? isTr
            ? 'Teklif kabul edildi! Talep MATCHED durumuna geçti ve standart MobilityInquiry kaydı oluşturuldu.'
            : 'Offer accepted! Request moved to MATCHED and a standard MobilityInquiry was created.'
          : isTr
            ? 'Teklif reddedildi.'
            : 'Offer declined.',
      );

      await loadMyDemandsAndOffers();
      if (decision === 'ACCEPTED' && onOfferAcceptedInquiryStarted) {
        onOfferAcceptedInquiryStarted();
      }
    } catch {
      setErrorMsg(
        isTr ? 'Karar gönderilirken bağlantı hatası oluştu.' : 'Network error updating decision.',
      );
    } finally {
      setBusyOfferId(null);
    }
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 m-0">
              {isTr
                ? 'Açık Talep Havuzu & Gelen Ev Sahibi Teklifleri'
                : 'Demand Pool Requests & Incoming Host Offers'}
            </h2>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              {isTr
                ? 'Yayınladığınız açık taleplere gelen teklifleri karşılaştırın; kabul ettiğiniz teklifi tek tıkla standart Hareketlilik Talebine (MobilityInquiry) dönüştürün.'
                : 'Compare incoming host/partner offers for your open demand requests and convert an accepted offer directly into a MobilityInquiry.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadMyDemandsAndOffers}
            disabled={isLoading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isTr ? 'Yenile' : 'Refresh'}</span>
          </button>
          <Link
            href="/demand-pool"
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
          >
            {isTr ? 'Talep Havuzu Panosu' : 'Demand Pool Board'}
          </Link>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-6 text-center text-xs text-slate-500">
          {isTr ? 'Talep havuzu kayıtlarınız yükleniyor...' : 'Loading your demand requests...'}
        </div>
      ) : requests.length === 0 ? (
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
          {isTr
            ? 'Kurumunuzun Talep Havuzunda yayınlanmış aktif talebi bulunmuyor. Eşleştirme veya arama sonuçları 0 döndüğünde tek tıkla talep oluşturabilirsiniz.'
            : 'Your organisation has no published Demand Pool requests yet. When any search returns 0 results, you can publish a request in 1 click.'}
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const offers = offersByRequest[req.id] || [];
            return (
              <div
                key={req.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-900">
                      {req.trackingCode || req.id.slice(0, 8)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900">
                      {req.actionCode}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {req.participantCount} {isTr ? 'kişi' : 'pax'} • {req.durationDays}{' '}
                      {isTr ? 'gün' : 'days'}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      req.status === 'MATCHED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {offers.length === 0 ? (
                  <p className="text-xs text-slate-500 m-0">
                    {isTr
                      ? 'Bu talebe henüz ev sahibi veya ortak teklifi gelmedi.'
                      : 'No host or partner offers received for this request yet.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {offers.map((offer) => {
                      const c = offer.responderCountry
                        ? COUNTRY_LOOKUP.get(offer.responderCountry.toUpperCase())
                        : undefined;
                      return (
                        <div
                          key={offer.id}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 shadow-2xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-extrabold text-slate-900">
                                {offer.responderOrgName || offer.responderOrgId}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {c ? `${c.flagEmoji} ${isTr ? c.nameTr : c.nameEn}` : offer.responderCountry}
                                {offer.proposedDates ? ` • ${offer.proposedDates}` : ''}
                                {offer.proposedCapacity
                                  ? ` • ${offer.proposedCapacity} ${isTr ? 'kişi kapasite' : 'pax capacity'}`
                                  : ''}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                offer.status === 'ACCEPTED'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : offer.status === 'REJECTED'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-blue-50 text-blue-800 border-blue-200'
                              }`}
                            >
                              {offer.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-100 m-0">
                            {offer.offerMessage}
                          </p>

                          {offer.status === 'SENT' && req.status === 'OPEN' && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                type="button"
                                disabled={busyOfferId === offer.id}
                                onClick={() => handleDecision(offer.id, 'ACCEPTED')}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-60"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {isTr
                                    ? 'Teklifi Kabul Et → Inquiry Başlat'
                                    : 'Accept Offer → Start Inquiry'}
                                </span>
                              </button>
                              <button
                                type="button"
                                disabled={busyOfferId === offer.id}
                                onClick={() => handleDecision(offer.id, 'REJECTED')}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer disabled:opacity-60"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{isTr ? 'Reddet' : 'Reject'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
