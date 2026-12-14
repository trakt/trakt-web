import type { YirPersonaId } from '$lib/requests/models/YirPersonaId.ts';
import { personaPalette } from './personaPalette.ts';

const LIGHTNESS_STEP = 0.01;
const MID_LUMINANCE = 0.18;

type Oklch = Readonly<{ l: number; c: number; h: number }>;

type PersonaAccentOnParams = {
  id: YirPersonaId;
  on: YirPersonaId;
  minContrast: number;
};

function parseOklch(value: string): Oklch | null {
  const match = value.match(/^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!match) return null;

  const [, l, c, h] = match;
  return { l: Number(l) / 100, c: Number(c), h: Number(h) };
}

function toOklchString({ l, c, h }: Oklch): string {
  return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;
}

function clampChannel(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function luminance({ l, c, h }: Oklch): number {
  const radians = (h * Math.PI) / 180;
  const a = c * Math.cos(radians);
  const b = c * Math.sin(radians);

  const lms = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((channel) => channel ** 3);
  const [lc = 0, mc = 0, sc = 0] = lms;

  const red = clampChannel(
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
  );
  const green = clampChannel(
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
  );
  const blue = clampChannel(
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: Oklch, second: Oklch): number {
  const [light, dark] = [luminance(first), luminance(second)].toSorted(
    (a, b) => b - a,
  );
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

export function personaAccentOn({
  id,
  on,
  minContrast,
}: PersonaAccentOnParams): string {
  const accent = personaPalette(id).accent;
  const color = parseOklch(accent);
  const background = parseOklch(personaPalette(on).background);
  if (!color || !background) return accent;
  if (contrast(color, background) >= minContrast) return accent;

  const direction = luminance(background) > MID_LUMINANCE ? -1 : 1;
  const steps = Math.ceil(1 / LIGHTNESS_STEP);
  const candidate = Array.from({ length: steps }, (_, step) => ({
    ...color,
    l: clampChannel(color.l + direction * (step + 1) * LIGHTNESS_STEP),
  })).find((shifted) => contrast(shifted, background) >= minContrast);

  return toOklchString(candidate ?? { ...color, l: direction < 0 ? 0 : 1 });
}
