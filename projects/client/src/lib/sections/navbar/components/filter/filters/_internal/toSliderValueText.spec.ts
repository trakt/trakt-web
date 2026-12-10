import * as m from '$lib/features/i18n/messages.ts';
import { describe, expect, it } from 'vitest';
import { toSliderValueText } from './toSliderValueText.ts';

const RANGE = { min: 0, max: 10 };

describe('util: toSliderValueText', () => {
  it('should show all when the value spans the full range', () => {
    expect(toSliderValueText({ value: RANGE, range: RANGE })).toBe(
      m.option_text_all(),
    );
  });

  it('should format a partial range with the given formatter', () => {
    expect(
      toSliderValueText({
        value: { min: 7, max: 10 },
        range: RANGE,
        formatter: (value) => `${value}/10`,
      }),
    ).toBe(m.list_summary_range_between({ min: '7/10', max: '10/10' }));
  });
});
