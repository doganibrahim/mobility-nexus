'use client';

import React from 'react';
import type {
  PartnerSearchListingStatus,
  PartnerSearchPosterRole,
  SectorCode,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import {
  countActivePartnerSearchFilters,
  DEFAULT_PARTNER_SEARCH_FILTERS,
  getActionsForSector,
  PARTNER_SEARCH_CALL_ROUNDS,
  PARTNER_SEARCH_POSTER_ROLE_META,
  PARTNER_SEARCH_SECTOR_META,
  PARTNER_SEARCH_STATUS_META,
  PARTNER_SEARCH_WORKING_LANGUAGES,
  PartnerSearchUiFilters,
} from '../../lib/partner-search-ui-helpers';
import { Filter, RotateCcw, Search } from 'lucide-react';

interface PartnerSearchFilterSidebarProps {
  filters: PartnerSearchUiFilters;
  onChange: (next: PartnerSearchUiFilters) => void;
  locale: 'tr' | 'en';
}

export function PartnerSearchFilterSidebar({
  filters,
  onChange,
  locale,
}: PartnerSearchFilterSidebarProps) {
  const isTr = locale === 'tr';
  const activeCount = countActivePartnerSearchFilters(filters);
  const availableActions = getActionsForSector(filters.sectorCode);

  const handleSectorChange = (sectorCode: SectorCode | 'ALL') => {
    const nextActions = getActionsForSector(sectorCode);
    const keepAction =
      filters.actionCode === 'ALL' || nextActions.includes(filters.actionCode);
    onChange({
      ...filters,
      sectorCode,
      actionCode: keepAction ? filters.actionCode : 'ALL',
    });
  };

  return (
    <aside
      aria-label={isTr ? 'Proje ortağı filtre paneli' : 'Partner search filters'}
      className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 space-y-5 lg:sticky lg:top-24"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {isTr ? 'Çoklu Filtreleme' : 'Multi-Facet Filters'}
            </h2>
            <p className="text-[11px] text-slate-500">
              {activeCount > 0
                ? isTr
                  ? `${activeCount} aktif filtre`
                  : `${activeCount} active filter${activeCount > 1 ? 's' : ''}`
                : isTr
                  ? 'Tüm sektör ve eylemler'
                  : 'All sectors & actions'}
            </p>
          </div>
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_PARTNER_SEARCH_FILTERS })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isTr ? 'Temizle' : 'Reset'}</span>
          </button>
        )}
      </div>

      {/* 1. Free-text Search */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-search"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'Anahtar Kelime / Kurum Ara' : 'Keyword / Organisation Search'}
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="ps-filter-search"
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder={
              isTr ? 'Başlık, kurum, etiket...' : 'Title, organisation, tag...'
            }
            className="w-full pl-9 pr-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
          />
        </div>
      </div>

      {/* 2. Sector */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-sector"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'Sektör (VET / SCH / ADU / YOU / HED)' : 'Sector (VET / SCH / ADU / YOU / HED)'}
        </label>
        <select
          id="ps-filter-sector"
          value={filters.sectorCode}
          onChange={(e) => handleSectorChange(e.target.value as SectorCode | 'ALL')}
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="ALL">{isTr ? 'Tüm Sektörler' : 'All Sectors'}</option>
          {(Object.keys(PARTNER_SEARCH_SECTOR_META) as SectorCode[]).map((code) => {
            const meta = PARTNER_SEARCH_SECTOR_META[code];
            return (
              <option key={code} value={code}>
                {isTr ? meta.labelTr : meta.labelEn}
              </option>
            );
          })}
        </select>
      </div>

      {/* 3. Action Code */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-action"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'Eylem Türü (KA121..KA220)' : 'Action Type (KA121..KA220)'}
        </label>
        <select
          id="ps-filter-action"
          value={filters.actionCode}
          onChange={(e) => onChange({ ...filters, actionCode: e.target.value })}
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="ALL">{isTr ? 'Tüm Eylem Kodları' : 'All Action Codes'}</option>
          {availableActions.map((action) => (
            <option key={action} value={action}>
              {action}
            </option>
          ))}
        </select>
      </div>

      {/* 4. Poster Role */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-role"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'İlan Sahibinin Rolü' : 'Poster Role'}
        </label>
        <select
          id="ps-filter-role"
          value={filters.posterRole}
          onChange={(e) =>
            onChange({
              ...filters,
              posterRole: e.target.value as PartnerSearchPosterRole | 'ALL',
            })
          }
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="ALL">{isTr ? 'Tüm Roller' : 'All Roles'}</option>
          {(Object.keys(PARTNER_SEARCH_POSTER_ROLE_META) as PartnerSearchPosterRole[]).map(
            (role) => {
              const meta = PARTNER_SEARCH_POSTER_ROLE_META[role];
              return (
                <option key={role} value={role}>
                  {isTr ? meta.labelTr : meta.labelEn}
                </option>
              );
            },
          )}
        </select>
      </div>

      {/* 5. Target Country */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-country"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'Aranan Hedef Ülke' : 'Target Country'}
        </label>
        <select
          id="ps-filter-country"
          value={filters.targetCountry}
          onChange={(e) => onChange({ ...filters, targetCountry: e.target.value })}
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="ALL">{isTr ? 'Tüm Ülkeler' : 'All Countries'}</option>
          {ERASMUS_COUNTRIES.map((country) => (
            <option key={country.code} value={country.code}>
              {country.flagEmoji} {isTr ? country.nameTr : country.nameEn} ({country.code})
            </option>
          ))}
        </select>
      </div>

      {/* 6. Call Round */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-call-round"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'Çağrı Dönemi' : 'Call Round'}
        </label>
        <select
          id="ps-filter-call-round"
          value={filters.callRound}
          onChange={(e) => onChange({ ...filters, callRound: e.target.value })}
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="">{isTr ? 'Tüm Çağrı Dönemleri' : 'All Call Rounds'}</option>
          {PARTNER_SEARCH_CALL_ROUNDS.map((round) => (
            <option key={round} value={round}>
              {round}
            </option>
          ))}
        </select>
      </div>

      {/* 7. Working Language */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-language"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'Çalışma Dili' : 'Working Language'}
        </label>
        <select
          id="ps-filter-language"
          value={filters.workingLanguage}
          onChange={(e) => onChange({ ...filters, workingLanguage: e.target.value })}
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="ALL">{isTr ? 'Tüm Diller' : 'All Languages'}</option>
          {PARTNER_SEARCH_WORKING_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {isTr ? lang.labelTr : lang.labelEn}
            </option>
          ))}
        </select>
      </div>

      {/* 8. Listing Status */}
      <div className="space-y-1.5">
        <label
          htmlFor="ps-filter-status"
          className="block text-xs font-semibold text-slate-700"
        >
          {isTr ? 'İlan Durumu' : 'Listing Status'}
        </label>
        <select
          id="ps-filter-status"
          value={filters.status}
          onChange={(e) =>
            onChange({
              ...filters,
              status: e.target.value as PartnerSearchListingStatus | 'ALL',
            })
          }
          className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="ALL">{isTr ? 'Tüm Durumlar' : 'All Statuses'}</option>
          {(Object.keys(PARTNER_SEARCH_STATUS_META) as PartnerSearchListingStatus[]).map(
            (statusKey) => (
              <option key={statusKey} value={statusKey}>
                {isTr
                  ? PARTNER_SEARCH_STATUS_META[statusKey].labelTr
                  : PARTNER_SEARCH_STATUS_META[statusKey].labelEn}
              </option>
            ),
          )}
        </select>
      </div>
    </aside>
  );
}
