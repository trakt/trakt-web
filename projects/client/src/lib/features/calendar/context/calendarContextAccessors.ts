import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { CalendarContext } from './CalendarContext.ts';

export const calendarContextAccessors = defineContext<CalendarContext>();
