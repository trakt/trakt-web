type CardGlideProps = Readonly<{
  areaTop: number;
  areaBottom: number;
  cardTop: number;
  cardBottom: number;
}>;

export function cardGlide({
  areaTop,
  areaBottom,
  cardTop,
  cardBottom,
}: CardGlideProps) {
  if (cardBottom <= cardTop) return 0;

  const areaCenter = (areaTop + areaBottom) / 2;
  const cardCenter = (cardTop + cardBottom) / 2;

  return Math.max(0, areaCenter - cardCenter);
}
