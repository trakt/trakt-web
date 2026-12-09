import { describe, expect, it } from 'vitest';
import type { HistoryShareData } from '../models/HistoryShareData.ts';
import type { HistoryShareToggles } from '../models/HistoryShareToggles.ts';
import { toHistoryShareVisibility } from './toHistoryShareVisibility.ts';

const data: HistoryShareData = {
  kind: 'movie',
  title: 'Avengers: Endgame',
  kickerParts: ['Movie', '2019'],
  dateLabel: 'Nov 21',
  watchedLabel: 'Watched',
  imageUrl: null,
  imageKind: 'backdrop',
  stars: 4,
  review: 'Three hours and not a minute wasted.',
  note: 'Watched with Kevin.',
  ordinalLabel: '3rd rewatch',
  user: { name: 'magnea', avatarUrl: null, tier: 'vip' },
};

const allOn: HistoryShareToggles = {
  showRating: true,
  showReview: true,
  showDate: true,
  showRewatch: true,
  showNote: true,
};

describe('util: toHistoryShareVisibility', () => {
  it('should show everything the data carries when all toggles are on', () => {
    expect(toHistoryShareVisibility({ data, toggles: allOn })).toEqual({
      stars: 4,
      review: 'Three hours and not a minute wasted.',
      note: 'Watched with Kevin.',
      ordinal: '3rd rewatch',
      kicker: 'Movie · 2019 · Nov 21',
    });
  });

  it('should hide the rating and review when toggled off', () => {
    const view = toHistoryShareVisibility({
      data,
      toggles: { ...allOn, showRating: false, showReview: false },
    });

    expect(view.stars).toBeNull();
    expect(view.review).toBeNull();
  });

  it('should hide the rating when the title is unrated', () => {
    const view = toHistoryShareVisibility({
      data: { ...data, stars: null },
      toggles: allOn,
    });

    expect(view.stars).toBeNull();
  });

  it('should hide a blank review and the note, date and rewatch when off', () => {
    const view = toHistoryShareVisibility({
      data: { ...data, review: '   ' },
      toggles: {
        ...allOn,
        showNote: false,
        showDate: false,
        showRewatch: false,
      },
    });

    expect(view).toEqual({
      stars: 4,
      review: null,
      note: null,
      ordinal: null,
      kicker: 'Movie · 2019',
    });
  });
});
