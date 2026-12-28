---
trigger: glob
globs: 'projects/client/src/lib/{components,features,sections,guards}/**'
description: 'Architecture, patterns, and conventions for lib/components, lib/features, lib/sections, and lib/guards.'
applyTo: 'projects/client/src/lib/{components,features,sections,guards}/**'
---

# Components, Features & Sections Guidelines

## Overview

| Directory        | Role                                                                          |
| ---------------- | ----------------------------------------------------------------------------- |
| `lib/components` | Generic, reusable UI primitives - zero domain knowledge, no API shapes or app state |
| `lib/features`   | Self-contained stateful feature modules: providers, contexts, store hooks, domain sub-components |
| `lib/sections`   | Page-level composition - knows domain data shapes, composes features + components |
| `lib/guards`     | Conditional rendering gates (`RenderFor`, `RenderForFeature`)                 |

---

## The `_internal/` Rule

`_internal/` folders enforce file-private visibility:

> **A file inside any `_internal/` folder may only be imported by files inside
> its parent folder or that `_internal/` itself.**

Never import from another folder's `_internal/`. If a helper, sub-component or
context factory is needed outside its parent folder (or by 2+ sibling folders),
uplift it to the parent folder or to `lib/components/`.

```
lib/features/search/_internal/createSearchContext.ts  <- used only inside search
lib/features/search/SearchProvider.svelte             <- imports it (ok)
lib/features/upsell/UpsellCta.svelte                  <- importing it (WRONG)
```

---

## Svelte 5 Runes

Runes mode only. Never use `export let`, `$:` or `createEventDispatcher`.

- Avoid `$effect` and `$effect.pre` unless absolutely necessary.
- Avoid `$bindable`: pass a prop plus a callback (`isOpen` + `onToggle`) so props
  stay `const` and state has one owner.
- A snippet named like one of the component's own props renders itself (stack
  overflow). Rename the prop when destructuring: `{ trigger: badge }`.
- Components with 3+ props get a separate `<Component>Props.ts` file (in the
  component folder or `_internal/`), e.g.
  `lib/components/buttons/TraktButtonProps.ts`.
- Use `Snippet` (`{#snippet}` / `{@render}`) for slot-like composition, never
  the legacy slot API.

---

## Keying `{#each}` Blocks

Key on identity the data owns, never on what the row renders. Translated
strings collide per locale and formatted values collide after rounding; Svelte
throws `each_key_duplicate` and blanks the page, so the crash passes review and
passes in English.

```svelte
{#each rows as row (row.title)}       <!-- Bad: i18n output -->
{#each rows as row (row.mediaKind)}   <!-- Good: identity the row owns -->
```

- No natural identifier: give the data one at the source (a `key` field on the
  mapper output).
- Positional keys (`(index)`) only when the array carries no identity of its own
  (skeleton placeholders, fixed-length layouts). If a row maps to a real datum,
  key on it, even when positionally derived.
- Backend ids are only as unique as the endpoint guarantees. If an upstream list
  can repeat an id, dedupe in the mapper; do not key on something else.
- The ESLint `require-each-key` rule catches a missing key, not an unstable one.

---

## Extending a Primitive: Slots, Not Domain Props

`lib/components` primitives stay domain free when **modified**, not just when
placed. If a feature needs one to render something new, add a `Snippet` slot and
let the feature fill it, with any styling specific to that content.

```svelte
<!-- Bad: primitive knows one feature's data -->  { previewUrl?: HttpsUrl | Nil }
<!-- Good: renders what it is handed -->          { content?: Snippet }
```

Still props: generic options (`size`, `variant`, `aria-label`) and anything that
gates behaviour rather than renders.

---

## Restyling a Shared Component

Do not restyle a shared component from its consumer (no `:global(.trakt-button)`
overrides). Use its props first (`style`, `variant`, `color`, `size`), then its
documented CSS variable hooks. If the look does not exist, add it to the
component so every caller gets it.

The tell is duplication: if the override reaches for the same tokens or repeats
the hover and disabled rules the component already has, the component already
does it. One-off surfaces (landing, marketing pages) can override locally;
anything reused across the app should not.

---

## One Implementation per Control

A new look for an existing control is a variant of that control, never a copy of
it (a forked `Switch.svelte` duplicates markup, input wiring and state rules, and
every later fix lands twice). Put the shared markup and behaviour in one base
under `_internal/` and render each look through a variant. A public wrapper per
look is fine when the looks need different props (e.g. a narrower `SwitchProps`),
as long as it only forwards to the base:
`<SwitchBase variant="novelty" {color} {...props} />`.

Reference: `lib/components/toggles/_internal/SwitchBase.svelte`.

