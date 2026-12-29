---
trigger: glob
globs: 'projects/client/src/lib/utils/**'
description: 'Conventions and patterns for everything in lib/utils.'
applyTo: 'projects/client/src/lib/utils/**'
---

# Utils Guidelines

`lib/utils/` holds pure helpers, browser utilities, Svelte actions and shared
constants, organized by domain. Before adding a helper, check whether the domain
folder has an equivalent. Internal helpers not needing public exposure live in
`_internal/`.

---

## Pure Functions (most of `utils/`)

Utilities that don't touch the DOM or external state must be pure: same input,
same output. No side effects (e.g. `console.log`) inside a utility; they belong
at the call site.

---

## Svelte Actions (`actions/`)

Manage DOM lifecycle. Receive `HTMLElement` as first argument, return an object
with optional `update(newParam)` and `destroy()`.

- Actions needing global window events must register via
  `GlobalEventBus.getInstance().register()` - never attach listeners to `window`
  directly.
- Dispatch semantic `CustomEvent`s over imperatively mutating state.
- Clean up all listeners in `destroy()`.

---

## GlobalEventBus (`events/GlobalEventBus.ts`)

Shared window-level event handling for actions or utilities. Never instantiate
directly - use `GlobalEventBus.getInstance()`.

```ts
const unregister = GlobalEventBus.getInstance().register('scroll', handler);
unregister(); // later
```

---

## Formatting (`formatting/`)

Formatters are locale-aware; always accept a locale param (last, optional,
defaults to `'en'`).

```ts
// date
toHumanDate(today, date, localeKey);
toHumanDay({ date, locale, format: 'short' | 'long' });
toHumanDuration({ days, hours, minutes, clampAt }, locale);
toHumanETA(today, targetDate, locale);
toRelativeHumanDay(today, date, localeKey);

// number
toHumanNumber(value, locale); // compact notation: 1.2k, 4.5M
toHumanCount(value, locale); // grouped below 100K (1,234), compact above
toPercentage(value, locale); // 0.75 -> "75%"
toTraktRating(rating, locale); // alias for toPercentage
toHumanCurrency({ price, currency, locale });

// string
toConjunctionList(items, intlLocale); // ['a', 'b', 'c'] -> "a, b, and c"

// intl (Intl.DisplayNames)
toLanguageName(code, languageTag);
toCountryName(code, languageTag);
```

- Formatters in this folder build each `Intl.*` object once per locale:
  `createNumberFormatCache`, `createDateFormatCache`,
  `createRelativeTimeFormatCache`, or `createFormatCache` for the rest. Other
  code calls a formatter instead of `new Intl.*`. Do not cache a date formatter
  that follows the device time zone: an open tab would keep the old zone.
- Import `LOCALE_MAP` and resolve the `date-fns` locale object when using
  `date-fns` functions.
- Use `Intl.*` APIs for runtime locale resolution - never hard-code locale
  strings inside functions.

---

## Translation Lookup Maps (`formatting/string/toTranslated*.ts`)

When an API value needs translated UI text, use a lookup map of i18n message
functions.

```ts
const FOO_MAP = { bar: m.translated_value_foo_bar } as const;

export function toTranslatedFoo(value: string, data?: Record<string, unknown>) {
  const fn = FOO_MAP[value as keyof typeof FOO_MAP];
  return fn?.(data) ?? value; // fall back to raw value when unknown
}
```

Normalize API strings to map keys with `normalizeTranslationKey(key)` before
lookup when keys may differ in case or separators.

---

## Time Constants (`timing/time.ts`)

Use the `time` helper for all millisecond values - never raw numbers:
`time.seconds(30)`, `time.minutes(5)`, `time.hours(3)`, `time.days(1)`
(from `$lib/utils/timing/time.ts`).

---

## Assertions (`assert/`)

Use `assertDefined(value, message)` (`$lib/utils/assert/assertDefined.ts`) at
boundaries where `null | undefined` would be a programming error. Internal
invariants only; never use it to validate external data (use Zod).

---

## Store Utilities (`store/`)

| Export                     | Purpose                                                                          |
| -------------------------- | -------------------------------------------------------------------------------- |
| `WritableSubject<T>`       | `BehaviorSubject` with `.set()` / `.update()` like Svelte writable stores        |
| `writable<T>(initial)`     | Factory shorthand for `new WritableSubject(initial)`                             |
| `resolve(stream, timeout)` | Await first defined value from RxJS `Observable`                                 |
| `fromRune(accessor)`       | Bridge a Svelte 5 rune-driven accessor into an `Observable<T>` via `$effect.pre` |
| `multicast(graceMs?)`      | `share + ReplaySubject(1) + timer` operator for multi-subscriber Observables     |
| `createDrawerStore<T>()`   | Props of an open drawer or dialog, `null` while closed (`open(props)`, `close()`) |
| `anyTrue(sources)`         | `true` while any boolean Observable is `true` (combined pending / loading flags) |

---

## Safe Storage (`storage/safeStorage.ts`)

Always use `safeLocalStorage` / `safeSessionStorage` (same `getItem` /
`setItem` API) over `localStorage` / `sessionStorage` to avoid SSR crashes.

---

## URL Utilities (`url/`)

| Export                            | Purpose                                                               |
| --------------------------------- | --------------------------------------------------------------------- |
| `UrlBuilder`                      | Centralised app route factory - use for all internal navigation paths |
| `buildParamString(params)`        | Serialise record into query string (`?foo=bar&baz=1`)                 |
| `toUrl(value)`                    | Parse into a `URL`, or `null` when the value is malformed             |
| `prependHttps(url, placeholder?)` | Ensure URL starts with `https://`                                     |
| `setCacheBuster(url)`             | Append `_cb` timestamp to bust CDN caches                             |
| `toMediaImageUrl(params)`         | Build a `media.trakt.tv` image URL from type, trakt id, slot and size |

- Internal app routes must go through `UrlBuilder` - don't construct path
  strings by hand.
- Never hard-code `https://` prefixes on URLs from API; pass through
  `prependHttps`.

---

## Arrays and Files (`array/`, `file/`)

| Export                      | Purpose                                                     |
| --------------------------- | ----------------------------------------------------------- |
| `toArray(value)`            | Wrap a single value in an array, pass an array through      |
| `dedupe(keygen, ...arrays)` | Keep the first item per key, in original order              |
| `chunk(array, size)`        | Split an array into consecutive slices of `size`            |
| `toMap(entries, map, key)`  | Map entries and index the results by a derived key          |
| `shuffle(items)`            | Return a randomly reordered copy                            |
| `dailyShuffle(entries)`     | Rotate the order by an offset that changes once a day       |
| `pickRandom(items)`         | Pick one random item, `undefined` when empty                |
| `downloadFile(blob, name)`  | Save a `Blob` to the user's device under a file name        |
| `toSvgBlob(element)`        | Serialize the first `<svg>` in an element, CSS vars inlined |
| `toRasterBlob(params)`      | Draw an SVG `Blob` on a canvas, encode as PNG, JPG or WebP  |
| `zipBlobs(entries)`         | Pack `{ name, blob }` entries into one zip `Blob` (fflate)  |

---

## Constants (`constants.ts`, `assets.ts`)

- `constants.ts` - global values (dates, sizes, limits, `NOOP_FN`). Add new
  global constants here.
- `assets.ts` - placeholder image URLs derived from `$app/paths`. Don't
  hard-code placeholder paths elsewhere.
