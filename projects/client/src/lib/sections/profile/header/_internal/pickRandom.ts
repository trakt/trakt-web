// mulberry32: a tiny seeded generator, so a pick is random per seed but
// stable across re-renders.
function toGenerator(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

/** Up to `count` items drawn without repeats, the same draw for a seed. */
export function pickRandom<T>(
  items: ReadonlyArray<T>,
  count: number,
  seed: number,
): ReadonlyArray<T> {
  const random = toGenerator(seed);

  return items
    .map((item) => ({ item, order: random() }))
    .toSorted((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ item }) => item);
}
