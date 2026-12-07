import type { HoardTimeToGo } from './HoardTimeToGo.ts';

const DAYS_PER_MONTH = 30.4;
const MONTHS_PER_YEAR = 12;
const MAX_DAYS = 59;
const MAX_MONTHS = 23;

export function toHoardTimeToGo(nights: number): HoardTimeToGo {
  if (nights <= MAX_DAYS) {
    return { unit: 'days', count: nights };
  }

  const totalMonths = Math.round(nights / DAYS_PER_MONTH);
  if (totalMonths <= MAX_MONTHS) {
    return { unit: 'months', count: totalMonths };
  }

  return {
    unit: 'years',
    years: Math.floor(totalMonths / MONTHS_PER_YEAR),
    months: totalMonths % MONTHS_PER_YEAR,
  };
}
