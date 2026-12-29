import type { UniversalImportItem } from '$lib/sections/settings/import/ImportTypes.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { fireEvent, screen, waitFor } from '@testing-library/svelte';
import { of } from 'rxjs';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RawImport from './RawImport.svelte';

const mocks = vi.hoisted(() => ({
  parse: vi.fn(),
  url: { set: (_: URL) => {} },
}));

vi.mock('$app/state', async () => {
  const { createStateValue } = await import(
    '$test/beds/svelte/createStateValue.svelte.ts'
  );
  const url = createStateValue(new URL('http://localhost/settings/data'));
  mocks.url.set = url.set;

  return {
    page: {
      get url() {
        return url.value;
      },
      route: { id: null },
      state: {},
    },
    navigating: { type: null, from: null, to: null },
  };
});

vi.mock('$lib/stores/css/useMedia.ts', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('$lib/stores/css/useMedia.ts')>();

  return {
    ...original,
    useMedia: (query: string) =>
      of(query === original.WellKnownMediaQuery.desktop),
  };
});

vi.mock('../import/parsers/getParser.ts', () => ({
  getParser: () => ({ parse: mocks.parse }),
}));

const selectSource = async (source: string) => {
  mocks.url.set(new URL(`http://localhost/settings/data?source=${source}`));
  await tick();
};

const ITEM: UniversalImportItem = {
  action: 'history',
  type: 'movie',
  ids: { imdb: 'tt0113277' },
  title: 'Heat',
};

const reviewButton = () =>
  screen.queryByRole('button', { name: m.button_label_start_import() });

async function dropFile() {
  const dropzone = await waitFor(() => {
    const node = document.querySelector('.trakt-import-dropzone');
    if (!node) throw new Error('Expected a dropzone');
    return node;
  });

  await fireEvent(
    dropzone,
    new CustomEvent('files', { detail: { files: [new File([''], 'a.csv')] } }),
  );
}

describe('RawImport', () => {
  beforeEach(async () => {
    setAuthorization(true);
    mocks.parse.mockReset();
    await selectSource('imdb');
  });

  it('should review the file once it is parsed', async () => {
    mocks.parse.mockResolvedValue([ITEM]);
    renderComponent(RawImport, { props: {} });

    await dropFile();

    await waitFor(() => expect(reviewButton()).not.toBeNull());
  });

  it('should fall back to the default source for an unknown one', async () => {
    await selectSource('constructor');
    renderComponent(RawImport, { props: {} });

    await waitFor(() =>
      expect(document.querySelector('.trakt-import-dropzone')).not.toBeNull(),
    );
  });

  it('should not review a file of the previous source', async () => {
    const { promise, resolve } = Promise.withResolvers<UniversalImportItem[]>();
    mocks.parse.mockReturnValue(promise);
    renderComponent(RawImport, { props: {} });

    await dropFile();
    await selectSource('letterboxd');
    resolve([ITEM]);
    await promise;
    await tick();

    expect(reviewButton()).toBeNull();
    expect(document.querySelector('.trakt-import-dropzone')).not.toBeNull();
  });

  it('should not review an old file after switching away and back', async () => {
    const { promise, resolve } = Promise.withResolvers<UniversalImportItem[]>();
    mocks.parse.mockReturnValue(promise);
    renderComponent(RawImport, { props: {} });

    await dropFile();
    await selectSource('letterboxd');
    await selectSource('imdb');
    resolve([ITEM]);
    await promise;
    await tick();

    expect(reviewButton()).toBeNull();
  });
});
