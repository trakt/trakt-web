import * as m from '$lib/features/i18n/messages.ts';
import { isNetworkError } from '$lib/utils/requests/isNetworkError.ts';

type ToSaveResultParams = {
  save: () => Promise<boolean>;
  refusedMessage: string;
};

export async function toSaveResult({
  save,
  refusedMessage,
}: ToSaveResultParams): Promise<{ error: string } | undefined> {
  try {
    return (await save()) ? undefined : { error: refusedMessage };
  } catch (error) {
    if (!isNetworkError(error)) throw error;

    return { error: m.error_text_failed_update() };
  }
}
