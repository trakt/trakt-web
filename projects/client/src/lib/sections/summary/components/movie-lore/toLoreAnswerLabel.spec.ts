import { describe, expect, it } from 'vitest';
import { toLoreAnswerLabel } from './toLoreAnswerLabel.ts';

describe('toLoreAnswerLabel', () => {
  it.each([
    ['required', 1, 1, 'Yes. One to watch first.'],
    ['required', 2, 2, 'Yes. Two to watch first.'],
    ['required', 4, 3, 'Yes. 3 to watch first.'],
    ['required', 4, 4, 'Yes. 4 to watch first.'],
    ['helpful', 3, 1, 'It helps. One to watch first.'],
    ['helpful', 3, 2, 'It helps. Two to watch first.'],
    ['helpful', 5, 5, 'It helps. 5 to watch first.'],
  ] as const)(
    'should answer %s with %i must-watch and %i unseen as "%s"',
    (verdict, totalCount, unseenCount, expected) => {
      expect(toLoreAnswerLabel({ verdict, totalCount, unseenCount })).toBe(
        expected,
      );
    },
  );

  it.each(['required', 'helpful'] as const)(
    'should say the viewer is ready once every %s title is seen',
    (verdict) => {
      expect(
        toLoreAnswerLabel({ verdict, totalCount: 2, unseenCount: 0 }),
      ).toBe("You're ready.");
    },
  );

  it('should say to jump right in when the movie works on its own', () => {
    expect(
      toLoreAnswerLabel({
        verdict: 'not_needed',
        totalCount: 0,
        unseenCount: 0,
      }),
    ).toBe('No. Jump right in.');
  });

  it('should say to jump right in when nothing is must-watch', () => {
    expect(
      toLoreAnswerLabel({ verdict: 'required', totalCount: 0, unseenCount: 0 }),
    ).toBe('No. Jump right in.');
  });
});
