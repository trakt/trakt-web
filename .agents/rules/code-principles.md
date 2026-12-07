---
trigger: glob
globs: '**'
description: 'Functional programming, immutability, simplicity, and function design principles (Single Responsibility, Object Parameters, Dependency Injection).'
applyTo: '**'
---

# Code Principles

## Functional Programming

- Prefer pure functions: same input -> same output. Minimize mutation; favor
  immutable data.
- Keep core logic pure and deterministic. API calls, local storage and DOM
  manipulation are side effects: push them to outer layers (components, hooks,
  server functions).
- Keep Svelte stores minimal; use `$derived()` for computed values.

## Immutability and Iteration

- Prefer `const` over `let`; avoid reassigning variables and mutable loop
  counters.
- Use `map`, `filter`, `reduce` instead of mutating loops.
- Use TypeScript `readonly` types: `Readonly<T>`, `ReadonlyArray<T>`,
  `ReadonlyMap`, `ReadonlySet`.

```typescript
// Bad: let result = []; for (...) result.push(transform(items[i]));
const result = items.map(transform); // Good
```

## Early Exits and Code Smells

- Use guard clauses and early returns: check error conditions first, handle
  edge cases at function start.
- No nested if statements: refactor into separate functions or guard clauses.
- No abstraction leaks: abstractions must hide implementation details fully.
- No "god functions".

```typescript
// Bad: if (data) { if (data.isValid) { return transform(data); } } return null;
if (!data) return null; // Good
if (!data.isValid) return null;
return transform(data);
```

## Function Design

- **Single Responsibility**: each function does one thing well; names describe
  what it does.
- 3+ parameters -> a single object parameter:
  `fetchData({ url, token, retry, timeout })`, not
  `fetchData(url, token, retry, timeout)`.

## Dependency Injection

- Pass dependencies as parameters; don't instantiate external services inside
  functions. Keeps functions testable without mocking.
- Use interface types for the dependency shape:
  `fetchUser({ api, id }: FetchUserParams)`, not `new ApiClient()` inside.

## Simplicity

- Keep it simple: simple, functional, low visual complexity; split into smaller
  functions when needed.
- Favor readability over cleverness. If a solution feels complex, step back and
  reconsider.

## Type Safety

- **Never use non-null assertion (`!`)**: handle `null`/`undefined` explicitly
  with optional chaining, nullish coalescing, or guard clauses.
- **Prefer `.at()` over `[]` for array access**: `array.at(0)` returns
  `T | undefined`, making the type accurate.
