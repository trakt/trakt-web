import type { ParameterType } from '../../parameters/_internal/createParameterContext.ts';
import { FILTER_KEYS } from '../filterKeys.ts';

export function processFilterParams(
  params:
    | Array<[string, ParameterType]>
    | URLSearchParamsIterator<[string, ParameterType]>,
  callback: (key: string, value: ParameterType) => void,
) {
  Array.from(params).forEach(([key, value]) => {
    const isValidKey = (FILTER_KEYS as readonly string[]).includes(key);
    if (isValidKey) callback(key, value);
  });
}
