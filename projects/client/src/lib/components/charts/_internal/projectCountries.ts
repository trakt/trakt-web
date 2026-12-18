import { geoNaturalEarth1, geoPath } from 'd3';
import type { CountryFeature } from './loadCountryFeatures.ts';

type ProjectedCountry = Readonly<{
  code: string;
  path: string;
  cx: number;
  cy: number;
}>;

type ProjectCountriesParams = {
  features: ReadonlyArray<CountryFeature>;
  width: number;
  height: number;
};

const MAX_SIZES = 4;

const cache = new WeakMap<
  ReadonlyArray<CountryFeature>,
  Map<string, ReadonlyArray<ProjectedCountry>>
>();

function project({
  features,
  width,
  height,
}: ProjectCountriesParams): ReadonlyArray<ProjectedCountry> {
  const projection = geoNaturalEarth1().fitSize([width, height], {
    type: 'FeatureCollection',
    features: [...features],
  });
  const toPath = geoPath(projection);

  return features.map((feature) => {
    const [cx, cy] = toPath.centroid(feature);
    return {
      code: feature.properties.code,
      path: toPath(feature) ?? '',
      cx,
      cy,
    };
  });
}

function sizesFor(features: ReadonlyArray<CountryFeature>) {
  const existing = cache.get(features);
  if (existing) return existing;

  const sizes = new Map<string, ReadonlyArray<ProjectedCountry>>();
  cache.set(features, sizes);
  return sizes;
}

export function projectCountries(
  params: ProjectCountriesParams,
): ReadonlyArray<ProjectedCountry> {
  const sizes = sizesFor(params.features);
  const key = `${params.width}x${params.height}`;

  const hit = sizes.get(key);
  if (hit) return hit;

  const projected = project(params);
  sizes.set(key, projected);

  const oldest = sizes.keys().next().value;
  if (sizes.size > MAX_SIZES && oldest !== undefined) sizes.delete(oldest);

  return projected;
}
