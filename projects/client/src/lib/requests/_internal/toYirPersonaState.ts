import { z } from 'zod';
import type { YirPersonaState } from '../models/YirPersonaState.ts';
import { mapToYirPersonaResult } from './mapToYirPersonaResult.ts';
import { REVIEW_PREPARING_STATUS } from './REVIEW_PREPARING_STATUS.ts';

const NOT_FOUND_STATUS = 404;
const YEAR_NOT_OPEN = 'year_not_open';
const NO_PLAYS = 'no_plays';

const ErrorBodySchema = z.object({ error: z.string() });

async function toErrorCode(response: Response) {
  const body = ErrorBodySchema.safeParse(
    await response.json().catch(() => null),
  );

  return body.success ? body.data.error : null;
}

export async function toYirPersonaState(
  response: Response,
): Promise<YirPersonaState> {
  if (response.status === REVIEW_PREPARING_STATUS) {
    return {
      persona: null,
      isPreparing: true,
      isRetryable: false,
      isYearOpen: true,
      hasNoPlays: false,
    };
  }

  if (response.ok) {
    return {
      persona: mapToYirPersonaResult(await response.json()),
      isPreparing: false,
      isRetryable: false,
      isYearOpen: true,
      hasNoPlays: false,
    };
  }

  const errorCode = await toErrorCode(response);
  const isNotFound = response.status === NOT_FOUND_STATUS;
  const isYearOpen = !(response.status === 403 && errorCode === YEAR_NOT_OPEN);

  return {
    persona: null,
    isPreparing: false,
    isRetryable: isYearOpen && !isNotFound,
    isYearOpen,
    hasNoPlays: isNotFound && errorCode === NO_PLAYS,
  };
}
