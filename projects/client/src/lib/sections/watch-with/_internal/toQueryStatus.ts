type QueryStatusParams = {
  data: unknown;
  isError: boolean;
  isFetching: boolean;
};

export function toQueryStatus({
  data,
  isError,
  isFetching,
}: QueryStatusParams) {
  if (data != null) return 'ready';

  return isError && !isFetching ? 'error' : 'loading';
}
