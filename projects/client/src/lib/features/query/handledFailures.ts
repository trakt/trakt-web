const failures = new WeakSet<Error>();

export const handledFailures = {
  add: (error: Error) => {
    failures.add(error);
  },
  has: (error: unknown): boolean =>
    error instanceof Error && failures.has(error),
};
