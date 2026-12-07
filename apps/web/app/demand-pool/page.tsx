'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import type {
  DemandPoolRequest,
  DemandPoolRequestStatus,
  SectorCode,
} from '@mobility-nexus/types';
import AppHeader from '../../components/layout/AppHeader';
import AppFooter from '../../components/layout/AppFooter';
import { useAppStore } from '../../lib/store';
import { useTranslation } from '../../lib/i18n';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import {
  getActionsForSector,
  PARTNER_SEARCH_SECTOR_META,
} from '../../lib/partner-search-ui-helpers';
import { SendDemandOfferModal } from '../../components/demand-pool/SendDemandOfferModal';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Filter,
  Globe2,
  Inbox,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';

const COUNTRY_LOOKUP = new Map(ERASMUS_COUNTRIES.map((c) => [c.code.toUpperCase(), c]));

export default function DemandPoolPage() {
  const { user } = useUser();
  const { currentOrg, currentHost, orgType } = useAppStore();
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const [requests, setRequests] = useState<DemandPoolRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters
  const [sectorCode, setSectorCode] = useState<SectorCode | 'ALL'>('ALL');
  const [actionCode, setActionCode] = useState<string>('ALL');
  const [targetCountry, setTargetCountry] = useState<string>('ALL');
  const [status, setStatus] = useState<DemandPoolRequestStatus | 'ALL'>('OPEN');
  const [search, setSearch] = useState('');

  // Modal state
  const [offerTarget, setOfferTarget] = useState<DemandPoolRequest | null>(null);

  const responderOrgId = useMemo(
    () =>
      currentHost?.id ||
      currentOrg?.id ||
      (user?.id ? `org-${user.id}` : 'org-guest-responder'),
    [currentHost?.id, currentOrg?.id, user?.id],
  );

  const responderOrgName = useMemo(
    () => currentHost?.name || currentOrg?.legalName || currentOrg?.name || '',
    [currentHost, currentOrg],
  );

  const responderCountry = useMemo(
    () => currentHost?.countryCode || currentOrg?.countryCode || 'DE',
    [currentHost, currentOrg],
  );

  const responderSectors = useMemo<SectorCode[]>(() => {
    const raw = currentHost?.supportedSectors || currentOrg?.supportedSectors || [];
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map((s: string) => s.toUpperCase()) as SectorCode[];
    }
    return [];
  }, [currentHost, currentOrg]);

  const defaultResponderRole: 'HOST' | 'PARTNER' =
    orgType === 'HOST' || Boolean(currentHost) ? 'HOST' : 'PARTNER';

  useEffect(() => {
    document.title = isTr
      ? 'Açık Talep Havuzu (Demand Pool) | ErasmusMobility'
      : 'Open Demand Pool | ErasmusMobility';
  }, [isTr]);

  const availableActions = useMemo(() => getActionsForSector(sectorCode), [sectorCode]);

  const fetchDemandPool = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (sectorCode !== 'ALL') params.set('sectorCode', sectorCode);
      if (actionCode !== 'ALL') params.set('actionCode', actionCode);
      if (targetCountry !== 'ALL') params.set('targetCountry', targetCountry);
      if (status !== 'ALL') params.set('status', status);
      if (search.trim()) params.set('search', search.trim());

      const qs = params.toString();
      const res = await fetch(qs ? `/api/demand-pool?${qs}` : '/api/demand-pool', {
        cache: 'no-store',
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setErrorMsg(payload.message || 'Talep havuzu yüklenemedi.');
        return;
      }
      setRequests(Array.isArray(payload.data) ? payload.data : []);
    } catch {
      setErrorMsg(
        isTr
          ? 'Talep havuzu verileri getirilirken bağlantı hatası oluştu.'
          : 'Network error while fetching demand pool requests.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [sectorCode, actionCode, targetCountry, status, search, isTr]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDemandPool();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchDemandPool]);

  const openCount = useMemo(
    () => requests.filter((r) => r.status === 'OPEN').length,
    [requests],
  );
  const matchedCount = useMemo(
    () => requests.filter((r) => r.status === 'MATCHED').length,
    [requests],
  );

  const resetFilters = () => {
    setSectorCode('ALL');
    setActionCode('ALL');
    setTargetCountry('ALL');
    setStatus('OPEN');
    setSearch('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <AppHeader />

      <main id="main-content" className="flex-1">
        {/* Official Navy Institutional Hero */}
        <section className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white border-b border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-100">
                  <Inbox className="w-3.5 h-3.5 text-blue-300" />
                  <span>
                    {isTr
                      ? 'Ev Sahibi & Proje Ortağı Teklif Panosu'
                      : 'Host & Partner Offer Board'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {isTr ? 'Açık Talep Havuzu (Demand Pool)' : 'Open Mobility Demand Pool'}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {isTr
                    ? 'Kurumların arama sonuçlarında eşleşme bulamadığında yayınladığı gerçek hareketlilik taleplerini sektör, eylem kodu ve hedef ülkeye göre tarayın; kapasitenize uyan taleplere doğrudan teklif ve iş birliği daveti gönderin.'
                    : 'Browse real mobility demand requests published by European and Turkish organisations; filter by sector, action code, and target country to send direct hosting or partnership offers.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-xs text-emerald-100">
                  <strong className="text-base text-white mr-1">{openCount}</strong>
                  <span>{isTr ? 'Açık Talep' : 'Open'}</span>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-xs text-indigo-100">
                  <strong className="text-base text-white mr-1">{matchedCount}</strong>
                  <span>{isTr ? 'Eşleşti' : 'Matched'}</span>
                </div>
                <Link
                  href="/partner-search"
                  className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition-colors"
                >
                  {isTr ? 'Proje Ortağı Arama →' : 'Partner Search →'}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar + Board */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Filter className="w-4 h-4 text-blue-700" />
                <span>{isTr ? 'Talep Havuzu Filtreleri' : 'Demand Pool Filters'}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isTr ? 'Sıfırla' : 'Reset'}</span>
                </button>
                <button
                  type="button"
                  onClick={fetchDemandPool}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>{isTr ? 'Yenile' : 'Refresh'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isTr ? 'Takip kodu, alan, kurum...' : 'Tracking code, field, org...'}
                  className="w-full pl-9 pr-3 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Sector */}
              <select
                aria-label={isTr ? 'Sektör filtresi' : 'Sector filter'}
                value={sectorCode}
                onChange={(e) => {
                  const next = e.target.value as SectorCode | 'ALL';
                  setSectorCode(next);
                  const nextActions = getActionsForSector(next);
                  if (actionCode !== 'ALL' && !nextActions.includes(actionCode)) {
                    setActionCode('ALL');
                  }
                }}
                className="px-3 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="ALL">{isTr ? 'Tüm Sektörler' : 'All Sectors'}</option>
                {(Object.keys(PARTNER_SEARCH_SECTOR_META) as SectorCode[]).map((code) => (
                  <option key={code} value={code}>
                    {isTr
                      ? PARTNER_SEARCH_SECTOR_META[code].labelTr
                      : PARTNER_SEARCH_SECTOR_META[code].labelEn}
                  </option>
                ))}
              </select>

              {/* Action Code */}
              <select
                aria-label={isTr ? 'Eylem kodu filtresi' : 'Action code filter'}
                value={actionCode}
                onChange={(e) => setActionCode(e.target.value)}
                className="px-3 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="ALL">{isTr ? 'Tüm Eylem Kodları' : 'All Actions'}</option>
                {availableActions.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>

              {/* Target Country */}
              <select
                aria-label={isTr ? 'Hedef ülke filtresi' : 'Target country filter'}
                value={targetCountry}
                onChange={(e) => setTargetCountry(e.target.value)}
                className="px-3 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="ALL">{isTr ? 'Tüm Hedef Ülkeler' : 'All Target Countries'}</option>
                {ERASMUS_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flagEmoji} {isTr ? c.nameTr : c.nameEn} ({c.code})
                  </option>
                ))}
              </select>

              {/* Status */}
              <select
                aria-label={isTr ? 'Durum filtresi' : 'Status filter'}
                value={status}
                onChange={(e) => setStatus(e.target.value as DemandPoolRequestStatus | 'ALL')}
                className="px-3 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="OPEN">{isTr ? 'Yalnızca Açık (OPEN)' : 'Open Only (OPEN)'}</option>
                <option value="MATCHED">{isTr ? 'Eşleşmiş (MATCHED)' : 'Matched (MATCHED)'}</option>
                <option value="ALL">{isTr ? 'Tüm Durumlar' : 'All Statuses'}</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 animate-pulse"
                >
                  <div className="h-5 w-44 bg-slate-200 rounded-full" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded-lg" />
                  <div className="h-4 w-full bg-slate-100 rounded-lg" />
                </div>
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-10 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
                <Inbox className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                {isTr
                  ? 'Seçili kriterlerde açık talep kaydı bulunmuyor'
                  : 'No demand pool requests found for these filters'}
              </h2>
              <p className="text-sm text-slate-500 max-w-lg mx-auto">
                {isTr
                  ? 'Talep havuzunda sahte/demo kayıt gösterilmez. Okullar ve gençlik kuruluşları eşleştirme, rehber veya ortak arama ekranlarında 0 sonuç aldığında talepleri anında burada yayınlanır.'
                  : 'Zero synthetic demo records are shown. Real requests published from zero-result searches appear here automatically.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {requests.map((req) => {
                const sectorMeta = PARTNER_SEARCH_SECTOR_META[req.sectorCode];
                const sendingC = COUNTRY_LOOKUP.get(req.sendingCountry.toUpperCase());
                const isOwnRequest = req.requesterOrgId === responderOrgId;

                return (
                  <article
                    key={req.id}
                    className="bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      {/* Header Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
                            {req.trackingCode || req.id.slice(0, 8)}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                              sectorMeta?.badgeClass || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {req.sectorCode}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white">
                            {req.actionCode}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            req.status === 'OPEN'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : req.status === 'MATCHED'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {req.status === 'MATCHED' && <CheckCircle2 className="w-3 h-3" />}
                          <span>{req.status}</span>
                        </span>
                      </div>

                      {/* Requester & Route */}
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-blue-700 shrink-0" />
                          <span>
                            {req.requesterOrgName ||
                              (isTr ? 'Kayıtlı Talep Sahibi Kurum' : 'Registered Requester')}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span>
                            {sendingC
                              ? `${sendingC.flagEmoji} ${isTr ? sendingC.nameTr : sendingC.nameEn}`
                              : req.sendingCountry}{' '}
                            →
                          </span>
                          <span className="font-semibold text-blue-900 inline-flex items-center gap-1">
                            <Globe2 className="w-3.5 h-3.5" />
                            {req.preferredTargetCountries.length > 0
                              ? req.preferredTargetCountries
                                  .map((code) => {
                                    const c = COUNTRY_LOOKUP.get(code.toUpperCase());
                                    return c ? `${c.flagEmoji} ${c.code}` : code;
                                  })
                                  .join(', ')
                              : isTr
                                ? 'Tüm Uygun Ülkeler'
                                : 'Any Eligible Country'}
                          </span>
                        </div>
                      </div>

                      {/* Capacity, Duration, Support Needs */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Users className="w-3.5 h-3.5 text-blue-700" />
                          <span>
                            {req.participantCount} {req.participantType}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <CalendarDays className="w-3.5 h-3.5 text-blue-700" />
                          <span>
                            {req.durationDays} {isTr ? 'gün' : 'days'}
                            {req.startWindow ? ` • ${req.startWindow}` : ''}
                          </span>
                        </span>
                        {req.requesterOid && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700">
                            <ShieldCheck className="w-3 h-3" />
                            <span>{req.requesterOid}</span>
                          </span>
                        )}
                      </div>

                      {/* Support Needs Chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {req.supportNeeds?.accommodation && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-800 border border-indigo-200">
                            {isTr ? 'Konaklama' : 'Accommodation'}
                          </span>
                        )}
                        {req.supportNeeds?.meals && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-800 border border-indigo-200">
                            {isTr ? 'Yemek' : 'Meals'}
                          </span>
                        )}
                        {req.supportNeeds?.transfers && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-800 border border-indigo-200">
                            {isTr ? 'Transfer' : 'Transfers'}
                          </span>
                        )}
                        {req.supportNeeds?.inclusionSupport && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-purple-50 text-purple-800 border border-purple-200">
                            {isTr ? 'Kapsayıcılık' : 'Inclusion'}
                          </span>
                        )}
                        {req.supportNeeds?.apvNeeded && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            APV
                          </span>
                        )}
                      </div>

                      {req.notes && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {req.notes}
                        </p>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500">
                        {req.offersCount ?? 0} {isTr ? 'teklif gönderildi' : 'offers sent'}
                      </span>

                      {isOwnRequest ? (
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                          {isTr ? 'Kurumunuzun Talebi' : 'Your Request'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={req.status !== 'OPEN'}
                          onClick={() => setOfferTarget(req)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                            req.status === 'OPEN'
                              ? 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs cursor-pointer'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {req.status === 'OPEN'
                              ? isTr
                                ? 'Talep Sahibine Teklif / Davet Gönder'
                                : 'Send Offer / Invitation'
                              : isTr
                                ? 'Eşleşme Tamamlandı'
                                : 'Matched'}
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <AppFooter />

      <SendDemandOfferModal
        request={offerTarget}
        onClose={() => setOfferTarget(null)}
        locale={locale}
        responderOrgId={responderOrgId}
        defaultOrgName={responderOrgName}
        defaultCountry={responderCountry}
        defaultRole={defaultResponderRole}
        defaultSectors={responderSectors}
        hostId={currentHost?.id}
        onSubmitted={() => {
          fetchDemandPool();
        }}
      />
    </div>
  );
}
