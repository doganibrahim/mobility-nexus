'use client';

import React from 'react';
import {
  ADU_LOCAL_DISSEMINATION_CHANNELS,
  ADU_NEEDS_ANALYSIS_CHECKLIST,
  ADU_OBJECTIVES_CHECKLIST,
  ADU_PRIORITY_TOPIC_OPTIONS,
  ADU_PRIORITY_TOPIC_OPTIONS_EN,
  ApplicationDraftNeedItem,
  ApplicationDraftObjectiveItem,
  Ka122AduDisseminationCriteria,
  Ka122AduPedagogicalPlan,
  OFFICIAL_ADU_ACTIVITIES,
} from '../../../lib/application-draft-schema';
import { useTranslation } from '../../../lib/i18n';

interface Ka122AduNeedsDisseminationSectionProps {
  plan: Ka122AduPedagogicalPlan;
  dissemination: Ka122AduDisseminationCriteria;
  needs: ApplicationDraftNeedItem[];
  objectives: ApplicationDraftObjectiveItem[];
  priorityTopics: string[];
  onChangePlan: (updated: Partial<Ka122AduPedagogicalPlan>) => void;
  onChangeDissemination: (updated: Partial<Ka122AduDisseminationCriteria>) => void;
  onChangeNeeds: (needs: ApplicationDraftNeedItem[]) => void;
  onChangeObjectives: (objectives: ApplicationDraftObjectiveItem[]) => void;
  onChangePriorityTopics: (topics: string[]) => void;
}

