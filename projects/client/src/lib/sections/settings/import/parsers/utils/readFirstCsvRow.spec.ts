import { describe, expect, it } from 'vitest';
import { readFirstCsvRow } from './readFirstCsvRow.ts';

const toFile = (text: string) => new File([text], 'export.csv');

describe('util: readFirstCsvRow', () => {
  it('should return the first row keyed by header', async () => {
    const file = toFile('episode_id,created_at\n1,2020-01-01\n2,2021-01-01');

    expect(await readFirstCsvRow(file)).toEqual({
      episode_id: '1',
      created_at: '2020-01-01',
    });
  });

  it('should skip blank lines before the first row', async () => {
    const file = toFile('episode_id,created_at\n\n\n1,2020-01-01');

    expect(await readFirstCsvRow(file)).toEqual({
      episode_id: '1',
      created_at: '2020-01-01',
    });
  });

  it('should return nothing for a file with only a header', async () => {
    expect(await readFirstCsvRow(toFile('episode_id'))).toBeUndefined();
  });
});
