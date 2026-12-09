import { sortStreamingServices } from '$lib/requests/_internal/sortStreamingServices.ts';
import type {
  StreamingServiceOption,
  StreamOnDemand,
} from '$lib/requests/models/StreamingServiceOptions.ts';
import type { ChannelBadge } from './models/ChannelBadge.ts';
import type { CountryView } from './models/CountryView.ts';
import type { CountryViewElsewhereRow } from './models/CountryViewElsewhereRow.ts';
import type { CountryViewServiceRow } from './models/CountryViewServiceRow.ts';
import type { CountryViewStoreRow } from './models/CountryViewStoreRow.ts';
import type { NamedServiceOptions } from './models/NamedServiceOptions.ts';
import type { ServiceInCountry } from './models/ServiceInCountry.ts';
import { sortStreamingCountries } from './sortStreamingCountries.ts';

const DEFAULT_ELSEWHERE_LIMIT = 5;
const EMPTY_HOME_ELSEWHERE_LIMIT = 10;

type ToCountryViewProps = {
  readonly services: ReadonlyArray<NamedServiceOptions>;
  readonly country: string;
  readonly countryName: string;
  readonly favoriteIds: ReadonlyArray<string>;
  readonly names: ReadonlyMap<string, string>;
  readonly channels: ReadonlyMap<string, ChannelBadge>;
  readonly showAllElsewhere: boolean;
};

type Entry = {
  readonly country: string;
  readonly countryName: string;
  readonly service: StreamingServiceOption;
};

type StreamingEntry = Entry & {
  readonly service: Exclude<StreamingServiceOption, StreamOnDemand>;
};

type StoreEntry = Entry & { readonly service: StreamOnDemand };

type BaseRow = {
  readonly source: string;
  readonly name: string;
};

function toEntries(services: ReadonlyArray<NamedServiceOptions>) {
  return services.flatMap(({ country, countryName, services }) =>
    services.map((service) => ({ country, countryName, service })),
  );
}

function isStreaming(entry: Entry): entry is StreamingEntry {
  return entry.service.type !== 'on-demand';
}

function isStore(entry: Entry): entry is StoreEntry {
  const { service } = entry;
  if (service.type !== 'on-demand') return false;

  return Boolean(service.prices.rent || service.prices.purchase);
}

function serviceRank({ service }: Entry) {
  if (service.type === 'streaming') return 0;
  return service.type === 'free' ? 1 : 2;
}

function firstBy<T extends Entry>(
  list: ReadonlyArray<T>,
  toKey: (entry: T) => string,
): T[] {
  const ranked = list.toSorted((a, b) => serviceRank(a) - serviceRank(b));

  return Array.from(Map.groupBy(ranked, toKey).values()).flatMap((group) =>
    group.slice(0, 1),
  );
}

function toNamed(names: ReadonlyMap<string, string>) {
  return (source: string): BaseRow => ({
    source,
    name: names.get(source) ?? source,
  });
}

function toServiceRow(
  entry: Entry,
  named: (source: string) => BaseRow,
  isHome: boolean,
): CountryViewServiceRow {
  const { service, country, countryName } = entry;

  return {
    ...named(service.source),
    key: `${country}-${service.source}`,
    via: null,
    is4k: isHome && service.is4k,
    service,
    country,
    countryName,
  };
}

function toStoreRow(
  entries: ReadonlyArray<StoreEntry>,
  named: (source: string) => BaseRow,
  reach: number,
): CountryViewStoreRow | null {
  const first = entries.at(0);
  if (!first) return null;

  const prices = entries.map(({ service }) => service.prices);

  return {
    ...named(first.service.source),
    key: `store-${first.country}-${first.service.source}`,
    is4k: entries.some(({ service }) => service.is4k),
    service: first.service,
    country: first.country,
    countryName: first.countryName,
    currency: first.service.currency ?? null,
    rent: prices.find(({ rent }) => rent)?.rent ?? null,
    buy: prices.find(({ purchase }) => purchase)?.purchase ?? null,
    reach,
  };
}

function toStoreRows(
  entries: ReadonlyArray<StoreEntry>,
  named: (source: string) => BaseRow,
) {
  const bySource = Map.groupBy(entries, ({ service }) => service.source);

  return Array.from(bySource.values())
    .map((group) => {
      const countries = new Set(group.map(({ country }) => country));
      return toStoreRow(group, named, countries.size);
    })
    .filter((row): row is CountryViewStoreRow => row !== null);
}

function toElsewhereRows(
  entries: ReadonlyArray<StreamingEntry>,
  country: string,
  named: (source: string) => BaseRow,
): CountryViewElsewhereRow[] {
  const bySource = Map.groupBy(entries, ({ service }) => service.source);

  return Array.from(bySource, ([source, group]) => {
    const inCountries = firstBy(group, (entry) => entry.country).map(
      ({ country, countryName, service }): ServiceInCountry => ({
        key: `${service.key}-${country}`,
        country,
        countryName,
        service,
      }),
    );

    return {
      ...named(source),
      key: `elsewhere-${source}`,
      via: null,
      countries: sortStreamingCountries(inCountries, country),
    };
  });
}

