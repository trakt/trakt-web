import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import { describe, expect, it } from 'vitest';
import { toSocialSubline } from './toSocialSubline.ts';

const entry = (plays: number) => ({ watched: { plays } }) as MediaSocial;

describe('util: toSocialSubline', () => {
  it('should lead with the activity count and follow with the plays total', () => {
    expect(toSocialSubline([entry(2), entry(4)])).toEqual({
      lead: '2 activities',
      rest: '6 plays',
    });
  });

  it('should use the singular forms for one activity and one play', () => {
    expect(toSocialSubline([entry(1)])).toEqual({
      lead: '1 activity',
      rest: '1 play',
    });
  });

  it('should say the title was shared when there is no activity', () => {
    expect(toSocialSubline([])).toEqual({
      lead: 'Shared with you',
      rest: null,
    });
  });

  it('should drop the plays part when nobody has played it', () => {
    expect(toSocialSubline([entry(0)]).rest).toBeNull();
  });
});
