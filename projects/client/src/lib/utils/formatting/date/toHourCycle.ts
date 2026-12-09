export type HourCycle = 'h23' | 'h12';

export function toHourCycle(is24Hour?: boolean): HourCycle | undefined {
  if (is24Hour === undefined) return;

  return is24Hour ? 'h23' : 'h12';
}
