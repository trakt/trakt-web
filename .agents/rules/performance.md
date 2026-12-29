---
trigger: glob
globs: 'projects/client/src/**'
description: 'Performance principles for animations, scroll/resize handlers, IntersectionObservers, rxjs plumbing, bundle/boot, and viewport gating.'
applyTo: 'projects/client/src/**'
---

# Performance Guidelines

Client-side perf principles. Read when the work touches animations,
scroll/resize handlers, observers, reactive streams, async data, the
bundle/critical render path, images, or tests of any of these.

---

## Animation & compositing

- **Animate only `transform` and `opacity`.** `top`, `left`, `width`, `height`,
  `margin`, `backdrop-filter` trigger layout or paint every frame; transform and
  opacity run on the compositor. Use `translate()`/`scale()`/`rotate()`, not
  their geometric equivalents.
  [web.dev: Animations guide](https://web.dev/articles/animations-guide),
  [web.dev: Compositor-only properties](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count).
- **Don't preemptively promote elements to their own layer** with `will-change`
  or `translateZ(0)`. Each layer costs GPU memory; over-promotion is a
  measurable regression. Treat `will-change` as a last-resort diagnostic: apply
  it via JS just before a change, reset to `auto` after, never blanket-declare
  it in stylesheets.
  [MDN: `will-change`](https://developer.mozilla.org/en-US/docs/Web/CSS/will-change).
- **Imperative `transform: scale(...)` on rounded shapes re-rasters in Chromium
  (since Chrome 53) unless `will-change: transform` is set.** CSS animations and
  the Web Animations API are exempt. With `will-change` the element is a fixed
  bitmap scaled cheaply, at the cost of crispness during the scale.
  [Chrome Blog: Re-rastering on composite](https://developer.chrome.com/blog/re-rastering-composite).
- **For progress / fill bars, use `width` or `clip-path: inset(0 X 0 0 round Y)`
  instead of `scaleX`.** `scaleX` stretches `border-radius`, pinching the fill's
  right corner. `clip-path` is composited and keeps corners crisp.
  [MDN: `clip-path`](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path).
- **Never animate `filter`, or put one on content that repaints or scales every
  frame;** the blur re-runs each frame. For a glow, fade a static blurred copy
  with `opacity`.
- **Avoid `mix-blend-mode` on animated layers;** it re-blends everything under
  them every frame. Keep it only where the look depends on it and it measures
  fine on a real device.
- **Canvas loops:** cap the backing store at `devicePixelRatio` 1.5 and advance
  motion by elapsed time, not a fixed step per frame (fixed steps freeze on
  dropped frames and run fast on 90/120Hz screens).

---

## Event listeners

- **Declare touch and wheel listeners `{ passive: true }`** unless the handler
  calls `preventDefault()`. Chrome data: 80% of scroll-blocking touch handlers
  never called `preventDefault()`; 10% added more than 100 ms of delay.
  [Lighthouse: passive listeners](https://developer.chrome.com/docs/lighthouse/best-practices/uses-passive-event-listeners).
- **Coalesce high-frequency handlers (scroll, resize, frame updates) with
  `requestAnimationFrame`.** At most one rAF per frame, only paint-affecting
  work in the callback. This also beats a trailing debounce for infinite-scroll
  checks: a debounce fires after the fling ends, so the next page is requested
  late. `coalescePerFrame` (`$lib/utils/timing/coalescePerFrame.ts`) gives you
  `schedule` and `cancel` (`useLazyLoader`).
  [MDN: `requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).
- **Don't rAF-throttle `pointermove`;** user agents already coalesce it. Use
  `PointerEvent.getCoalescedEvents()` only when sub-frame fidelity matters.
  [MDN: `getCoalescedEvents()`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents).
- **Always remove listeners and cancel pending rAFs on teardown.** Leftovers
  hold their closures and captured elements in memory.
- **Never register window-level listeners per instance of a shared primitive.**
  `Button` used to attach `clickOutside` (click, scroll, resize, keydown on the
  `GlobalEventBus`) to every instance, so each scroll dispatched one
  `CustomEvent` per button. Attach only when the consumer opts in
  (`onclickoutside` passed); popups register in the open handler and remove on
  close.

---

## IntersectionObserver, ResizeObserver, lazy work

- **Share observers.** One `IntersectionObserver` per `(root, threshold)` config,
  `observe()` every target. Keep threshold lists small: each threshold can fire
  once per target per crossing, so `[0, 0.25, 0.5, 0.75, 1.0]` is 5x the work of
  `[0]`.
  [MDN: Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API).
- **Reach for `content-visibility: auto` before a custom observer.** The browser
  skips layout, paint and hit-testing for off-screen subtrees while keeping
  find-in-page, tab order and focus. Pair it with `contain-intrinsic-size` so
  content does not collapse and shift layout. Put it on blocks with children and
  an explicit size, never on `<img>` (no subtree to skip, only a relevance check
  per image). Leaf placeholders with fixed width and height (skeleton cover and
  footer) are the safe target; section-level use was tried and reverted
  (035bcb1ec).
  [web.dev: `content-visibility`](https://web.dev/articles/content-visibility).
- **Measure size with `ResizeObserver`, never a `MutationObserver`.** A subtree
  `MutationObserver` calling `getBoundingClientRect()` forces a synchronous
  layout after every DOM write in the node (hover flags, popup attributes, image
  loads). Reading the rect inside a `ResizeObserver` callback is free because
  layout just ran (`useDimensionObserver`).
  [MDN: `ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver).
- **When a `MutationObserver` must stay, batch its reads into one rAF** per
  burst (popup realign, calendar scroll spy); it still runs before that frame's
  paint. Never observe `document.body` from a component that mounts many times;
  share one rAF-batched tracker (`useMobileNavbarHeight`).
- **Prefer native `loading="lazy"` over a custom IntersectionObserver for
  images.** It is connection-aware (1250 px below the viewport on 4G, 2500 px on
  slower) and free of JS cost. Never lazy-load above-the-fold or LCP images (an
  extra round-trip on the LCP path).
  [web.dev: Browser-level lazy loading](https://web.dev/articles/browser-level-image-lazy-loading).

---

## Reactive streams (RxJS)

- **Multicast cold sources with more than one subscriber.** Without `share` /
  `shareReplay`, each subscription re-runs the whole pipeline, including
  side-effecting sources (HTTP, observer setup).
  [rxjs.dev: `share`](https://rxjs.dev/api/operators/share).
- **Pick the variant that matches the replay need.**
  `shareReplay({ bufferSize: 1, refCount: true })` gives BehaviorSubject
  semantics with auto-teardown when idle.
  `share({ connector: () => new ReplaySubject(1), resetOnRefCountZero: () => timer(N) })`
  survives a brief unsubscribe (navigation round-trip) and still tears down when
  truly idle.
  [rxjs.dev: `shareReplay`](https://rxjs.dev/api/operators/shareReplay).
- **Avoid `shareReplay({ refCount: false })` (and
  `share({ resetOnRefCountZero: false })`) on long-lived sources.** The
  subscription never tears down: fine for app-scope singletons, a leak for query
  observers or DOM listeners.
  [RxJS issue 5034 / discussion 6731](https://github.com/ReactiveX/rxjs/issues/5034).
- **Use `distinctUntilChanged` when upstream may emit new identities with equal
  values.** A `combineLatest(...).pipe(map(spread))` builds a fresh object each
  tick; give it a key/equality function so consumers do not re-render on no-op
  churn.
  [rxjs.dev: `distinctUntilChanged`](https://rxjs.dev/api/operators/distinctUntilChanged).
- **Query results re-emit on every fetch-status change with the same `data`
  reference** (`isFetching`, `isFetchingNextPage` flips). Before building
  anything from `data` (lookup maps, Sets, flattened pages, dedupes, intl
  overlay fetches), project and dedupe:
  `query.pipe(map((q) => q.data), distinctUntilChanged(), map(build))`. Keep
  loading flags on the raw stream so they still update. Query-core shares
  structure between fetches, so unchanged data keeps its reference.
- **One shared stream per lookup, not one query observer per card.** A hook every
  card calls (`useHiddenShows`, streaming logos) builds its index once (keyed per
  `QueryClient` so SSR requests never share it) and hands out
  `shareReplay({ bufferSize: 1, refCount: true })`, so cards do `Set.has`
  instead of a linear scan. When several helpers on one card each call
  `useIsWatched` + `useSpoiler`, compute it once in the card and pass it down as
  an optional `Observable` (`EpisodeCard`).
- **Map, don't reconstruct.** A derived stream that is a pure function of an
  upstream uses `map` or `combineLatest` + `map`; recreating a Subject on every
  change breaks identity for consumers and replays nothing on resubscribe.
  [rxjs.dev: `BehaviorSubject`](https://rxjs.dev/api/index/class/BehaviorSubject).
- **Group-debounce writes to side-effect sinks** (localStorage, telemetry):
  `groupBy(keyFn)` then `mergeMap(group => group.pipe(debounceTime(N)))`. Per-key
  debounce, single subscription.
  [rxjs.dev: `groupBy`](https://rxjs.dev/api/operators/groupBy).

---

## Driving hooks from Svelte runes

Hook shape (`Observable<T>` input, `fromRune`, never `$derived` around a
query-driving hook, `valueObservable` in specs, bare-value hooks that skip
`useQuery`) lives in `components.md` ("`use*` Hooks"). Perf facts behind it:

- `$derived(useShow(slug))` re-instantiates the hook and every inner `useQuery`
  on each reactive tick; each fresh `useQuery` spawns a QueryObserver via the
  bridge. On a summary page this multiplied observers 6-11x per query per page
  visit.
- Piping an `Observable<T>` input into the query options routes through
  `reactiveQueryBridge`, which calls `observer.setOptions(...)` on later values
  instead of constructing a new observer.
- `fromRune` uses `$effect.pre`, not `$effect`, so the Observable updates before
  the component's own `$effect.pre` callbacks (a route's redirect logic would
  otherwise see the previous accessor value until the next flush).
- `of()` completes synchronously; completion propagates through
  `reactiveQueryBridge` and closes the outer subscriber before the QueryObserver's
  async fetch can emit. `valueObservable` never completes.
- Hooks that do not drive `useQuery` keep bare-value signatures: forcing
  Observables on them does not pay back at ~15+ call sites that would each need a
  `valueObservable` shim.

---

## Async data caching

- **Pick a TTL per query class, not per call site.** `staleTime` is how long
  cached data counts as fresh; `gcTime` is how long inactive data lives. The
  defaults (`staleTime: 0`, `gcTime: 5 min`) favor freshness over network
  savings; override for stable data.
  [TanStack: important defaults](https://tanstack.com/query/v5/docs/framework/react/guides/important-defaults).
- **Keep `gcTime` at least as long as a back navigation is likely to take.** With
  the 5 minute default, a page left longer is dropped from memory, renders empty
  on Back, SvelteKit restores scroll against a short page, and content pops in.
  The root `QueryClient` keeps inactive queries 30 minutes; the persisted
  IndexedDB cache covers the rest. `gcTime` also keeps data alive across a brief
  observer drop (route change, conditional render flip); the rxjs `share` with a
  delayed `resetOnRefCountZero` does the same for the pipeline.
- **Prefetch below-the-fold data the user is _likely_ to reach; don't
  viewport-gate its fetch.** Browsers handle a handful of parallel queries fine,
  and a modest upfront fetch primes the cache so the list renders instantly.
  Render-gating (`content-visibility: auto`) is the cheaper, safer optimization
  for the same goal. Reserve viewport-gated fetches for data the user is
  _unlikely_ to reach or fetches expensive enough to demonstrably hurt initial
  paint.
  [TanStack: prefetching](https://tanstack.com/query/v5/docs/framework/react/guides/prefetching).
- **Invalidate from the mutation, not on a poll.**
  `queryClient.invalidateQueries({ predicate })` from the write site; polling is
  a last resort for data without a write hook (push notifications, external
  sync).
  [TanStack: query invalidation](https://tanstack.com/query/v5/docs/framework/react/guides/query-invalidation).
- **Bound any retry or poll loop.** Cap retries and back off; cap polls at a
  session-scoped count, or a structural failure becomes a runaway tab.
  [TanStack: window-focus refetching](https://tanstack.com/query/v5/docs/framework/react/guides/window-focus-refetching).
- **Start the data request when a tap preloads the route.** Links preload on tap
  (`data-sveltekit-preload-data="tap"` in `app.html`). In the browser, fire
  `queryClient.prefetchQuery(<the page's own query>)` without awaiting it and
  without passing load's `fetch`, so the key matches the page's `useQuery` and
  the page reuses the in-flight request. Bots and share links keep the awaited
  path.
- **Seed detail views from a parent list query with `initialData` when the shape
  allows it,** avoiding a second round-trip.
  [TanStack: initial query data](https://tanstack.com/query/v5/docs/framework/react/guides/initial-query-data).

---

## Bundle & critical render path

- **Defer third-party JS not needed for first paint:** `defer` (runs after parse,
  in order) or dynamic `import()` from an idle callback / `load` event. Avoid
  `async` for code that depends on document state.
  [MDN: `<script>` `defer` / `async`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script).
- **Defer non-critical CSS** with `media="print"` swapped to `"all"` on load. In
  Svelte 5 the handler must be an expression (`onload={(e) => ...}`); the legacy
  HTML-string form doesn't compile.
  [web.dev: Defer non-critical CSS](https://web.dev/articles/defer-non-critical-css).
- **A redirect-only route must not have a `+page.server.ts`.** Any server load
  makes every client navigation fetch the SvelteKit data payload from the Worker and wait,
  even when the load returns early for data requests. Use a universal `+page.ts`
  that returns early in the browser and redirects during SSR from the session
  flag the root layout exposes (`/`, `/home`, `/today`).
- **Keep seasonal and rarely shown assets out of the root layout chunk.** Anything
  the root layout imports statically is parsed on every boot (the Christmas
  splash cover is a 650 KB inline SVG shown only in December, now loaded with
  `{#await import(...)}`). Check the root node size in the Vite manifest after
  touching anything the root layout reaches.
- **Load heavy clients inside the async function that needs them.** `lookup()`
  already returns a promise, so `await import('./createSearcher.ts')` keeps
  typesense and axios out of boot. Server-side callers keep the static import.
- **Run cleanup at idle, not in a load function.** The persisted query cache
  sweep reads every IndexedDB entry; it runs in `requestIdleCallback` (capped by
  `timeout`) so hydration does not wait on it, with a `setTimeout` fallback for
  Safari.
- **Code-split at route boundaries.** SvelteKit and Vite already split per route;
  manual `import()` calls that fragment a route's main chunk usually cost more in
  round-trips than they save in bytes.
  [Vite: build features](https://vite.dev/guide/build).
- **For sampled third-party SDKs, sample at the loader, not in the SDK config.**
  `sessionSampleRate: 0.1` still downloads and initializes the SDK for 100% of
  users. Gate the dynamic `import()` with a `Math.random() < N` check so the
  unsampled cohort never pays the bundle cost.
  [web.dev: code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting).
- **Self-host or preconnect to font sources** and use `font-display: swap` (or
  `optional` for non-critical fonts).
  [web.dev: Avoid invisible text](https://web.dev/articles/avoid-invisible-text).

---

## Images

- **Give the page's hero image `loading="eager"` and `fetchpriority="high"`.**
  `CrossOriginImage` defaults to lazy, right for cards and wrong for the summary
  poster, the usual LCP element. Opt in at the page call site (`SummaryPoster`'s
  priority prop), never inside drawers.
  [web.dev: Fetch Priority](https://web.dev/articles/fetch-priority).
- **Always set explicit `width` and `height` on `<img>`** so the browser reserves
  the aspect-ratio box (no CLS) and native lazy loading stays viable; without
  them the browser may treat the image as 0x0 and eagerly load everything.
  [web.dev: Optimize CLS](https://web.dev/articles/optimize-cls#images_without_dimensions).
- **Pair `loading="lazy"` with `decoding="async"`** on every non-LCP image.
  [MDN: `img` decoding](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#decoding).
- **Never probe an image with `new Image()` to learn whether it loaded.** The
  probe starts its own request and ignores `loading="lazy"`. Read the rendered
  element's `complete && naturalWidth > 0`.
- **Serve responsive variants with `srcset` + `sizes`;** don't ship a 1600 px
  cover to a 320 px viewport.
  [MDN: Responsive images](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images).
- **Use `<picture>` for art direction or format fallbacks,** sources ordered
  most- to least-preferred (AVIF, WebP, then the JPEG/PNG `<img>`).
  [MDN: `<picture>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/picture).
- **Don't render content images with `background-image`:** no `alt`, `srcset`,
  native lazy loading or decode hints, and invisible to screen readers and LCP
  detection. Reserve CSS backgrounds for decorative patterns.
  [web.dev: Optimize LCP](https://web.dev/articles/optimize-lcp).

---

## Per-instance cost in lists

A grid renders 100 or more cards, so anything a card does once is done 100
times. Check every per-card cost against what that card variant actually uses.

- **Don't build hooks a card variant never uses.** Swipe actions only exist on
  swipeable cards: put the hooks and gesture in a child rendered inside
  `{#if hasSwipe}` (`MediaSwipeGesture`, `UpNextSwipeGesture`).
- **Mount closed overlays on first open.** A `forceMount` popover keeps its
  floating, focus and dismiss layers alive per card while closed. Gate the portal
  on a `hasOpened` flag and keep it mounted afterwards so the close transition
  still runs (`Popover`).
- **Don't keep `will-change` on every card.** Promote only the card being dragged
  (`[data-state="active"]` in `SwipeX`); keep `isolation: isolate` if the idle
  card relied on the stacking context.
- **Pause infinite animations while their container is hidden**
  (`animation-play-state: paused` under `.is-hidden`), and drop blurs nobody can
  see: the light theme input background is opaque, so its backdrop blur is a
  theme token that is `none` there.

---

## Test-side discipline

- **Flush a frame after dispatching synthetic events that trigger rAF-coalesced
  handlers** (`await new Promise(r => requestAnimationFrame(() => r()))`), or the
  assertion runs before the queued callback.
- **An `IntersectionObserver` mock must fire its callback with the actual
  `target` passed to `observe()`,** not a fresh element. A shared observer pool
  looks callbacks up by `entry.target`; a mock that synthesises a new `<div>`
  silently swallows every hit.
  [W3C: Intersection Observer](https://www.w3.org/TR/intersection-observer/).
- **Don't simulate observers with `setTimeout`.** Time-based fakes drift under
  vitest's fake timers. Mock `observe` / `unobserve` / `disconnect` and invoke the
  callback synchronously from the mock.
  [Vitest: Mocking](https://vitest.dev/guide/mocking).
- **When a production change adds a delay (rAF, debounce, idle callback), update
  the spec in the same commit,** so it explicitly waits for the new boundary.

---

## Honest tradeoffs

The category most likely to introduce regressions in the name of performance.
Apply skeptically.

- **Don't defer mounting context providers behind `requestIdleCallback` for boot
  speed.** Mount cost is small; a user interaction in the first 500 ms hitting a
  not-yet-mounted provider silently no-ops.
- **Don't micro-optimize cold paths.** A `shareReplay` on a stream with one
  subscriber emitting ten times per session saves nothing. Optimize hot paths
  (per-frame, per-keystroke, per-scroll) and surfaces that show up in profiling.
- **Verify before declaring a win.** Local feel is not a measurement. Compare in
  DevTools Performance / Lighthouse / Core Web Vitals RUM before and after on the
  affected interaction, and put a counted before/after number in every perf
  commit body (listeners per instance, layout reads per event, bytes in the boot
  closure). A change with no number is unverified.
  [web.dev: User-centric performance metrics](https://web.dev/articles/user-centric-performance-metrics).
- **Check whether the library already handles the optimization.** Wrapping a
  debug-only component in a `dev` gate is dead weight if it already self-gates.
- **Move heavy work off the main thread** (worker, idle callback, compositor)
  instead of making it faster on it. When two optimizations contradict, pick the
  one easier to reverse if measurements disagree later.
