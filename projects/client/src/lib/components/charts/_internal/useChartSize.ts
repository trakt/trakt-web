import { useDimensionObserver } from '$lib/stores/css/useDimensionObserver.ts';

export function useChartSize(debounceMs?: number) {
  const width = useDimensionObserver('width', debounceMs);
  const height = useDimensionObserver('height', debounceMs);

  return {
    observedWidth: width.observedDimension,
    observedHeight: height.observedDimension,
    observeSize: (node: HTMLElement) => {
      const observers = [
        width.observeDimension(node),
        height.observeDimension(node),
      ];

      return {
        destroy: () => observers.forEach(({ destroy }) => destroy()),
      };
    },
  };
}
