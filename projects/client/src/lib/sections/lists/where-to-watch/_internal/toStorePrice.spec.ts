import { describe, expect, it } from 'vitest';
import { toStorePrice } from './toStorePrice.ts';

describe('util: toStorePrice', () => {
  it('should show a dash for a missing price', () => {
    expect(toStorePrice({ price: null, currency: 'usd' })).toBe('—');
  });

  it('should show a dash when the currency is unknown', () => {
    expect(toStorePrice({ price: 3.99, currency: null })).toBe('—');
  });

  it('should format with the narrow currency symbol', () => {
    expect(toStorePrice({ price: 3.99, currency: 'usd' })).toBe('$3.99');
  });
});