### Shared pieces to reach for first

| Need                                                   | Use                                                         |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| A drawer whose content fades in once it has opened     | `lib/components/drawer/FadeInDrawer.svelte`                 |
| A tag that renders as `TextTag` or `StemTag` by `type` | `lib/components/tags/TagByType.svelte`                      |
| The masked edge ring on a dialog surface               | `@include dialog-edge-ring` from `$style/scss/mixins/index` |
| The `action` / `normal` / `dropdown-item` button style | `lib/components/buttons/ActionStyle.ts`                     |
| Reset and save buttons for a stored filter             | `lib/features/filters/StoredFilterActions.svelte`           |
| The VIP usage limit warning                            | `lib/sections/components/UsageLimitWarning.svelte`          |

`FadeInDrawer` adds no class of its own, so a drawer host that styles its own
scoped class on the content wrapper keeps the plain `Drawer`.

---

## A Component Owns Its Whole Concern

Whatever a shared component draws or decides stays inside it: its states,
variants, the feature flag that gates it and the styles it replaces. Callers
choose options (`size`, `variant`, `placement`), never how it works.

It has leaked when callers:

- read the same flag or store as the component to decide how to style around it;
- toggle a class to undo their own styles while the component is shown;
- add a marker attribute or wrapper so the component's behaviour works;
- each repeat the same variant to value map.

The tell is the size of a change: adding a variant or removing a flag should
touch the component and its tokens, not every caller. Map variants to tokens once
(one `[data-*]` rule set in a shared style file) and let each component read the
variables.

---

## Provider Pattern

Feature providers are thin shells calling a context factory from `_internal/`:

```svelte
<!-- features/search/SearchProvider.svelte -->
<script lang="ts">
  import { iffy } from '$lib/utils/function/iffy.ts';
  import { createSearchContext } from './_internal/createSearchContext.ts';
  const { children }: { children: Snippet } = $props();
  iffy(createSearchContext);
</script>

{@render children()}
```

| File                            | Purpose                                                  |
| ------------------------------- | -------------------------------------------------------- |
| `SearchProvider.svelte`         | Provider shell component                                 |
| `_internal/createSearchContext.ts` | Calls `setContext`, returns context object            |
| `_internal/getSearchContext.ts` | Wraps `getContext` with proper typing, called by children |
| `_internal/SearchContext.ts`    | TypeScript type for context object                       |

---

## `use*` Hooks (Feature Stores)

Feature state is exposed via `use*` functions returning reactive RxJS-based
state, e.g. `useUser` in `features/auth/stores/useUser.ts`.

- Live in `features/{domain}/stores/` (or `stores/_internal/`)
- Name always starts with `use`
- Return `$derived` values, not raw observables
- Do **not** import across feature boundaries - if sharing is needed, expose via
  context or a shared section
- Hooks that fire user tracking mutations (history, watchlist, ratings,
  favorites) route writes through `executeOrEnqueue` and overlay reads with
  `findPendingOverride` so actions work offline - see "Pattern 6" in
  `requests.md`
- Every other write hook uses `defineMutation` + `useMutation` for its pending
  state, invalidation and failure message (`onFailure`) - see "Pattern 5" in
  `requests.md`
- A hook that calls `useQuery` takes its reactive input as `Observable<T>`
  (lifted with `fromRune`, or `valueObservable` in specs) and is never wrapped in
  `$derived`; hooks that do not call `useQuery` (`useIsMe`, `useDangerButton`,
  `useToggler`) keep bare-value signatures. Specs use `valueObservable` from
  `$test/beds/store/valueObservable.ts`, never `of(value)`. Perf rationale:
  "Driving hooks from Svelte runes" in `performance.md`.

```svelte
const slug$ = fromRune(() => params.slug);
const { show } = useShow(slug$); // never $derived(useShow(params.slug))
```

---

## URL Navigation in Feature Hooks

Never mutate `page.url.searchParams` (or any property of `page` from
`$app/state`) in place: `page` is reactive state, and a query observer firing
during the flush sets `$state` inside a `$derived` (`state_unsafe_mutation`).
Build a URL copy and pass it to `goto`:

```typescript
const url = new URL(page.url);
url.searchParams.set('key', 'value');
goto(url, { replaceState: true });
```

---

## Guard Components

Use guards instead of inline `{#if auth.isLoggedIn}` or `{#if isDesktop}`:

```svelte
<RenderFor audience="authenticated"><WatchlistButton /></RenderFor>
<RenderFor device={['desktop']}><DesktopSidebar /></RenderFor>
<RenderForFeature flag={FeatureFlag.EditMode}>
  {#snippet enabled()}<EditPanel />{/snippet}
</RenderForFeature>
```

