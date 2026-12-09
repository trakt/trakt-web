import type { VipVeteran } from '$lib/requests/models/VipVeteran.ts';
import { describe, expect, it } from 'vitest';
import { toProfileTier } from './toProfileTier.ts';
import { toProfileTierColors } from './toProfileTierColors.ts';

const veteran = (
  tier: number,
  title: VipVeteran['title'],
  years = tier,
): VipVeteran => ({
  since: new Date('2014-03-01T10:00:00.000Z'),
  years,
  title,
});

describe('util: toProfileTier', () => {
  it('should give free members no tier', () => {
    expect(
      toProfileTier({ isVip: false, isDirector: false, veteran: null }),
    ).to.equal(null);
  });

  it('should show a plain VIP tag without a since year when the streak is unknown', () => {
    expect(
      toProfileTier({ isVip: true, isDirector: false, veteran: null }),
    ).to.deep.equal({ tone: 'vip', label: 'VIP', sinceYear: null });
  });

  it('should take the since year from the VIP streak', () => {
    expect(
      toProfileTier({
        isVip: true,
        isDirector: false,
        veteran: veteran(10, 'legend'),
      }),
    ).to.deep.equal({ tone: 'legend', label: 'Legend', sinceYear: '2014' });
  });

  it('should put directors on the director rung, whatever their streak', () => {
    expect(
      toProfileTier({ isVip: true, isDirector: true, veteran: null }),
    ).to.deep.equal({ tone: 'director', label: 'DIRECTOR', sinceYear: null });
    expect(
      toProfileTier({
        isVip: true,
        isDirector: true,
        veteran: veteran(10, 'legend'),
      }),
    ).to.deep.equal({ tone: 'director', label: 'DIRECTOR', sinceYear: '2014' });
  });
});

describe('util: toProfileTierColors', () => {
  it("should cut every rung's colours from its ring colour and sheen", () => {
    const veteranTier = toProfileTierColors('veteran');

    expect(veteranTier.metal).to.equal('var(--user-tier-veteran)');
    expect(veteranTier.ring?.at(2)).to.equal('var(--user-tier-veteran-sheen)');
    expect(toProfileTierColors('vip').ring?.at(1)).to.equal(
      'var(--user-tier-vip)',
    );
  });

  it('should give directors the diamond facets of their ring', () => {
    const director = toProfileTierColors('director');

    expect(director.facets).to.equal('var(--profile-tier-director-facets)');
    expect(director.kickerOnDark).to.equal('var(--shade-10)');
  });

  it('should use a darker kicker on light surfaces', () => {
    const legend = toProfileTierColors('legend');

    expect(legend.kickerOnLight).to.match(/var\(--user-tier-legend\)/);
    expect(legend.kickerOnDark).to.match(/var\(--user-tier-legend-sheen\)/);
  });
});
