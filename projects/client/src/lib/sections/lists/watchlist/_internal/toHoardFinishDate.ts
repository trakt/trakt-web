import { toHoardNights } from './toHoardNights.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

export function toHoardFinishDate({
  minutes,
  minutesPerNight,
  now,
}: {
  minutes: number;
  minutesPerNight: number;
  now: Date;
}): Date {
  const nights = toHoardNights(minutes, minutesPerNight);
  return new Date(now.getTime() + nights * DAY_MS);
}
