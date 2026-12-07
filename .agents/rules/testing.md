---
trigger: glob
globs: '**/*.{test,spec}.ts'
description: 'Testing philosophy, file organization, test beds, and MSW mocking guidelines.'
applyTo: '**/*.{test,spec}.ts'
---

# Testing Guidelines

Vitest + `@testing-library/svelte` in jsdom.

## File Organization

- **Colocated tests**: `*.spec.ts` or `*.test.ts` next to the source file.
- **Test beds**: `test/beds/` has factories for queries, stores, component renders.
- **Mocks**: MSW for request mocking (`src/mocks/`); env mocks in `test/mocks/`.
- **Setup**: `vitest-setup.ts` initializes MSW and mocks browser APIs
  (IntersectionObserver, matchMedia, localStorage, etc.).

## Running Tests

- From `projects/client/`: `bun run test:unit` (vitest). Pass paths after the
  script name: `bun run test:unit --run <paths>`.
- Run `bun run i18n:prepare` before `bun run check`; without the generated
  messages the check reports thousands of missing `m.*` errors.

## Testing Philosophy

- **Test pure functions**: focus on business logic and data transformations.
  Easy to test without mocks.
- **Test behavior, not implementation**: verify what code does, not how.
- Side effects belong at integration level, not unit.
- Use MSW to mock API responses rather than mocking fetch directly.

## Test Beds

Always use helpers in `test/beds/` instead of constructing underlying RxJS /
Svelte machinery by hand.

- **`runQuery`** (`$test/beds/query/runQuery.ts`): awaits the first (or first
  matching) emission of any RxJS `Observable` from a `use*` hook or composable.
- **`createTestBedQuery`** / `createTestBedInfiniteQuery`
  (`$test/beds/query/`): wrap `defineQuery` / `defineInfiniteQuery` outputs
  before passing them to `runQuery`.
- **`renderComponent`**: use when a component needs context providers from the
  test bed. Plain `render(...)` from `@testing-library/svelte` is fine for
  simple prop-driven components.

```ts
const result = await runQuery({
  factory: () => createTestBedQuery(streamingSourcesQuery({})),
  waitFor: (value) => value !== undefined, // optional gate
  mapper: (response) => response?.data, // optional projection
});
```

## MSW Mock Data Conventions

Mock files live in `src/mocks/` and follow a strict shape - preserve it when
adding fixtures.

```
src/mocks/
  server.ts                              # MSW server bootstrap
  handlers/{domain}.ts                   # http.get(...) handlers per domain
  data/{domain}/response/{Entity}ResponseMock.ts   # raw API response shape
  data/{domain}/mapped/{Entity}MappedMock.ts       # post-mapper domain model shape
```

- `{domain}` may be a multi-segment path (e.g. `summary/episodes/silo`).
- **`response/`** mocks mirror the raw API payload, used by MSW handlers. Type
  them with the schema-derived response type (`models/*Response.ts`).
- **`mapped/`** mocks mirror the output of the corresponding `mapTo*` function,
  used as the expected value in assertions.
- Handler URLs use the `http://localhost/...` origin and match the SDK path,
  e.g. `http.get(url, () => HttpResponse.json(mock))` with
  `url = http://localhost/movies/${slug}`.

## Describe / It Conventions

- Top-level `describe` labels the unit under test, optionally prefixed by kind:
  `describe('store: useMovie', ...)`, `describe('util: findRegionalIntl', ...)`,
  `describe('streamingSourcesQuery', ...)`.
- Nested `describe` blocks group by scenario (e.g. `'movie: Heretic (2024)'`,
  `'for shows'`).
- `it` titles read as sentences starting with `'should ...'`.

## Path Aliases (test-specific)

- `$test`: test beds and helpers (`$test/beds/query/...`)
- `$mocks`: mock response and mapped fixtures, MSW handlers

Never import from `test/` or `src/mocks/` via relative paths.
