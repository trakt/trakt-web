---
trigger: glob
globs: '**'
description: 'General implementation approach for all source code in this project.'
applyTo: '**'
---

# Implementation Guidelines

## Before Writing Code

- **Search for existing patterns first.** Check how similar functionality is
  implemented elsewhere and follow it; prefer real files as examples over
  abstract descriptions.

## Track New Features

- **Every new user-facing feature ships with usage tracking in HAL**, in the
  same PR as the feature, not as a follow-up.
- Track the meaningful interactions (open, complete, key choices), not every
  click.
- Read `analytics.md` before adding or changing an event.

## When Establishing New Patterns

- A pattern that diverges from or extends existing conventions: note it so
  documentation can be updated.
- A helper used in 2+ places: consider `lib/utils/`.

## Naming Conventions

- **PascalCase**: component names, interfaces, type aliases
- **camelCase**: variables, functions, methods
- **ALL_CAPS**: global constants only (not local constants)
- Files: components and type definitions PascalCase (`ClampedText.svelte`,
  `FilterParams.ts`); utilities/helpers camelCase (`lineClamp.ts`).

## Module Imports

- **No barrel files.** No `index.ts` whose only job is to re-export siblings.
  Import from the file that owns the symbol (e.g.
  `$lib/features/intl-overlay/createBulkIntlOverlay.ts`, not
  `$lib/features/intl-overlay/index.ts`): better tree-shaking and
  jump-to-definition, no circular-import risk through the barrel, easier
  grep on renames.
- An existing barrel that is a feature's only public surface: prefer removing it
  and updating callers over extending it. Never add re-exports to surviving
  barrels.
- **One export per file, named like the file** (minus the extension):
  `createBulkIntlOverlay.ts` exports `createBulkIntlOverlay`;
  `BulkIntlTarget.ts` exports the `BulkIntlTarget` type.
- **Unexported helpers inside the same file are fine.** The rule is about the
  public surface. Promote a module-private type, constant or helper to its own
  file only once a second module needs it. Co-located `*.spec.ts` files do not
  count as separate exports.

## TypeScript Standards

- Always use TypeScript with strict mode.
- No `any` types; use specific types or utility types.
- Use Zod for runtime validation and type inference. Define schema first, then
  derive type with `z.infer`.
- Use `Nil` type for `null | undefined`.
- Use `.nullish()` in Zod schemas for optional nullable fields.
- Use optional chaining (`?.`) and nullish coalescing (`??`).

## URL & State Management

- Use URL search parameters to represent UI state (e.g., active tabs, filters,
  drawers) to make those states shareable via links.
- When updating them, avoid polluting navigation history: replace the current
  state instead of pushing (e.g., `replaceState: true` in SvelteKit's `goto` or
  the `replacestate` property).

## Tooling (CRITICAL)

- **Formatting**: ALWAYS run `bun run format` (Biome). Prettier is only for
  `.svelte` files.
- **Rule frontmatter quoting**: YAML frontmatter properties (`globs`, `applyTo`,
  `description`, `paths`) MUST use **single quotes** (`'`), never double quotes
  (`"`). Accepted by Copilot, Antigravity (Gemini), Claude. Never change `'` to
  `"` in any rule file header.
- **Copilot compatibility**: Always keep `applyTo` property in rule frontmatter.
