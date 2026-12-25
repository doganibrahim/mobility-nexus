'use client';

import React, { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Bug, CheckCircle2, AlertCircle, X, Send } from 'lucide-react';
import { useTranslation } from '../../lib/i18n';

export interface BugReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type BugSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export default function BugReportModal({ isOpen, onClose }: BugReportModalProps) {
  const { locale } = useTranslation();
  const { user } = useUser();

  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<BugSeverity>('MEDIUM');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [pageUrl, setPageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [trackingId, setTrackingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (typeof window !== 'undefined') {
      setPageUrl(window.location.href);
    }
    const userMail = user?.primaryEmailAddress?.emailAddress;
    if (userMail && !reporterEmail) {
      setReporterEmail(userMail);
    }
  }, [isOpen, user, reporterEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const resetAndClose = () => {
    setTitle('');
    setSeverity('MEDIUM');
    setDescription('');
    setSteps('');
    setErrorMsg(null);
    setTrackingId(null);
    onClose();
  };

  if (!isOpen) return null;

  const isTr = locale === 'tr';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (title.trim().length < 4) {
      setErrorMsg(
        isTr
          ? 'Lütfen en az 4 karakterlik kısa bir başlık yazın.'
          : 'Please enter a short summary of at least 4 characters.',
      );
      return;
    }

    if (description.trim().length < 10) {
      setErrorMsg(
        isTr
          ? 'Lütfen karşılaştığınız sorunu en az 10 karakterle açıklayın.'
          : 'Please describe the issue in at least 10 characters.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const viewport =
        typeof window !== 'undefined'
          ? `${window.innerWidth}x${window.innerHeight}`
          : undefined;

      const res = await fetch('/api/bug-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          severity,
          description: description.trim(),
          steps: steps.trim() || undefined,
          pageUrl: pageUrl || undefined,
          reporterEmail: reporterEmail.trim() || undefined,
          reporterName: user?.fullName || undefined,
          viewport,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(
          data.error ||
            (isTr
              ? 'Hata bildirimi gönderilemedi. Lütfen tekrar deneyin.'
              : 'Could not send bug report. Please try again.'),
        );
      }

      setTrackingId(data.trackingId || 'BUG-OK');
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (isTr
            ? 'Bağlantı hatası oluştu. Lütfen tekrar deneyin.'
            : 'Connection error. Please try again.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-report-modal-title"
    >
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
          aria-hidden="true"
          onClick={resetAndClose}
        />

        <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-left">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
                <Bug className="w-4 h-4" />
              </div>
              <div>
                <h3
                  id="bug-report-modal-title"
                  className="text-sm sm:text-base font-bold text-slate-900"
                >
                  {isTr ? 'Hata Bildir' : 'Report a Bug'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {isTr
                    ? 'Teknik ekibe doğrudan e-posta olarak iletilir.'
                    : 'Sent directly to our technical team via email.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              aria-label={isTr ? 'Kapat' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {trackingId ? (
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900">
                  {isTr ? 'Hata Bildiriminiz Alındı' : 'Bug Report Received'}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isTr
                    ? 'Geri bildiriminiz teknik ekibe e-posta ile iletildi. Desteğiniz için teşekkür ederiz.'
                    : 'Your report has been emailed to our technical team. Thank you for helping us improve.'}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700">
                <span>Ref:</span>
                <span>#{trackingId}</span>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {isTr ? 'Tamam' : 'Done'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Honeypot hidden field */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isTr ? 'Kısa Başlık *' : 'Short Summary *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isTr
                      ? 'Örn: Randevu takvimi mobilde açılmıyor'
                      : 'e.g. Calendar embed does not load on mobile'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTr ? 'Önem Derecesi' : 'Severity'}
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as BugSeverity)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="LOW">{isTr ? 'Düşük (Görsel / Yazım)' : 'Low (Visual / Typo)'}</option>
                    <option value="MEDIUM">{isTr ? 'Orta (Kısmi Sorun)' : 'Medium (Partial Issue)'}</option>
                    <option value="HIGH">{isTr ? 'Yüksek (İşlev Çalışmıyor)' : 'High (Feature Broken)'}</option>
                    <option value="CRITICAL">{isTr ? 'Kritik (Erişim / Veri Hatası)' : 'Critical (Blocker)'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTr ? 'E-posta (İsteğe bağlı)' : 'Email (Optional)'}
                  </label>
                  <input
                    type="email"
                    maxLength={160}
                    value={reporterEmail}
                    onChange={(e) => setReporterEmail(e.target.value)}
                    placeholder={isTr ? 'ornek@kurum.edu.tr' : 'you@organisation.eu'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isTr ? 'Ne oldu? *' : 'What happened? *'}
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={4000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isTr
                      ? 'Karşılaştığınız hatayı ve beklediğiniz davranışı kısaca yazın...'
                      : 'Briefly describe the issue and what you expected to happen...'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isTr ? 'Tekrarlama Adımları (İsteğe bağlı)' : 'Steps to Reproduce (Optional)'}
                </label>
                <textarea
                  rows={2}
                  maxLength={2000}
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  placeholder={
                    isTr
                      ? '1. ... sayfasına girdim  2. ... butonuna bastım'
                      : '1. Went to ...  2. Clicked ...'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-y"
                />
              </div>

              {pageUrl && (
                <div className="text-[11px] text-slate-400 truncate bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5">
                  <span className="font-semibold text-slate-500">
                    {isTr ? 'Sayfa: ' : 'Page: '}
                  </span>
                  <span>{pageUrl}</span>
                </div>
              )}

              <div className="pt-1 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {isTr ? 'Vazgeç' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSubmitting
                      ? isTr
                        ? 'Gönderiliyor...'
                        : 'Sending...'
                      : isTr
                        ? 'Bildirimi Gönder'
                        : 'Submit Report'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
