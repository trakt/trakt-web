import { describe, expect, it } from 'vitest';
import { toPlainText } from './toPlainText.ts';

describe('util: toPlainText', () => {
  it('should drop link targets and emphasis markers', () => {
    expect(
      toPlainText(
        'Known for [*Doctor Who*](/shows/doctor-who-2005) and **Broadchurch**.',
      ),
    ).toBe('Known for Doctor Who and Broadchurch.');
  });

  it('should keep asterisks inside words', () => {
    expect(toPlainText('Known for M*A*S*H and *M*A*S*H* reruns.')).toBe(
      'Known for M*A*S*H and M*A*S*H reruns.',
    );
  });
});
