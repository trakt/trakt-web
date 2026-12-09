type ToHistoryColumnsParams = {
  layout: 'web' | 'tablet' | 'phone';
  isDrawerOpen: boolean;
};

export function toHistoryColumns({
  layout,
  isDrawerOpen,
}: ToHistoryColumnsParams): 2 | 3 | 4 | 5 {
  if (layout === 'phone') return 2;
  if (layout === 'tablet') return 3;

  return isDrawerOpen ? 4 : 5;
}
