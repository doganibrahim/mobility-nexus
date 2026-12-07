'use client';

import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import type {
  DossierDocument,
  Ka131OlaTraineeshipPayload,
  LearningAgreementPayload,
  MobilityDossier,
  SectorCode,
} from '@mobility-nexus/types';
import {
  buildKa131OlaTemplatePayload,
  KA131_STUDY_CYCLES,
} from '@/lib/ka131-hed-helpers';
import {
  Building2,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';

interface LearningAgreementExportModalProps {
  document: DossierDocument;
  dossier: MobilityDossier;
  sectorCode?: SectorCode;
  olaOverrides?: Partial<Ka131OlaTraineeshipPayload>;
  onClose: () => void;
  onExportPdf?: () => void;
}

export function LearningAgreementExportModal({
  document,
  dossier,
  sectorCode,
  olaOverrides,
  onClose,
  onExportPdf,
}: LearningAgreementExportModalProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';
  const payload = (document.documentPayload || {}) as Partial<LearningAgreementPayload>;

  const inferredSector: SectorCode =
    sectorCode ||
    (String(dossier.mobilityCode || '').toUpperCase().includes('KA131') ||
    String(dossier.mobilityCode || '').toUpperCase().includes('HED')
      ? 'HED'
      : 'VET');

  const [activeTemplate, setActiveTemplate] = useState<'VET' | 'HED'>(
    inferredSector === 'HED' ? 'HED' : 'VET',
  );

  const isHedOla = activeTemplate === 'HED';
  const ola = buildKa131OlaTemplatePayload(dossier, payload, olaOverrides);
  const studyCycleMeta = KA131_STUDY_CYCLES.find((c) => c.code === ola.studyCycle);

  const handlePrint = () => {
    if (onExportPdf) {
      onExportPdf();
    }
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 print:border-none print:shadow-none print:max-w-none print:max-h-none">
        {/* Top Control Header (Hidden in Print) */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xl">🇪🇺</span>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>
                  {isHedOla
                    ? 'Online Learning Agreement for Traineeships (OLA — KA131-HED)'
                    : 'European Commission Official VET Template'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600/50 text-blue-200 border border-blue-400/30">
                  {isHedOla ? 'OLA-HED-2026' : document.templateVersion}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                {dossier.mobilityCode} • {dossier.schoolName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Template Switcher (VET vs HED OLA) */}
            <div className="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setActiveTemplate('VET')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  !isHedOla ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                VET LA
              </button>
              <button
                type="button"
                onClick={() => setActiveTemplate('HED')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  isHedOla ? 'bg-purple-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                HED OLA (KA131)
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isTr ? 'Yazdır / PDF İhraç Et' : 'Print / Export PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={isTr ? 'Kapat' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Document Sheet */}
        {isHedOla ? (
          <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-900 font-sans print:p-0 print:overflow-visible">
            {/* OLA Header */}
            <div className="border-b-2 border-slate-900 pb-5 text-center">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-left">
                  <span className="text-4xl">🇪🇺</span>
                  <div>
                    <div className="text-[11px] font-extrabold tracking-widest uppercase text-purple-900">
                      Erasmus+ Higher Education (KA131-HED)
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold">
                      European Student Card Initiative • Digital OLA Standard
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs font-mono font-bold text-slate-700">
                  <div>Action: KA131-HED</div>
                  <div className="text-slate-400 text-[10px]">Template: OLA-SMP-2026</div>
                </div>
              </div>

              <h1 className="text-lg sm:text-xl font-black text-slate-950 uppercase tracking-tight mt-3">
                Online Learning Agreement for Traineeships (OLA)
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                {isTr
                  ? 'Yükseköğretim Staj Hareketliliği Çevrimiçi Öğrenme Anlaşması (Before / During / After the Mobility)'
                  : 'Higher Education Student Mobility for Traineeships — Before / During / After the Mobility'}
              </p>
            </div>

            {/* Trainee & Study Cycle Summary */}
            <div className="border border-purple-200 rounded-lg p-4 bg-purple-50/40 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">{isTr ? 'Stajyer Öğrenci:' : 'Trainee:'}</span>
                <strong className="text-slate-900">{ola.traineeName || '-'}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">{isTr ? 'Öğrenim Kademesi:' : 'Study Cycle:'}</span>
                <strong className="text-purple-900">
                  {studyCycleMeta
                    ? isTr
                      ? studyCycleMeta.labelTr
                      : studyCycleMeta.labelEn
                    : ola.studyCycle}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block">{isTr ? 'ISCED-F Alan Kodu:' : 'ISCED-F Field:'}</span>
                <strong className="font-mono text-slate-900">{ola.iscedFCode || '-'}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">{isTr ? 'E-posta:' : 'Email:'}</span>
                <strong className="text-slate-800">{ola.traineeEmail || '-'}</strong>
              </div>
            </div>

            {/* Sending HEI & Receiving Enterprise */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50 space-y-1 text-xs">
                <div className="text-[11px] font-bold text-purple-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>The Sending Higher Education Institution</span>
                </div>
                <div>
                  <strong>{isTr ? 'Üniversite:' : 'Institution:'}</strong> {ola.sendingHei.name || '-'}
                </div>
                <div>
                  <strong>Erasmus Code:</strong>{' '}
                  <span className="font-mono font-bold text-purple-900">
                    {ola.sendingHei.erasmusCode || '-'}
                  </span>
                </div>
                <div>
                  <strong>ECHE Charter:</strong>{' '}
                  <span className="font-mono font-bold text-slate-800">
                    {ola.sendingHei.echeCode || '-'}
                  </span>
                </div>
                <div>
                  <strong>{isTr ? 'Koordinatör:' : 'Coordinator:'}</strong>{' '}
                  {ola.sendingHei.coordinatorName || '-'} ({ola.sendingHei.coordinatorEmail || '-'})
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50 space-y-1 text-xs">
                <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>The Receiving Organisation / Enterprise</span>
                </div>
                <div>
                  <strong>{isTr ? 'İşletme:' : 'Enterprise:'}</strong> {ola.receivingEnterprise.name || '-'}
                </div>
                <div>
                  <strong>{isTr ? 'Ülke / Şehir:' : 'Country / City:'}</strong>{' '}
                  {ola.receivingEnterprise.countryCode || '-'}{' '}
                  {ola.receivingEnterprise.city ? `(${ola.receivingEnterprise.city})` : ''}
                </div>
                <div>
                  <strong>{isTr ? 'Mentor & Unvan:' : 'Supervisor & Title:'}</strong>{' '}
                  {ola.receivingEnterprise.mentorName || '-'}{' '}
                  {ola.receivingEnterprise.mentorTitle ? `(${ola.receivingEnterprise.mentorTitle})` : ''}
                </div>
                <div>
                  <strong>{isTr ? 'Mentor E-posta:' : 'Supervisor Email:'}</strong>{' '}
                  {ola.receivingEnterprise.mentorEmail || '-'}
                </div>
              </div>
            </div>

            {/* SECTION 1: BEFORE THE MOBILITY */}
            <div className="border-2 border-slate-300 rounded-lg p-4 bg-white space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="text-xs font-black text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-blue-700" />
                  <span>Section 1: Before the Mobility (Hareketlilik Öncesi)</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  {ola.beforeMobility.plannedStartDate || '-'} → {ola.beforeMobility.plannedEndDate || '-'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">{isTr ? 'Haftalık Saat:' : 'Weekly Hours:'}</span>
                  <strong>{ola.beforeMobility.workingHoursPerWeek} {isTr ? 'saat/hafta' : 'hrs/week'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isTr ? 'Çalışma Dili Düzeyi:' : 'Language Level:'}</span>
                  <strong>CEFR {ola.beforeMobility.languageCompetenceLevel}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isTr ? 'AKTS (ECTS) Kredisi:' : 'ECTS Credits:'}</span>
                  <strong>{ola.beforeMobility.ectsCredits ?? '-'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isTr ? 'İşletme Desteği:' : 'Enterprise Stipend:'}</span>
                  <strong>
                    {ola.beforeMobility.financialSupportEur
                      ? `${ola.beforeMobility.financialSupportEur} EUR/ay`
                      : isTr
                        ? 'Belirtilmedi'
                        : 'Not specified'}
                  </strong>
                </div>
              </div>

              <div className="text-xs space-y-2">
                <div>
                  <strong className="text-slate-800 block">
                    {isTr ? 'Detaylı Staj Programı:' : 'Detailed Programme of the Traineeship:'}
                  </strong>
                  <p className="text-slate-700 m-0 mt-0.5 leading-relaxed">
                    {ola.beforeMobility.detailedProgramme || '-'}
                  </p>
                </div>

                <div>
                  <strong className="text-slate-800 block">
                    {isTr
                      ? 'Hedeflenen Bilgi, Beceri ve Yetkinlikler (ESCO):'
                      : 'Knowledge, Skills & Competences to Be Acquired (ESCO):'}
                  </strong>
                  {ola.beforeMobility.knowledgeSkillsCompetences.length > 0 ? (
                    <ul className="list-disc pl-5 mt-1 space-y-0.5 text-slate-700">
                      {ola.beforeMobility.knowledgeSkillsCompetences.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-slate-500">-</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                    <strong className="block text-slate-800 mb-0.5">
                      {isTr ? 'İzleme Planı (Monitoring Plan):' : 'Monitoring Plan:'}
                    </strong>
                    <span className="text-slate-600">{ola.beforeMobility.monitoringPlan || '-'}</span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                    <strong className="block text-slate-800 mb-0.5">
                      {isTr ? 'Değerlendirme Planı (Evaluation Plan):' : 'Evaluation Plan:'}
                    </strong>
                    <span className="text-slate-600">{ola.beforeMobility.evaluationPlan || '-'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: DURING THE MOBILITY */}
            <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/40 space-y-2 text-xs">
              <div className="text-xs font-black text-amber-900 uppercase tracking-wider">
                Section 2: During the Mobility (Hareketlilik Sırasındaki İstisnai Değişiklikler)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">
                    {isTr ? 'Program / Görev Revizyon Özeti:' : 'Exceptional Changes to the Traineeship:'}
                  </span>
                  <strong className="text-slate-800">
                    {ola.duringMobility.exceptionalChangesSummary ||
                      (isTr
                        ? 'Hareketlilik süresince değişiklik gerekirse üç taraflı OLA dijital onayı ile kaydedilir.'
                        : 'Any exceptional modifications require three-party digital OLA approval.')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">
                    {isTr ? 'Revize Bitiş Tarihi:' : 'Revised End Date:'}
                  </span>
                  <strong className="font-mono text-slate-800">
                    {ola.duringMobility.revisedEndDate || '-'}
                  </strong>
                </div>
              </div>
            </div>

            {/* SECTION 3: AFTER THE MOBILITY */}
            <div className="border border-slate-300 rounded-lg p-4 bg-emerald-50/30 space-y-2 text-xs">
              <div className="text-xs font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Section 3: After the Mobility — Traineeship Certificate (Hareketlilik Sonrası)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-slate-500 block">
                    {isTr ? 'Gerçekleşen Tarihler:' : 'Actual Mobility Dates:'}
                  </span>
                  <strong className="font-mono text-slate-800">
                    {ola.afterMobility.actualStartDate || '-'} → {ola.afterMobility.actualEndDate || '-'}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">
                    {isTr ? 'Ev Sahibi İşletme Değerlendirme Özeti:' : 'Receiving Organisation Evaluation:'}
                  </span>
                  <strong className="text-slate-800">
                    {ola.afterMobility.evaluationSummary ||
                      (isTr
                        ? 'Staj bitiminde işletme mentoru tarafından değerlendirme ve kazanım onayı doldurulur.'
                        : 'Completed and signed by the receiving supervisor upon traineeship completion.')}
                  </strong>
                </div>
              </div>
            </div>

            {/* Three-Party Digital Commitment Block */}
            <div className="border border-slate-300 rounded-lg p-4 pt-5">
              <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-4 text-center flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                <span>Commitment of the Three Parties (OLA Digital Approval)</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center text-xs">
                <div className="border-t border-slate-300 pt-2">
                  <div className="font-bold text-slate-900">{ola.traineeName || (isTr ? 'Stajyer Öğrenci' : 'Trainee')}</div>
                  <div className="text-[10px] text-slate-500">Trainee Signature</div>
                  <div className="mt-7 text-[11px] font-mono text-slate-400">{isTr ? 'İmza & Tarih' : 'Signature & Date'}</div>
                </div>
                <div className="border-t border-slate-300 pt-2">
                  <div className="font-bold text-slate-900">{ola.sendingHei.coordinatorName || '-'}</div>
                  <div className="text-[10px] text-slate-500">Responsible Person at Sending HEI</div>
                  <div className="mt-7 text-[11px] font-mono text-slate-400">{isTr ? 'ECHE Onayı & Tarih' : 'HEI Stamp & Date'}</div>
                </div>
                <div className="border-t border-slate-300 pt-2">
                  <div className="font-bold text-slate-900">{ola.receivingEnterprise.mentorName || '-'}</div>
                  <div className="text-[10px] text-slate-500">Supervisor at Receiving Enterprise</div>
                  <div className="mt-7 text-[11px] font-mono text-slate-400">{isTr ? 'İşletme Onayı & Tarih' : 'Supervisor Sign-off'}</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-900 font-sans print:p-0 print:overflow-visible">
            {/* EC Official Header */}
            <div className="border-b-2 border-slate-900 pb-5 text-center relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-left">
                  <span className="text-4xl">🇪🇺</span>
                  <div>
                    <div className="text-[11px] font-extrabold tracking-widest uppercase text-blue-900">
                      Erasmus+ Programme
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold">
                      European Commission • Directorate-General for Education
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs font-mono font-bold text-slate-700">
                  <div>Project: {dossier.mobilityCode}</div>
                  <div className="text-slate-400 text-[10px]">Doc: EC-LA-VET-2026</div>
                </div>
              </div>

              <h1 className="text-lg sm:text-xl font-black text-slate-950 uppercase tracking-tight mt-3">
                Learning Agreement for Vocational Education and Training (VET)
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                {isTr
                  ? 'Mesleki Eğitim ve Öğretim Katılımcıları İçin Resmi Öğrenme Sözleşmesi'
                  : 'Official Learning Agreement for VET Learners & Apprentices'}
              </p>
            </div>

            {/* Section 1: Institutional Partners Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50">
                <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>The Sending Institution ({isTr ? 'Gönderen Kurum' : 'Sending Partner'})</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div>
                    <strong className="text-slate-800">{isTr ? 'Kurum Adı:' : 'Institution Name:'}</strong>{' '}
                    {payload.sendingInstitution?.name || dossier.schoolName}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'Kurum OID:' : 'Institution OID:'}</strong>{' '}
                    <span className="font-mono text-blue-900 font-bold">
                      {payload.sendingInstitution?.oid || dossier.schoolOid || '-'}
                    </span>
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'Şehir / Ülke:' : 'City / Country:'}</strong>{' '}
                    {payload.sendingInstitution?.city || '-'}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'İletişim Sorumlusu:' : 'Contact Person:'}</strong>{' '}
                    {payload.sendingInstitution?.contactPerson || '-'}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'E-posta:' : 'Email:'}</strong>{' '}
                    {payload.sendingInstitution?.contactEmail || '-'}
                  </div>
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50">
                <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>The Receiving Organisation ({isTr ? 'Ev Sahibi İşletme' : 'Host Enterprise'})</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div>
                    <strong className="text-slate-800">{isTr ? 'İşletme Adı:' : 'Organisation Name:'}</strong>{' '}
                    {payload.hostOrganisation?.name || dossier.hostName}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'Hedef Ülke / Şehir:' : 'Target Country / City:'}</strong>{' '}
                    {dossier.hostCountry} {dossier.hostCity ? `(${dossier.hostCity})` : ''}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'İşyeri Adresi:' : 'Premises Address:'}</strong>{' '}
                    {payload.hostOrganisation?.address || '-'}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'Teknik Mentor:' : 'Technical Mentor:'}</strong>{' '}
                    {payload.hostOrganisation?.mentorName || '-'}{' '}
                    {payload.hostOrganisation?.mentorRole ? `(${payload.hostOrganisation.mentorRole})` : ''}
                  </div>
                  <div>
                    <strong className="text-slate-800">{isTr ? 'Mentor E-posta:' : 'Mentor Email:'}</strong>{' '}
                    {payload.hostOrganisation?.mentorEmail || dossier.hostContactEmail || '-'}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Mobility Programme Details */}
            <div className="border border-slate-300 rounded-lg p-4 bg-white">
              <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-2">
                Mobility Programme Details ({isTr ? 'Hareketlilik Programı Ayrıntıları' : 'Internship Specifications'})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">{isTr ? 'Mesleki Alan & ISCED:' : 'VET Field & ISCED:'}</span>
                  <strong className="text-slate-900">
                    {dossier.vetFieldName} ({dossier.iscedCode})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isTr ? 'Tarih Aralığı:' : 'Dates:'}</span>
                  <strong className="text-slate-900 font-mono">
                    {dossier.startDate} → {dossier.endDate}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isTr ? 'Süre & Haftalık Saat:' : 'Duration & Weekly Hours:'}</span>
                  <strong className="text-slate-900">
                    {dossier.durationDays} {isTr ? 'Gün • 35 Saat/Hafta' : 'Days • 35 Hours/Week'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isTr ? 'Öğrenci Kontenjanı:' : 'Learner Capacity:'}</span>
                  <strong className="text-blue-900 font-bold">
                    {dossier.participantCount} {isTr ? 'Katılımcı' : 'Participants'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Section 3: Learning Outcomes Mapped to ESCO */}
            <div className="border border-slate-300 rounded-lg p-4 bg-white space-y-3">
              <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider flex items-center justify-between">
                <span>Detailed Learning Outcomes & ESCO Skills Matrix</span>
                <span className="text-[10px] text-slate-500 font-normal font-mono">
                  ECVET / ESCO Alignment
                </span>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-800 mb-1">
                  A. Knowledge (Kuramsal ve Teknik Bilgi):
                </div>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 leading-relaxed">
                  {(payload.learningOutcomes?.knowledge || []).length > 0 ? (
                    (payload.learningOutcomes?.knowledge || []).map((k, idx) => <li key={idx}>{k}</li>)
                  ) : (
                    <li>{isTr ? 'Dosya taslağından öğrenme çıktıları eklenecektir.' : 'Learning outcomes populated from mobility dossier.'}</li>
                  )}
                </ul>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-800 mb-1">
                  B. Skills (Uygulamalı Beceriler):
                </div>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 leading-relaxed">
                  {(payload.learningOutcomes?.skills || []).length > 0 ? (
                    (payload.learningOutcomes?.skills || []).map((s, idx) => <li key={idx}>{s}</li>)
                  ) : (
                    <li>{isTr ? 'ESCO uygulamalı beceri listesi.' : 'Applied ESCO skill outcomes.'}</li>
                  )}
                </ul>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-800 mb-1">
                  C. Competencies & Responsibility (Özerklik ve Yetkinlikler):
                </div>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 leading-relaxed">
                  {(payload.learningOutcomes?.competencies || []).length > 0 ? (
                    (payload.learningOutcomes?.competencies || []).map((c, idx) => <li key={idx}>{c}</li>)
                  ) : (
                    <li>{isTr ? 'Çok kültürlü çalışma ortamında yetkinlik ve sorumluluk.' : 'Multicultural teamwork and autonomy.'}</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Section 4: Monitoring and Assessment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border border-slate-300 rounded-lg p-4 bg-slate-50/40">
              <div>
                <strong className="block text-slate-800 mb-1">
                  {isTr ? 'İzleme ve Rehberlik Planı:' : 'Monitoring and Mentoring Plan:'}
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  {payload.monitoringPlan || '-'}
                </p>
              </div>
              <div>
                <strong className="block text-slate-800 mb-1">
                  {isTr ? 'Değerlendirme ve Tanınma Kriteri:' : 'Assessment and Recognition Criteria:'}
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  {payload.assessmentCriteria || '-'}
                </p>
              </div>
            </div>

            {/* Section 5: Official Signatures */}
            <div className="border border-slate-300 rounded-lg p-4 pt-5">
              <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-4 text-center">
                Commitment of the Parties (Tarafların Resmi İmzaları ve Onayı)
              </div>

              <div className="grid grid-cols-3 gap-4 text-center text-xs">
                <div className="border-t border-slate-300 pt-2">
                  <div className="font-bold text-slate-900">
                    {payload.studentName || (isTr ? 'Katılımcı Öğrenci' : 'Participant Learner')}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    The Learner ({isTr ? 'Katılımcı' : 'Participant'})
                  </div>
                  <div className="mt-8 text-[11px] font-mono text-slate-400">
                    {isTr ? 'İmza & Tarih' : 'Signature & Date'}
                  </div>
                </div>

                <div className="border-t border-slate-300 pt-2">
                  <div className="font-bold text-slate-900">
                    {payload.sendingInstitution?.contactPerson || '-'}
                  </div>
                  <div className="text-[10px] text-slate-500">Sending Institution Coordinator</div>
                  <div className="mt-8 text-[11px] font-mono text-slate-400">
                    {isTr ? 'Resmi Mühür & İmza' : 'Official Seal & Signature'}
                  </div>
                </div>

                <div className="border-t border-slate-300 pt-2">
                  <div className="font-bold text-slate-900">
                    {payload.hostOrganisation?.mentorName || '-'}
                  </div>
                  <div className="text-[10px] text-slate-500">Receiving Organisation Mentor</div>
                  <div className="mt-8 text-[11px] font-mono text-slate-400">
                    {isTr ? 'Kurumsal Onay & Kaşe' : 'Corporate Seal & Approval'}
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 text-center border-t border-slate-200 pt-3">
              Generated via CAPPINNO Mobility Nexus • Official European Commission Learning Agreement Template
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
