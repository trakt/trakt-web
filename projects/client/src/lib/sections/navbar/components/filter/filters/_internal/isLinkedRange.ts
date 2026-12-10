import type { FilterKey } from '$lib/features/filters/models/Filter.ts';
import type { AdditionalKey } from '$lib/features/filters/models/FilterOptions.ts';

type IsLinkedRangeProps = {
  params: URLSearchParams;
  key: FilterKey;
  additionalKeys: ReadonlyArray<AdditionalKey>;
};

const toNumbers = (raw: string | Nil) =>
  raw?.split('-').map(Number).join(',') ?? '';

function toLinkedValue(raw: string | null, additional: AdditionalKey) {
  if (!raw || !additional.mapper) return raw;

  const [min = NaN, max = NaN] = raw.split('-').map(Number);
  return additional.mapper({ min, max });
}

export function isLinkedRange({
  params,
  key,
  additionalKeys,
}: IsLinkedRangeProps): boolean {
  const raw = params.get(key);

  return additionalKeys.every(
    (additional) =>
      toNumbers(params.get(additional.key)) ===
      toNumbers(toLinkedValue(raw, additional)),
  );
}
