export function toImageShareMode({
  canShareFiles,
  isWebview,
}: {
  canShareFiles: boolean;
  isWebview: boolean;
}): 'share' | 'save' | 'open' {
  if (canShareFiles) return 'share';
  if (isWebview) return 'open';

  return 'save';
}
