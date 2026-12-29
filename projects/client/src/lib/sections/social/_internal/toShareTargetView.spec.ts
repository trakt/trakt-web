import { describe, expect, it } from 'vitest';
import { ShareThreadMappedMock } from '$mocks/data/shares/mapped/ShareThreadMappedMock.ts';
import { toShareTargetView } from './toShareTargetView.ts';

const targetOf = (type: string) => {
  const item = ShareThreadMappedMock.find(({ target }) => target.type === type);
  if (!item) throw new Error(`No ${type} in the thread mock`);

  return item.target;
};

describe('toShareTargetView', () => {
  it('maps a movie to its page and poster', () => {
    expect(toShareTargetView(targetOf('movie'))).toEqual({
      kind: 'movie',
      tag: 'Movie',
      title: 'Dune',
      subtitle: '2021',
      href: '/movies/dune-2021',
      image: 'https://media.trakt.tv/movies/285613/medium/poster.webp',
    });
  });

  it('maps a season to the season page with the show poster', () => {
    expect(toShareTargetView(targetOf('season'))).toEqual({
      kind: 'season',
      tag: 'Season',
      title: 'Severance',
      subtitle: 'Season 2',
      href: '/shows/severance/seasons/2',
      image: 'https://media.trakt.tv/shows/154997/medium/poster.webp',
    });
  });

  it('maps an episode to the episode page', () => {
    expect(toShareTargetView(targetOf('episode'))).toMatchObject({
      kind: 'episode',
      title: 'The Bear',
      subtitle: 'Season 3 • Episode 1',
      href: '/shows/the-bear/seasons/3/episodes/1',
    });
  });

  it('falls back to the show page for a season without a number', () => {
    expect(
      toShareTargetView({
        type: 'season',
        show: { id: 1, slug: 'severance', title: null },
        number: null,
      }),
    ).toMatchObject({
      title: 'severance',
      subtitle: null,
      href: '/shows/severance',
    });
  });

  it('maps a person to a headshot', () => {
    expect(toShareTargetView(targetOf('person'))).toMatchObject({
      kind: 'person',
      image: expect.stringContaining('/people/'),
    });
  });

  it('links a user list under its owner and has no image', () => {
    expect(
      toShareTargetView({
        type: 'list',
        id: 9,
        slug: 'best-of-a24',
        ownerSlug: 'alex',
        name: 'Best of A24',
      }),
    ).toMatchObject({
      kind: 'list',
      title: 'Best of A24',
      href: '/users/alex/lists/best-of-a24',
      image: null,
    });
  });

  it('links an official list without an owner', () => {
    expect(
      toShareTargetView({
        type: 'list',
        id: 9,
        slug: 'best-of',
        ownerSlug: null,
        name: null,
      }),
    ).toMatchObject({
      title: 'best-of',
      href: expect.stringContaining('/lists/official/best-of'),
    });
  });
});