function byReachDescending<T extends { readonly source: string }>(
  toReach: (row: T) => number,
) {
  return (rows: ReadonlyArray<T>) =>
    sortStreamingServices(rows).toSorted((a, b) => toReach(b) - toReach(a));
}

function toLookAlikeNames(rows: ReadonlyArray<BaseRow>): ReadonlySet<string> {
  const counts = Map.groupBy(rows, ({ name }) => name.toLocaleLowerCase());

  return new Set(
    Array.from(counts)
      .filter(([, group]) => group.length > 1)
      .map(([name]) => name),
  );
}

function toViaResolver(
  lookAlikes: ReadonlySet<string>,
  channels: ReadonlyMap<string, ChannelBadge>,
) {
  return <T extends BaseRow & { readonly via: ChannelBadge | null }>(
    row: T,
  ): T => {
    if (!lookAlikes.has(row.name.toLocaleLowerCase())) return row;
    return { ...row, via: channels.get(row.source) ?? null };
  };
}

function toElsewhereLimit({
  showAll,
  isStreamingHere,
  total,
}: {
  showAll: boolean;
  isStreamingHere: boolean;
  total: number;
}) {
  if (showAll) return total;
  return isStreamingHere ? DEFAULT_ELSEWHERE_LIMIT : EMPTY_HOME_ELSEWHERE_LIMIT;
}

export function toCountryView({
  services,
  country,
  countryName,
  favoriteIds,
  names,
  channels,
  showAllElsewhere,
}: ToCountryViewProps): CountryView {
  const named = toNamed(names);
  const entries = toEntries(services);
  const favoriteSet = new Set(favoriteIds);

  const isFavorite = (entry: Entry) =>
    favoriteSet.has(`${entry.country}-${entry.service.source}`);
  const isHome = (entry: Entry) => entry.country === country;

  const homeEntries = entries.filter(isHome);
  const homeStreaming = homeEntries.filter(isStreaming);
  const freeSources = new Set(
    homeStreaming
      .filter(({ service }) => service.type === 'free')
      .map(({ service }) => service.source),
  );

  const favoriteEntries = firstBy(
    entries.filter(isFavorite).filter((e) => isStreaming(e) || isStore(e)),
    ({ country, service }) => `${country}-${service.source}`,
  );
  const favoriteSources = new Set(
    favoriteEntries.map(({ service }) => service.source),
  );

  const favorites = sortStreamingServices(
    favoriteEntries.map((entry) => toServiceRow(entry, named, isHome(entry))),
  ).toSorted(
    (a, b) => Number(b.country === country) - Number(a.country === country),
  );

  const notFavoriteHere = (entry: Entry) => !isFavorite(entry);

  const free = sortStreamingServices(
    firstBy(
      homeStreaming
        .filter(({ service }) => service.type === 'free')
        .filter(notFavoriteHere),
      ({ service }) => service.source,
    ).map((entry) => toServiceRow(entry, named, true)),
  );

  const subscription = sortStreamingServices(
    firstBy(
      homeStreaming
        .filter(({ service }) => service.type === 'streaming')
        .filter(notFavoriteHere)
        .filter(({ service }) => !freeSources.has(service.source)),
      ({ service }) => service.source,
    ).map((entry) => toServiceRow(entry, named, true)),
  );

  const rentOrBuy = sortStreamingServices(
    toStoreRows(homeEntries.filter(isStore), named),
  );

  const homeSources = new Set(homeEntries.map(({ service }) => service.source));
  const isListedHere = ({ service }: Entry) =>
    homeSources.has(service.source) || favoriteSources.has(service.source);

  const elsewhereEntries = entries
    .filter((entry) => !isHome(entry))
    .filter((entry) => !isListedHere(entry));

  const elsewhereRows = byReachDescending(
    (row: CountryViewElsewhereRow) => row.countries.length,
  )(toElsewhereRows(elsewhereEntries.filter(isStreaming), country, named));

  const stores = byReachDescending((row: CountryViewStoreRow) => row.reach)(
    toStoreRows(elsewhereEntries.filter(isStore), named),
  );

  const isStreamingHere =
    subscription.length > 0 ||
    free.length > 0 ||
    favorites.some((row) => row.country === country);

  const withVia = toViaResolver(
    toLookAlikeNames([
      ...favorites,
      ...subscription,
      ...free,
      ...elsewhereRows,
    ]),
    channels,
  );

  const limit = toElsewhereLimit({
    showAll: showAllElsewhere,
    isStreamingHere,
    total: elsewhereRows.length,
  });
  const visibleElsewhere = elsewhereRows.slice(0, limit).map(withVia);

  return {
    country,
    countryName,
    isStreamingHere,
    favorites: favorites.map(withVia),
    subscription: subscription.map(withVia),
    free: free.map(withVia),
    rentOrBuy,
    elsewhere: visibleElsewhere,
    elsewhereTotal: elsewhereRows.length,
    hiddenElsewhere: elsewhereRows.length - visibleElsewhere.length,
    stores,
  };
}
