import type { CountryStreamingServiceOptions } from '$lib/requests/models/CountryStreamingServiceOptions.ts';
import type { MovieRelease } from '$lib/requests/models/MovieRelease.ts';
import type { WatchSlotState } from './WatchSlotState.ts';

type WatchSlotParams = {
  mediaType: 'movie' | 'show';
  country: string;
  hasLeadProvider: boolean;
  releases: ReadonlyArray<MovieRelease>;
  countries: ReadonlyArray<CountryStreamingServiceOptions>;
  releaseDate: Date | null;
  today: Date;
};

/*
  "In theaters" is for films that just opened here. Past that, a film that
  streams in other countries says so instead - it has usually been out on
  digital there for months. Only when nothing streams anywhere does an older
  theatrical date still count, since it may well still be playing.

  With no theatrical date ahead for the country, the title's own release
  date answers: still ahead, the bar shows it. Just past, and with no dates
  for the country at all, the film is most likely in theaters somewhere.
*/
const FRESH_THEATERS_DAYS = 30;
const IN_THEATERS_WINDOW_DAYS = 120;
const MS_PER_DAY = 86_400_000;

type DatedRelease = {
  type: MovieRelease['type'];
  date: Date;
  days: number;
};

function toLocalDate(isoDate: string) {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function daysBetween(from: Date, to: Date) {
  const fromDay = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((to.getTime() - fromDay.getTime()) / MS_PER_DAY);
}

function toDatedReleases({
  releases,
  today,
}: Pick<WatchSlotParams, 'releases' | 'today'>): ReadonlyArray<DatedRelease> {
  return releases
    .map((release) => {
      const date = toLocalDate(release.date);
      return { type: release.type, date, days: daysBetween(today, date) };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

function isTheatrical(release: DatedRelease) {
  return release.type === 'theatrical' || release.type === 'limited';
}

function toTheatersState(
  dated: ReadonlyArray<DatedRelease>,
  windowDays: number,
): WatchSlotState | null {
  const hasDigitalOut = dated.some(
    (release) => release.type === 'digital' && release.days <= 0,
  );
  if (hasDigitalOut) return null;

  const inTheaters = dated.find(
    (release) =>
      isTheatrical(release) && release.days <= 0 && release.days >= -windowDays,
  );
  if (!inTheaters) return null;

  const digital = dated.find(
    (release) => release.type === 'digital' && release.days > 0,
  );

  return digital
    ? { kind: 'theaters', dateKind: 'digital', date: digital.date }
    : { kind: 'theaters', dateKind: 'since', date: inTheaters.date };
}

function toSoonState(
  dated: ReadonlyArray<DatedRelease>,
): WatchSlotState | null {
  const upcoming = dated.find(
    (release) => release.type === 'theatrical' && release.days > 0,
  );

  return upcoming ? { kind: 'soon', date: upcoming.date } : null;
}

function toReleaseState(
  params: WatchSlotParams,
  dated: ReadonlyArray<DatedRelease>,
): WatchSlotState | null {
  const { releaseDate, mediaType, today } = params;
  if (!releaseDate) return null;

  const days = daysBetween(today, releaseDate);
  if (days > 0) return { kind: 'upcoming', mediaType, date: releaseDate };

  const isRecent = days >= -IN_THEATERS_WINDOW_DAYS;
  if (mediaType !== 'movie' || !isRecent || dated.length > 0) return null;

  return { kind: 'released', date: releaseDate };
}

export function toWatchSlotState(params: WatchSlotParams): WatchSlotState {
  if (params.hasLeadProvider) return { kind: 'here' };

  const dated = params.mediaType === 'movie' ? toDatedReleases(params) : [];

  const fresh = toTheatersState(dated, FRESH_THEATERS_DAYS);
  if (fresh) return fresh;

  const elsewhere = params.countries.filter(
    (entry) => entry.country !== params.country && entry.services.length > 0,
  ).length;
  if (elsewhere > 0) return { kind: 'elsewhere', countries: elsewhere };

  return (
    toTheatersState(dated, IN_THEATERS_WINDOW_DAYS) ??
    toSoonState(dated) ??
    toReleaseState(params, dated) ?? { kind: 'none' }
  );
}
