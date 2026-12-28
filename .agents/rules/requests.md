---
trigger: glob
globs: 'projects/client/src/lib/requests/**'
description: 'How to implement API queries and mutation requests in lib/requests.'
applyTo: 'projects/client/src/lib/requests/**'
---

# API Requests Guidelines

`lib/requests/` integrates with two sources:

- **`@trakt/api`** - typed SDK for the Trakt v2 REST API, called via
  `api({ fetch })`.
- **`v3` endpoints** - untyped internal endpoints reached through
  `rawApiFetch`. Always define a local Zod schema for their response.

---

## Naming Conventions

| File type       | Convention                  | Example                                      |
| --------------- | --------------------------- | -------------------------------------------- |
| Query file      | `{name}Query.ts`            | `movieSummaryQuery.ts`                       |
| Mutation file   | `{name}Request.ts`          | `addToWatchlistRequest.ts`                   |
| Mapper function | `mapTo{Entity}.ts`          | `mapToMovieEntry.ts`                         |
| Model / schema  | `{EntityName}.ts`           | `MediaEntry.ts`                              |
| Export name     | camelCase matching filename | `movieSummaryQuery`, `addToWatchlistRequest` |

Files live in the matching subfolder (`queries/{domain}/`, `sync/`, `vip/`).
Params types intersect `ApiParams`.

---

## Pattern 1 - `@trakt/api` Query (`defineQuery`)

Standard single-fetch query backed by the typed SDK.

```ts
type SomeParams = { slug: string } & ApiParams;

const someRequest = ({ fetch, slug }: SomeParams) =>
  api({ fetch }).category.method({
    params: { id: slug },
    query: { extended: 'full' },
  });

export const someQuery = defineQuery({
  key: 'someKey',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: someRequest,
  mapper: (response) => mapToSomething(response.body),
  schema: SomeSchema,
  ttl: time.hours(3),
});
```

- `request` receives the full `params` object - destructure only what you need.
- `mapper` turns `response.body` (typed by the SDK) into the domain model.
- `schema` is the Zod schema of the **output**: it validates what `mapper`
  returns, not the raw API response.
- `dependencies` lists every param that should refetch when it changes. Spread
  the helpers for filters/search (see "Filter & Search Dependencies").
- `invalidations` lists the `InvalidateAction.*` tokens that bust this cache
  when mutations fire.

---

## Pattern 2 - Paginated Query (`defineInfiniteQuery`)

Same shape as Pattern 1, imported from the same `defineQuery.ts` module, with
`PaginationParams` in the params:

```ts
export const someListQuery = defineInfiniteQuery({
  key: 'someList',
  invalidations: [],
  dependencies: (params) => [params.slug, params.page, params.limit],
  request: someListRequest,
  mapper: (response) => ({
    entries: response.body.map(mapToEntry),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(EntrySchema),
  ttl: time.hours(1),
});
```

- Always use `PaginatableSchemaFactory(EntrySchema)` for `schema`.
- Always call `extractPageMeta(response.headers)` to populate `page`.
- Include `params.page` and `params.limit` in `dependencies`.

---

## Pattern 3 - `v3` Endpoint Query

Define the raw response Zod schema locally and parse with it before returning
from the request function.

```ts
export const SomeV3ResponseSchema = z.object({
  field_name: z.string(),
  nested: z.object({ value: z.number() }),
});

const someRequest = async ({ fetch, slug }: SomeParams) => {
  const response = await rawApiFetch({ fetch, path: `/v3/some/endpoint/${slug}` });

  return response.ok
    ? { body: SomeV3ResponseSchema.parse(await response.json()), status: 200 }
    : { body: undefined, status: 200 };
};

export const someV3Query = defineQuery({
  // same options as Pattern 1; mapper receives the parsed body
  mapper: (response) => mapToSomeDomainModel(response.body),
  schema: SomeDomainSchema,
});
```

