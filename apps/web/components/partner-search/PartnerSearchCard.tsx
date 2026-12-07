'use client';

import React from 'react';
import type {
  PartnerSearchListing,
  PartnerSearchListingStatus,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from '../../lib/countries';
import {
  getDeadlineCountdown,
  PARTNER_SEARCH_PARTNER_TYPES,
  PARTNER_SEARCH_POSTER_ROLE_META,
  PARTNER_SEARCH_PRIORITY_TAGS,
  PARTNER_SEARCH_SECTOR_META,
  PARTNER_SEARCH_STATUS_META,
} from '../../lib/partner-search-ui-helpers';
import {
  Building2,
  CalendarClock,
  Globe2,
  Languages,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

interface PartnerSearchCardProps {
  listing: PartnerSearchListing;
  locale: 'tr' | 'en';
  isOwner: boolean;
  onApply: (listing: PartnerSearchListing) => void;
  onManageApplications: (listing: PartnerSearchListing) => void;
  onQuickStatusChange?: (
    listing: PartnerSearchListing,
    nextStatus: PartnerSearchListingStatus,
  ) => void;
}

const COUNTRY_LOOKUP = new Map(ERASMUS_COUNTRIES.map((c) => [c.code.toUpperCase(), c]));
const PARTNER_TYPE_LOOKUP = new Map<string, { id: string; labelTr: string; labelEn: string }>(
  PARTNER_SEARCH_PARTNER_TYPES.map((p) => [p.id, p]),
);
const PRIORITY_LOOKUP = new Map<
  string,
  { id: string; labelTr: string; labelEn: string; badgeClass: string }
>(PARTNER_SEARCH_PRIORITY_TAGS.map((p) => [p.id.toLowerCase(), p]));

export function PartnerSearchCard({
  listing,
  locale,
  isOwner,
  onApply,
  onManageApplications,
  onQuickStatusChange,
}: PartnerSearchCardProps) {
  const isTr = locale === 'tr';
  const sectorMeta = PARTNER_SEARCH_SECTOR_META[listing.sectorCode] || {
    labelTr: listing.sectorCode,
    labelEn: listing.sectorCode,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  const roleMeta = PARTNER_SEARCH_POSTER_ROLE_META[listing.posterRole];
  const statusMeta = PARTNER_SEARCH_STATUS_META[listing.status];
  const countdown = getDeadlineCountdown(listing.applicationDeadline);

  const posterCountry = listing.organisationCountry
    ? COUNTRY_LOOKUP.get(listing.organisationCountry.toUpperCase())
    : undefined;

  const title = isTr ? listing.titleTr || listing.titleEn : listing.titleEn || listing.titleTr;
  const description = isTr
    ? listing.descriptionTr || listing.descriptionEn
    : listing.descriptionEn || listing.descriptionTr;

  return (
    <article className="bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        {/* Top Metadata Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sectorMeta.badgeClass}`}
            >
              {listing.sectorCode}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white">
              {listing.actionCode}
            </span>
            {roleMeta && (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${roleMeta.badgeClass}`}
              >
                {isTr ? roleMeta.labelTr : roleMeta.labelEn}
              </span>
            )}
            {statusMeta && (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusMeta.badgeClass}`}
              >
                {isTr ? statusMeta.labelTr : statusMeta.labelEn}
              </span>
            )}
          </div>

          {/* Remaining Deadline Countdown Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${countdown.badgeClass}`}
            title={
              listing.applicationDeadline
                ? `${isTr ? 'Son başvuru tarihi' : 'Deadline'}: ${listing.applicationDeadline}`
                : undefined
            }
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>{isTr ? countdown.labelTr : countdown.labelEn}</span>
            {listing.applicationDeadline && (
              <span className="opacity-75 font-normal">({listing.applicationDeadline})</span>
            )}
          </span>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
            {description}
          </p>
        </div>

        {/* Poster Organisation & Call Round Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Building2 className="w-3.5 h-3.5 text-blue-700" />
            <span>
              {listing.organisationName ||
                (isTr ? 'Kayıtlı Kurum' : 'Registered Organisation')}
            </span>
            {posterCountry && (
              <span className="text-slate-500 font-normal">
                {posterCountry.flagEmoji} {posterCountry.code}
              </span>
            )}
          </span>

          {listing.organisationOid && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>OID: {listing.organisationOid}</span>
            </span>
          )}

          {listing.callRound && (
            <span className="inline-flex items-center gap-1 font-medium text-blue-800">
              <span>{isTr ? 'Çağrı:' : 'Call:'}</span>
              <span className="font-bold">{listing.callRound}</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1 text-slate-600">
            <Languages className="w-3.5 h-3.5 text-slate-400" />
            <span>{(listing.workingLanguages || ['EN']).join(', ')}</span>
          </span>
        </div>

        {/* Target Countries */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <Globe2 className="w-3.5 h-3.5 text-blue-700" />
            <span>{isTr ? 'Aranan Hedef Ülkeler' : 'Target Countries'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {listing.targetCountries.map((code) => {
              const c = COUNTRY_LOOKUP.get(code.toUpperCase());
              return (
                <span
                  key={code}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50/70 text-blue-900 border border-blue-200/80"
                >
                  <span>{c?.flagEmoji || '🌍'}</span>
                  <span>{c ? (isTr ? c.nameTr : c.nameEn) : code}</span>
                  <span className="text-[10px] text-blue-700/80">({code})</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Priority Tags & Required Partner Types */}
        {((listing.priorityTags && listing.priorityTags.length > 0) ||
          (listing.requiredPartnerTypes && listing.requiredPartnerTypes.length > 0)) && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {(listing.priorityTags || []).map((tag) => {
              const known = PRIORITY_LOOKUP.get(tag.toLowerCase());
              return (
                <span
                  key={`prio-${tag}`}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                    known?.badgeClass || 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{known ? (isTr ? known.labelTr : known.labelEn) : tag}</span>
                </span>
              );
            })}
            {(listing.requiredPartnerTypes || []).map((typeId) => {
              const known = PARTNER_TYPE_LOOKUP.get(typeId);
              return (
                <span
                  key={`type-${typeId}`}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {known ? (isTr ? known.labelTr : known.labelEn) : typeId}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Users className="w-4 h-4 text-slate-400" />
          <span>
            {listing.applicationsCount ?? 0}{' '}
            {isTr ? 'ortaklık başvurusu' : 'partnership applications'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwner ? (
            <>
              {onQuickStatusChange && (
                <select
                  aria-label={isTr ? 'İlan durumunu değiştir' : 'Change listing status'}
                  value={listing.status}
                  onChange={(e) =>
                    onQuickStatusChange(
                      listing,
                      e.target.value as PartnerSearchListingStatus,
                    )
                  }
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="OPEN">{isTr ? 'Açık' : 'Open'}</option>
                  <option value="PAUSED">{isTr ? 'Duraklatıldı' : 'Paused'}</option>
                  <option value="FILLED">{isTr ? 'Doldu' : 'Filled'}</option>
                  <option value="CLOSED">{isTr ? 'Kapalı' : 'Closed'}</option>
                </select>
              )}
              <button
                type="button"
                onClick={() => onManageApplications(listing)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                <Users className="w-3.5 h-3.5" />
                <span>
                  {isTr
                    ? `Başvuruları Yönet (${listing.applicationsCount ?? 0})`
                    : `Manage Applications (${listing.applicationsCount ?? 0})`}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={listing.status !== 'OPEN'}
              onClick={() => onApply(listing)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                listing.status === 'OPEN'
                  ? 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {listing.status === 'OPEN'
                  ? isTr
                    ? 'Ortaklık Başvurusu Gönder'
                    : 'Send Partnership Request'
                  : isTr
                    ? 'Başvuruya Kapalı'
                    : 'Not Accepting Requests'}
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
