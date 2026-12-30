import '$lib/polyfills/at.ts';
import '$lib/polyfills/findLast.ts';
import '$lib/polyfills/findLastIndex.ts';
import '$lib/polyfills/hasOwn.ts';
import '$lib/polyfills/mapGroupBy.ts';
import '$lib/polyfills/randomUUID.ts';
import '$lib/polyfills/toReversed.ts';
import '$lib/polyfills/toSorted.ts';
import '$lib/polyfills/urlCanParse.ts';
import { canReloadForStaleDeploy } from '$lib/features/errors/canReloadForStaleDeploy.ts';
import { groupPlayerError } from '$lib/features/errors/groupPlayerError.ts';
import { isBlockedEmbedEvent } from '$lib/features/errors/isBlockedEmbedEvent.ts';
import { isChunkParseError } from '$lib/features/errors/isChunkParseError.ts';
import { isInjectedScriptEvent } from '$lib/features/errors/isInjectedScriptEvent.ts';
import { ignoreScriptedRejectionCalls } from '$lib/features/errors/ignoreScriptedRejectionCalls.ts';
import { isRequestedPage } from '$lib/features/errors/isRequestedPage.ts';
import { isScriptedRejectionEvent } from '$lib/features/errors/isScriptedRejectionEvent.ts';
import { isUnloadAbortError } from '$lib/features/errors/isUnloadAbortError.ts';
import { toHandledErrorContext } from '$lib/features/errors/toHandledErrorContext.ts';
import { toRejectionBreadcrumb } from '$lib/features/errors/toRejectionBreadcrumb.ts';
import { trackPageLifecycle } from '$lib/features/errors/trackPageLifecycle.ts';
import { captureWebviewSession } from '$lib/features/webview/captureWebviewSession.ts';
import { SentryEndpoint } from '$lib/features/sentry/SentryEndpoint.ts';
import { scrubSensitiveParams } from '$lib/features/sentry/scrubSensitiveParams.ts';
import { SENTRY_DSN } from '$lib/utils/constants.ts';
import { safeSessionStorage } from '$lib/utils/storage/safeStorage.ts';
import { delay } from '$lib/utils/timing/delay.ts';
import { time } from '$lib/utils/timing/time.ts';
import { navigating } from '$app/state';
import * as Sentry from '@sentry/sveltekit';
import { handleErrorWithSentry } from '@sentry/sveltekit';
import type { ErrorEvent as SentryErrorEvent } from '@sentry/sveltekit';
import type { HandleClientError } from '@sveltejs/kit';

// Must run before Sentry.init and before SvelteKit reads `location`: strips the
// WebView params (slurm VIP token, standalone flag) from the URL and latches
// them to sessionStorage, so page.url, Sentry tracing and analytics never see
// the token.
captureWebviewSession();

// WebKit's wording for a dynamic import whose chunk no longer exists.
const WEBKIT_MISSING_MODULE_PATTERN = /Importing module '.*' is not found\./;

const DYNAMIC_IMPORT_ERROR_PATTERNS: ReadonlyArray<RegExp> = [
  /Failed to fetch dynamically imported module/,
  /error loading dynamically imported module/,
  /Importing a module script failed/,
  /Unable to preload CSS for/,
  WEBKIT_MISSING_MODULE_PATTERN,
];

const MODULE_LINK_ERROR_PATTERNS: ReadonlyArray<RegExp> = [
  /does not provide an export named/,
  /contains conflicting star exports/,
  /ambiguous indirect export/,
  /import not found/,
  /Importing binding name '.*' is not found/,
  /Importing binding name '.*' cannot be resolved by star export entries/,
];

const SAMPLED_ERROR_PATTERNS = [
  /^Failed to fetch( \((app|media)\.trakt\.tv\))?$/,
  /^Load failed( \((app|media)\.trakt\.tv\))?$/,
  /^NetworkError when attempting to fetch resource\.( \((app|media)\.trakt\.tv\))?$/,
  /^network error$/,
  /^Internal error$/,
  /^Non-Error promise rejection captured with value: undefined$/,
];

const SAMPLED_ERROR_RATE = 0.01;

const readPageLifecycle =
  typeof window === 'undefined' ? undefined : trackPageLifecycle(window);

if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    if (isScriptedRejectionEvent(event)) {
      event.stopImmediatePropagation();
      return;
    }

    Sentry.addBreadcrumb(
      toRejectionBreadcrumb({ event, dispatchProbe: new Error() }),
    );
  });
}

function isServiceWorkerRejection(event: SentryErrorEvent): boolean {
  return (
    event.exception?.values?.some(({ type, value, stacktrace }) => {
      const isRejected = type === 'Rejected' || value === 'Rejected';
      const isServiceWorker = stacktrace?.frames?.some(
        (frame) =>
          frame.filename?.includes('service-worker') ||
          frame.function?.includes('navigator.serviceWorker.register') ||
          frame.function?.includes('ServiceWorkerContainer.register'),
      );

      return isRejected && isServiceWorker;
    }) ?? false
  );
}

