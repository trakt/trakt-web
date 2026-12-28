import { isNetworkError } from './isNetworkError.ts';

const DROPPED_CONNECTION =
  /^(Failed to fetch|Load failed|NetworkError|The network connection was lost|The Internet connection appears to be offline)/;

export function isDroppedConnection(candidate: unknown): boolean {
  return (
    isNetworkError(candidate) &&
    candidate instanceof Error &&
    DROPPED_CONNECTION.test(candidate.message)
  );
}
