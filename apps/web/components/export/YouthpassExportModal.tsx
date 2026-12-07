'use client';

import React, { useEffect } from 'react';
import {
  ApplicationDraftContext,
  Ka151YouAccreditationPlan,
  Ka151YouYouthpassPlan,
  YOUTHPASS_KEY_COMPETENCES,
  YOUTH_NON_FORMAL_METHODS,
} from '../../lib/application-draft-schema';
import { useTranslation } from '../../lib/i18n';

interface YouthpassExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: ApplicationDraftContext;
  plan: Ka151YouAccreditationPlan;
  youthpass: Ka151YouYouthpassPlan;
  coordinatorName?: string;
  legalRepresentativeName?: string;
}

export default function YouthpassExportModal({
  isOpen,
  onClose,
  context,
  plan,
  youthpass,
  coordinatorName,
  legalRepresentativeName,
}: YouthpassExportModalProps) {
  const { locale } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isTr = locale === 'tr';
  const notSpecified = isTr ? 'Belirtilmedi' : 'Not specified';

  const enabledCompetences = youthpass.competences
    .filter((item) => item.enabled)
    .map((item) => {
      const meta = YOUTHPASS_KEY_COMPETENCES.find((c) => c.code === item.code);
      return { item, meta };
    })
    .filter((entry) => Boolean(entry.meta));

  const selectedMethodLabels = youthpass.nonFormalMethods
    .map((id) => {
      const found = YOUTH_NON_FORMAL_METHODS.find((m) => m.id === id);
      return found ? (isTr ? found.labelTr : found.labelEn) : id;
    })
    .filter(Boolean);

  if (youthpass.customNonFormalMethods?.trim()) {
    selectedMethodLabels.push(youthpass.customNonFormalMethods.trim());
  }

  const roleLabel =
    plan.organisationRole === 'BOTH'
      ? isTr
        ? 'Gönderen ve Ev Sahibi Kuruluş'
        : 'Sending & Hosting Organisation'
      : plan.organisationRole === 'HOSTING'
        ? isTr
          ? 'Ev Sahibi Kuruluş (Hosting)'
          : 'Hosting Organisation'
        : isTr
          ? 'Gönderen Kuruluş (Sending)'
          : 'Sending Organisation';

  const totalAgeParticipants =
    (plan.ageGroupDistribution.age13to17 || 0) +
    (plan.ageGroupDistribution.age18to24 || 0) +
    (plan.ageGroupDistribution.age25to30 || 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="youthpass-export-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto print:max-h-none print:shadow-none print:rounded-none">
        {/* Control Bar (Hidden on Print) */}
        <div className="sticky top-0 z-10 bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-3">
            <span className="text-xl" aria-hidden="true">🎓</span>
            <div>
              <h3 id="youthpass-export-modal-title" className="text-sm font-bold m-0">
                {isTr
                  ? 'Youthpass Hazırlık Taslağı (8 Anahtar Yetkinlik)'
                  : 'Youthpass Preparation Dossier (8 Key Competences)'}
              </h3>
              <p className="text-[11px] text-slate-300 m-0">
                {isTr
                  ? 'KA151-YOU akredite gençlik hareketliliği için yazdırılabilir yaygın eğitim belgesi taslağı'
                  : 'Printable non-formal learning recognition template for KA151-YOU accredited youth mobility'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
            >
              🖨️ {isTr ? 'Yazdır / PDF Kaydet' : 'Print / Save PDF'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-bold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
            >
              ✕ {isTr ? 'Kapat' : 'Close'}
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="p-8 sm:p-10 space-y-6 text-slate-900 print:p-6">
          {/* Official Header */}
          <div className="border-b-4 border-blue-800 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-blue-800 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                <span>Erasmus+ Youth • KA151-YOU</span>
                <span>•</span>
                <span>Youthpass Preparation Draft</span>
              </div>
              <h1 className="text-xl font-black text-slate-900 mt-2">
                {youthpass.templateTitle?.trim() ||
                  context.projectTitle?.trim() ||
                  (isTr ? 'Youthpass 8 Anahtar Yetkinlik Hazırlık Belgesi' : 'Youthpass 8 Key Competences Preparation Sheet')}
              </h1>
              <p className="text-xs text-slate-600">
                {isTr
                  ? 'Bu belge, resmi Youthpass sertifikasyonu öncesinde yaygın eğitim öğrenme çıktılarının ve yansıtma süreçlerinin planlanması için üretilen taslaktır.'
                  : 'This document is a preparation template for planning non-formal learning outcomes and reflection processes prior to official Youthpass certification.'}
              </p>
            </div>
            <div className="text-left sm:text-right text-xs text-slate-600 shrink-0">
              <div className="font-bold text-slate-900">
                {isTr ? 'Akreditasyon Kodu' : 'Accreditation Code'}
              </div>
              <div className="font-mono text-xs font-bold text-blue-800">
                {plan.accreditationCode?.trim() || context.accreditationCode?.trim() || notSpecified}
              </div>
              {plan.accreditationValidUntil && (
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {isTr ? 'Geçerlilik:' : 'Valid until:'} {plan.accreditationValidUntil}
                </div>
              )}
            </div>
          </div>

          {/* Organisation & Annual Plan Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
            <div className="space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                {isTr ? 'Akredite Gençlik Kuruluşu' : 'Accredited Youth Organisation'}
              </div>
              <div>
                <strong>{isTr ? 'Kurum Adı:' : 'Organisation:'}</strong>{' '}
                {context.applicantName?.trim() || notSpecified}
              </div>
              <div>
                <strong>OID:</strong>{' '}
                <span className="font-mono">{context.applicantOid?.trim() || notSpecified}</span>
              </div>
              <div>
                <strong>{isTr ? 'Şehir:' : 'City:'}</strong>{' '}
                {context.applicantCity?.trim() || notSpecified}
              </div>
              <div>
                <strong>{isTr ? 'Kuruluş Rolü:' : 'Organisation Role:'}</strong> {roleLabel}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                {isTr ? 'KA151-YOU Faaliyet & Katılımcı Özeti' : 'KA151-YOU Activity & Participant Summary'}
              </div>
              <div>
                <strong>{isTr ? 'Gençlik Değişimi:' : 'Youth Exchanges:'}</strong>{' '}
                {plan.activityDistribution.youthExchangesCount} ({plan.activityDistribution.youthExchangesParticipants}{' '}
                {isTr ? 'katılımcı' : 'participants'})
              </div>
              <div>
                <strong>{isTr ? 'Gençlik Çalışanı Hareketliliği:' : 'Youth Worker Mobility:'}</strong>{' '}
                {plan.activityDistribution.youthWorkerMobilitiesCount} ({plan.activityDistribution.youthWorkerParticipants}{' '}
                {isTr ? 'katılımcı' : 'participants'})
              </div>
              <div>
                <strong>{isTr ? '13–30 Yaş Dağılımı:' : '13–30 Age Breakdown:'}</strong>{' '}
                13–17: {plan.ageGroupDistribution.age13to17} | 18–24: {plan.ageGroupDistribution.age18to24} | 25–30:{' '}
                {plan.ageGroupDistribution.age25to30} ({isTr ? 'Toplam' : 'Total'}: {totalAgeParticipants})
              </div>
              <div>
                <strong>{isTr ? 'İmkanı Kısıtlı Gençler:' : 'Fewer Opportunities:'}</strong>{' '}
                {plan.fewerOpportunitiesCount} ({plan.fewerOpportunitiesPercentage}%) | APV:{' '}
                {plan.activityDistribution.apvCount} ({plan.apvDays} {isTr ? 'gün' : 'days'})
              </div>
            </div>
          </div>

          {/* 8 Key Competences Table */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-200 pb-1.5">
              {isTr
                ? `1. Hedeflenen Youthpass Anahtar Yetkinlikleri (${enabledCompetences.length} / 8)`
                : `1. Targeted Youthpass Key Competences (${enabledCompetences.length} / 8)`}
            </h2>

            {enabledCompetences.length === 0 ? (
              <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900">
                {isTr
                  ? 'Henüz aktif bir Youthpass yetkinliği seçilmedi.'
                  : 'No active Youthpass competences selected yet.'}
              </div>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="border border-slate-300 px-3 py-2 text-left w-1/3">
                      {isTr ? 'Anahtar Yetkinlik' : 'Key Competence'}
                    </th>
                    <th className="border border-slate-300 px-3 py-2 text-left">
                      {isTr ? 'Planlanan Öğrenme Çıktısı (TR / EN)' : 'Planned Learning Outcomes (TR / EN)'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {enabledCompetences.map(({ item, meta }) => (
                    <tr key={item.code} className="align-top">
                      <td className="border border-slate-300 px-3 py-2.5">
                        <div className="font-bold text-slate-900">
                          {meta!.order}. {isTr ? meta!.labelTr : meta!.labelEn}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {isTr ? meta!.labelEn : meta!.labelTr}
                        </div>
                      </td>
                      <td className="border border-slate-300 px-3 py-2.5 space-y-1">
                        <div>
                          <span className="font-semibold text-slate-600">TR: </span>
                          <span>{item.learningOutcomeTr?.trim() || notSpecified}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-600">EN: </span>
                          <span>{item.learningOutcomeEn?.trim() || notSpecified}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Non-Formal Methods & Reflection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                {isTr ? '2. Yaygın Eğitim (Non-Formal) Yöntemleri' : '2. Non-Formal Education Methods'}
              </h2>
              {selectedMethodLabels.length > 0 ? (
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {selectedMethodLabels.map((label, idx) => (
                    <li key={idx}>{label}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">{notSpecified}</p>
              )}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                {isTr ? '3. Yansıtma, Mentorluk ve Öz Değerlendirme' : '3. Reflection, Mentoring & Self-Assessment'}
              </h2>
              <div>
                <strong>{isTr ? 'Yansıtma Planı:' : 'Reflection Plan:'}</strong>{' '}
                <span className="text-slate-700">{youthpass.reflectionPlan?.trim() || notSpecified}</span>
              </div>
              <div>
                <strong>{isTr ? 'Mentor / Gençlik Lideri Desteği:' : 'Mentor / Youth Leader Support:'}</strong>{' '}
                <span className="text-slate-700">{youthpass.mentorSupportNotes?.trim() || notSpecified}</span>
              </div>
              <div>
                <strong>{isTr ? 'Akran Değerlendirme Yöntemi:' : 'Peer Assessment Method:'}</strong>{' '}
                <span className="text-slate-700">{youthpass.peerAssessmentMethod?.trim() || notSpecified}</span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-200 text-xs">
            <div>
              <div className="font-bold text-slate-700">
                {isTr ? 'Yasal Temsilci / Kuruluş Yetkilisi' : 'Legal Representative'}
              </div>
              <div className="text-slate-600 mt-1">
                {legalRepresentativeName?.trim() || '____________________________'}
              </div>
              <div className="text-[11px] text-slate-400 mt-4">
                {isTr ? 'Tarih ve İmza: ____________________' : 'Date & Signature: ____________________'}
              </div>
            </div>
            <div>
              <div className="font-bold text-slate-700">
                {isTr ? 'Gençlik Lideri / Youthpass Koordinatörü' : 'Youth Leader / Youthpass Coordinator'}
              </div>
              <div className="text-slate-600 mt-1">
                {coordinatorName?.trim() || '____________________________'}
              </div>
              <div className="text-[11px] text-slate-400 mt-4">
                {isTr ? 'Tarih ve İmza: ____________________' : 'Date & Signature: ____________________'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
