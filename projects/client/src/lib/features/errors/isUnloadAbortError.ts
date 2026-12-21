type UnloadAbortInput = {
  error: unknown;
  isUnloading: boolean;
};

export function isUnloadAbortError({
  error,
  isUnloading,
}: UnloadAbortInput): boolean {
  return isUnloading && error === undefined;
}
