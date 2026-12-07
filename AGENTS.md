# Always-loaded core (small, project-wide)

@.agents/rules/project.md

@.agents/rules/code-principles.md

@.agents/rules/implementation.md

@.agents/rules/testing.md

# Domain rules - load on demand

Domain rules are NOT auto-imported. Before implementing, identify the domain
and Read the matching file from `.agents/rules/`. Re-read after long gaps if
context was compacted. Other source code: the core rules above suffice.

- `components.md` - UI surface (lib/components, lib/features, lib/sections,
  lib/guards): `data-*` variants, snippets, guards, RTL
- `styling.md` - `<style>` blocks, `.scss`, `src/style`: SCSS, tokens, theming,
  responsive mixins, RTL-safe layout
- `requests.md` - API requests, queries, mutations, mappers (lib/requests);
  fetching all pages (`useAllPagesInfiniteQuery`)
- `utils.md` - shared utilities (lib/utils)
- `performance.md` - perf work: animations, scroll handlers,
  IntersectionObservers, rxjs plumbing, bundle/boot, viewport gating
- `analytics.md` - usage tracking via HAL (lib/features/analytics): events,
  payloads, allowlist
- Tests (`*.test.ts`, `*.spec.ts`, `test/`): `testing.md` (core, already loaded)
