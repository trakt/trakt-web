import { describe, expect, it, vi } from 'vitest';
import { withPathValues } from './withPathValues.ts';

const setup = () => {
  const summary = vi.fn().mockResolvedValue({ status: 200 });
  return { summary, client: withPathValues({ movies: { summary } }) };
};

describe('util: withPathValues', () => {
  it.each(['heretic-2024', 'movie,show', 'user.name', 'año'])(
    'should pass %s through',
    async (id) => {
      const { summary, client } = setup();

      await client.movies.summary({ params: { id } });

      expect(summary).toHaveBeenCalledWith({ params: { id } });
    },
  );

  it.each([
    ['one/two', 'one%2Ftwo'],
    ['one\\two', 'one%5Ctwo'],
    ['one?two', 'one%3Ftwo'],
    ['one#two', 'one%23two'],
    ['one%2Ftwo', 'one%252Ftwo'],
  ])('should encode %s', async (id, expected) => {
    const { summary, client } = setup();

    await client.movies.summary({ params: { id } });

    expect(summary).toHaveBeenCalledWith({ params: { id: expected } });
  });

  it.each([
    '.',
    '..',
    'one/../two',
    '%2e%2E',
    '.\t.',
    '.\n.',
    '.\r.',
    '.. ',
    '%2e\t%2e',
  ])('should reject %j', async (id) => {
    const { summary, client } = setup();

    await expect(client.movies.summary({ params: { id } })).rejects.toThrow(
      'Invalid path value',
    );
    expect(summary).not.toHaveBeenCalled();
  });

  it('should keep the query and body as they are', async () => {
    const { summary, client } = setup();
    const args = { query: { q: 'a/b?' }, body: { text: '../' } };

    await client.movies.summary(args);

    expect(summary).toHaveBeenCalledWith(args);
  });

  it('should keep numbers as they are', async () => {
    const { summary, client } = setup();

    await client.movies.summary({ params: { id: 1 } });

    expect(summary).toHaveBeenCalledWith({ params: { id: 1 } });
  });
});
