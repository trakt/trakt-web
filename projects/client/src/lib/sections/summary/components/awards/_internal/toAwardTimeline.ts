import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';
import type {
  AwardTimeline,
  AwardTimelineBeam,
  AwardTimelineYear,
} from './models/AwardTimeline.ts';
import type { CareerTitle } from './models/CareerTitle.ts';
import { toAwardWorkYear } from './toAwardWorkYear.ts';

type ToAwardTimelineProps = {
  entries: ReadonlyArray<AwardEntry>;
  titles: ReadonlyArray<CareerTitle>;
  today: Date;
};

const DOT_LIMIT = 8;

const byWinFirst = (a: AwardEntry, b: AwardEntry) =>
  Number(b.won === true) - Number(a.won === true);

/* The last dot of a full stack gives its place to the "+". */
function toDots(titleCount: number) {
  const hasMore = titleCount > DOT_LIMIT;
  return { dots: hasMore ? DOT_LIMIT - 1 : titleCount, hasMore };
}

function toBeam(year: AwardTimelineYear): AwardTimelineBeam {
  const win = year.entries.find((entry) => entry.won === true);

  return {
    key: `beam-${year.year}`,
    year: year.year,
    x: year.x,
    isWon: win != null,
    title: win?.media?.title,
  };
}

export function toAwardTimeline({
  entries,
  titles,
  today,
}: ToAwardTimelineProps): AwardTimeline {
  const end = today.getFullYear();
  const pastTitles = titles.filter((title) => title.year <= end);
  const entryYears = entries.map(toAwardWorkYear);
  const start = Math.min(
    end,
    ...pastTitles.map((title) => title.year),
    ...entryYears,
  );
  const range = Math.max(end - start, 1);
  const toX = (year: number) => ((year - start) / range) * 100;

  const titlesByYear = Map.groupBy(pastTitles, (title) => title.year);
  const entriesByYear = Map.groupBy(entries, toAwardWorkYear);
  const yearList = [
    ...new Set([...entriesByYear.keys(), ...titlesByYear.keys()]),
  ].toSorted((a, b) => a - b);

  const years = yearList.map((year): AwardTimelineYear => {
    const yearEntries = (entriesByYear.get(year) ?? []).toSorted(byWinFirst);
    const titleCount = titlesByYear.get(year)?.length ?? 0;

    return {
      key: `year-${year}`,
      year,
      x: toX(year),
      isWon: yearEntries.some((entry) => entry.won === true),
      entries: yearEntries,
      titleCount,
      ...toDots(titleCount),
    };
  });

  const beams = years.filter((year) => year.entries.length > 0).map(toBeam);

  return { start, end, years, beams };
}
