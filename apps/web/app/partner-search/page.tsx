'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import type {
  PartnerSearchListing,
  PartnerSearchListingStatus,
  PartnerSearchPosterRole,
} from '@mobility-nexus/types';
import AppHeader from '../../components/layout/AppHeader';
import AppFooter from '../../components/layout/AppFooter';
import { useAppStore } from '../../lib/store';
import { useTranslation } from '../../lib/i18n';
import {
  buildPartnerSearchQueryString,
  countActivePartnerSearchFilters,
  DEFAULT_PARTNER_SEARCH_FILTERS,
  deriveActiveInstitutionalRoles,
  PartnerSearchUiFilters,
} from '../../lib/partner-search-ui-helpers';
import { PartnerSearchFilterSidebar } from '../../components/partner-search/PartnerSearchFilterSidebar';
import { PartnerSearchCard } from '../../components/partner-search/PartnerSearchCard';
import { CreatePartnerSearchModal } from '../../components/partner-search/CreatePartnerSearchModal';
import { ApplyPartnerSearchModal } from '../../components/partner-search/ApplyPartnerSearchModal';
import { ManageListingApplicationsModal } from '../../components/partner-search/ManageListingApplicationsModal';
import { ZeroResultDemandCard } from '../../components/demand-pool/ZeroResultDemandCard';
import { buildDemandSnapshotFromPartnerSearch } from '../../lib/demand-pool-ui-helpers';
import {
  Filter,
  Globe2,
  Handshake,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

type ViewTab = 'ALL_LISTINGS' | 'MY_LISTINGS';

export default function PartnerSearchPage() {
  const { user } = useUser();
  const { currentOrg, currentHost, orgType, schoolProfile } = useAppStore();
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const [viewTab, setViewTab] = useState<ViewTab>('ALL_LISTINGS');
  const [filters, setFilters] = useState<PartnerSearchUiFilters>({
    ...DEFAULT_PARTNER_SEARCH_FILTERS,
  });
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [listings, setListings] = useState<PartnerSearchListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [applyTarget, setApplyTarget] = useState<PartnerSearchListing | null>(null);
  const [manageTarget, setManageTarget] = useState<PartnerSearchListing | null>(null);

  // Institutional identity derived from store / authenticated user (zero dummy names)
  const activeOrgId = useMemo(() => {
    return (
      currentOrg?.id ||
      currentHost?.id ||
      (user?.id ? `org-${user.id}` : 'org-guest-session')
    );
  }, [currentOrg?.id, currentHost?.id, user?.id]);

  const activeOrgName = useMemo(() => {
    return (
      currentOrg?.legalName ||
      currentOrg?.name ||
      currentHost?.name ||
      schoolProfile?.schoolName ||
      ''
    );
  }, [currentOrg, currentHost, schoolProfile]);

  const activeOrgCountry = useMemo(() => {
    return (
      currentOrg?.countryCode ||
      currentHost?.countryCode ||
      'TR'
    );
  }, [currentOrg, currentHost]);

  const activeOrgOid = useMemo(() => {
    return (
      currentOrg?.oid ||
      currentHost?.oid ||
      schoolProfile?.oid ||
      ''
    );
  }, [currentOrg, currentHost, schoolProfile]);

  const activeInstitutionalRoles = useMemo(
    () => deriveActiveInstitutionalRoles(currentOrg, currentHost, orgType),
    [currentOrg, currentHost, orgType],
  );

  const defaultPosterRole: PartnerSearchPosterRole = useMemo(() => {
    if (orgType === 'HOST' || Boolean(currentHost)) return 'HOST';
    return 'COORDINATOR';
  }, [orgType, currentHost]);

  const userEmail = user?.primaryEmailAddress?.emailAddress || '';

  useEffect(() => {
    document.title = isTr
      ? 'Proje Ortağı Arama (Partner Search) | ErasmusMobility'
      : 'Partner Search | ErasmusMobility';
  }, [isTr]);

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const qs = buildPartnerSearchQueryString(
        filters,
        viewTab === 'MY_LISTINGS' ? activeOrgId : undefined,
      );
      const url = qs ? `/api/partner-search?${qs}` : '/api/partner-search';
      const response = await fetch(url, { cache: 'no-store' });
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        setErrorMsg(
          payload.message ||
            (isTr
              ? 'Proje ortağı ilanları yüklenirken hata oluştu.'
              : 'Failed to load partner search listings.'),
        );
        return;
      }

      setListings(Array.isArray(payload.data) ? payload.data : []);
    } catch {
      setErrorMsg(
        isTr
          ? 'Proje ortağı ilanları getirilirken bağlantı hatası oluştu.'
          : 'Network error while fetching partner search listings.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [filters, viewTab, activeOrgId, isTr]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const handleQuickStatusChange = async (
    listing: PartnerSearchListing,
    nextStatus: PartnerSearchListingStatus,
  ) => {
    try {
      const response = await fetch(`/api/partner-search/${listing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = await response.json();
      if (response.ok && payload.success && payload.data) {
        setListings((prev) =>
          prev.map((item) => (item.id === listing.id ? payload.data : item)),
        );
      }
    } catch {
      // Non-blocking error; refresh will reconcile state
    }
  };

  const activeFilterCount = countActivePartnerSearchFilters(filters);
  const openCount = useMemo(
    () => listings.filter((item) => item.status === 'OPEN').length,
    [listings],
  );
  const myListingsCount = useMemo(
    () => listings.filter((item) => item.organisationId === activeOrgId).length,
    [listings, activeOrgId],
  );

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
                  <Handshake className="w-3.5 h-3.5 text-blue-300" />
                  <span>
                    {isTr
                      ? 'Erasmus+ 2026–2027 Konsorsiyum & Ortaklık Ağı'
                      : 'Erasmus+ 2026–2027 Consortium & Partner Network'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {isTr
                    ? 'Proje Ortağı Arama (Partner Search)'
                    : 'Erasmus+ Partner Search'}
                </h1>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {isTr
                    ? 'KA121–KA154 ve KA210/KA220 projeleriniz için Avrupa genelinde doğrulanmış koordinatör, ev sahibi ve gönderici proje ortakları bulun; kurumsal PIF/OID özetinizle doğrudan ortaklık niyet ve mandat talebi iletin.'
                    : 'Discover verified coordinators, host organisations, and sending partners across Europe for KA121–KA154 and KA210/KA220 projects, and submit partnership requests with your institutional PIF/OID summary.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10">
                    <Layers className="w-3.5 h-3.5 text-blue-300" />
                    <span>VET • SCH • ADU • YOU • HED</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span>
                      {isTr ? 'OID & Aktif Rol Doğrulamalı Başvuru' : 'OID & Active Role Verified'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10">
                    <Globe2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>
                      {isTr ? '35 Erasmus+ Program ve Ortak Ülkesi' : '35 Erasmus+ Programme Countries'}
                    </span>
                  </span>
                </div>
              </div>

              {/* Right CTA & Live Stats */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-md transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-900"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {isTr ? 'Yeni Ortak Arama İlanı Oluştur' : 'Post Partner Search Listing'}
                  </span>
                </button>

                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10">
                    <strong className="text-white">{listings.length}</strong>{' '}
                    {isTr ? 'ilan listeleniyor' : 'shown'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-100">
                    <strong>{openCount}</strong> {isTr ? 'açık çağrı' : 'open'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace Container */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Top View Tabs & Mobile Filter Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewTab('ALL_LISTINGS')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  viewTab === 'ALL_LISTINGS'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isTr ? 'Tüm Proje Ortağı İlanları' : 'All Partner Listings'}
              </button>
              <button
                type="button"
                onClick={() => setViewTab('MY_LISTINGS')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  viewTab === 'MY_LISTINGS'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isTr
                  ? `Kurumumun İlanları (${myListingsCount})`
                  : `My Organisation Listings (${myListingsCount})`}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5 text-blue-700" />
                <span>
                  {isTr ? 'Filtreler' : 'Filters'}
                  {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={fetchListings}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isTr ? 'Yenile' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Multi-Facet Filter Sidebar */}
            <div className={`lg:col-span-3 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
              <PartnerSearchFilterSidebar
                filters={filters}
                onChange={setFilters}
                locale={locale}
              />
            </div>

            {/* Right Listings Feed */}
            <div className="lg:col-span-9 space-y-4">
              {errorMsg && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center justify-between gap-3">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={fetchListings}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-700 text-white hover:bg-rose-800 cursor-pointer"
                  >
                    {isTr ? 'Tekrar Dene' : 'Retry'}
                  </button>
                </div>
              )}

              {isLoading ? (
                <div className="grid grid-cols-1 gap-4">
                  {[1, 2, 3].map((skeleton) => (
                    <div
                      key={skeleton}
                      className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-3 animate-pulse"
                    >
                      <div className="flex items-center justify-between">
                        <div className="h-5 w-48 bg-slate-200 rounded-full" />
                        <div className="h-5 w-28 bg-slate-200 rounded-full" />
                      </div>
                      <div className="h-6 w-3/4 bg-slate-200 rounded-lg" />
                      <div className="h-4 w-full bg-slate-100 rounded-lg" />
                      <div className="h-4 w-2/3 bg-slate-100 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : listings.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
                    <Handshake className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5 max-w-lg mx-auto">
                    <h2 className="text-lg font-bold text-slate-900">
                      {activeFilterCount > 0
                        ? isTr
                          ? 'Seçtiğiniz filtrelere uyan proje ortağı ilanı bulunamadı'
                          : 'No partner search listings match your selected filters'
                        : viewTab === 'MY_LISTINGS'
                          ? isTr
                            ? 'Kurumunuza ait yayınlanmış ortak arama ilanı henüz yok'
                            : 'Your organisation has not published a partner search listing yet'
                          : isTr
                            ? 'Henüz yayınlanmış proje ortağı arama ilanı bulunmuyor'
                            : 'No partner search listings published yet'}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {activeFilterCount > 0
                        ? isTr
                          ? 'Filtreleri genişleterek aramayı tekrarlayabilir veya kendi konsorsiyum çağrınızı hemen yayınlayabilirsiniz.'
                          : 'Try relaxing your filters or publish your own consortium partner call right now.'
                        : isTr
                          ? 'Platformda sahte veya örnek ilan gösterilmez. İlk gerçek proje ortağı çağrısını yayınlayarak Avrupa genelindeki kurumlardan PIF/OID doğrulamalı başvurular almaya başlayabilirsiniz.'
                          : 'No synthetic demo listings are displayed. Publish the first real partner call to start receiving verified OID/PIF partnership requests.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setFilters({ ...DEFAULT_PARTNER_SEARCH_FILTERS })}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isTr ? 'Filtreleri Temizle' : 'Reset Filters'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsCreateOpen(true)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {isTr
                          ? 'Yeni Ortak Arama İlanı Oluştur'
                          : 'Create New Partner Search Listing'}
                      </span>
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <ZeroResultDemandCard
                      locale={locale}
                      draft={buildDemandSnapshotFromPartnerSearch({
                        sectorCode: filters.sectorCode,
                        actionCode: filters.actionCode,
                        targetCountry: filters.targetCountry,
                        posterRole: filters.posterRole,
                        callRound: filters.callRound,
                        workingLanguage: filters.workingLanguage,
                        status: filters.status,
                        search: filters.search,
                        sendingCountry: activeOrgCountry,
                      })}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {listings.map((listing) => (
                    <PartnerSearchCard
                      key={listing.id}
                      listing={listing}
                      locale={locale}
                      isOwner={listing.organisationId === activeOrgId}
                      onApply={(target) => setApplyTarget(target)}
                      onManageApplications={(target) => setManageTarget(target)}
                      onQuickStatusChange={handleQuickStatusChange}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <AppFooter />

      {/* 1. Create Listing Modal */}
      <CreatePartnerSearchModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        locale={locale}
        organisationId={activeOrgId}
        defaultOrgName={activeOrgName}
        defaultOrgCountry={activeOrgCountry}
        defaultOrgOid={activeOrgOid}
        defaultPosterRole={defaultPosterRole}
        onCreated={() => {
          fetchListings();
        }}
      />

      {/* 2. Apply with PIF / OID Modal */}
      <ApplyPartnerSearchModal
        listing={applyTarget}
        onClose={() => setApplyTarget(null)}
        locale={locale}
        applicantOrgId={activeOrgId}
        defaultOrgName={activeOrgName}
        defaultCountry={activeOrgCountry}
        defaultOid={activeOrgOid}
        defaultActiveRoles={activeInstitutionalRoles}
        defaultContactEmail={userEmail}
        onSubmitted={() => {
          fetchListings();
        }}
      />

      {/* 3. Owner Application Management Modal */}
      <ManageListingApplicationsModal
        listing={manageTarget}
        onClose={() => setManageTarget(null)}
        locale={locale}
        onStatusUpdated={(updated) => {
          setListings((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          setManageTarget(updated);
        }}
      />
    </div>
  );
}
