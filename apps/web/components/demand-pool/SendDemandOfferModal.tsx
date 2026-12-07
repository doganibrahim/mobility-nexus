'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type {
  DemandPoolOffer,
  DemandPoolRequest,
  SectorCode,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

interface SendDemandOfferModalProps {
  request: DemandPoolRequest | null;
  onClose: () => void;
  locale: 'tr' | 'en';
  responderOrgId: string;
  defaultOrgName?: string;
  defaultCountry?: string;
  defaultRole?: 'HOST' | 'PARTNER';
  defaultSectors?: SectorCode[];
  hostId?: string;
  onSubmitted: (offer: DemandPoolOffer) => void;
}

const ALL_SECTORS: SectorCode[] = ['VET', 'SCH', 'ADU', 'YOU', 'HED'];

export function SendDemandOfferModal({
  request,
  onClose,
  locale,
  responderOrgId,
  defaultOrgName = '',
  defaultCountry = 'DE',
  defaultRole = 'HOST',
  defaultSectors = [],
  hostId,
  onSubmitted,
}: SendDemandOfferModalProps) {
  const isTr = locale === 'tr';

  const [responderOrgName, setResponderOrgName] = useState(defaultOrgName);
  const [responderCountry, setResponderCountry] = useState(defaultCountry || 'DE');
  const [responderRole, setResponderRole] = useState<'HOST' | 'PARTNER'>(defaultRole);
  const [responderSectors, setResponderSectors] = useState<SectorCode[]>(defaultSectors);
  const [proposedDates, setProposedDates] = useState('');
  const [proposedCapacity, setProposedCapacity] = useState('');
  const [offerMessage, setOfferMessage] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!request) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setResponderOrgName(defaultOrgName);
    setResponderCountry(defaultCountry || 'DE');
    setResponderRole(defaultRole);
    setResponderSectors(
      defaultSectors.length > 0 ? defaultSectors : [request.sectorCode],
    );
    setProposedDates(request.startWindow || '');
    setProposedCapacity(String(request.participantCount || ''));
    setOfferMessage('');
  }, [request, defaultOrgName, defaultCountry, defaultRole, defaultSectors]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, onClose]);

  const countryCompatible = useMemo(() => {
    if (!request) return true;
    if (request.preferredTargetCountries.length === 0) return true;
    return request.preferredTargetCountries.some(
      (c) => c.toUpperCase() === responderCountry.toUpperCase(),
    );
  }, [request, responderCountry]);

  const sectorCompatible = useMemo(() => {
    if (!request) return true;
    if (responderSectors.length === 0) return true;
    return responderSectors.includes(request.sectorCode);
  }, [request, responderSectors]);

  if (!request) return null;

  const toggleSector = (sec: SectorCode) => {
    setResponderSectors((prev) =>
      prev.includes(sec) ? prev.filter((item) => item !== sec) : [...prev, sec],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (offerMessage.trim().length < 10) {
      setErrorMsg(
        isTr
          ? 'Teklif / davet mesajı en az 10 karakter olmalıdır.'
          : 'Offer / invitation message must be at least 10 characters.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/demand-pool/${request.id}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responderOrgId,
          responderOrgName: responderOrgName.trim() || undefined,
          responderCountry: responderCountry.trim().toUpperCase(),
          responderRole,
          responderSectors,
          hostId: hostId || undefined,
          offerMessage: offerMessage.trim(),
          proposedDates: proposedDates.trim() || undefined,
          proposedCapacity: proposedCapacity ? Number(proposedCapacity) : undefined,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success || !payload.data) {
        setErrorMsg(
          payload.message ||
            (isTr ? 'Teklif gönderilirken hata oluştu.' : 'Failed to send offer.'),
        );
        return;
      }

      setSuccessMsg(
        isTr
          ? 'Teklif ve iş birliği davetiniz talep sahibine iletildi.'
          : 'Your offer and partnership invitation were sent to the requester.',
      );
      onSubmitted(payload.data);
    } catch {
      setErrorMsg(
        isTr
          ? 'Sunucu bağlantısı kurulurken hata oluştu.'
          : 'Network error while sending offer.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-demand-offer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl my-8 overflow-hidden">
        {/* Official Navy Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="send-demand-offer-title" className="text-lg font-bold flex items-center gap-2">
              <Send className="w-5 h-5 text-blue-300" />
              <span>
                {isTr
                  ? 'Talep Sahibine Teklif / Davet Gönder'
                  : 'Send Offer / Invitation to Requester'}
              </span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {request.trackingCode || request.id} • {request.actionCode} •{' '}
              {request.participantCount} {isTr ? 'kişi' : 'pax'} ({request.durationDays}{' '}
              {isTr ? 'gün' : 'days'})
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg ? (
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
              <p className="text-xs text-emerald-800">
                {isTr
                  ? 'Talep sahibi kurum teklifinizi kabul ettiğinde talep MATCHED durumuna geçecek ve taraflar arasında standart Hareketlilik Talebi (MobilityInquiry) süreci otomatik başlayacaktır.'
                  : 'When the requester accepts your offer, the demand transitions to MATCHED and a standard MobilityInquiry workflow starts automatically.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                {isTr ? 'Talep Havuzuna Dön' : 'Return to Demand Pool'}
              </button>
            </div>
          ) : (
            <>
              {/* Compatibility Diagnostic Bar */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>{isTr ? 'Ülke & Sektör Uyumluluk Kontrolü:' : 'Country & Sector Fit:'}</span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold border ${
                      countryCompatible
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {countryCompatible
                      ? isTr
                        ? '✓ Ülke Uyumlu'
                        : '✓ Country Match'
                      : isTr
                        ? '✕ Hedef Ülke Dışı'
                        : '✕ Outside Target Countries'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold border ${
                      sectorCompatible
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {sectorCompatible
                      ? isTr
                        ? `✓ ${request.sectorCode} Sektörü Uyumlu`
                        : `✓ ${request.sectorCode} Sector Match`
                      : isTr
                        ? `✕ ${request.sectorCode} Sektörü Eksik`
                        : `✕ Missing ${request.sectorCode} Sector`}
                  </span>
                </div>
              </div>

              {/* Responder Organisation Profile */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isTr ? 'Teklif Gönderen Kurum Adı' : 'Responder Organisation Name'}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={responderOrgName}
                      onChange={(e) => setResponderOrgName(e.target.value)}
                      placeholder={
                        isTr ? 'Kurumunuzun resmi adı' : 'Official name of your organisation'
                      }
                      className="w-full pl-9 pr-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isTr ? 'Kurum Rolü *' : 'Institutional Role *'}
                  </label>
                  <select
                    value={responderRole}
                    onChange={(e) => setResponderRole(e.target.value as 'HOST' | 'PARTNER')}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="HOST">
                      {isTr ? 'Ev Sahibi Kurum (HOST)' : 'Host Organisation (HOST)'}
                    </option>
                    <option value="PARTNER">
                      {isTr ? 'Proje Ortağı (PARTNER)' : 'Project Partner (PARTNER)'}
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isTr ? 'Kurum Ülkesi *' : 'Organisation Country *'}
                  </label>
                  <select
                    value={responderCountry}
                    onChange={(e) => setResponderCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {ERASMUS_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flagEmoji} {isTr ? c.nameTr : c.nameEn} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Responder Supported Sectors */}
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr ? 'Kurumunuzun Desteklediği Sektörler' : 'Supported Sectors'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SECTORS.map((sec) => {
                    const active = responderSectors.includes(sec);
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => toggleSector(sec)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                        }`}
                      >
                        {sec}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Proposed Dates & Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-700" />
                    <span>{isTr ? 'Önerilen Tarih Aralığı' : 'Proposed Dates'}</span>
                  </label>
                  <input
                    type="text"
                    value={proposedDates}
                    onChange={(e) => setProposedDates(e.target.value)}
                    placeholder={isTr ? 'Örn. 2026-10-12 / 2026-10-25' : 'e.g. 2026-10-12 / 2026-10-25'}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-700" />
                    <span>{isTr ? 'Karşılanabilecek Kapasite (Kişi)' : 'Proposed Capacity (Pax)'}</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={proposedCapacity}
                    onChange={(e) => setProposedCapacity(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Offer / Invitation Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr ? 'Teklif ve İş Birliği Daveti Mesajı *' : 'Offer & Invitation Message *'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  placeholder={
                    isTr
                      ? 'Ağırlama kapasitenizi, sunabileceğiniz eğitim/staj programını, konaklama/transfer desteğinizi ve iş birliği koşullarınızı özetleyin...'
                      : 'Describe your hosting capacity, training/internship syllabus, logistics support, and partnership availability...'
                  }
                  className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  {isTr ? 'Vazgeç' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSubmitting
                      ? isTr
                        ? 'Gönderiliyor...'
                        : 'Sending...'
                      : isTr
                        ? 'Teklif / Davet Gönder'
                        : 'Send Offer / Invitation'}
                  </span>
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