- **Always** `.parse()` raw JSON - never trust unvalidated `v3` responses.
- If the endpoint can return an empty/error body, guard with `response.ok` and
  return `{ body: undefined, status: 200 }` so `mapper` receives `undefined` and
  handles it.
- Keep the raw schema (`...ResponseSchema`) and the domain schema (`...Schema`)
  separate; export the raw one only when other files need it.

---

## Pattern 4 - Mutation Request

Write operations are plain async functions, not queries.

```ts
export function someActionRequest(
  { body, fetch }: { body: SomeApiRequestBody } & ApiParams,
): Promise<boolean> {
  return api({ fetch })
    .category
    .action({ body })
    .then(({ status }) => status === 201); // or 200, 204 depending on the endpoint
}
```

For `v3` mutations use `rawApiFetch` with `method: 'POST'` / `'DELETE'` and
validate with Zod if the response body matters.

---

## Pattern 5 - Mutation Hook (`defineMutation` + `useMutation`)

Hooks never hand-roll a pending flag or call `invalidate` after a write. Wrap
the `*Request` function with `defineMutation` and drive it with `useMutation`:
query-core owns the pending state, the error state and the invalidation.

```ts
const like = useMutation(defineMutation({
  key: 'list:like',
  request: likeListRequest,
  invalidations: [InvalidateAction.List.Like],
}));

const likeList = async () => {
  track({ action: 'like' });
  await like.mutate({ listId: list.id });
};

return { likeList, isUpdating: like.isPending };
```

`useMutation` returns `mutate: (variables) => Promise<TData>`,
`isPending: Observable<boolean>`, `result: Observable<MutationObserverResult>`
and `reset: () => void`.

- `key` is a stable `{domain}:{action}` string (`'list:like'`).
- `request` is the existing `*Request` function - do not create a `*Mutation.ts`
  file for it. Variables are the request params.
- `invalidations` replaces every `await invalidate(...)` in the hook. They run
  in the shared `MutationCache` (`createMutationCache.ts`), and query-core
  awaits them before the mutation settles, so `isPending` still covers the
  invalidation window.
- A failed write (the request throws or returns `false`) shows an error toast by
  default, so never `notify` a failure yourself. Set `onFailure: 'inline'` when
  the form shows its own error, `'silent'` for background writes.
- `failureMessage` replaces the default text; `hasFailed` is for results that
  are not a plain boolean.
- `mutate` still rejects when the request throws. To reset UI after a failure,
  catch it and rethrow unless `handledFailures.has(error)` (see
  `SettingSwitch.svelte`).
- Expose the pending state under whatever name the components already use
  (`isUpdating`, `isSaving`); combine several with
  `anyTrue([a.isPending, b.isPending])`.
- Never pass per-call callbacks to `mutate`: query-core only runs those while
  the observer has listeners. Side effects go in `invalidations`, in the
  mutation options, or in the caller after `await`.
- The mutation cache is shared with the test bed (`TestProvider.svelte`), so a
  hook spec exercises the real invalidation path. Assert invalidations with
  `captureInvalidations` from `$test/beds/query/` - module mocks do not reach
  modules loaded through the Svelte provider tree.
- `useInvalidator` survives only for invalidations that are not tied to one
  request, such as the auth teardown in `useAuth`. A write hook should not
  import it.

---

## Pattern 6 - Offline-Aware Tracking Mutation

User tracking mutations (history, watchlist, ratings, favorites) must survive a
dead connection: they queue in IndexedDB and replay when connectivity returns.
The infrastructure lives in `lib/features/offline/`.

**Hooks never call these request functions directly.** They go through
`executeOrEnqueue`, which runs the request when online and queues it (deduped by
media key set, latest intent wins) on network failure. It is the mutation's
`request` (Pattern 5), and `whenExecuted` keeps the invalidation off the queued
path - a queued action carries its own tokens and invalidates when it replays:

