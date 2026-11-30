import type { Rgb } from '../models/Rgb.ts';

const LONG_PATTERN =
  /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})(?:[0-9a-f]{2})?$/i;
const SHORT_PATTERN = /^#([0-9a-f])([0-9a-f])([0-9a-f])(?:[0-9a-f])?$/i;

export function hexToUnitRgb(color: string | null, fallback: Rgb): Rgb {
  if (color === null) return fallback;

  const long = LONG_PATTERN.exec(color);
  const channels = long
    ? long.slice(1).map((hex) => Number.parseInt(hex, 16))
    : SHORT_PATTERN.exec(color)
        ?.slice(1)
        .map((hex) => Number.parseInt(hex + hex, 16));
  if (!channels) return fallback;

  const [red = 0, green = 0, blue = 0] = channels;
  return [red / 255, green / 255, blue / 255];
}
