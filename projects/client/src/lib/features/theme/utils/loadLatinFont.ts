const LATIN_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

type LoadLatinFontProps = {
  family: string;
  url: string;
  descriptors: FontFaceDescriptors;
};

export function loadLatinFont({
  family,
  url,
  descriptors,
}: LoadLatinFontProps): Promise<void> {
  if (typeof FontFace === 'undefined') return Promise.resolve();

  const font = new FontFace(family, `url(${url})`, {
    ...descriptors,
    unicodeRange: LATIN_RANGE,
  });

  return font
    .load()
    .then((loaded) => {
      document.fonts.add(loaded);
    })
    .catch(() => undefined);
}
