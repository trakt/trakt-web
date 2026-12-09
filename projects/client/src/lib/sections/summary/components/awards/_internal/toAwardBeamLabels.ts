import type {
  AwardTimelineBeam,
  AwardTimelineLabel,
} from './models/AwardTimeline.ts';

type ToAwardBeamLabelsProps = {
  beams: ReadonlyArray<AwardTimelineBeam>;
  /** Axis width in pixels. */
  width: number;
  /** Phones name the year only; the list below names the films. */
  hasTitles: boolean;
};

type Placed = {
  beam: AwardTimelineBeam;
  /** Longest first, ending in no title at all. */
  titles: ReadonlyArray<string | undefined>;
  level: number;
  center: number;
};

const MANY_WINS = 4;
const YEAR_WIDTH = 34;
const TITLE_CHAR_WIDTH = 6.4;
const LABEL_GAP = 8;
const TITLE_LIMIT = 22;
const LEADING_ARTICLE = /^(the|a|an)\s+/i;
const SUBTITLE_BREAK = /:\s+|\s+[-–—]\s+/;
const CONJUNCTION = /\s+(?:and|&)\s+/i;

function toBeamTitle(title: string) {
  const [main = title] = title.split(SUBTITLE_BREAK);
  const short = main.replace(LEADING_ARTICLE, '').trim() || title;

  return short.length > TITLE_LIMIT
    ? `${short.slice(0, TITLE_LIMIT - 1).trimEnd()}…`
    : short;
}

/* "Hannah and Her Sisters", then "Hannah", then the year alone. */
function toTitles(title: string | undefined) {
  if (!title) return [undefined];

  const full = toBeamTitle(title);
  const [short = full] = full.split(CONJUNCTION);
  return short !== full ? [full, short, undefined] : [full, undefined];
}

const toTitle = ({ titles, level }: Placed) => titles.at(level);

function toWidth(label: Placed) {
  return Math.max(YEAR_WIDTH, (toTitle(label)?.length ?? 0) * TITLE_CHAR_WIDTH);
}

function toEdges(label: Placed, chartWidth: number) {
  const width = toWidth(label);
  const start = Math.min(
    Math.max(label.center - width / 2, 0),
    Math.max(chartWidth - width, 0),
  );
  return { start, end: start + width };
}

function isCrowded(a: Placed, b: Placed, chartWidth: number) {
  return toEdges(a, chartWidth).end + LABEL_GAP > toEdges(b, chartWidth).start;
}

const canShorten = ({ titles, level }: Placed) => level < titles.length - 1;

/* The first pair that touches shortens its wider label, until none touch. */
function toFitted(placed: ReadonlyArray<Placed>, width: number): Placed[] {
  const index = placed.findIndex((label, at) => {
    const next = placed.at(at + 1);
    return (
      next != null &&
      isCrowded(label, next, width) &&
      (canShorten(label) || canShorten(next))
    );
  });
  if (index === -1) return [...placed];

  const target = [index, index + 1]
    .flatMap((at) => {
      const label = placed.at(at);
      return label && canShorten(label) ? [{ at, width: toWidth(label) }] : [];
    })
    .toSorted((a, b) => b.width - a.width)
    .at(0)?.at;

  return toFitted(
    placed.map((label, at) =>
      at === target ? { ...label, level: label.level + 1 } : label,
    ),
    width,
  );
}

/**
 * Labels for the win beams: the year, and the film where it fits. Two labels
 * that would touch shorten their films, then drop them; if their years still
 * touch, the later one moves up a line.
 */
export function toAwardBeamLabels({
  beams,
  width,
  hasTitles,
}: ToAwardBeamLabelsProps): AwardTimelineLabel[] {
  const wins = beams.filter((beam) => beam.isWon);
  const isNamed = hasTitles && wins.length <= MANY_WINS;

  const placed: Placed[] = wins.map((beam) => ({
    beam,
    titles: toTitles(isNamed ? beam.title : undefined),
    level: 0,
    center: (beam.x / 100) * width,
  }));
  const fitted = toFitted(placed, width);

  return fitted.reduce<{ labels: AwardTimelineLabel[]; lineEnds: number[] }>(
    ({ labels, lineEnds }, label) => {
      const { start, end } = toEdges(label, width);
      const free = lineEnds.findIndex(
        (lineEnd) => lineEnd + LABEL_GAP <= start,
      );
      const line = free === -1 ? lineEnds.length : free;

      return {
        labels: [
          ...labels,
          {
            key: `label-${label.beam.year}`,
            year: label.beam.year,
            x: label.beam.x,
            title: toTitle(label),
            line,
            offset: (start + end) / 2 - label.center,
          },
        ],
        lineEnds:
          line < lineEnds.length
            ? lineEnds.with(line, end)
            : [...lineEnds, end],
      };
    },
    { labels: [], lineEnds: [] },
  ).labels;
}
