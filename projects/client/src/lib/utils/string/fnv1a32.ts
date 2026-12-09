const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

export function fnv1a32(input: string): number {
  return new TextEncoder()
    .encode(input)
    .reduce(
      (hash, byte) => Math.imul(hash ^ byte, FNV_PRIME) >>> 0,
      FNV_OFFSET_BASIS,
    );
}
