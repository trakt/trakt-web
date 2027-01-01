import { toPlainText } from '$lib/utils/markdown/toPlainText.ts';
import { findDefined } from '$lib/utils/string/findDefined.ts';
import { toMediaImageUrl } from '$lib/utils/url/toMediaImageUrl.ts';
import type { RecapLineResponse } from '../models/RecapLineResponse.ts';
import type { RecapStanding } from '../models/RecapStanding.ts';
import type { SeasonRecapResponse } from '../models/SeasonRecapResponse.ts';

const MAX_PORTRAITS = 2;

type RecapStandingsSource = Pick<
  SeasonRecapResponse,
  'season' | 'whereThingsStand' | 'scenes'
>;

type LinePerson = RecapLineResponse['people'][number];

const countNames = (character: string, about: string) =>
  character.split(' ').filter((name) => about.split(/\W+/).includes(name))
    .length;

const toPortrait = (name: string, people: ReadonlyArray<LinePerson>) => {
  const person = people
    .map(({ character, person }) => ({
      person,
      score: countNames(character ?? '', name),
    }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .at(0)?.person;

  return person && findDefined(...(person.images?.headshot ?? []))
    ? [
        toMediaImageUrl({
          type: 'people',
          id: person.ids.trakt,
          slot: 'headshot',
          size: 'full',
        }),
      ]
    : [];
};

export function toRecapStandings({
  season,
  whereThingsStand,
  scenes,
}: RecapStandingsSource): RecapStanding[] {
  const tagged = scenes?.standings ?? [];
  const untagged = whereThingsStand
    .map((_, index) => ({ lines: [index], about: null, still: null }))
    .filter(
      ({ lines: [index] }) =>
        !tagged.some((scene) => scene.lines.includes(index!)),
    );

  return [...tagged, ...untagged].flatMap(({ lines, about, still }) => {
    const told = lines.flatMap((index) => whereThingsStand.at(index) ?? []);
    if (told.length === 0) return [];

    const text = told.map((line) => toPlainText(line.text)).join(' ');
    const subject = about && text.startsWith(`${about} `) ? about : null;
    const people = told.flatMap((line) => line.people);

    return [
      {
        key: `recap-standing-${season}-${lines.join('-')}`,
        about: subject,
        text: subject ? text.slice(subject.length).trim() : text,
        portraits: (subject?.split(/,? and |, /) ?? [])
          .flatMap((name) => toPortrait(name, people))
          .slice(0, MAX_PORTRAITS),
        still: still ?? null,
      },
    ];
  });
}
