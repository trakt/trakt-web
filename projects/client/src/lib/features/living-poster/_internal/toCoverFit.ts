type ToCoverFitParams = {
  image: { width: number; height: number };
  box: { width: number; height: number };
};

export function toCoverFit({ image, box }: ToCoverFitParams) {
  if (image.width <= 0 || image.height <= 0) return [1, 1] as const;
  if (box.width <= 0 || box.height <= 0) return [1, 1] as const;

  const scale = Math.max(box.width / image.width, box.height / image.height);

  return [
    box.width / (image.width * scale),
    box.height / (image.height * scale),
  ] as const;
}
