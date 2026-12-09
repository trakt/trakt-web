import type { PortraitContext } from './PortraitContext.ts';

const CONTEXT_PATTERN = /^(show|movie)-(\d+)(?:-s(\d+))?$/;

export function parsePortraitContext(
  value: string | Nil,
): PortraitContext | null {
  const [, media, id, season] = value?.match(CONTEXT_PATTERN) ?? [];

  if (media !== 'show' && media !== 'movie') return null;
  if (!id) return null;
  if (media === 'movie' && season != null) return null;

  return {
    media,
    id: Number(id),
    ...(season != null ? { season: Number(season) } : {}),
  };
}
