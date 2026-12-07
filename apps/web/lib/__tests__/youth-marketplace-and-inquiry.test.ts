import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOST_SELECTABLE_SECTORS,
  deriveMarketplaceActions,
  getYouthListingBadges,
  matchesMarketplaceActionFilter,
  matchesMarketplaceSectorFilter,
  validateYouthApplicationOrInquiry,
} from '../marketplace-sector-helpers';

test('HOST_SELECTABLE_SECTORS includes YOU and derives KA151/KA152/KA153-YOU actions', () => {
  assert.ok(HOST_SELECTABLE_SECTORS.includes('YOU'));
  const actions = deriveMarketplaceActions(['YOU']);
  assert.deepEqual(actions, ['KA151-YOU', 'KA152-YOU', 'KA153-YOU']);

  const youthListing = {
    supportedSectors: ['YOU' as const],
    supportedActions: actions,
  };
  assert.equal(matchesMarketplaceSectorFilter(youthListing, 'YOU'), true);
  assert.equal(matchesMarketplaceActionFilter(youthListing, 'KA152'), true);
  assert.equal(matchesMarketplaceActionFilter(youthListing, 'KA153'), true);
  assert.equal(matchesMarketplaceSectorFilter(youthListing, 'VET'), false);
});

test('getYouthListingBadges renders age group, APV, accommodation, Youthpass, and quota badges for youth listings', () => {
  const ka152BadgesTr = getYouthListingBadges(
    {
      youthProgramType: 'KA152-YOU',
      ageRangeLabel: '13-30',
      apvSupported: true,
      accommodationType: 'YOUTH_HOSTEL',
      youthpassCertified: true,
      exchangeGroupQuota: 24,
    },
    ['YOU'],
    ['KA152-YOU'],
    'tr',
  );
  assert.equal(ka152BadgesTr.length, 5);
  assert.ok(ka152BadgesTr.some((b) => b.key === 'age' && b.label.includes('13-30')));
  assert.ok(ka152BadgesTr.some((b) => b.key === 'apv' && b.label.includes('APV')));
  assert.ok(ka152BadgesTr.some((b) => b.key === 'accommodation' && b.label.includes('Gençlik Hosteli')));
  assert.ok(ka152BadgesTr.some((b) => b.key === 'youthpass' && b.label.includes('Youthpass')));
  assert.ok(ka152BadgesTr.some((b) => b.key === 'quota' && b.label.includes('24')));

  const ka153BadgesEn = getYouthListingBadges(
    {
      youthProgramType: 'KA153-YOU',
      ageRangeLabel: 'NO_AGE_LIMIT',
      apvSupported: false,
      accommodationType: 'YOUTH_CENTER',
      youthpassCertified: true,
    },
    ['YOU'],
    ['KA153-YOU'],
    'en',
  );
  assert.ok(ka153BadgesEn.some((b) => b.key === 'age' && b.label.includes('No Upper Age Limit')));
  assert.ok(ka153BadgesEn.some((b) => b.key === 'youthpass'));
  assert.equal(ka153BadgesEn.some((b) => b.key === 'apv'), false);

  const vetBadges = getYouthListingBadges(undefined, ['VET'], ['KA122-VET'], 'tr');
  assert.equal(vetBadges.length, 0);
});

test('validateYouthApplicationOrInquiry enforces 18+ group leader for KA152-YOU and max 50 without age cap for KA153-YOU', () => {
  const missingLeader = validateYouthApplicationOrInquiry({
    projectType: 'KA152-YOU',
    groupSize: 8,
    groupLeaderName: '',
    groupLeaderAge: 22,
    locale: 'tr',
  });
  assert.equal(missingLeader.isValid, false);

  const underageLeader = validateYouthApplicationOrInquiry({
    projectType: 'KA152-YOU',
    groupSize: 8,
    groupLeaderName: 'Lider',
    groupLeaderAge: 17,
    locale: 'tr',
  });
  assert.equal(underageLeader.isValid, false);

  const validKa152 = validateYouthApplicationOrInquiry({
    projectType: 'KA152-YOU',
    groupSize: 10,
    groupLeaderName: 'Grup Lideri',
    groupLeaderAge: 25,
    locale: 'tr',
  });
  assert.equal(validKa152.isValid, true);

  const validKa153 = validateYouthApplicationOrInquiry({
    projectType: 'KA153-YOU',
    groupSize: 30,
    locale: 'en',
  });
  assert.equal(validKa153.isValid, true);

  const tooManyKa153 = validateYouthApplicationOrInquiry({
    projectType: 'KA153-YOU',
    groupSize: 55,
    locale: 'en',
  });
  assert.equal(tooManyKa153.isValid, false);
});
