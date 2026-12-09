import type { CountryOption } from './CountryOption.ts';

export type CountryOptions = {
  readonly total: number;
  readonly home: CountryOption;
  readonly others: ReadonlyArray<CountryOption>;
};
