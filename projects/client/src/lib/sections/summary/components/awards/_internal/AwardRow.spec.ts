import { MovieOppenheimerAwardsMappedMock } from '$mocks/data/awards/mapped/MovieOppenheimerAwardsMappedMock.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import AwardRow from './AwardRow.svelte';

const entry = MovieOppenheimerAwardsMappedMock.find(({ person }) => person);
const person = entry?.person;

describe('AwardRow', () => {
  it('should link every person who shares the award', () => {
    if (!entry || !person) throw new Error('missing mock');

    const { container } = render(AwardRow, {
      props: {
        entry,
        variant: 'title',
        people: [
          { ...person, id: 1, slug: 'first', name: 'First' },
          { ...person, id: 2, slug: 'second', name: 'Second' },
        ],
      },
    });

    expect(
      container.querySelector('.row-subject')?.textContent?.trim(),
    ).to.equal('First, Second');
    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href')),
    ).to.deep.equal(['/people/first', '/people/second']);
  });
});
