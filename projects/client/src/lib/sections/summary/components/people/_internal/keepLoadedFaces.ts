import type { ManyFace } from './ManyFace.ts';

type ImageLoader = (url: string) => Promise<boolean>;

type KeepLoadedFacesProps = {
  faces: ReadonlyArray<ManyFace>;
  load?: ImageLoader;
};

const loadImage: ImageLoader = (url) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });

/** Drops the faces whose image will not load, so the hand never deals a blank card. */
export async function keepLoadedFaces({
  faces,
  load = loadImage,
}: KeepLoadedFacesProps): Promise<ReadonlyArray<ManyFace>> {
  const isLoaded = await Promise.all(faces.map((face) => load(face.src)));
  return faces.filter((_, index) => isLoaded.at(index));
}
