export const TO_RATE_PARAM = 'plays';
export const TO_RATE_VALUE = 'to-rate';

export function isToRateActive(searchParams: URLSearchParams): boolean {
  return searchParams.get(TO_RATE_PARAM) === TO_RATE_VALUE;
}
