import { gridListContext } from './_internal/gridListContext.ts';

export function useIsInGridList() {
  return gridListContext.find() ?? false;
}
