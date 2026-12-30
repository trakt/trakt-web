type ToNeonHaloParams = {
  layer: Uint8ClampedArray;
  map: Uint8ClampedArray;
  width: number;
  height: number;
};

type Plane = {
  values: Float32Array;
  width: number;
  height: number;
};

const CHANNELS = 4;
const MAX_VALUE = 255;
const BLUR_PASSES = 3;
const WHITE_REMOVED = 0.7;
const DARK_TUBE = 0.25;
const LIT_TUBE = 0.6;
const BRIGHTEST_GLOW = 0.5;
const NEAR = { radius: 0.008, strength: 0.8 };
const FAR = { radius: 0.028, strength: 2.6 };

const clampIndex = (index: number, length: number) =>
  Math.min(length - 1, Math.max(0, index));

function blurRows({ values, width, height }: Plane, radius: number): Plane {
  const turned = new Float32Array(values.length);
  const span = radius * 2 + 1;

  for (let y = 0; y < height; y++) {
    const row = y * width;
    const at = (x: number) => values[row + clampIndex(x, width)] ?? 0;
    let sum = 0;
    for (let x = -radius; x <= radius; x++) sum += at(x);

    for (let x = 0; x < width; x++) {
      turned[x * height + y] = sum / span;
      sum += at(x + radius + 1) - at(x - radius);
    }
  }

  return { values: turned, width: height, height: width };
}

function blur(plane: Plane, radius: number): Plane {
  return Array.from({ length: BLUR_PASSES }).reduce<Plane>(
    (current) => blurRows(blurRows(current, radius), radius),
    plane,
  );
}

function tubeLight({ layer, map, width, height }: ToNeonHaloParams) {
  const light = [0, 1, 2].map(() => new Float32Array(width * height));

  for (let pixel = 0; pixel < width * height; pixel++) {
    const start = pixel * CHANNELS;
    const tube = (map[start] ?? 0) / MAX_VALUE;
    const isFlickering = (map[start + 2] ?? 0) > 0;
    if (tube === 0 || !isFlickering) continue;

    const color = [0, 1, 2].map((c) => (layer[start + c] ?? 0) / MAX_VALUE);
    const brightest = Math.max(...color);
    const lit = (brightest - DARK_TUBE) / (LIT_TUBE - DARK_TUBE);
    const alpha = (layer[start + 3] ?? 0) / MAX_VALUE;
    const amount = tube * alpha * Math.min(1, Math.max(0, lit));
    const white = Math.min(...color) * WHITE_REMOVED;

    light.forEach((plane, c) => {
      plane[pixel] = ((color[c] ?? 0) - white) * amount;
    });
  }

  return light;
}

export function toNeonHalo(params: ToNeonHaloParams): Uint8ClampedArray {
  const { width, height } = params;
  const halo = new Uint8ClampedArray(width * height * CHANNELS);

  tubeLight(params).forEach((values, channel) => {
    const light = { values, width, height };
    const [near, far] = [NEAR, FAR].map(({ radius, strength }) => ({
      plane: blur(light, Math.max(1, Math.round(radius * width))),
      strength,
    }));

    for (let pixel = 0; pixel < width * height; pixel++) {
      const glow = [near, far].reduce(
        (sum, part) =>
          sum + (part?.plane.values[pixel] ?? 0) * (part?.strength ?? 0),
        0,
      );
      halo[pixel * CHANNELS + channel] =
        (1 - Math.exp(-glow)) * BRIGHTEST_GLOW * MAX_VALUE;
    }
  });

  for (let pixel = 0; pixel < width * height; pixel++) {
    halo[pixel * CHANNELS + 3] = MAX_VALUE;
  }

  return halo;
}
