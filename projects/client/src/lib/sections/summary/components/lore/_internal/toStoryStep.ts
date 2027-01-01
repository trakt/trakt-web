export function toStoryStep(key: string, isRtl: boolean) {
  const forward = isRtl ? -1 : 1;

  if (key === 'ArrowRight') return forward;
  if (key === 'ArrowLeft') return -forward;

  return 0;
}
