import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPartnerSearchQueryString,
  countActivePartnerSearchFilters,
  DEFAULT_PARTNER_SEARCH_FILTERS,
  deriveActiveInstitutionalRoles,
  getActionsForSector,
  getDeadlineCountdown,
  PARTNER_SEARCH_UI_ACTIONS,
} from '../partner-search-ui-helpers';

describe('PKG-EXP-20 Partner Search UI helpers', () => {
  it('computes deadline countdown states accurately for upcoming, urgent, today, expired, and missing dates', () => {
    const ref = new Date('2026-06-15T12:00:00Z');

    const upcoming = getDeadlineCountdown('2026-07-10', ref);
    assert.equal(upcoming.state, 'UPCOMING');
    assert.equal(upcoming.daysRemaining, 25);
    assert.equal(upcoming.labelTr, '25 gün kaldı');

    const urgent = getDeadlineCountdown('2026-06-22', ref);
    assert.equal(urgent.state, 'URGENT');
    assert.equal(urgent.daysRemaining, 7);

    const today = getDeadlineCountdown('2026-06-15', ref);
    assert.equal(today.state, 'TODAY');
    assert.equal(today.daysRemaining, 0);

    const expired = getDeadlineCountdown('2026-06-10', ref);
    assert.equal(expired.state, 'EXPIRED');
    assert.equal(expired.daysRemaining, -5);

    const missing = getDeadlineCountdown(null, ref);
    assert.equal(missing.state, 'UNSPECIFIED');
    assert.equal(missing.daysRemaining, null);
  });

  it('filters Erasmus+ action codes strictly by selected sector and returns all 20 actions for ALL', () => {
    assert.equal(getActionsForSector('ALL').length, PARTNER_SEARCH_UI_ACTIONS.length);
    assert.equal(getActionsForSector('ALL').length, 20);

    const youActions = getActionsForSector('YOU');
    assert.ok(youActions.includes('KA151-YOU'));
    assert.ok(youActions.includes('KA152-YOU'));
    assert.ok(youActions.includes('KA153-YOU'));
    assert.ok(youActions.includes('KA154-YOU'));
    assert.ok(youActions.includes('KA210-YOU'));
    assert.ok(youActions.includes('KA220-YOU'));
    assert.ok(youActions.every((code) => code.endsWith('-YOU')));

    const hedActions = getActionsForSector('HED');
    assert.deepEqual(hedActions, ['KA131-HED', 'KA220-HED']);
  });

  it('derives institutional roles cleanly for HOST, SCHOOL, dual-role, and guest profiles', () => {
    const guest = deriveActiveInstitutionalRoles(null, null, null);
    assert.deepEqual(guest, []);

    const hostOnly = deriveActiveInstitutionalRoles(null, { id: 'host-1' }, 'HOST');
    assert.ok(hostOnly.includes('HOST'));
    assert.ok(hostOnly.includes('PARTNER'));
    assert.ok(!hostOnly.includes('SENDING_PARTNER'));

    const dualOrg = deriveActiveInstitutionalRoles(
      { id: 'org-1', capabilities: ['SENDING', 'HOSTING'] },
      null,
      'SCHOOL',
    );
    assert.ok(dualOrg.includes('HOST'));
    assert.ok(dualOrg.includes('SENDING_PARTNER'));
    assert.ok(dualOrg.includes('COORDINATOR'));
    assert.ok(dualOrg.includes('PARTNER'));
  });

  it('builds clean query strings and counts active filters accurately', () => {
    assert.equal(countActivePartnerSearchFilters(DEFAULT_PARTNER_SEARCH_FILTERS), 0);
    assert.equal(buildPartnerSearchQueryString(DEFAULT_PARTNER_SEARCH_FILTERS), '');

    const active = {
      ...DEFAULT_PARTNER_SEARCH_FILTERS,
      sectorCode: 'YOU' as const,
      actionCode: 'KA152-YOU',
      targetCountry: 'DE',
      posterRole: 'COORDINATOR' as const,
      callRound: '2026-R1',
      workingLanguage: 'EN',
      search: 'iklim',
    };

    assert.equal(countActivePartnerSearchFilters(active), 7);
    const qs = buildPartnerSearchQueryString(active, 'org-123');
    assert.match(qs, /sectorCode=YOU/);
    assert.match(qs, /actionCode=KA152-YOU/);
    assert.match(qs, /targetCountry=DE/);
    assert.match(qs, /posterRole=COORDINATOR/);
    assert.match(qs, /callRound=2026-R1/);
    assert.match(qs, /workingLanguage=EN/);
    assert.match(qs, /search=iklim/);
    assert.match(qs, /organisationId=org-123/);
  });
});