```ts
const invalidations = [InvalidateAction.Watchlisted(type)];

const addition = useMutation(defineMutation({
  key: 'watchlist:add',
  request: () =>
    executeOrEnqueue({
      endpoint: 'watchlist:add',
      keys: media.map((item) => toMediaKey(type, item.id)),
      body,
      invalidations,
    }),
  invalidations: whenExecuted(invalidations),
}));
```

A server refusal is not queued: `executeOrEnqueue` rejects, so `'executed'`
always means the write was accepted.

State the hook reads before the write - an orphaned rating, a history snapshot
an undo needs - belongs inside `request` and comes back as the mutation data, so
`isPending` covers the read too.

The matching read store overlays the pending queue so the UI reflects the action
while offline (see `useIsWatched` / `useIsWatchlisted`):

```ts
const pending = findPendingOverride({ actions: $actions, domain, keys });
if (pending) return isAddEndpoint(pending.endpoint);
// ...fall through to server state
```

### Adding a new offline-queueable action

1. Add the endpoint to `OfflineActionEndpointSchema`
   (`offline/models/OfflineActionEndpoint.ts`) - format `{domain}:{add|remove}`.
2. Map its body type in `offline/models/OfflineActionBody.ts`.
3. Register the executor in `offline/_internal/executeOfflineAction.ts`
   (endpoint -> existing `*Request` function).
4. Route the hook's write through `executeOrEnqueue` inside a `defineMutation`
   `request`, with `toMediaKey` keys and the same `InvalidateAction` tokens on
   both the action and `whenExecuted`.
5. Overlay the read store with `findPendingOverride` + `isAddEndpoint`.
6. If replaying the action can duplicate server-side effects (like extra history
   plays), extend the reconcile step
   (`offline/_internal/findDuplicateWatch.ts`); idempotent actions (watchlist,
   ratings, favorites) skip it.

Keep real-time actions (e.g. check-in) out of the queue - replaying them after
the fact is semantically wrong.

---

## Pattern 7 - Direct Third-Party API

Third-party APIs the browser calls itself (Klipy, in `queries/gifs/`). Klipy's
integration requirements forbid routing its traffic through our own servers, so
the app key is a build-time global inlined by Vite (`KLIPY_API_KEY`, declared in
`src/app.d.ts`) rather than a server-held secret. From `lib/requests` this is
Pattern 3 against an absolute url - except that an upstream failure throws
rather than answering an empty body:

```ts
if (!response.ok) {
  throw new Error(`Klipy request failed: ${path} (${response.status})`);
}
```

- **Never answer a failed read with an empty body.** Pattern 3's
  `{ status: 200, body: undefined }` fallback is safe for a one-shot read, but
  behind `defineQuery` it caches the outage as a successful empty result for the
  whole `ttl` - and the idb persister replays it across reloads. Throw inside
  the request function instead: it rejects before `isValidResponse` runs, so the
  query retries without firing the global fetch-error banner.
- Keep url construction in one place (`_internal/klipyUrl.ts`) so the key and
  host are never spelled out at a call site.
- A key that ships in the bundle is only acceptable when the provider intends
  it. Do not reach for this pattern to avoid writing a server route.
- Validate every entry on its own with `safeParse` when the upstream mixes item
  kinds (Klipy returns ads inline with gifs) - a whole-array parse would drop a
  usable page over one foreign entry.
- MSW handlers carry the upstream origin, with the key as a path param
  (`https://api.klipy.com/api/v1/:key/...`).
- Add the upstream host to `img-src` / `connect-src` in `src/app.html` - the CSP
  is enforced and failures are silent.

---

## Mappers

- Pure functions - no side effects, no API calls.
- Named `mapTo{DomainType}(apiResponse): DomainType`.
- Live in `_internal/` if reused across queries; inline or exported from the
  query file if used once or twice.
- When extending an existing mapper (e.g. adding a field), prefer `.extend()` on
  the schema over duplicating.

