import type { YirEra } from './YirEra.ts';
import type { YirEraDecade } from './YirEraDecade.ts';

type BucketYirEraDecadesParams = {
  years: YirEra['years'];
};

type YirEraTitle = YirEraDecade['titles'][number];

const byPlaysThenTitle = (a: YirEraTitle, b: YirEraTitle) =>
  b.plays - a.plays || a.entry.title.localeCompare(b.entry.title);

/** A show aired across several years of a decade counts once, plays summed. */
function mergeTitles(titles: ReadonlyArray<YirEraTitle>): YirEraTitle[] {
  const merged = titles.reduce((byKey, { entry, plays }) => {
    const known = byKey.get(entry.key);
    return byKey.set(entry.key, { entry, plays: (known?.plays ?? 0) + plays });
  }, new Map<string, YirEraTitle>());

  return [...merged.values()].sort(byPlaysThenTitle);
}

/** Plays per decade, contiguous from the first decade to the last. */
export function bucketYirEraDecades({
  years,
}: BucketYirEraDecadesParams): YirEraDecade[] {
  const decadeOf = (year: number) => Math.floor(year / 10) * 10;
  const first = years.at(0);
  const last = years.at(-1);
  if (!first || !last) return [];

  const start = decadeOf(first.year);
  return Array.from(
    { length: (decadeOf(last.year) - start) / 10 + 1 },
    (_, offset) => {
      const decade = start + offset * 10;
      const inDecade = years.filter(({ year }) => decadeOf(year) === decade);
      const count = inDecade.reduce((sum, item) => sum + item.count, 0);
      const titles = mergeTitles(inDecade.flatMap((item) => item.titles));
      return { decade, count, titles };
    },
  );
}
