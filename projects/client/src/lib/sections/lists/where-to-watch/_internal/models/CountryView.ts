import type { CountryViewElsewhereRow } from './CountryViewElsewhereRow.ts';
import type { CountryViewServiceRow } from './CountryViewServiceRow.ts';
import type { CountryViewStoreRow } from './CountryViewStoreRow.ts';

export type CountryView = {
  readonly country: string;
  readonly countryName: string;
  readonly isStreamingHere: boolean;
  readonly favorites: ReadonlyArray<CountryViewServiceRow>;
  readonly subscription: ReadonlyArray<CountryViewServiceRow>;
  readonly free: ReadonlyArray<CountryViewServiceRow>;
  readonly rentOrBuy: ReadonlyArray<CountryViewStoreRow>;
  readonly elsewhere: ReadonlyArray<CountryViewElsewhereRow>;
  readonly elsewhereTotal: number;
  readonly hiddenElsewhere: number;
  readonly stores: ReadonlyArray<CountryViewStoreRow>;
};