function isSampledError(event: SentryErrorEvent): boolean {
  return (
    event.exception?.values?.some(({ value }) =>
      SAMPLED_ERROR_PATTERNS.some((pattern) => pattern.test(value ?? '')),
    ) ?? false
  );
}

Sentry.init({
  dsn: SENTRY_DSN,

  tunnel: SentryEndpoint.Tunnel,

  // Matches the server rate. Client navigations are the higher-volume side, so
  // sampling them harder than the server made the asymmetry backwards.
  tracesSampleRate: 0.1,

  // Enable logs to be sent to Sentry
  enableLogs: true,

  // No session replay: it persists a replay id in sessionStorage, which is the
  // non-essential device storage a cookie banner would have to ask about.
  integrations: [],
  // Strings for partial matches. Regex patterns for exact matches.
  ignoreErrors: [
    'CancelledError',
    'AbortError',
    'Failed to register a ServiceWorker',
    'service-worker.js load failed',
    "type 'module' in RegistrationOptions is not implemented yet",
    ...DYNAMIC_IMPORT_ERROR_PATTERNS,
    /^Module load timeout: m_\d+$/,
    // Cross-origin frames we cannot reach into: embedded players, plus frames
    // injected by ad-blockers / privacy extensions.
    'Blocked a frame with origin',
    "Failed to read a named property 'Element' from 'Window'",
    // Third-party tracker / referrer-attribution script we don't own —
    // outages there leak through as unhandled rejections.
    'singleview.site',
    // Browser extension / userscript / native bridge noise — not our code.
    'WebViewJavascriptBridge',
    'userScripts is not defined',
    "Identifier 'nativeIframe' has already been declared",
    // Greasemonkey internal handle — the UUID is unique to GM and
    // identifies the same Sentry issue across browser error formats.
    'DA4BED8B-B90C-4112-BEB0-5293448AB67E',
    'Invalid call to runtime.sendMessage',
    'btn-watch-now',
    'WKWebView API client did not respond',
    'Error invoking postEvent',
    '__firefox__',
    'window.ethereum',
    'Unable to load image data:image/svg+xml',
  ],
  denyUrls: [/\/plyr(\.[a-z]+)*\.js/, /www-widgetapi\.js/, /^userscript:/],
  beforeSend(event) {
    if (isServiceWorkerRejection(event)) {
      return null;
    }

    if (isBlockedEmbedEvent(event)) {
      return null;
    }

    if (isInjectedScriptEvent(event)) {
      return null;
    }

    if (isSampledError(event) && Math.random() >= SAMPLED_ERROR_RATE) {
      return null;
    }

    if (readPageLifecycle) {
      event.contexts = {
        ...event.contexts,
        page_lifecycle: readPageLifecycle(),
      };
    }

    return scrubSensitiveParams(groupPlayerError(event));
  },
  beforeSendTransaction: scrubSensitiveParams,
  beforeSendLog: scrubSensitiveParams,
});

if (typeof window !== 'undefined') {
  ignoreScriptedRejectionCalls(window);
}

// FIXME remove once we have custom paraglide handling for this
// Remove PARAGLIDE_LOCALE cookie if it appears multiple times
if (typeof document !== 'undefined') {
  const cookies = document.cookie.split(';');
  const localesCookies = cookies.filter((cookie) => {
    const [name] = cookie.trim().split('=');
    return name === 'PARAGLIDE_LOCALE';
  });

  if (localesCookies.length > 1) {
    // Delete all instances of PARAGLIDE_LOCALE
    document.cookie =
      'PARAGLIDE_LOCALE=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie =
      'PARAGLIDE_LOCALE=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.app.trakt.tv';
    document.cookie =
      'PARAGLIDE_LOCALE=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=app.trakt.tv';
  }
}

const DYNAMIC_IMPORT_RELOAD_KEY = 'dynamic-import-reload';
const PAGE_RECOVERY_KEY = 'page-recovery';

function matchesAny(patterns: ReadonlyArray<RegExp>, error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return patterns.some((pattern) => pattern.test(message));
}

function isStaleChunkError(error: unknown): boolean {
  return (
    matchesAny(DYNAMIC_IMPORT_ERROR_PATTERNS, error) ||
    matchesAny(MODULE_LINK_ERROR_PATTERNS, error) ||
    isChunkParseError(error)
  );
}

function hasChunkPath(path?: string): boolean {
  if (!path) {
    return false;
  }

  // SvelteKit emits immutable chunk URLs under `/_app/immutable/`. The leading
  // slash is left out so relative URLs match too.
  return path.includes('_app/immutable/');
}

function getRejectionUrl(reason: unknown): string | undefined {
  if (typeof reason !== 'object' || reason === null) return undefined;
  if (!('url' in reason)) return undefined;
  return String((reason as { url?: unknown }).url ?? '');
}

type RecoveryAction = 'purge-and-reload' | 'reload';

