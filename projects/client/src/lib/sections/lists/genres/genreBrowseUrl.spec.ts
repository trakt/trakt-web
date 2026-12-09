import { describe, expect, it } from 'vitest';
import { genreBrowseUrl } from './genreBrowseUrl.ts';

describe('util: genreBrowseUrl', () => {
  it('should preselect the genre', () => {
    expect(genreBrowseUrl('horror')).toBe(
      '/discover/genres/horror?genres=horror',
    );
  });

  it('should keep hyphenated genres intact', () => {
    expect(genreBrowseUrl('science-fiction')).toBe(
      '/discover/genres/science-fiction?genres=science-fiction',
    );
  });
});
