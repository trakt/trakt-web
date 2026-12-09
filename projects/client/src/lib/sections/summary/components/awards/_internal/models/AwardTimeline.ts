import type { AwardEntry } from '$lib/requests/models/AwardEntry.ts';

export type AwardTimelineYear = {
  key: string;
  year: number;
  /** Position on the axis, 0 at the first credit, 100 at now. */
  x: number;
  isWon: boolean;
  entries: ReadonlyArray<AwardEntry>;
  /** Every title the person worked on that year. */
  titleCount: number;
  /** Title dots stacked above the axis, capped so a busy year stays short. */
  dots: number;
  /** The year holds more titles than its dots show. */
  hasMore: boolean;
};

export type AwardTimelineBeam = {
  key: string;
  year: number;
  x: number;
  isWon: boolean;
  /** The won title, named on the beam. */
  title?: string;
};

export type AwardTimelineTick = {
  key: string;
  year: number;
  x: number;
};

export type AwardTimelineLabel = {
  key: string;
  year: number;
  x: number;
  /** Left off when the label would crowd a neighbour. */
  title?: string;
  /** Lines above the beam top, 0 unless a neighbour holds that spot. */
  line: number;
  /** Pixels the label moves so it stays inside the chart. */
  offset: number;
};

export type AwardTimeline = {
  start: number;
  end: number;
  years: ReadonlyArray<AwardTimelineYear>;
  beams: ReadonlyArray<AwardTimelineBeam>;
};
