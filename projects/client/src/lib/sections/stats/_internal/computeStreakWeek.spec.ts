import { describe, expect, it } from 'vitest';
import { computeStreakWeek } from './computeStreakWeek.ts';

const LOCALE = 'en';

// Wednesday, January 15, 2025
const NOW = new Date(2025, 0, 15, 12);

describe('computeStreakWeek', () => {
  it('should lay out the seven days of the current week', () => {
    const { days } = computeStreakWeek({
      movieDates: [],
      episodeDates: [],
      now: NOW,
      locale: LOCALE,
    });

    expect(days).toHaveLength(7);
    expect(days.at(0)?.date.getDate()).toBe(12);
    expect(days.at(6)?.date.getDate()).toBe(18);
  });

  it('should flag today and the future', () => {
    const { days } = computeStreakWeek({
      movieDates: [],
      episodeDates: [],
      now: NOW,
      locale: LOCALE,
    });

    expect(days.map((day) => day.isToday)).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
      false,
    ]);
    expect(days.map((day) => day.isFuture)).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  it('should count movies and episodes per day', () => {
    const { days } = computeStreakWeek({
      movieDates: [new Date(2025, 0, 13, 20)],
      episodeDates: [new Date(2025, 0, 13, 21), new Date(2025, 0, 13, 22)],
      now: NOW,
      locale: LOCALE,
    });

    const monday = days.at(1);
    expect(monday?.movies).toBe(1);
    expect(monday?.episodes).toBe(2);
    expect(monday?.count).toBe(3);
  });

  it('should ignore watches dated in the future', () => {
    const { days } = computeStreakWeek({
      movieDates: [new Date(2025, 0, 17, 20)],
      episodeDates: [],
      now: NOW,
      locale: LOCALE,
    });

    expect(days.at(5)?.count).toBe(0);
  });

  it('should report whether today is done', () => {
    const idle = computeStreakWeek({
      movieDates: [new Date(2025, 0, 14, 20)],
      episodeDates: [],
      now: NOW,
      locale: LOCALE,
    });
    const done = computeStreakWeek({
      movieDates: [new Date(2025, 0, 15, 9)],
      episodeDates: [],
      now: NOW,
      locale: LOCALE,
    });

    expect(idle.isTodayDone).toBe(false);
    expect(done.isTodayDone).toBe(true);
  });

  it('should only call a week perfect when all seven days are punched', () => {
    const everyDay = Array.from(
      { length: 7 },
      (_, index) => new Date(2025, 0, 12 + index, 10),
    );

    const midweek = computeStreakWeek({
      movieDates: everyDay,
      episodeDates: [],
      now: NOW,
      locale: LOCALE,
    });
    const weekend = computeStreakWeek({
      movieDates: everyDay,
      episodeDates: [],
      now: new Date(2025, 0, 18, 23),
      locale: LOCALE,
    });

    expect(midweek.isPerfect).toBe(false);
    expect(weekend.isPerfect).toBe(true);
  });
});
