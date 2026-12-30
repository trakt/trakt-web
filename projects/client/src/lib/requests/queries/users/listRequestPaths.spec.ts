import { describe, expect, it, vi } from 'vitest';
import { addListCollaboratorRequest } from './addListCollaboratorRequest.ts';
import { addToListRequest } from './addToListRequest.ts';
import { removeListCollaboratorRequest } from './removeListCollaboratorRequest.ts';

const requestedUrl = async (
  send: (fetch: typeof globalThis.fetch) => Promise<unknown>,
) => {
  const fetch = vi.fn((_input: RequestInfo | URL) =>
    Promise.resolve(new Response(null, { status: 201 })),
  );
  await send(fetch as unknown as typeof globalThis.fetch);

  return `${fetch.mock.calls.at(0)?.at(0)}`;
};

describe('list request paths', () => {
  it.each([
    ['sean.o-brien', '/lists/1/collaborators/sean.o-brien'],
    ['one/two?a', '/lists/1/collaborators/one%2Ftwo%3Fa'],
  ])('should address the collaborator %s', async (userSlug, expected) => {
    const added = await requestedUrl((fetch) =>
      addListCollaboratorRequest({ fetch, listId: 1, userSlug }),
    );
    const removed = await requestedUrl((fetch) =>
      removeListCollaboratorRequest({ fetch, listId: 1, userSlug }),
    );

    expect(added.endsWith(expected)).toBe(true);
    expect(removed.endsWith(expected)).toBe(true);
  });

  it.each([
    [undefined, 12, '/users/me/lists/12/items'],
    ['sean', 'my-list', '/users/sean/lists/my-list/items'],
    ['a/b', 'c?d', '/users/a%2Fb/lists/c%3Fd/items'],
  ])('should address the list of %s', async (userId, listId, expected) => {
    const url = await requestedUrl((fetch) =>
      addToListRequest({ fetch, userId, listId, body: {} }),
    );

    expect(url.endsWith(expected)).toBe(true);
  });
});
