'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type {
  PartnerSearchApplication,
  PartnerSearchListing,
  PartnerSearchListingStatus,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import { PARTNER_SEARCH_PROPOSED_ROLE_META } from '../../lib/partner-search-ui-helpers';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';

interface ManageListingApplicationsModalProps {
  listing: PartnerSearchListing | null;
  onClose: () => void;
  locale: 'tr' | 'en';
  onStatusUpdated: (updatedListing: PartnerSearchListing) => void;
}

const COUNTRY_LOOKUP = new Map(ERASMUS_COUNTRIES.map((c) => [c.code.toUpperCase(), c]));

export function ManageListingApplicationsModal({
  listing,
  onClose,
  locale,
  onStatusUpdated,
}: ManageListingApplicationsModalProps) {
  const isTr = locale === 'tr';
  const [applications, setApplications] = useState<PartnerSearchApplication[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const [busyAppId, setBusyAppId] = useState<string | null>(null);
  const [listingStatus, setListingStatus] = useState<PartnerSearchListingStatus>(
    listing?.status || 'OPEN',
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadApplications = useCallback(async (listingId: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/partner-search/${listingId}/apply`);
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setErrorMsg(payload.message || 'Başvurular yüklenemedi.');
        return;
      }
      setApplications(payload.data || []);
    } catch {
      setErrorMsg(
        isTr ? 'Başvurular alınırken bağlantı hatası oluştu.' : 'Failed to load applications.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [isTr]);

  useEffect(() => {
    if (!listing) return;
    setListingStatus(listing.status);
    loadApplications(listing.id);
  }, [listing, loadApplications]);

  useEffect(() => {
    if (!listing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listing, onClose]);

  if (!listing) return null;

  const handleDecision = async (
    appId: string,
    decision: 'ACCEPTED' | 'DECLINED',
  ) => {
    setBusyAppId(appId);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/partner-search/${listing.id}/apply`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: appId,
          status: decision,
          decisionNote: decisionNotes[appId] || undefined,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setErrorMsg(payload.message || 'Karar kaydedilemedi.');
        return;
      }
      setApplications((prev) =>
        prev.map((app) => (app.id === appId ? payload.data : app)),
      );
    } catch {
      setErrorMsg(
        isTr ? 'Karar güncellenirken hata oluştu.' : 'Error updating application decision.',
      );
    } finally {
      setBusyAppId(null);
    }
  };

  const handleListingStatusChange = async (nextStatus: PartnerSearchListingStatus) => {
    setIsUpdatingStatus(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/partner-search/${listing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setErrorMsg(payload.message || 'İlan durumu güncellenemedi.');
        return;
      }
      setListingStatus(nextStatus);
      onStatusUpdated(payload.data);
    } catch {
      setErrorMsg(isTr ? 'İlan durumu güncellenemedi.' : 'Failed to update listing status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-apps-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-3xl my-8 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 id="manage-apps-modal-title" className="text-lg font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-300" />
              <span>
                {isTr ? 'Gelen Ortaklık Başvurularını Yönet' : 'Manage Partnership Applications'}
              </span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
              {listing.actionCode} • {isTr ? listing.titleTr : listing.titleEn}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isTr ? 'Kapat' : 'Close'}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Listing Status Control Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-700">
            {isTr ? 'İlan Yayın Durumu:' : 'Listing Status:'}
          </div>
          <div className="flex items-center gap-2">
            {(['OPEN', 'PAUSED', 'FILLED', 'CLOSED'] as PartnerSearchListingStatus[]).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => handleListingStatusChange(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    listingStatus === st
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {st === 'OPEN'
                    ? isTr
                      ? 'Açık'
                      : 'Open'
                    : st === 'PAUSED'
                      ? isTr
                        ? 'Duraklat'
                        : 'Paused'
                      : st === 'FILLED'
                        ? isTr
                          ? 'Doldu'
                          : 'Filled'
                        : isTr
                          ? 'Kapat'
                          : 'Closed'}
                </button>
              ),
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[68vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {isTr ? 'Ortaklık başvuruları yükleniyor...' : 'Loading partnership applications...'}
            </div>
          ) : applications.length === 0 ? (
            <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 space-y-1.5">
              <Users className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-800">
                {isTr ? 'Henüz ortaklık başvurusu yok' : 'No partnership requests yet'}
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isTr
                  ? 'Kurumlar ilanınıza PIF/OID özetiyle başvurduğunda bu ekranda anlık olarak görünecektir.'
                  : 'Incoming institutional requests with verified OID and PIF summaries will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => {
                const country = app.applicantCountry
                  ? COUNTRY_LOOKUP.get(app.applicantCountry.toUpperCase())
                  : undefined;
                const roleMeta = PARTNER_SEARCH_PROPOSED_ROLE_META[app.proposedRole];
                const pif = app.pifSummary || {};

                return (
                  <div
                    key={app.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          {app.applicantOrgName || app.applicantOrgId}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-600">
                          {country && (
                            <span>
                              {country.flagEmoji} {isTr ? country.nameTr : country.nameEn}
                            </span>
                          )}
                          {app.oidSnapshot && (
                            <span className="inline-flex items-center gap-1 font-mono bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                              {app.oidSnapshot}
                            </span>
                          )}
                          {roleMeta && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-semibold">
                              {isTr ? roleMeta.labelTr : roleMeta.labelEn}
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                          app.status === 'ACCEPTED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : app.status === 'DECLINED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {app.status === 'ACCEPTED' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : app.status === 'DECLINED' ? (
                          <XCircle className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {app.status === 'ACCEPTED'
                            ? isTr
                              ? 'Kabul Edildi'
                              : 'Accepted'
                            : app.status === 'DECLINED'
                              ? isTr
                                ? 'Reddedildi'
                                : 'Declined'
                              : isTr
                                ? 'İncelemede'
                                : 'Pending'}
                        </span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-3 border border-slate-100 leading-relaxed">
                      {app.message}
                    </p>

                    {/* PIF Summary Strip */}
                    {(pif.contactPerson || pif.contactEmail || pif.expertiseSummary) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                        {pif.contactPerson && (
                          <span>
                            <strong>{isTr ? 'İrtibat:' : 'Contact:'}</strong> {String(pif.contactPerson)}
                          </span>
                        )}
                        {pif.contactEmail && (
                          <span>
                            <strong>{isTr ? 'E-posta:' : 'Email:'}</strong> {String(pif.contactEmail)}
                          </span>
                        )}
                        {pif.expertiseSummary && (
                          <span>
                            <strong>{isTr ? 'Uzmanlık:' : 'Expertise:'}</strong>{' '}
                            {String(pif.expertiseSummary)}
                          </span>
                        )}
                      </div>
                    )}

                    {app.decisionNote && (
                      <div className="text-xs text-slate-600 italic">
                        <strong>{isTr ? 'Karar Notu:' : 'Decision Note:'}</strong> {app.decisionNote}
                      </div>
                    )}

                    {app.status === 'PENDING' && (
                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={decisionNotes[app.id] || ''}
                          onChange={(e) =>
                            setDecisionNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          placeholder={
                            isTr
                              ? 'İsteğe bağlı karar / mandat geri bildirim notu...'
                              : 'Optional decision / mandate note...'
                          }
                          className="flex-1 px-3 py-1.5 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyAppId === app.id}
                            onClick={() => handleDecision(app.id, 'ACCEPTED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-60"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isTr ? 'Kabul Et' : 'Accept'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyAppId === app.id}
                            onClick={() => handleDecision(app.id, 'DECLINED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer disabled:opacity-60"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{isTr ? 'Reddet' : 'Decline'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
