import type { YirPersonaId } from '$lib/requests/models/YirPersonaId.ts';

type PersonaPalette = {
  background: string;
  ink: string;
  accent: string;
  display: string;
  digitWidth: number;
  body: string;
};

const BODY =
  '"Spline Sans", "Spline Sans Fallback", "Spline Sans Android Fallback", sans-serif';
const PLEX =
  '"IBM Plex Sans", "IBM Plex Sans Fallback", "IBM Plex Sans Android Fallback", sans-serif';

const PALETTES: Record<YirPersonaId, PersonaPalette> = {
  'anime-voyager': {
    background: 'oklch(26.5% 0.088 287.0)',
    ink: 'oklch(100.0% 0.000 0.0)',
    accent: 'oklch(73.4% 0.186 355.3)',
    display:
      '"Dela Gothic One", "Dela Gothic One Fallback", "Dela Gothic One Android Fallback", sans-serif',
    digitWidth: 0.92,
    body: BODY,
  },
  'day-one-devotee': {
    background: 'oklch(21.8% 0.021 352.3)',
    ink: 'oklch(100.0% 0.000 0.0)',
    accent: 'oklch(66.9% 0.219 20.9)',
    display:
      '"Archivo Black", "Archivo Black Fallback", "Archivo Black Android Fallback", sans-serif',
    digitWidth: 0.67,
    body: BODY,
  },
  'weekend-marathoner': {
    background: 'oklch(91.1% 0.045 62.8)',
    ink: 'oklch(27.8% 0.089 9.1)',
    accent: 'oklch(53.9% 0.193 6.5)',
    display:
      '"Shrikhand", "Shrikhand Fallback", "Shrikhand Android Fallback", serif',
    digitWidth: 0.71,
    body: BODY,
  },
  'comfort-rewatcher': {
    background: 'oklch(25.6% 0.018 165.5)',
    ink: 'oklch(98.1% 0.030 154.7)',
    accent: 'oklch(90.3% 0.175 150.4)',
    display: '"VT323", "VT323 Fallback", "VT323 Android Fallback", monospace',
    digitWidth: 0.4,
    body: BODY,
  },
  omnivore: {
    background: 'oklch(22.2% 0.019 266.1)',
    ink: 'oklch(100.0% 0.000 0.0)',
    accent: 'oklch(78.6% 0.130 204.3)',
    display:
      '"Bricolage Grotesque", "Bricolage Grotesque Fallback", "Bricolage Grotesque Android Fallback", sans-serif',
    digitWidth: 0.59,
    body: '"Bricolage Grotesque", "Bricolage Grotesque Fallback", "Bricolage Grotesque Android Fallback", sans-serif',
  },
  'opening-night': {
    background: 'oklch(22.3% 0.040 270.2)',
    ink: 'oklch(96.8% 0.033 83.7)',
    accent: 'oklch(84.3% 0.141 85.5)',
    display:
      '"Abril Fatface", "Abril Fatface Fallback", "Abril Fatface Android Fallback", serif',
    digitWidth: 0.66,
    body: BODY,
  },
  cinephile: {
    background: 'oklch(23.7% 0.009 75.2)',
    ink: 'oklch(95.3% 0.010 87.5)',
    accent: 'oklch(73.1% 0.132 73.9)',
    display:
      '"Instrument Serif", "Instrument Serif Fallback", "Instrument Serif Android Fallback", serif',
    digitWidth: 0.46,
    body: PLEX,
  },
  critic: {
    background: 'oklch(89.1% 0.034 86.3)',
    ink: 'oklch(21.8% 0.006 91.6)',
    accent: 'oklch(50.1% 0.178 28.7)',
    display:
      '"Playfair Display", "Playfair Display Fallback", "Playfair Display Android Fallback", serif',
    digitWidth: 0.65,
    body: PLEX,
  },
  loyalist: {
    background: 'oklch(23.8% 0.015 76.2)',
    ink: 'oklch(95.3% 0.026 90.1)',
    accent: 'oklch(78.6% 0.102 84.2)',
    display:
      '"Cormorant Garamond", "Cormorant Garamond Fallback", "Cormorant Garamond Android Fallback", serif',
    digitWidth: 0.48,
    body: PLEX,
  },
  curator: {
    background: 'oklch(89.6% 0.012 259.8)',
    ink: 'oklch(23.0% 0.004 106.7)',
    accent: 'oklch(50.5% 0.171 259.2)',
    display: PLEX,
    digitWidth: 0.6,
    body: PLEX,
  },
  wildcard: {
    background: 'oklch(92.1% 0.026 305.8)',
    ink: 'oklch(22.8% 0.038 282.9)',
    accent: 'oklch(53.9% 0.193 6.5)',
    display:
      '"Abril Fatface", "Abril Fatface Fallback", "Abril Fatface Android Fallback", serif',
    digitWidth: 0.66,
    body: BODY,
  },
  'opening-act': {
    background: 'oklch(29.8% 0.017 86.9)',
    ink: 'oklch(95.1% 0.012 96.4)',
    accent: 'oklch(88.0% 0.135 86.1)',
    display: '"Caveat", "Caveat Fallback", "Caveat Android Fallback", cursive',
    digitWidth: 0.45,
    body: BODY,
  },
};

const HOUSE: PersonaPalette = {
  background: 'var(--color-background)',
  ink: 'var(--color-text-primary)',
  accent: 'var(--color-month-review-accent)',
  display: BODY,
  digitWidth: 0.6,
  body: BODY,
};

export function personaPalette(id: YirPersonaId | null): PersonaPalette {
  return id ? PALETTES[id] : HOUSE;
}
