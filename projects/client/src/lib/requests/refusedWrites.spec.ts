import { FETCH_ERROR_EVENT } from '$lib/features/errors/constants.ts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { reactMediaRequest } from './queries/media/reactMediaRequest.ts';
import { removeMediaReactionsRequest } from './queries/media/removeMediaReactionsRequest.ts';
import { startShowRewatchingRequest } from './queries/shows/startShowRewatchingRequest.ts';
import { stopShowRewatchingRequest } from './queries/shows/stopShowRewatchingRequest.ts';
import { addListCollaboratorRequest } from './queries/users/addListCollaboratorRequest.ts';
import { deleteNoteRequest } from './queries/users/deleteNoteRequest.ts';
import { editNoteRequest } from './queries/users/editNoteRequest.ts';
import { postNoteRequest } from './queries/users/postNoteRequest.ts';
import { removeListCollaboratorRequest } from './queries/users/removeListCollaboratorRequest.ts';

const fetch = () => Promise.resolve(new Response(null, { status: 500 }));
const note = { notes: 'Great', type: 'watched' } as never;
const media = { fetch, type: 'movie', slug: 'heretic-2024' } as const;
const collaborator = { fetch, listId: 1, userSlug: 'kim' };

const writes = {
  addListCollaborator: () => addListCollaboratorRequest(collaborator),
  deleteNote: () => deleteNoteRequest({ fetch, id: 1, body: note }),
  editNote: () => editNoteRequest({ fetch, id: 1, body: note }),
  postNote: () => postNoteRequest({ fetch, body: note }),
  reactMedia: () => reactMediaRequest({ ...media, reaction: 'love' as never }),
  removeListCollaborator: () => removeListCollaboratorRequest(collaborator),
  removeMediaReactions: () =>
    removeMediaReactionsRequest({ ...media, ids: [1] as never }),
  startShowRewatching: () => startShowRewatchingRequest({ fetch, id: 1 }),
  stopShowRewatching: () => stopShowRewatchingRequest({ fetch, id: 1 }),
};

describe('refused writes', () => {
  const onPageError = vi.fn();

  afterEach(() => {
    globalThis.window.removeEventListener(FETCH_ERROR_EVENT, onPageError);
    onPageError.mockClear();
  });

  it.each(Object.entries(writes))(
    'should report a refused %s without replacing the page',
    async (name, write) => {
      globalThis.window.addEventListener(FETCH_ERROR_EVENT, onPageError);

      expect(await write()).toBe(
        name === 'addListCollaborator' ? 'failed' : false,
      );
      expect(onPageError).not.toHaveBeenCalled();
    },
  );
});
