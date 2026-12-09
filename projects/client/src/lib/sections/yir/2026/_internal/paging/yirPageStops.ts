export type YirPageSection = {
  readonly top: number;
  readonly height: number;
};

export type YirPageStopsParams = {
  readonly sections: ReadonlyArray<YirPageSection>;
  readonly viewportHeight: number;
  readonly barHeight: number;
  readonly maxScroll: number;
};

const MERGE_TOLERANCE = 4;
const TALL_SECTION_RATIO = 1.05;

function sectionStops({
  section,
  viewportHeight,
  barHeight,
}: {
  section: YirPageSection;
  viewportHeight: number;
  barHeight: number;
}): ReadonlyArray<number> {
  const start = section.top - barHeight;
  const lastView = section.top + section.height - viewportHeight;
  const step = viewportHeight - barHeight;
  if (step <= 0 || section.height <= step * TALL_SECTION_RATIO) return [start];
  if (lastView <= start + MERGE_TOLERANCE) return [start];

  const inner = Array.from(
    { length: Math.ceil((lastView - start) / step) - 1 },
    (_, k) => start + (k + 1) * step,
  );
  return [start, ...inner, lastView];
}

export function yirPageStops({
  sections,
  viewportHeight,
  barHeight,
  maxScroll,
}: YirPageStopsParams): ReadonlyArray<number> {
  const raw = sections
    .flatMap((section) => sectionStops({ section, viewportHeight, barHeight }))
    .concat(maxScroll)
    .map((stop) => Math.min(Math.max(stop, 0), maxScroll))
    .sort((a, b) => a - b);

  return raw.filter(
    (stop, i) => i === 0 || stop - (raw.at(i - 1) ?? 0) > MERGE_TOLERANCE,
  );
}

export function nextYirStop(
  stops: ReadonlyArray<number>,
  scrollY: number,
): number | null {
  return stops.find((stop) => stop > scrollY + MERGE_TOLERANCE) ?? null;
}

export function previousYirStop(
  stops: ReadonlyArray<number>,
  scrollY: number,
): number | null {
  return stops.findLast((stop) => stop < scrollY - MERGE_TOLERANCE) ?? null;
}
