import { calendarContextAccessors } from './calendarContextAccessors.ts';

export function getCalendarContext() {
  return calendarContextAccessors.get();
}
