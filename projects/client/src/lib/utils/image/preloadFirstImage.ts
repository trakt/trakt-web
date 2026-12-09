type ImageLoader = (url: string) => Promise<boolean>;

const loadImage: ImageLoader = (url) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });

type PreloadFirstImageProps = {
  urls: ReadonlyArray<string>;
  load?: ImageLoader;
};

export async function preloadFirstImage({
  urls,
  load = loadImage,
}: PreloadFirstImageProps): Promise<string | null> {
  const [url, ...rest] = urls;

  if (!url) return null;
  if (await load(url)) return url;

  return preloadFirstImage({ urls: rest, load });
}
