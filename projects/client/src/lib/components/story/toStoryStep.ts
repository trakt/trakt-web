export function toStoryStep(key: string, isRtl: boolean): 1 | -1 | 0 {
  if (key !== 'ArrowRight' && key !== 'ArrowLeft') return 0;

  return (key === 'ArrowRight') === isRtl ? -1 : 1;
}
