'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { DemandPoolRequest, SectorCode } from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import { SendDemandOfferModal } from './SendDemandOfferModal';
import { Globe2, Inbox, RefreshCw, Send, Users } from 'lucide-react';

interface HostDemandPoolOpportunitiesSectionProps {
  host: any;
  locale: 'tr' | 'en';
}

const COUNTRY_LOOKUP = new Map(ERASMUS_COUNTRIES.map((c) => [c.code.toUpperCase(), c]));

export function HostDemandPoolOpportunitiesSection({
  host,
  locale,
}: HostDemandPoolOpportunitiesSectionProps) {
  const isTr = locale === 'tr';
  const [requests, setRequests] = useState<DemandPoolRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [offerTarget, setOfferTarget] = useState<DemandPoolRequest | null>(null);

  const hostCountry = (host?.countryCode || '').toUpperCase();
  const hostSectors = useMemo<SectorCode[]>(() => {
    if (Array.isArray(host?.supportedSectors) && host.supportedSectors.length > 0) {
      return host.supportedSectors.map((s: string) => s.toUpperCase()) as SectorCode[];
    }
    return ['VET'];
  }, [host?.supportedSectors]);

  const loadMatchingDemands = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/demand-pool?status=OPEN', { cache: 'no-store' });
      const payload = await res.json();
      if (!res.ok || !payload.success || !Array.isArray(payload.data)) {
        setRequests([]);
        return;
      }

      // Filter to open demands compatible with this host's country & sectors
      const compatible = (payload.data as DemandPoolRequest[]).filter((req) => {
        if (req.requesterOrgId === host?.id) return false;
        const countryOk =
          req.preferredTargetCountries.length === 0 ||
          !hostCountry ||
          req.preferredTargetCountries.some((c) => c.toUpperCase() === hostCountry);
        const sectorOk =
          hostSectors.length === 0 || hostSectors.includes(req.sectorCode);
        return countryOk && sectorOk;
      });
      setRequests(compatible);
    } catch {
      setRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, [host?.id, hostCountry, hostSectors]);

  useEffect(() => {
    loadMatchingDemands();
  }, [loadMatchingDemands]);

  return (
    <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 m-0">
              {isTr
                ? 'Açık Talep Havuzu — Kurumunuza Uygun Fırsatlar'
                : 'Open Demand Pool — Matching Opportunities'}
            </h2>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              {isTr
                ? `Ülkeniz (${hostCountry || 'EU'}) ve sektörlerinizle (${hostSectors.join(', ')}) uyuşan açık taleplere doğrudan teklif gönderin.`
                : `Send hosting offers directly to open demands matching your country (${hostCountry || 'EU'}) and sectors (${hostSectors.join(', ')}).`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadMatchingDemands}
            disabled={isLoading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isTr ? 'Yenile' : 'Refresh'}</span>
          </button>
          <Link
            href="/demand-pool"
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white"
          >
            {isTr ? 'Tüm Talep Havuzu →' : 'All Open Demands →'}
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="py-6 text-center text-xs text-slate-500">
          {isTr ? 'Açık talepler taranıyor...' : 'Checking open demands...'}
        </div>
      ) : requests.length === 0 ? (
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
          {isTr
            ? 'Şu anda ülke ve sektörünüzle eşleşen yeni açık talep bulunmuyor. Tüm talepleri incelemek için Açık Talep Havuzu panosunu ziyaret edebilirsiniz.'
            : 'No new open demands match your country and sectors yet. Visit the full Demand Pool board to explore all open requests.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {requests.slice(0, 4).map((req) => {
            const sendingC = COUNTRY_LOOKUP.get(req.sendingCountry.toUpperCase());
            return (
              <div
                key={req.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-700">
                      {req.trackingCode || req.id.slice(0, 8)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900">
                      {req.actionCode}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {req.requesterOrgName || (isTr ? 'Talep Sahibi Kurum' : 'Requester Org')}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Globe2 className="w-3 h-3 text-blue-700" />
                      {sendingC ? `${sendingC.flagEmoji} ${sendingC.code}` : req.sendingCountry}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-blue-700" />
                      {req.participantCount} {isTr ? 'kişi' : 'pax'} • {req.durationDays}{' '}
                      {isTr ? 'gün' : 'days'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOfferTarget(req)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isTr ? 'Teklif / Davet Gönder' : 'Send Offer / Invitation'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      <SendDemandOfferModal
        request={offerTarget}
        onClose={() => setOfferTarget(null)}
        locale={locale}
        responderOrgId={host?.id || 'host-org'}
        defaultOrgName={host?.name || ''}
        defaultCountry={hostCountry || 'DE'}
        defaultRole="HOST"
        defaultSectors={hostSectors}
        hostId={host?.id}
        onSubmitted={() => {
          loadMatchingDemands();
        }}
      />
    </div>
  );
}
