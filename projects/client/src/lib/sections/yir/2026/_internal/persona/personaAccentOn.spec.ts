import { describe, expect, it } from 'vitest';
import { personaAccentOn } from './personaAccentOn.ts';
import { personaPalette } from './personaPalette.ts';

const lightness = (value: string) =>
  Number(value.match(/^oklch\(([\d.]+)%/)?.at(1));

describe('util: personaAccentOn', () => {
  it('should keep an accent that already stands out', () => {
    expect(
      personaAccentOn({
        id: 'comfort-rewatcher',
        on: 'anime-voyager',
        minContrast: 3,
      }),
    ).toBe(personaPalette('comfort-rewatcher').accent);
  });

  it('should darken a pastel accent on a light theme', () => {
    const accent = personaAccentOn({
      id: 'comfort-rewatcher',
      on: 'critic',
      minContrast: 3,
    });

    expect(lightness(accent)).toBeLessThan(
      lightness(personaPalette('comfort-rewatcher').accent),
    );
  });

  it('should lighten a deep accent on a dark theme', () => {
    const accent = personaAccentOn({
      id: 'critic',
      on: 'omnivore',
      minContrast: 4.5,
    });

    expect(lightness(accent)).toBeGreaterThan(
      lightness(personaPalette('critic').accent),
    );
  });

  it('should go further for text than for shapes', () => {
    const shape = personaAccentOn({
      id: 'omnivore',
      on: 'critic',
      minContrast: 3,
    });
    const text = personaAccentOn({
      id: 'omnivore',
      on: 'critic',
      minContrast: 4.5,
    });

    expect(lightness(text)).toBeLessThan(lightness(shape));
  });
});
