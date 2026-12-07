'use client';

import React, { useState } from 'react';
import {
  ApplicationDraftContext,
  Ka151YouAccreditationPlan,
  Ka151YouYouthpassPlan,
  YOUTHPASS_KEY_COMPETENCES,
  YOUTH_NON_FORMAL_METHODS,
  YouthpassKeyCompetenceCode,
} from '../../../lib/application-draft-schema';
import { useTranslation } from '../../../lib/i18n';
import YouthpassExportModal from '../../export/YouthpassExportModal';

interface Ka151YouYouthpassSectionProps {
  context: ApplicationDraftContext;
  plan: Ka151YouAccreditationPlan;
  youthpass: Ka151YouYouthpassPlan;
  coordinatorName?: string;
  legalRepresentativeName?: string;
  onChange: (updated: Ka151YouYouthpassPlan) => void;
}

export default function Ka151YouYouthpassSection({
  context,
  plan,
  youthpass,
  coordinatorName,
  legalRepresentativeName,
  onChange,
}: Ka151YouYouthpassSectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';
  const [isExportOpen, setIsExportOpen] = useState(false);

  const enabledCount = youthpass.competences.filter((c) => c.enabled).length;

  const toggleCompetence = (code: YouthpassKeyCompetenceCode) => {
    const nextCompetences = youthpass.competences.map((item) =>
      item.code === code ? { ...item, enabled: !item.enabled } : item,
    );
    onChange({ ...youthpass, competences: nextCompetences });
  };

  const updateCompetenceOutcome = (
    code: YouthpassKeyCompetenceCode,
    field: 'learningOutcomeTr' | 'learningOutcomeEn',
    value: string,
  ) => {
    const nextCompetences = youthpass.competences.map((item) =>
      item.code === code ? { ...item, [field]: value } : item,
    );
    onChange({ ...youthpass, competences: nextCompetences });
  };

  const applySuggestedOutcome = (code: YouthpassKeyCompetenceCode) => {
    const meta = YOUTHPASS_KEY_COMPETENCES.find((c) => c.code === code);
    if (!meta) return;
    const nextCompetences = youthpass.competences.map((item) =>
      item.code === code
        ? {
            ...item,
            enabled: true,
            learningOutcomeTr: meta.exampleOutcomeTr,
            learningOutcomeEn: meta.exampleOutcomeEn,
          }
        : item,
    );
    onChange({ ...youthpass, competences: nextCompetences });
  };

  const toggleMethod = (id: string) => {
    const exists = youthpass.nonFormalMethods.includes(id);
    onChange({
      ...youthpass,
      nonFormalMethods: exists
        ? youthpass.nonFormalMethods.filter((m) => m !== id)
        : [...youthpass.nonFormalMethods, id],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🎓</span>
            <span>
              {isTr
                ? 'Youthpass 8 Anahtar Yetkinlik ve Yaygın Eğitim Modülü'
                : 'Youthpass 8 Key Competences & Non-Formal Education Module'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isTr
              ? 'Gençlik hareketliliğinde kazanılacak 8 AB Anahtar Yetkinliğini, yaygın eğitim yöntemlerini ve yansıtma sürecini tanımlayın.'
              : 'Define targeted EU 8 Key Competences, non-formal education methods, and structured reflection for Youthpass recognition.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
            {enabledCount} / 8 {isTr ? 'Yetkinlik Aktif' : 'Competences Active'}
          </span>
          <button
            type="button"
            onClick={() => setIsExportOpen(true)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span>🖨️</span>
            <span>{isTr ? 'Youthpass Taslağı Önizle / PDF' : 'Preview / Export Youthpass PDF'}</span>
          </button>
        </div>
      </div>

      {/* Template Title */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="yp-template-title" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Youthpass Hazırlık Şablonu Başlığı' : 'Youthpass Preparation Template Title'}
          </label>
          <input
            id="yp-template-title"
            type="text"
            value={youthpass.templateTitle}
            onChange={(e) => onChange({ ...youthpass, templateTitle: e.target.value })}
            placeholder={
              isTr
                ? 'Örn: Yıllık Gençlik Değişimi Youthpass Yetkinlik Çerçevesi'
                : 'e.g. Annual Youth Exchange Youthpass Competence Framework'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50 w-full cursor-pointer">
            <input
              type="checkbox"
              checked={youthpass.enabled}
              onChange={(e) => onChange({ ...youthpass, enabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 accent-blue-700"
            />
            <span className="text-xs font-semibold text-slate-800">
              {isTr
                ? 'Tüm KA151-YOU katılımcılarına Youthpass süreci ve sertifikası sağlanacaktır'
                : 'Youthpass reflection process and certificate will be offered to all KA151-YOU participants'}
            </span>
          </label>
        </div>
      </div>

      {/* 8 Key Competences Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {isTr ? '1. Youthpass 8 Anahtar Yetkinlik Matrisi' : '1. Youthpass 8 Key Competences Matrix'}
          </h3>
          <span className="text-[11px] text-slate-500">
            {isTr
              ? 'Aktif ettiğiniz yetkinlikler için TR/EN öğrenme çıktısı yazabilir veya örnek şablonu uygulayabilirsiniz.'
              : 'Write TR/EN learning outcomes for enabled competences or apply a starter template.'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {YOUTHPASS_KEY_COMPETENCES.map((meta) => {
            const current = youthpass.competences.find((c) => c.code === meta.code) || {
              code: meta.code,
              enabled: false,
              learningOutcomeTr: '',
              learningOutcomeEn: '',
            };
            return (
              <div
                key={meta.code}
                className={`p-4 rounded-xl border transition-all space-y-3 ${
                  current.enabled
                    ? 'bg-white border-blue-300 ring-1 ring-blue-500/15 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={current.enabled}
                      onChange={() => toggleCompetence(meta.code)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-700"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {meta.order}. {isTr ? meta.labelTr : meta.labelEn}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {isTr ? meta.descriptionTr : meta.descriptionEn}
                      </div>
                    </div>
                  </label>

                  {current.enabled && (
                    <button
                      type="button"
                      onClick={() => applySuggestedOutcome(meta.code)}
                      className="text-[10px] font-bold px-2 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 shrink-0 cursor-pointer"
                    >
                      {isTr ? 'Örnek Ekle' : 'Insert Starter'}
                    </button>
                  )}
                </div>

                {current.enabled && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div>
                      <label
                        htmlFor={`yp-tr-${meta.code}`}
                        className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5"
                      >
                        {isTr ? 'Öğrenme Çıktısı (Türkçe)' : 'Learning Outcome (Turkish)'}
                      </label>
                      <input
                        id={`yp-tr-${meta.code}`}
                        type="text"
                        value={current.learningOutcomeTr}
                        onChange={(e) =>
                          updateCompetenceOutcome(meta.code, 'learningOutcomeTr', e.target.value)
                        }
                        placeholder={meta.exampleOutcomeTr}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`yp-en-${meta.code}`}
                        className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5"
                      >
                        {isTr ? 'Öğrenme Çıktısı (İngilizce)' : 'Learning Outcome (English)'}
                      </label>
                      <input
                        id={`yp-en-${meta.code}`}
                        type="text"
                        value={current.learningOutcomeEn}
                        onChange={(e) =>
                          updateCompetenceOutcome(meta.code, 'learningOutcomeEn', e.target.value)
                        }
                        placeholder={meta.exampleOutcomeEn}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Yaygın Eğitim (Non-Formal Education) Yöntemleri */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
            {isTr ? '2. Yaygın Eğitim (Non-Formal Education) Yöntemleri' : '2. Non-Formal Education Methods'}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isTr
              ? 'Faaliyet programında kullanılacak katılımcı ve yaygın öğrenme yöntemlerini seçin.'
              : 'Select participatory and non-formal learning methods embedded in the activity programme.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {YOUTH_NON_FORMAL_METHODS.map((method) => {
            const active = youthpass.nonFormalMethods.includes(method.id);
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => toggleMethod(method.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {isTr ? method.labelTr : method.labelEn}
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="yp-custom-methods" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Diğer / Özel Yaygın Eğitim Yöntemleri' : 'Additional / Custom Non-Formal Methods'}
          </label>
          <input
            id="yp-custom-methods"
            type="text"
            value={youthpass.customNonFormalMethods}
            onChange={(e) => onChange({ ...youthpass, customNonFormalMethods: e.target.value })}
            placeholder={
              isTr
                ? 'Örn: Foto-ses (Photovoice), açık hava liderlik parkuru, gençlik radyo atölyesi...'
                : 'e.g. Photovoice, outdoor leadership trail, youth podcast workshop...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 3. Yansıtma ve Mentorluk Planı */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="yp-reflection-plan" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Günlük / Dönem Sonu Yansıtma Planı' : 'Daily & Final Reflection Plan'}
          </label>
          <textarea
            id="yp-reflection-plan"
            rows={3}
            value={youthpass.reflectionPlan}
            onChange={(e) => onChange({ ...youthpass, reflectionPlan: e.target.value })}
            placeholder={
              isTr
                ? 'Her gün sonunda 30 dakikalık küçük grup yansıtma çemberi ve öğrenme günlüğü...'
                : 'Daily 30-minute small-group reflection circles and structured learning diary...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="yp-mentor-notes" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Mentor / Gençlik Lideri Rehberliği' : 'Mentor & Youth Leader Guidance'}
          </label>
          <textarea
            id="yp-mentor-notes"
            rows={3}
            value={youthpass.mentorSupportNotes}
            onChange={(e) => onChange({ ...youthpass, mentorSupportNotes: e.target.value })}
            placeholder={
              isTr
                ? 'Her ulusal ekip için atanan grup lideri bireysel Youthpass öz değerlendirmesini destekler...'
                : 'Designated group leader supports individual Youthpass self-assessment for each national team...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="yp-peer-assessment" className="block text-xs font-bold text-slate-700 mb-1">
            {isTr ? 'Akran Değerlendirme ve Belgelendirme' : 'Peer Assessment & Certification'}
          </label>
          <textarea
            id="yp-peer-assessment"
            rows={3}
            value={youthpass.peerAssessmentMethod}
            onChange={(e) => onChange({ ...youthpass, peerAssessmentMethod: e.target.value })}
            placeholder={
              isTr
                ? 'Faaliyet bitiminde akran geri bildirimi ve resmi Youthpass portalı üzerinden sertifika teslimi...'
                : 'Peer feedback gallery at activity close and certificate issuance via the official Youthpass portal...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Printable Youthpass Modal */}
      <YouthpassExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        context={context}
        plan={plan}
        youthpass={youthpass}
        coordinatorName={coordinatorName}
        legalRepresentativeName={legalRepresentativeName}
      />
    </div>
  );
}
