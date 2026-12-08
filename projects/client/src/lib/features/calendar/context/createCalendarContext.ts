import { BehaviorSubject } from 'rxjs';
import type { CalendarWindow } from '../models/CalendarWindow.ts';
import { calendarContextAccessors } from './calendarContextAccessors.ts';

export function createCalendarContext(initialDate?: Date | null) {
  const anchor = initialDate ?? new Date();

  const ctx = calendarContextAccessors.provide(() => ({
    range: new BehaviorSubject<CalendarWindow>({
      anchor,
      earlier: 0,
      later: 0,
    }),
    activeDate: new BehaviorSubject<Date>(anchor),
    visibleDate: new BehaviorSubject<Date | null>(null),
  }));

  return ctx;
}
