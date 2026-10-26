import { z } from 'zod';
import type { YirPersonaState } from '../models/YirPersonaState.ts';
import { mapToYirPersonaResult } from './mapToYirPersonaResult.ts';

const PREPARING_STATUS = 202;
const NOT_FOUND_STATUS = 404;
const YEAR_NOT_OPEN = 'year_not_open';

const ErrorBodySchema = z.object({ error: z.string() });

async function isYearNotOpen(response: Response) {
  if (response.status !== 403) return false;

  const body = ErrorBodySchema.safeParse(
    await response.json().catch(() => null),
  );

  return body.success && body.data.error === YEAR_NOT_OPEN;
}

export async function toYirPersonaState(
  response: Response,
): Promise<YirPersonaState> {
  if (response.status === PREPARING_STATUS) {
    return {
      persona: null,
      isPreparing: true,
      isRetryable: false,
      isYearOpen: true,
    };
  }

  if (response.ok) {
    return {
      persona: mapToYirPersonaResult(await response.json()),
      isPreparing: false,
      isRetryable: false,
      isYearOpen: true,
    };
  }

  const isYearOpen = !(await isYearNotOpen(response));

  return {
    persona: null,
    isPreparing: false,
    isRetryable: isYearOpen && response.status !== NOT_FOUND_STATUS,
    isYearOpen,
  };
}
