export function toHoardNights(minutes: number, minutesPerNight: number) {
  return Math.ceil(minutes / minutesPerNight);
}
