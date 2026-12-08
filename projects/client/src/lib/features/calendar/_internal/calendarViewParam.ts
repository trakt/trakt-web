import { goto } from '$app/navigation';
import {
  type CalendarView,
  CalendarViewSchema,
} from '../models/CalendarView.ts';

const VIEW_PARAM = 'view';

export function calendarViewParam(searchParams: URLSearchParams) {
  return {
    view: CalendarViewSchema.nullable()
      .catch(null)
      .parse(searchParams.get(VIEW_PARAM)),
    setView: (view: CalendarView) => {
      const url = new URL(globalThis.location.href);
      url.searchParams.set(VIEW_PARAM, view);
      goto(url, { replaceState: true, noScroll: true, keepFocus: true });
    },
  };
}