`RenderFor` props: `audience`, `device`, `input` (combinable).

Guards only gate markup. Hooks called in a component's `<script>` run for every
audience, even when the template wraps their output in a guard. Move the hook
into a child component rendered inside the guard (a host component mounted
under `<RenderFor audience="authenticated">`), so the query never runs for
signed-out visitors.

---

## Theme-Aware Styling

Components never apply styles conditionally on the active theme: no
`[data-theme='dark']` / `[data-theme='light']` selectors and no
`prefers-color-scheme` queries inside component SCSS.

Every theme-variant value is a CSS custom property in
`src/style/theme/modes.scss`, defined in both `@mixin light-theme` and
`@mixin dark-theme`, and consumed unconditionally by the component
(`background: var(--color-my-card-background)`). If no suitable semantic
variable exists, add one to **both** mixins first.

---

## No Outlines on Surfaces

Do not give cards, banners, callouts, pills or other raised surfaces a border or
outline unless the design or the owner explicitly asks for one. Separate a
surface from the page with its background and the shared shadow
(`box-shadow: var(--shadow-floating)`) instead.

Still fine: keyboard focus rings (`:focus-visible`), thin dividers between rows
inside a surface, and form inputs. Reference:
`lib/sections/stats/StreakCallout.svelte`.

---

## Font Styling

Use the global typography utility classes from `style/typography/index.css`
(`bold`, `ellipsis`, `tag`, `secondary`) instead of custom `font-size` /
`font-weight` declarations. When a manual `font-size` override is unavoidable
(e.g. responsive tweaks), use semantic variables (`var(--font-size-tag)`), not
raw sizing tokens (`var(--ni-10)`).

---

## CSS Naming and Variants

Strict **non-BEM, namespaced kebab-case**. Class names are semantic and
role-based: purpose or content, not position, raw styling or DOM shape.

1. **Root class `trakt-{component-name-kebab}`**, derived from the file name
   (`SummaryHeader` -> `.trakt-summary-header`). One root class per component;
   never stack `trakt-x trakt-y` (two namespaces means two jobs). A short
   unambiguous alias is fine for long names (`TopNavbar` -> `.trakt-navbar`),
   but **never drop the `trakt-` prefix**. Icon components and pure wrappers
   without styles need no root class. If a root cannot follow this (it wraps a
   third-party widget that namespaces itself, like `tsqd-parent-container`),
   call it out in the PR description.
2. **Children: plain kebab-case, no prefix**, nested under the root in SCSS
   (`.trakt-card { .card-cover { ... } }`). No BEM `__` / `--`, no repeated
   `trakt-`.
3. **State: `is-*` / `has-*` via `class:`** (`class:is-open={open}`,
   `class:has-error={error}`). `is-*` for the element's own state, `has-*` for
   the presence of a child or property. Reserve `class:` for these and for
   typography opt-ins (`class:bold`, `class:ellipsis`).
4. **Variants, sizes, colors, layouts, tiers: `data-*` attributes** bound from
   props, never class concatenation (`class="btn btn-{variant}"`) or
   `class:variantPrimary`.
5. **Selectors chained, not generic.** Anchor to the `trakt-*` root or a child
   class (`.trakt-button[data-variant='primary'] .button-label`). Element-only
   selectors (`button { }`, `div > span { }`) and bare utility-style classes
   (`.primary`) leak and are forbidden. No utility chains in markup
   (`class="flex items-center mt-4"`).
6. **Inline `style` only for** CSS custom property injection
   (`style="--tab-count: {n}"`), layout primitives with no class equivalent
   (`display: contents`) and stacking references
   (`z-index: var(--layer-top)`). Never raw values (`color: #fff`,
   `margin-top: 12px`).

Common `data-*` attributes: `data-variant` (primary, secondary), `data-style`
(filled, outlined), `data-color` (purple, red, neutral), `data-size` (small,
normal, large), `data-state` (open, closed, loading).

---

## Lazy Rendering on Cards

Cards below the fold defer rendering until visible. The `whenInViewport` action
takes a plain callback (no object param):

```svelte
<div use:whenInViewport={() => (isVisible = true)}>
  {#if isVisible}<CardContent />{/if}
</div>
```

---

## i18n in Components

Import Paraglide messages as `m` (`import * as m from
'$lib/features/i18n/messages.ts'`) and call them as functions
(`m.button_text_retry()`). Never inline literal user-facing strings.

Never render translation messages via `{@html}`. If a message embeds markup, use
a helper: **`MessageWithBold`** (`$lib/components/text/MessageWithBold.svelte`)
renders `<b>...</b>` segments as real `<b>` elements; **`MessageWithLink`**
(`$lib/components/link/MessageWithLink.svelte`) renders an `<a>...</a>` segment
as a real link. E.g. `<MessageWithBold message={m.some_message({ value })} />`.

