export type AnalyticsSurface = 'mobile' | 'mobile-pwa' | 'large' | 'large-pwa';

type ToAnalyticsSurfaceProps = {
  isLargeScreen: boolean;
  isInstalled: boolean;
};

export function toAnalyticsSurface({
  isLargeScreen,
  isInstalled,
}: ToAnalyticsSurfaceProps): AnalyticsSurface {
  const layout = isLargeScreen ? 'large' : 'mobile';

  return isInstalled ? `${layout}-pwa` : layout;
}
