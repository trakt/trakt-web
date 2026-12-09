import { describe, expect, it } from 'vitest';
import { ctaGhostRowCopy } from './ctaGhostRowCopy.ts';

describe('util: ctaGhostRowCopy', () => {
  describe('for the calendar', () => {
    it('should keep the title across media types', () => {
      const shows = ctaGhostRowCopy({ type: 'upcoming', mediaType: 'show' });
      const movies = ctaGhostRowCopy({ type: 'upcoming', mediaType: 'movie' });

      expect(shows.title).toBe('Nothing dropping yet');
      expect(movies.title).toBe(shows.title);
    });

    it('should name the media type in the supporting line', () => {
      expect(
        ctaGhostRowCopy({ type: 'upcoming', mediaType: 'movie' }).body,
      ).toBe(
        'Add movies to your watchlist and every release date lands here, in order.',
      );
      expect(
        ctaGhostRowCopy({ type: 'upcoming', mediaType: 'show' }).body,
      ).toBe(
        'Add shows to your watchlist and every new episode lands here, in order.',
      );
      expect(ctaGhostRowCopy({ type: 'upcoming' }).body).toBe(
        'Add shows and movies to your watchlist and every release date lands here, in order.',
      );
    });
  });

  describe('for continue watching', () => {
    it('should name the media type in the title', () => {
      expect(
        ctaGhostRowCopy({ type: 'up-next', mediaType: 'movie' }).title,
      ).toBe('Your movies. Your pace.');
      expect(
        ctaGhostRowCopy({ type: 'up-next', mediaType: 'show' }).title,
      ).toBe('Your shows. Your pace.');
      expect(ctaGhostRowCopy({ type: 'up-next' }).title).toBe(
        'Your shows and movies. Your pace.',
      );
    });

    it('should keep one supporting line', () => {
      expect(ctaGhostRowCopy({ type: 'up-next' }).body).toBe(
        'Jump back in exactly where you left off. What are you watching right now?',
      );
    });

    it('should share its copy with the profile progress list', () => {
      expect(ctaGhostRowCopy({ type: 'progress', mediaType: 'show' })).toEqual(
        ctaGhostRowCopy({ type: 'up-next', mediaType: 'show' }),
      );
    });
  });

  describe('for the watchlist', () => {
    it('should name the media type in the supporting line', () => {
      expect(
        ctaGhostRowCopy({ type: 'watchlist', mediaType: 'show' }).body,
      ).toBe('Start curating your personal show queue.');
      expect(ctaGhostRowCopy({ type: 'watchlist' }).body).toBe(
        'Start curating your personal watchlist.',
      );
    });

    it('should treat released movies as the movie watchlist', () => {
      expect(ctaGhostRowCopy({ type: 'released' })).toEqual(
        ctaGhostRowCopy({ type: 'watchlist', mediaType: 'movie' }),
      );
    });
  });

  describe('for lists', () => {
    it('should give smart and personal lists their own copy', () => {
      expect(ctaGhostRowCopy({ type: 'smart-list' })).toEqual({
        title: 'Set the filters. Skip the curation.',
        body: 'Your list builds and updates itself automatically.',
        action: null,
      });
      expect(
        ctaGhostRowCopy({
          type: 'personal-list',
          action: { disabled: false, onClick: () => undefined },
        }).title,
      ).toBe('Your lists. Your rules.');
    });
  });

  describe('action', () => {
    it('should ask to browse for rows that fill from the watchlist', () => {
      const rows = [
        'upcoming',
        'start-watching',
        'watchlist',
        'favorites',
      ] as const;

      rows.forEach((type) => {
        expect(ctaGhostRowCopy({ type }).action).toEqual({
          kind: 'browse',
          text: 'Browse titles',
          label: 'Browse trending titles',
          href: '/discover/trending',
        });
      });
    });

    it('should ask to mark something watched for rows that fill from history', () => {
      const rows = [
        'up-next',
        'progress',
        'personal-activity',
        'recommended',
      ] as const;

      rows.forEach((type) => {
        expect(ctaGhostRowCopy({ type }).action?.kind).toBe('mark-watched');
        expect(ctaGhostRowCopy({ type }).action?.text).toBe('Mark watched');
      });
    });

    it('should name the media type when browsing one kind', () => {
      const shows = ctaGhostRowCopy({ type: 'watchlist', mediaType: 'show' });
      const movies = ctaGhostRowCopy({ type: 'released' });

      expect(shows.action?.text).toBe('Browse shows');
      expect(shows.action?.href).toBe('/discover/trending?mode=show');
      expect(movies.action?.text).toBe('Browse movies');
    });

    it('should leave list rows to their own create action', () => {
      expect(ctaGhostRowCopy({ type: 'smart-list' }).action).toBeNull();
    });
  });
});
