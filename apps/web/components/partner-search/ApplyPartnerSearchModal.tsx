'use client';

import React, { useEffect, useState } from 'react';
import type {
  PartnerSearchApplication,
  PartnerSearchListing,
  PartnerSearchProposedRole,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import {
  INSTITUTIONAL_ROLE_OPTIONS,
  PARTNER_SEARCH_PROPOSED_ROLE_META,
} from '../../lib/partner-search-ui-helpers';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  FileCheck2,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';

interface ApplyPartnerSearchModalProps {
  listing: PartnerSearchListing | null;
  onClose: () => void;
  locale: 'tr' | 'en';
  applicantOrgId: string;
  defaultOrgName?: string;
  defaultCountry?: string;
  defaultOid?: string;
  defaultActiveRoles?: string[];
  defaultContactEmail?: string;
  onSubmitted: (application: PartnerSearchApplication) => void;
}

export function ApplyPartnerSearchModal({
  listing,
  onClose,
  locale,
  applicantOrgId,
  defaultOrgName = '',
  defaultCountry = 'TR',
  defaultOid = '',
  defaultActiveRoles = [],
  defaultContactEmail = '',
  onSubmitted,
}: ApplyPartnerSearchModalProps) {
  const isTr = locale === 'tr';

  const [orgName, setOrgName] = useState(defaultOrgName);
  const [oidSnapshot, setOidSnapshot] = useState(defaultOid);
  const [applicantCountry, setApplicantCountry] = useState(defaultCountry || 'TR');
  const [activeRoles, setActiveRoles] = useState<string[]>(
    defaultActiveRoles.length > 0 ? defaultActiveRoles : ['PARTNER'],
  );
  const [proposedRole, setProposedRole] = useState<PartnerSearchProposedRole>('PARTNER');
  const [message, setMessage] = useState('');

  // Optional PIF Summary fields
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState(defaultContactEmail);
  const [experienceYears, setExperienceYears] = useState('');
  const [expertiseSummary, setExpertiseSummary] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!listing) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setOrgName(defaultOrgName);
    setOidSnapshot(defaultOid);
    setApplicantCountry(defaultCountry || 'TR');
    setActiveRoles(defaultActiveRoles.length > 0 ? defaultActiveRoles : ['PARTNER']);
    setContactEmail(defaultContactEmail);
    setMessage('');
  }, [
    listing,
    defaultOrgName,
    defaultOid,
    defaultCountry,
    defaultActiveRoles,
    defaultContactEmail,
  ]);

  useEffect(() => {
    if (!listing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listing, onClose]);

  if (!listing) return null;

  const toggleRole = (code: string) => {
    setActiveRoles((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!/^E\d{8}$/i.test(oidSnapshot.trim())) {
      setErrorMsg(
        isTr
          ? 'Geçerli bir Erasmus+ OID numarası (E + 8 rakam) girmelisiniz.'
          : 'Please provide a valid Erasmus+ OID (E followed by 8 digits).',
      );
      return;
    }

    if (activeRoles.length === 0) {
      setErrorMsg(
        isTr
          ? 'Kurumunuzun en az bir aktif kurumsal rolünü seçmelisiniz.'
          : 'Please select at least one active institutional role.',
      );
      return;
    }

    if (message.trim().length < 10) {
      setErrorMsg(
        isTr
          ? 'Ortaklık niyet ve mandat mesajınız en az 10 karakter olmalıdır.'
          : 'Your partnership motivation message must be at least 10 characters.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/partner-search/${listing.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantOrgId,
          applicantOrgName: orgName.trim() || undefined,
          applicantCountry: applicantCountry.trim().toUpperCase(),
          applicantActiveRoles: activeRoles,
          proposedRole,
          oidSnapshot: oidSnapshot.trim().toUpperCase(),
          message: message.trim(),
          pifSummary: {
            contactPerson: contactPerson.trim() || undefined,
            contactEmail: contactEmail.trim() || undefined,
            experienceYears: experienceYears ? Number(experienceYears) : undefined,
            expertiseSummary: expertiseSummary.trim() || undefined,
          },
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setErrorMsg(
          payload.message ||
            (isTr
              ? 'Ortaklık başvurusu gönderilirken hata oluştu.'
              : 'Failed to submit partnership application.'),
        );
        return;
      }

      setSuccessMsg(
        isTr
          ? 'Ortaklık niyet ve PIF/OID özetiniz ilan sahibine başarıyla iletildi.'
          : 'Your partnership request and PIF/OID summary were sent successfully.',
      );
      onSubmitted(payload.data);
    } catch {
      setErrorMsg(
        isTr
          ? 'Sunucu ile iletişim kurulamadı. Lütfen tekrar deneyin.'
          : 'Network error while submitting application.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-ps-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl my-8 overflow-hidden">
        {/* Official Navy Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="apply-ps-modal-title" className="text-lg font-bold flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-blue-300" />
              <span>
                {isTr
                  ? 'Ortaklık Başvurusu ve Mandat Talebi Gönder'
                  : 'Send Partnership & Mandate Request'}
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
                  ? 'İlan sahibi kurum PIF ve OID bilgilerinizi inceledikten sonra kabul veya geri bildirim kararını güncelleyebilir.'
                  : 'The listing owner will review your PIF & OID summary and respond with a decision.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                {isTr ? 'Vitrine Dön' : 'Return to Listings'}
              </button>
            </div>
          ) : (
            <>
              {/* PIF / OID Institutional Verification Summary Card */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>
                    {isTr
                      ? 'Kurumsal PIF / OID Doğrulama Özeti'
                      : 'Institutional PIF / OID Verification Summary'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isTr ? 'Başvuran Kurum Adı' : 'Applicant Organisation Name'}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder={
                          isTr ? 'Kurumunuzun resmi adı' : 'Your organisation legal name'
                        }
                        className="w-full pl-9 pr-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isTr ? 'Erasmus+ OID *' : 'Erasmus+ OID *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={oidSnapshot}
                      onChange={(e) => setOidSnapshot(e.target.value.toUpperCase())}
                      placeholder="E10XXXXXX"
                      className="w-full px-3 py-2 text-sm font-mono text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isTr ? 'Kurum Ülkesi *' : 'Country *'}
                    </label>
                    <select
                      value={applicantCountry}
                      onChange={(e) => setApplicantCountry(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {ERASMUS_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flagEmoji} {isTr ? c.nameTr : c.nameEn} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isTr ? 'Önerilen Proje Rolü *' : 'Proposed Role *'}
                    </label>
                    <select
                      value={proposedRole}
                      onChange={(e) =>
                        setProposedRole(e.target.value as PartnerSearchProposedRole)
                      }
                      className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {(
                        Object.keys(
                          PARTNER_SEARCH_PROPOSED_ROLE_META,
                        ) as PartnerSearchProposedRole[]
                      ).map((r) => (
                        <option key={r} value={r}>
                          {isTr
                            ? PARTNER_SEARCH_PROPOSED_ROLE_META[r].labelTr
                            : PARTNER_SEARCH_PROPOSED_ROLE_META[r].labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Active Institutional Roles */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                    {isTr
                      ? 'Kurumunuzun Aktif Rolleri * (önerilen rol ile uyumlu olmalıdır)'
                      : 'Active Institutional Roles * (must match proposed role)'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {INSTITUTIONAL_ROLE_OPTIONS.map((opt) => {
                      const checked = activeRoles.includes(opt.code);
                      return (
                        <label
                          key={opt.code}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-blue-700 text-white border-blue-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRole(opt.code)}
                            className="sr-only"
                          />
                          <span>{isTr ? opt.labelTr : opt.labelEn}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Motivation / Mandate Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isTr
                    ? 'Ortaklık Niyet Mesajı ve Katkı Özeti *'
                    : 'Partnership Motivation & Expected Contribution *'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isTr
                      ? 'Kurumunuzun bu projeye sağlayacağı katkıyı, katılımcı veya ev sahipliği kapasitenizi ve mandat/PIF sürecine hazır olduğunuzu belirtin...'
                      : 'Describe your institutional expertise, participant/hosting capacity, and readiness for mandate signing...'
                  }
                  className="w-full px-3 py-2 text-sm text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Optional PIF Extra Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isTr ? 'PIF İrtibat Kişisi' : 'PIF Contact Person'}
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isTr ? 'Kurumsal E-posta' : 'Institutional Email'}
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isTr ? 'Erasmus+ Deneyimi (Yıl)' : 'Erasmus+ Experience (Years)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isTr
                      ? 'PIF Uzmanlık / Önceki Proje Özeti (İsteğe Bağlı)'
                      : 'PIF Expertise / Previous Projects Summary (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={expertiseSummary}
                    onChange={(e) => setExpertiseSummary(e.target.value)}
                    placeholder={
                      isTr
                        ? 'Örn. Mesleki staj koordinasyonu, yaygın eğitim atölyeleri, dijital yeterlilikler'
                        : 'e.g. VET internship placement, non-formal workshops, digital inclusion'
                    }
                    className="w-full px-3 py-1.5 text-xs text-slate-800 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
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
                        ? 'Ortaklık Başvurusunu Gönder'
                        : 'Submit Partnership Request'}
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
