const SAMPLE_SIZE = 32;
const DARK_LUMINANCE = 70;

/** Whether the visible part of a transparent picture is too dark for a dark background. */
export function isDarkPicture(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;

  const context = canvas.getContext('2d');
  if (!context) return false;

  try {
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const pixels = Array.from({ length: data.length / 4 }, (_, index) =>
      data.subarray(index * 4, index * 4 + 4),
    );
    const weight = pixels.reduce((sum, [, , , alpha]) => sum + alpha!, 0);
    const light = pixels.reduce(
      (sum, [red, green, blue, alpha]) =>
        sum + (0.2126 * red! + 0.7152 * green! + 0.0722 * blue!) * alpha!,
      0,
    );

    return weight > 0 && light / weight < DARK_LUMINANCE;
  } catch {
    return false;
  }
}
