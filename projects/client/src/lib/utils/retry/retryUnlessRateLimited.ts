const RATE_LIMITED = 429;

type ResponseError = Error & { response: unknown };

function hasResponse(error: unknown): error is ResponseError {
  return error instanceof Error && 'response' in error;
}

function toStatuses(error: unknown): ReadonlyArray<unknown> {
  if (!hasResponse(error)) return [];

  const responses = Array.isArray(error.response)
    ? error.response
    : [error.response];

  return responses.map((response) =>
    typeof response === 'object' && response !== null && 'status' in response
      ? response.status
      : undefined,
  );
}

/*
  Retrying a rate-limited request only keeps the limit hot, so a 429 fails at
  once while every other error keeps its retries.
*/
export function retryUnlessRateLimited(maxRetries: number) {
  return (failureCount: number, error: unknown): boolean =>
    failureCount < maxRetries && !toStatuses(error).includes(RATE_LIMITED);
}
