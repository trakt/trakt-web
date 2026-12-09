import { getLanguageAndRegion, getLocale } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import { getYearsDifference } from '$lib/utils/date/getYearsDifference.ts';
import { toHumanLongDate } from '$lib/utils/formatting/date/toHumanLongDate.ts';
import { toMeasurement } from '$lib/utils/formatting/number/toMeasurement.ts';
import type { SummaryHeaderFact } from '../../header-kit/SummaryHeaderFact.ts';

type MapToPersonFactsProps = {
  person: PersonSummary;
  now: Date;
};

/**
 * A person's facts in the summary header's own fact shape: born, then died or
 * age, then height. Missing parts are left out.
 *
 * `value` is the bare figure for the labelled layout; `inlineValue` stands
 * alone on the meta line under the name, so each says what it is ("Born
 * March 17, 1990", "Age 36"). Someone who has died reads as a life span
 * instead ("March 14, 1933 – December 1, 2026", "Aged 93"): the birthday
 * carries both dates and the date of death carries the age at death, so the
 * labelled layout keeps its separate values.
 */
export function mapToPersonFacts({
  person,
  now,
}: MapToPersonFactsProps): ReadonlyArray<SummaryHeaderFact> {
  const locale = getLocale();
  const { language } = getLanguageAndRegion();
  const facts: SummaryHeaderFact[] = [];

  if (person.birthday) {
    const birthday = toHumanLongDate(person.birthday, language);
    facts.push({
      key: 'birthday',
      label: m.header_birthday(),
      value: birthday,
      inlineValue: person.deathDate
        ? m.text_person_life_span({
            born: birthday,
            died: toHumanLongDate(person.deathDate, language),
          })
        : m.text_person_born({ date: birthday }),
    });
  }

  if (person.deathDate) {
    const deathDate = toHumanLongDate(person.deathDate, language);
    facts.push({
      key: 'death-date',
      label: m.header_date_of_death(),
      value: deathDate,
      inlineValue: person.birthday
        ? m.text_person_aged({
            age: getYearsDifference(person.birthday, person.deathDate),
          })
        : `${m.header_date_of_death()} ${deathDate}`,
    });
  }

  if (person.birthday && !person.deathDate) {
    const age = getYearsDifference(person.birthday, now).toString();
    facts.push({
      key: 'age',
      label: m.header_age(),
      value: age,
      inlineValue: `${m.header_age()} ${age}`,
    });
  }

  if (person.height) {
    const height = toMeasurement(person.height / 100, locale);
    facts.push({
      key: 'height',
      label: m.header_height(),
      value: height,
      inlineValue: height,
    });
  }

  return facts;
}
