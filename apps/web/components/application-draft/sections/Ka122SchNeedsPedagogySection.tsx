'use client';

import React from 'react';
import {
  ApplicationDraftNeedItem,
  ApplicationDraftObjectiveItem,
  Ka122SchPedagogicalPlan,
  OFFICIAL_SCH_ACTIVITIES,
  SCH_NEEDS_ANALYSIS_CHECKLIST,
  SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST,
  SCH_PRIORITY_TOPIC_OPTIONS,
  SCH_PRIORITY_TOPIC_OPTIONS_EN,
} from '../../../lib/application-draft-schema';
import { useTranslation } from '../../../lib/i18n';

interface Ka122SchNeedsPedagogySectionProps {
  plan: Ka122SchPedagogicalPlan;
  needs: ApplicationDraftNeedItem[];
  objectives: ApplicationDraftObjectiveItem[];
  priorityTopics: string[];
  onChangePlan: (updated: Partial<Ka122SchPedagogicalPlan>) => void;
  onChangeNeeds: (needs: ApplicationDraftNeedItem[]) => void;
  onChangeObjectives: (objectives: ApplicationDraftObjectiveItem[]) => void;
  onChangePriorityTopics: (topics: string[]) => void;
}

export default function Ka122SchNeedsPedagogySection({
  plan,
  needs,
  objectives,
  priorityTopics,
  onChangePlan,
  onChangeNeeds,
  onChangeObjectives,
  onChangePriorityTopics,
}: Ka122SchNeedsPedagogySectionProps) {
  const { locale } = useTranslation();
  const isTr = locale === 'tr';

  const togglePriorityTopic = (topic: string) => {
    if (priorityTopics.includes(topic)) {
      onChangePriorityTopics(priorityTopics.filter((t) => t !== topic));
      return;
    }
    if (priorityTopics.length >= 3) return;
    onChangePriorityTopics([...priorityTopics, topic]);
  };

  const toggleChecklistNeed = (id: string) => {
    const exists = plan.selectedNeeds.includes(id);
    const nextIds = exists
      ? plan.selectedNeeds.filter((item) => item !== id)
      : [...plan.selectedNeeds, id];
    onChangePlan({ selectedNeeds: nextIds });
  };

  const toggleChecklistObjective = (id: string) => {
    const exists = plan.selectedObjectives.includes(id);
    const nextIds = exists
      ? plan.selectedObjectives.filter((item) => item !== id)
      : [...plan.selectedObjectives, id];
    onChangePlan({ selectedObjectives: nextIds });
  };

  const applyChecklistToDraftFields = () => {
    const chosenNeeds = SCH_NEEDS_ANALYSIS_CHECKLIST.filter((n) =>
      plan.selectedNeeds.includes(n.id),
    ).slice(0, 3);
    if (chosenNeeds.length > 0) {
      onChangeNeeds(
        chosenNeeds.map((item) => ({
          id: item.id,
          title: isTr ? item.labelTr : item.labelEn,
          evidence: isTr ? item.descriptionTr : item.descriptionEn,
          targetGroup: isTr
            ? 'Okul kademesindeki öğretmenler ve hedef öğrenci grupları'
            : 'Teachers and target pupil cohorts in the school',
        })),
      );
    }

    const chosenObjs = SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST.filter((o) =>
      plan.selectedObjectives.includes(o.id),
    ).slice(0, 3);
    if (chosenObjs.length > 0) {
      onChangeObjectives(
        chosenObjs.map((item, idx) => ({
          id: item.id,
          needIdRef: chosenNeeds[idx]?.id || chosenNeeds[0]?.id || 'need-1',
          title: isTr ? item.labelTr : item.labelEn,
          targetIndicator: isTr
            ? 'Zümre ders planı güncellemesi, Europass Belgesi ve katılım oranı'
            : 'Updated departmental lesson plans, Europass Mobility & participation rate',
          measurementTool: isTr
            ? 'Ön/son değerlendirme, sınıf gözlem rubriği ve eTwinning çıktıları'
            : 'Pre/post assessment, classroom observation rubric & eTwinning outputs',
        })),
      );
    }
  };

  const updateNeed = (idx: number, patch: Partial<ApplicationDraftNeedItem>) => {
    const updated = [...needs];
    updated[idx] = { ...updated[idx], ...patch };
    onChangeNeeds(updated);
  };

  const updateObjective = (idx: number, patch: Partial<ApplicationDraftObjectiveItem>) => {
    const updated = [...objectives];
    updated[idx] = { ...updated[idx], ...patch };
    onChangeObjectives(updated);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>🎯</span>
            <span>
              {isTr
                ? 'Bölüm 3: Okul Eğitimi İhtiyaç Analizi ve Pedagojik Hedefler'
                : 'Section 3: School Education Needs Analysis & Pedagogical Objectives'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTr
              ? 'Müfredat yenileme, yabancı dil/CLIL, kapsayıcılık, erken okul terki önleme ve STEM/dijital kontrol listeleri'
              : 'Checklists for curriculum renewal, foreign languages/CLIL, inclusion, early school leaving prevention & STEM/digital education'}
          </p>
        </div>

        <button
          type="button"
          onClick={applyChecklistToDraftFields}
          disabled={plan.selectedNeeds.length === 0 && plan.selectedObjectives.length === 0}
          className="px-3.5 py-2 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors disabled:opacity-40 cursor-pointer self-start sm:self-auto"
        >
          {isTr
            ? 'Seçili Maddeleri Form Alanlarına Aktar'
            : 'Sync Selected Items to Draft Fields'}
        </button>
      </div>

      {/* 1. Oncelikli Konular */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-800">
            {isTr
              ? 'Okul Eğitimi Öncelikli Konuları (En Fazla 3 Seçim) *'
              : 'School Education Priority Topics (Max 3) *'}
          </label>
          <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            {priorityTopics.length} / 3
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SCH_PRIORITY_TOPIC_OPTIONS.map((topic) => {
            const active = priorityTopics.includes(topic);
            const label = isTr ? topic : SCH_PRIORITY_TOPIC_OPTIONS_EN[topic] || topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => togglePriorityTopic(topic)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Pedagojik Ihtiyac Analizi Kontrol Listesi */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            {isTr ? '1. Okul Pedagojik İhtiyaç Analizi Kontrol Listesi' : '1. School Pedagogical Needs Checklist'}
          </h3>
          <span className="text-xs text-slate-500">
            {plan.selectedNeeds.length} {isTr ? 'seçili' : 'selected'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SCH_NEEDS_ANALYSIS_CHECKLIST.map((item) => {
            const selected = plan.selectedNeeds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChecklistNeed(item.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  selected
                    ? 'bg-blue-50/70 border-blue-600 ring-2 ring-blue-600/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      selected
                        ? 'bg-blue-700 border-blue-700 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900">
                      {isTr ? item.labelTr : item.labelEn}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {isTr ? item.descriptionTr : item.descriptionEn}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Pedagojik Hedefler Kontrol Listesi */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            {isTr ? '2. Pedagojik Proje Hedefleri Kontrol Listesi' : '2. Pedagogical Project Objectives Checklist'}
          </h3>
          <span className="text-xs text-slate-500">
            {plan.selectedObjectives.length} {isTr ? 'seçili' : 'selected'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SCH_PEDAGOGICAL_OBJECTIVES_CHECKLIST.map((item) => {
            const selected = plan.selectedObjectives.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChecklistObjective(item.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  selected
                    ? 'bg-emerald-50/70 border-emerald-600 ring-2 ring-emerald-600/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      selected
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-900">
                      {isTr ? item.labelTr : item.labelEn}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {isTr ? item.descriptionTr : item.descriptionEn}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {item.recommendedActivities.map((actCode) => (
                        <span
                          key={actCode}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                        >
                          {isTr
                            ? OFFICIAL_SCH_ACTIVITIES[actCode].participantRoleTr
                            : OFFICIAL_SCH_ACTIVITIES[actCode].participantRoleEn}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Ozellestirilebilir Ihtiyac & Hedef Alanlari */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
          <h4 className="text-xs font-bold text-slate-900">
            {isTr ? 'Birincil Kurumsal İhtiyaç Tanımı *' : 'Primary School Need Statement *'}
          </h4>
          {needs.slice(0, 1).map((need, idx) => (
            <div key={need.id} className="space-y-2.5">
              <input
                type="text"
                value={need.title}
                onChange={(e) => updateNeed(idx, { title: e.target.value })}
                placeholder={
                  isTr
                    ? 'Örn: Yabancı dil ve CLIL sınıf içi uygulama eksikliği'
                    : 'e.g. Need for practical CLIL and communicative foreign-language methods'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <textarea
                rows={2}
                value={need.evidence}
                onChange={(e) => updateNeed(idx, { evidence: e.target.value })}
                placeholder={
                  isTr
                    ? 'Kanıt / Gerekçe: Okul öz değerlendirme raporu, öğrenci dil sınavı veya devamsızlık verileri'
                    : 'Evidence / Rationale: School self-evaluation report, language diagnostics or attendance logs'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
          <h4 className="text-xs font-bold text-slate-900">
            {isTr ? 'Birincil SMART Proje Hedefi *' : 'Primary SMART Project Objective *'}
          </h4>
          {objectives.slice(0, 1).map((obj, idx) => (
            <div key={obj.id} className="space-y-2.5">
              <input
                type="text"
                value={obj.title}
                onChange={(e) => updateObjective(idx, { title: e.target.value })}
                placeholder={
                  isTr
                    ? 'Örn: Öğretmenlerin CLIL ve STEM yaklaşımlarını derslere entegre etmesi'
                    : 'e.g. Integrating CLIL and STEM active-learning modules into classroom teaching'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <textarea
                rows={2}
                value={obj.targetIndicator}
                onChange={(e) => updateObjective(idx, { targetIndicator: e.target.value })}
                placeholder={
                  isTr
                    ? 'Başarı Göstergesi: Yenilenen ders planı sayısı, katılım belgeleri, öğrenci gelişim ölçümü'
                    : 'Target Indicator: Number of updated lesson plans, certificates, pupil progress tracking'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 5. Mufredat Aktarimi ve ESEP / eTwinning Yayginlastirma */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="sch-curriculum-plan" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr
              ? 'Okul Müfredatına ve Zümre Planlarına Entegrasyon'
              : 'Curriculum & Departmental Integration Plan'}
          </label>
          <textarea
            id="sch-curriculum-plan"
            rows={3}
            value={plan.curriculumIntegrationPlan}
            onChange={(e) => onChangePlan({ curriculumIntegrationPlan: e.target.value })}
            placeholder={
              isTr
                ? 'Öğrenilen pedagojik yöntemlerin zümre öğretmenler kurulu ve ders materyallerine nasıl aktarılacağını yazın...'
                : 'Explain how observed teaching methods and materials will be embedded in school lesson plans...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="sch-dissemination-plan" className="block text-xs font-bold text-slate-800 mb-1">
            {isTr
              ? 'eTwinning, ESEP ve Okul Topluluğu Yaygınlaştırma Planı'
              : 'eTwinning, ESEP & Whole-School Dissemination Plan'}
          </label>
          <textarea
            id="sch-dissemination-plan"
            rows={3}
            value={plan.wholeSchoolDisseminationPlan || ''}
            onChange={(e) => onChangePlan({ wholeSchoolDisseminationPlan: e.target.value })}
            placeholder={
              isTr
                ? 'eTwinning TwinSpace, ESEP paylaşımları, veli bilgilendirme toplantıları ve ErasmusDays etkinlikleri...'
                : 'eTwinning TwinSpace, ESEP sharing, parent-teacher briefings and ErasmusDays activities...'
            }
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>
    </div>
  );
}