export default function Ka122AduNeedsDisseminationSection({
  plan,
  dissemination,
  needs,
  objectives,
  priorityTopics,
  onChangePlan,
  onChangeDissemination,
  onChangeNeeds,
  onChangeObjectives,
  onChangePriorityTopics,
}: Ka122AduNeedsDisseminationSectionProps) {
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
    onChangePlan({
      selectedNeeds: exists
        ? plan.selectedNeeds.filter((item) => item !== id)
        : [...plan.selectedNeeds, id],
    });
  };

  const toggleChecklistObjective = (id: string) => {
    const exists = plan.selectedObjectives.includes(id);
    onChangePlan({
      selectedObjectives: exists
        ? plan.selectedObjectives.filter((item) => item !== id)
        : [...plan.selectedObjectives, id],
    });
  };

  const toggleDisseminationChannel = (channel: string) => {
    const current = dissemination.localLifelongLearningChannels || [];
    const exists = current.includes(channel);
    onChangeDissemination({
      localLifelongLearningChannels: exists
        ? current.filter((c) => c !== channel)
        : [...current, channel],
    });
  };

  const applyChecklistToDraftFields = () => {
    const chosenNeeds = ADU_NEEDS_ANALYSIS_CHECKLIST.filter((n) =>
      plan.selectedNeeds.includes(n.id),
    ).slice(0, 3);
    if (chosenNeeds.length > 0) {
      onChangeNeeds(
        chosenNeeds.map((item) => ({
          id: item.id,
          title: isTr ? item.labelTr : item.labelEn,
          evidence: isTr ? item.descriptionTr : item.descriptionEn,
          targetGroup: isTr
            ? 'Yetişkin eğitimi eğiticileri ve imkanı kısıtlı / düşük temel becerili öğreniciler'
            : 'Adult educators and fewer-opportunity / low-basic-skills adult learners',
        })),
      );
    }

    const chosenObjs = ADU_OBJECTIVES_CHECKLIST.filter((o) =>
      plan.selectedObjectives.includes(o.id),
    ).slice(0, 3);
    if (chosenObjs.length > 0) {
      onChangeObjectives(
        chosenObjs.map((item, idx) => ({
          id: item.id,
          needIdRef: chosenNeeds[idx]?.id || chosenNeeds[0]?.id || 'need-1',
          title: isTr ? item.labelTr : item.labelEn,
          targetIndicator: isTr
            ? 'Yenilenen yetişkin kurs modülü, Europass belgesi ve yerel katılım sayısı'
            : 'Updated non-formal course modules, Europass recognition & local reach',
          measurementTool: isTr
            ? 'Ön/son beceri ölçümü, katılımcı geri bildirimi ve EPALE yayın kaydı'
            : 'Pre/post competence check, learner feedback & EPALE publication log',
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
                ? 'Bölüm 3: İhtiyaç Analizi, Andragoji Hedefleri ve EPALE Yaygınlaştırma'
                : 'Section 3: Adult Education Needs, Objectives & EPALE Dissemination'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTr
              ? 'Temel beceriler, dijital okuryazarlık, sosyal kapsayıcılık, andragoji ve yerel yaşam boyu öğrenme ağı / EPALE ölçütleri'
              : 'Checklists for basic skills, digital literacy, inclusion, andragogy & local lifelong learning / EPALE dissemination'}
          </p>
        </div>

        <button
          type="button"
          onClick={applyChecklistToDraftFields}
          disabled={plan.selectedNeeds.length === 0 && plan.selectedObjectives.length === 0}
          className="px-3.5 py-2 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white transition-colors disabled:opacity-40 cursor-pointer self-start sm:self-auto"
        >
          {isTr ? 'Seçili Maddeleri Form Alanlarına Aktar' : 'Sync Selected Items to Draft Fields'}
        </button>
      </div>

      {/* 1. Oncelikli Konular */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-800">
            {isTr
              ? 'Yetişkin Eğitimi Öncelikli Konuları (En Fazla 3 Seçim) *'
              : 'Adult Education Priority Topics (Max 3) *'}
          </label>
          <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            {priorityTopics.length} / 3
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ADU_PRIORITY_TOPIC_OPTIONS.map((topic) => {
            const active = priorityTopics.includes(topic);
            const label = isTr ? topic : ADU_PRIORITY_TOPIC_OPTIONS_EN[topic] || topic;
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

      {/* 2. Ihtiyac Analizi Kontrol Listesi */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            {isTr
              ? '1. Yetişkin Eğitimi İhtiyaç Analizi Kontrol Listesi'
              : '1. Adult Education Needs Analysis Checklist'}
          </h3>
          <span className="text-xs text-slate-500">
            {plan.selectedNeeds.length} {isTr ? 'seçili' : 'selected'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ADU_NEEDS_ANALYSIS_CHECKLIST.map((item) => {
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

      {/* 3. Hedefler Kontrol Listesi */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            {isTr
              ? '2. Andragoji ve Yaygın Eğitim Hedefleri Kontrol Listesi'
              : '2. Andragogy & Non-Formal Objectives Checklist'}
          </h3>
          <span className="text-xs text-slate-500">
            {plan.selectedObjectives.length} {isTr ? 'seçili' : 'selected'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ADU_OBJECTIVES_CHECKLIST.map((item) => {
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
                            ? OFFICIAL_ADU_ACTIVITIES[actCode].participantRoleTr
                            : OFFICIAL_ADU_ACTIVITIES[actCode].participantRoleEn}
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

      {/* 4. Birincil Ihtiyac ve SMART Hedef */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
          <h4 className="text-xs font-bold text-slate-900">
            {isTr ? 'Birincil Kurumsal İhtiyaç Tanımı *' : 'Primary Adult Education Need Statement *'}
          </h4>
          {needs.slice(0, 1).map((need, idx) => (
            <div key={need.id} className="space-y-2.5">
              <input
                type="text"
                value={need.title}
                onChange={(e) => updateNeed(idx, { title: e.target.value })}
                placeholder={
                  isTr
                    ? 'Örn: Düşük dijital okuryazarlığa sahip yetişkin öğreniciler için kapsayıcı kurs eksikliği'
                    : 'e.g. Need for inclusive digital literacy modules for low-skilled adult learners'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <textarea
                rows={2}
                value={need.evidence}
                onChange={(e) => updateNeed(idx, { evidence: e.target.value })}
                placeholder={
                  isTr
                    ? 'Kanıt / Gerekçe: Kursiyer başvuru kayıtları, yerel mahalle/STK ihtiyaç taraması ve eğitmen raporu'
                    : 'Evidence / Rationale: Enrolment logs, local community survey and adult trainer assessment'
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
                    ? 'Örn: Yetişkin eğiticilerinin andragoji teknikleriyle kapsayıcı temel beceri atölyeleri açması'
                    : 'e.g. Launching inclusive basic-skills and digital modules led by trained adult educators'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <textarea
                rows={2}
                value={obj.targetIndicator}
                onChange={(e) => updateObjective(idx, { targetIndicator: e.target.value })}
                placeholder={
                  isTr
                    ? 'Başarı Göstergesi: Europass belgesi alan yetişkin sayısı, açılan yerel kurs ve EPALE yayını'
                    : 'Target Indicator: Adult learners completing modules, Europass certificates & EPALE posts'
                }
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 5. Yaygin Egitim Programina Aktarim & EPALE / Yerel Yasam Boyu Ogrenme Paneli */}
      <div className="p-5 rounded-xl border border-teal-200 bg-teal-50/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {isTr
                ? '🌐 Yerel Yaşam Boyu Öğrenme Ağı ve EPALE Yaygınlaştırma Ölçütleri'
                : '🌐 Local Lifelong Learning Networks & EPALE Dissemination Criteria'}
            </h3>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {isTr
                ? 'KA122-ADU değerlendirme puanı için EPALE paylaşımı ve yerel yaşam boyu öğrenme kanallarını tanımlayın.'
                : 'Define EPALE open-resource sharing and local community lifelong learning outreach for KA122-ADU scoring.'}
            </p>
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-teal-300 text-xs font-bold text-teal-900 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={dissemination.epalePublicationPlanned}
              onChange={(e) => onChangeDissemination({ epalePublicationPlanned: e.target.checked })}
              className="rounded border-slate-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
            />
            <span>{isTr ? 'EPALE Platformunda Yayınlanacak' : 'EPALE Publication Planned'}</span>
          </label>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-800">
            {isTr ? 'Yerel Yaşam Boyu Öğrenme Yaygınlaştırma Kanalları *' : 'Local Lifelong Learning Dissemination Channels *'}
          </label>
          <div className="flex flex-wrap gap-2">
            {ADU_LOCAL_DISSEMINATION_CHANNELS.map((channel) => {
              const selected = (dissemination.localLifelongLearningChannels || []).includes(channel);
              return (
                <button
                  key={channel}
                  type="button"
                  onClick={() => toggleDisseminationChannel(channel)}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all cursor-pointer ${
                    selected
                      ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {channel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="adu-transfer-plan" className="block text-xs font-bold text-slate-800 mb-1">
              {isTr
                ? 'Yetişkin Eğitimi / Yaygın Eğitim Programlarına Aktarım Planı'
                : 'Non-Formal Curriculum Transfer Plan'}
            </label>
            <textarea
              id="adu-transfer-plan"
              rows={3}
              value={plan.nonFormalCurriculumTransferPlan}
              onChange={(e) => onChangePlan({ nonFormalCurriculumTransferPlan: e.target.value })}
              placeholder={
                isTr
                  ? 'Avrupa ortak kurumlarında gözlemlenen andragoji yöntemlerinin yerel kurs modüllerine nasıl aktarılacağını yazın...'
                  : 'Explain how observed andragogy methods and materials will be embedded in local adult courses...'
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="adu-community-impact" className="block text-xs font-bold text-slate-800 mb-1">
              {isTr
                ? 'Yerel Topluluk Etkisi ve EPALE Paylaşım Özeti'
                : 'Community Impact & EPALE Sharing Summary'}
            </label>
            <textarea
              id="adu-community-impact"
              rows={3}
              value={dissemination.communityImpactSummary}
              onChange={(e) => onChangeDissemination({ communityImpactSummary: e.target.value })}
              placeholder={
                isTr
                  ? 'Halk eğitimi açık atölyeleri, belediye/STK seminerleri ve EPALE vaka incelemesi planını yazın...'
                  : 'Describe open community workshops, municipal/NGO briefings, and planned EPALE articles...'
              }
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
