import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { getLocale } from '$lib/features/i18n/index.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { useInvalidator } from '$lib/stores/useInvalidator.ts';
import { error as printError } from '$lib/utils/console/print.ts';
import { retry } from '$lib/utils/retry/retry.ts';
import { WorkerMessage } from '$worker/WorkerMessage.ts';
import { workerRequest } from '$worker/workerRequest.ts';
import { loginErrorStore } from '../_internal/loginErrorStore.ts';
import { writeAuthMarker } from '../authMarker.ts';
import { clearAccountData } from '../clearAccountData.ts';
import { mapToLoginError } from '../mapToLoginError.ts';
import { LoginErrorType } from '../models/LoginErrorType.ts';
import type { LoginSource } from '../models/LoginSource.ts';
import { toLoginFailureCode } from '../toLoginFailureCode.ts';
import { toLoginReturnPath } from '../toLoginReturnPath.ts';
import { setToken } from '../token/index.ts';
import { getAuthContext } from './getAuthContext.ts';
import { getUserManager } from './userManager.ts';
import type { UserManager } from 'oidc-client-ts';

function revokeTokens(manager: UserManager | null) {
  if (!manager) return Promise.resolve();

  return retry(() => manager.revokeTokens()).catch((error) => {
    printError('Failed to revoke tokens on logout:', error);
  });
}

function endProviderSession(manager: UserManager | null) {
  const origin = globalThis.window?.location?.origin;

  return manager
    ?.signoutRedirect({ post_logout_redirect_uri: origin })
    .catch((error) => {
      printError('Failed to end the provider session on logout:', error);
      globalThis.window?.location?.replace(origin ?? '/');
    });
}

type LoginOptions = {
  returnTo?: string;
};

function readReturnToParam() {
  return new URLSearchParams(globalThis.window?.location?.search).get(
    'return_to',
  );
}

export function useAuth() {
  const { isAuthorized } = getAuthContext();
  const { invalidate } = useInvalidator();
  const { track: trackLoginStart } = useTrack(AnalyticsEvent.LoginStart);
  const { track: trackLoginFailed } = useTrack(AnalyticsEvent.LoginFailed);

  const logout = async () => {
    const manager = getUserManager();

    await revokeTokens(manager);

    setToken(null);
    isAuthorized.next(false);
    // `signoutRedirect` marks storage via `addUserUnloaded`, but navigates away
    // on the next statement with that write unawaited. Await it here instead.
    await writeAuthMarker(false);

    await invalidate(InvalidateAction.Auth);
    await workerRequest(WorkerMessage.CacheBust);
    await clearAccountData();

    // End the session at the provider (RP-initiated logout) so it's a real
    // logout, not just a local token revoke. signoutRedirect clears the local
    // user and navigates, returning to this origin.
    await endProviderSession(manager);
  };

  const login = async (
    source: LoginSource,
    { returnTo }: LoginOptions = {},
  ) => {
    const manager = getUserManager();

    loginErrorStore.clear();
    trackLoginStart({ source });

    if (!manager) {
      printError('Failed to start sign-in: no user manager');
      loginErrorStore.set(LoginErrorType.Unreachable);
      trackLoginFailed({ error: 'no_manager' });
      return;
    }

    const [language, region] = getLocale().split('-');
    const lang = region ? `${language}-${region.toUpperCase()}` : language;

    const state =
      toLoginReturnPath(returnTo) ?? toLoginReturnPath(readReturnToParam());

    try {
      await manager.signinRedirect({
        state: state ?? undefined,
        extraQueryParams: {
          hide_email_form: 'true',
          lang,
        },
      });
    } catch (error) {
      printError('Failed to start sign-in:', error);
      loginErrorStore.set(mapToLoginError(error));
      trackLoginFailed({ error: toLoginFailureCode(error) });
    }
  };

  return {
    isAuthorized,
    logout,
    login,
  };
}
