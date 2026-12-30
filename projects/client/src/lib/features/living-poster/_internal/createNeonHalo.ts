import { toNeonHalo } from './toNeonHalo.ts';

type CreateNeonHaloParams = {
  layer: HTMLImageElement;
  map: HTMLImageElement;
};

const HALO_WIDTH = 160;

export function createNeonHalo({
  layer,
  map,
}: CreateNeonHaloParams): ImageData | null {
  const width = HALO_WIDTH;
  const height = Math.round(
    (HALO_WIDTH * layer.naturalHeight) / layer.naturalWidth,
  );
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  const read = (image: HTMLImageElement) => {
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    return context.getImageData(0, 0, width, height).data;
  };

  const halo = context.createImageData(width, height);
  halo.data.set(
    toNeonHalo({ layer: read(layer), map: read(map), width, height }),
  );
  return halo;
}