function getRecoveryForRejection(
  event: PromiseRejectionEvent,
): RecoveryAction | undefined {
  if (isStaleChunkError(event.reason)) return 'purge-and-reload';
  if (hasChunkPath(getRejectionUrl(event.reason))) return 'purge-and-reload';
  return undefined;
}

function isChunkLinkError(event: ErrorEvent): boolean {
  if (!hasChunkPath(event.filename)) return false;

  return matchesAny(MODULE_LINK_ERROR_PATTERNS, event.message);
}

function getRecoveryForError(event: ErrorEvent): RecoveryAction | undefined {
  if (matchesAny(DYNAMIC_IMPORT_ERROR_PATTERNS, event.error ?? event.message)) {
    return 'purge-and-reload';
  }

  if (event.target instanceof HTMLScriptElement) {
    return hasChunkPath(event.target.src) ? 'purge-and-reload' : undefined;
  }

  if (isChunkParseError(event.error)) return 'reload';

  return isChunkLinkError(event) ? 'reload' : undefined;
}

function getRecoveryForClientEvent(
  event: ErrorEvent | PromiseRejectionEvent,
): RecoveryAction | undefined {
  if ('reason' in event) return getRecoveryForRejection(event);
  return getRecoveryForError(event);
}

function buildReloadUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set('_cb', Date.now().toString());
  return url.toString();
}

async function purgeCaches(): Promise<void> {
  if (!('caches' in window)) return;

  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
}

async function unregisterServiceWorkers(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;

  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations.map((registration) => registration.unregister()),
  );
}

const RECOVERY_CLEANUP_TIMEOUT_MS = time.seconds(3);

const recovery = { isActive: false };

function openRequestedPage(): void {
  const destination = navigating.to?.url.href ?? window.location.href;

  if (destination === window.location.href) {
    window.location.reload();
    return;
  }

  window.location.assign(destination);
}

type RecoveryTrigger = 'page' | 'background';

function claimReload(trigger: RecoveryTrigger): boolean {
  const now = Date.now();
  const key =
    trigger === 'page' ? PAGE_RECOVERY_KEY : DYNAMIC_IMPORT_RELOAD_KEY;
  const lastReloadAt = safeSessionStorage.getItem(key);
  const canReload =
    trigger === 'page'
      ? canReloadForStaleDeploy({ lastReloadAt, now })
      : !lastReloadAt;

  if (canReload) safeSessionStorage.setItem(key, String(now));

  return canReload;
}

function triggerReload({
  action,
  trigger,
}: {
  action: RecoveryAction;
  trigger: RecoveryTrigger;
}): boolean {
  if (recovery.isActive) return true;
  if (!navigator.onLine) return false;
  if (!claimReload(trigger)) return false;

  recovery.isActive = true;

  // `_cb` asks the worker to drop the navigation cache. The purge path
  // unregisters it first, so that reload is uncontrolled: nothing would honour
  // the param, and nothing would strip it back out of the URL.
  if (action === 'reload') {
    window.location.replace(buildReloadUrl());
    return true;
  }

  Promise.race([
    Promise.allSettled([purgeCaches(), unregisterServiceWorkers()]),
    delay(RECOVERY_CLEANUP_TIMEOUT_MS),
  ]).then(openRequestedPage);

  return true;
}

function recoverFromStaleDeploy({
  error,
  target,
}: {
  error: unknown;
  target: URL;
}): boolean {
  if (!isStaleChunkError(error)) return false;

  const isRequested = isRequestedPage({
    target,
    current: window.location.href,
    navigatingTo: navigating.to?.url,
  });
  if (!isRequested) return false;

  return triggerReload({ action: 'purge-and-reload', trigger: 'page' });
}

function reloadFromClientEvent(
  event: ErrorEvent | PromiseRejectionEvent,
): void {
  const action = getRecoveryForClientEvent(event);
  if (action === undefined) return;
  triggerReload({ action, trigger: 'background' });
}

if (typeof window !== 'undefined') {
  // Resource load errors do not bubble.
  window.addEventListener('error', reloadFromClientEvent, {
    capture: true,
  });
  window.addEventListener('unhandledrejection', reloadFromClientEvent);
  window.addEventListener('pageshow', ({ persisted }) => {
    if (persisted) recovery.isActive = false;
  });
}

// If you have a custom error handler, pass it to `handleErrorWithSentry`
const sentryHandleError = handleErrorWithSentry(
  ({ error }: { error: unknown }) => {
    console.error(error);
  },
);

const holdErrorPage = () => new Promise<never>(() => {});

export const handleError: HandleClientError = (input) => {
  const isUnloading = readPageLifecycle?.().isUnloading ?? false;
  if (isUnloadAbortError({ error: input.error, isUnloading })) return;

  return Sentry.withScope((scope) => {
    scope.setContext('sveltekit_error', toHandledErrorContext(input));
    const handled = sentryHandleError(input);
    const isRecovering = recoverFromStaleDeploy({
      error: input.error,
      target: input.event.url,
    });

    return isRecovering ? holdErrorPage() : handled;
  });
};
