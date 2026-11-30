type LoadedQueryState<T> = {
  isLoading: boolean;
  data?: T | null;
};

export function toLoadedResult<T>({ isLoading, data }: LoadedQueryState<T>) {
  return isLoading ? undefined : (data ?? null);
}
