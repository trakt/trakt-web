export function toWholeNumber(value: string | null): number | null {
  return value && /^\d+$/.test(value) ? Number(value) : null;
}
