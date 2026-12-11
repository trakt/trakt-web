<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { mapToToken } from "$lib/features/auth/mapToToken";
  import { postToken } from "$lib/features/auth/postToken";
  import { toLoginFailureCode } from "$lib/features/auth/toLoginFailureCode.ts";
  import { toLoginReturnPath } from "$lib/features/auth/toLoginReturnPath.ts";
  import SigningIn from "$lib/features/auth/components/SigningIn.svelte";
  import { getUserManager } from "$lib/features/auth/stores/userManager";
  import { FETCH_ERROR_EVENT } from "$lib/features/errors/constants";
  import { error as printError } from "$lib/utils/console/print.ts";
  import { setCacheBuster } from "$lib/utils/url/setCacheBuster";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { claimSigninCallback } from "./_internal/claimSigninCallback.ts";
  import type { User } from "oidc-client-ts";
  import { onMount } from "svelte";

  let isRateLimited = $state(false);

  const { track: trackLoginComplete } = useTrack(AnalyticsEvent.LoginComplete);
  const { track: trackLoginFailed } = useTrack(AnalyticsEvent.LoginFailed);

  const storeSession = async (user: User | Nil) => {
    if (!user) {
      return false;
    }

    const response = await postToken(mapToToken(user));

    if (response instanceof Response && response.ok) {
      trackLoginComplete();
      return true;
    }

    trackLoginFailed({ error: "session_not_stored" });
    return false;
  };

  const navigateTo = (path: string) => {
    const url = new URL(path, globalThis.window.location.origin);
    globalThis.window.location.replace(setCacheBuster(url));
  };

  const completeSignin = async (user: User | Nil) => {
    const isStored = await storeSession(user);

    navigateTo(
      isStored
        ? (toLoginReturnPath(user?.state) ?? UrlBuilder.home())
        : UrlBuilder.landing(),
    );
  };

  onMount(() => {
    const manager = getUserManager();

    if (!manager || !claimSigninCallback()) {
      return;
    }

    manager
      .signinCallback()
      .then(completeSignin)
      .catch((error) => {
        printError("Error during sign-in callback:", error);
        trackLoginFailed({ error: toLoginFailureCode(error) });

        if (error instanceof Error && error.message.includes("429")) {
          isRateLimited = true;
          globalThis.window.dispatchEvent(
            new CustomEvent(FETCH_ERROR_EVENT, {
              detail: {
                status: 429,
                message: "Rate limited during sign-in",
              },
            }),
          );
          return;
        }

        navigateTo(UrlBuilder.landing());
      });
  });
</script>

{#if !isRateLimited}
  <SigningIn />
{/if}