When the API already returns a value (a status, a level, a label, a total), the
mapper reads it as is. Do not recompute it from other fields, and do not
override it with a client rule. Deriving what the API does not send is the
mapper's job; second-guessing what it does send makes clients disagree.

```ts
// Bad - the API sends status, the client rebuilds it from other fields
const isOverdue = new Date(response.due_at) < new Date() && !response.paid;

// Good - the mapper reads the API's own field
const isOverdue = response.status === 'overdue';
```

### Images

- Media images (posters, fanart, logos, headshots, thumbs, screenshots) are
  built from the trakt id with `toMediaImageUrl`. Don't add `images` to
  `extended` for them.
- Keep `images` only where the URL can't be built: user avatars (Gravatar
  fallback, `?v=` on upload), list posters, and the YIR/MIR resources.
- When a response does carry `images`, mappers treat an empty slot as missing
  and map it to the placeholder.

---

## Models

Zod schema first, type via `z.infer` (see `implementation.md`). Export both
`EntitySchema` and `Entity` from the same file. Use `.optional()` for fields that
may be absent, `.nullish()` for optional nullable ones.

---

## Invalidations

`InvalidateAction.*` (`$lib/requests/models/InvalidateAction.ts`) declares which
mutations bust a query's cache, e.g. `InvalidateAction.Watchlisted('movie')`,
`InvalidateAction.MarkAsWatched('episode')`, `InvalidateAction.List.Created`.
Leave `invalidations: []` for queries that never need external cache busting.

---

## TTL Reference

`Infinity` should never be used for TTL.

| Data freshness                    | Value                                    |
| --------------------------------- | ---------------------------------------- |
| Stable (summaries, translations)  | `time.hours(12)`                         |
| Normal (lists, ratings)           | `time.hours(3)` or `time.hours(6)`       |
| Frequently changing               | `time.minutes(30)` or `time.minutes(15)` |
| Real-time (watchers, now playing) | `time.minutes(5)` or lower               |

---

## Filter & Search Dependencies

When a query accepts `FilterParams` or `SearchParams`, spread the helpers from
`_internal/getGlobalFilterDependencies.ts` and
`_internal/getRecordDependencies.ts` into `dependencies`:

```ts
dependencies: (params) => [
  params.limit,
  params.page,
  ...getGlobalFilterDependencies(params.filter),
  params.theme,
  ...getRecordDependencies(params.search),
],
```

---

## Conditional Queries

Use `enabled: (params) => Boolean(params.slug)` to skip fetching while a
required param is not available yet (e.g. a slug or id that resolves
asynchronously).

Do not use `enabled` to hide a call the viewer can never make (signed out, not
the owner, missing permission). A param that is empty for that reason means the
caller is mounted for the wrong audience. Gate the caller with a guard instead
(see "Guard Components" in `components.md`), so the query never exists for that
audience.

---

## Authenticated vs Unauthenticated

| Client                         | When to use                                          |
| ------------------------------ | ---------------------------------------------------- |
| `api({ fetch })`               | Default - attaches Bearer token if user is signed in |
| `unauthorizedApi({ fetch })`   | Public endpoints that must not send auth headers     |
| `rawApiFetch({ fetch, path })` | `v3` and other non-SDK endpoints - authenticated    |

---

## Fetching all pages automatically

When a caller needs ALL pages (not user-triggered pagination), use
`useAllPagesInfiniteQuery` (`$lib/features/query/useQuery.ts`) instead of
`useInfiniteQuery`. It calls `fetchNextPage()` after each page lands until
`hasNextPage` is false, with a live QueryClient guard against duplicate fetches
across observers.

```ts
const query = useAllPagesInfiniteQuery(someListQuery({ slug, limit: 1000 }));
const entries = query.pipe(map((q) => q.data?.pages.flatMap((p) => p.entries) ?? []));
```

Use `useInfiniteQuery` only when pages load on demand ("load more" button,
scroll pagination). Never put manual `tap + fetchNextPage` logic on a query.
