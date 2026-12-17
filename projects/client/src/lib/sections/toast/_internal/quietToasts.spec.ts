import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { isToastQuiet } from './isToastQuiet.ts';
import { quietToasts } from './quietToasts.ts';

describe('util: quietToasts', () => {
  it('should stay quiet until every hold is released', async () => {
    const releaseFirst = quietToasts();
    const releaseSecond = quietToasts();
    expect(await firstValueFrom(isToastQuiet)).toBe(true);

    releaseFirst();
    expect(await firstValueFrom(isToastQuiet)).toBe(true);

    releaseSecond();
    expect(await firstValueFrom(isToastQuiet)).toBe(false);
  });
});