### Displaying user names

Always use `toDisplayableName` from `$lib/utils/profile/toDisplayableName.ts`
when rendering a user's name (full name, else `@username`); never re-implement
the fallback inline. When passing a name into a message, pass the
`toDisplayableName` result as the variable and never build the `@`-prefixed
string inside the message key: `@` in message strings breaks the generated JSDoc
output.

---

## Drawer Naming Convention

| Suffix        | Role                                                                 |
| ------------- | -------------------------------------------------------------------- |
| `*Drawer`     | Pure-content drawer (all data via props -> `<Drawer>` out), router, or provider |
| `*DrawerHost` | Fetches its own data via `use*` hooks, then renders `<Drawer>`       |

---

## Direction & Logical Properties (RTL)

The app renders in RTL locales (e.g. `fa-IR`); `<html dir>` is set per request
(SSR) and synced on client locale switch. Components must mirror automatically.

**Use logical properties, never physical sides, for layout:** `inset-inline-*`
for `left`/`right`; `padding-/margin-/border-inline-start|end`;
`border-start-start-radius` (etc.) for `border-top-left-radius` (etc.);
`text-align: start/end`; `float: inline-start/inline-end`. Flex/grid already
follow `dir`, so `justify-content`, `gap` and source order flip for free - prefer
them over absolute positioning.

**Transforms are NOT direction-aware.** `translateX(+n)` points the same way in
RTL. For translate-driven motion (sliding indicators, offset badges) multiply the
inline offset by `--rtl-sign` (`1` in LTR, `-1` in RTL, from
`style/direction/index.css`): `translateX(calc(var(--rtl-sign) * var(--offset)))`.

**Directional icons** (chevrons, arrows, carets along the reading axis) must
flip: add the `trakt-icon-directional` class to the icon's `<svg>`; a global rule
mirrors it under `:dir(rtl)`. Icons with no directional meaning must NOT carry
it.

**Keep physical `left`/`right` ONLY when the value is not a layout side:**

- JS-measured viewport coordinates (`getBoundingClientRect`, drag ghosts,
  pointer positions) - absolute screen coords never flip.
- Horizontal centering: `left: 50%` + `transform: translate(-50%, ...)` is
  direction-symmetric (a logical inset mis-centers).
- Off-screen hiding (`left: -100dvw`).
- Inside `@keyframes` or purely decorative shimmer/sweep animations.
- Third-party JS config keys named `left`/`right` (e.g. carbon-charts axis keys).

When you add or move a `transition`/`will-change` list, name the LOGICAL property
(`inset-inline-start`, not `left`), or the animation silently dies.

---

## Accessibility

- **Every interactive control needs an accessible name.** Icon-only buttons MUST
  have an `aria-label` from a Paraglide message
  (`aria-label={m.button_label_next()}`); never ship a `<button>` whose only
  child is an `<svg>`.
- Use native semantic elements (`<button>`, `<a>`, `<nav>`, `<dialog>`) over
  `<div>` with click handlers. A clickable `<div>` needs `role` + `tabindex` +
  keyboard handlers and is almost always the wrong choice.
- Preserve focus styling: rely on `:focus-visible`; never blanket
  `outline: none` without a replacement focus indicator.
- Pair every icon/color-only signal with text or an `aria-*` attribute; do not
  encode meaning in color alone.
- Decorative imagery uses empty `alt=""`; meaningful imagery has descriptive
  `alt`. Decorative SVGs that are not directional need no label.
- Respect `prefers-reduced-motion` for non-essential animation. In JS, use
  `useMedia(WellKnownMediaQuery.reducedMotion)`, not a raw `matchMedia` read.

---

## Head Content: `app.html` vs `<svelte:head>`

Static head assets (fonts, preconnects, third-party CSS/JS, base styles) belong
in `src/app.html`. Reserve `<svelte:head>` for head content that depends on
component state: per-page `<title>`, OG/meta tags, theme colour.

Svelte hydrates `<svelte:head>` by counting siblings (internal behaviour, not
documented), so anything rewriting the HTML at the edge desyncs the walk and
fails hydration for the whole app. A block with no event handlers and no
reactive attributes emits no node references and is safe; adding either re-arms
it.

This is about `<svelte:head>`, not the head in general. A tag appended
imperatively (`document.head.appendChild`) creates no Svelte head block, so
there is no walk to desync. Use that to keep an asset only one feature needs off
the boot path: memoize the injection at module scope, and remove a failed
element before rejecting so a presence check cannot block a retry.
