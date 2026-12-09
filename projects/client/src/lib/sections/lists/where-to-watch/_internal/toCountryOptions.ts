import type { CountryOption } from './models/CountryOption.ts';
import type { CountryOptions } from './models/CountryOptions.ts';
import type { NamedServiceOptions } from './models/NamedServiceOptions.ts';

type ToCountryOptionsProps = {
  readonly services: ReadonlyArray<NamedServiceOptions>;
  readonly country: string;
  readonly countryName: string;
};

function countSources({ services }: NamedServiceOptions): number {
  return new Set(services.map(({ source }) => source)).size;
}

export function toCountryOptions({
  services,
  country,
  countryName,
}: ToCountryOptionsProps): CountryOptions {
  const options = services.map(
    (entry): CountryOption => ({
      country: entry.country,
      countryName: entry.countryName,
      count: countSources(entry),
    }),
  );

  const total = new Set(
    services.flatMap((entry) => entry.services.map(({ source }) => source)),
  ).size;

  const home = options.find((option) => option.country === country) ?? {
    country,
    countryName,
    count: 0,
  };

  const others = options
    .filter((option) => option.country !== country && option.count > 0)
    .toSorted(
      (a, b) => b.count - a.count || a.countryName.localeCompare(b.countryName),
    );

  return { total, home, others };
}
