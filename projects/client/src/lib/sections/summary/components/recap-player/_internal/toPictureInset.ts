const SAMPLE_SIZE = 64;
const VISIBLE_ALPHA = 24;

/** The empty share at the left of a transparent picture, from 0 to 1. */
export function toPictureInset(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;

  const context = canvas.getContext('2d');
  if (!context) return 0;

  try {
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const column = Array.from({ length: SAMPLE_SIZE }, (_, x) => x).findIndex(
      (x) =>
        Array.from({ length: SAMPLE_SIZE }, (_, y) => y).some(
          (y) => data[(y * SAMPLE_SIZE + x) * 4 + 3]! > VISIBLE_ALPHA,
        ),
    );

    return Math.max(0, column) / SAMPLE_SIZE;
  } catch {
    return 0;
  }
}
