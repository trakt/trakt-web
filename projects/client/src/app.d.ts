// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
/// <reference lib="dom" />
/// <reference types="plyr" />

import { Environment } from '@trakt/api';
declare global {
  // Only way to declare globalThis.install
  var install: BeforeInstallPromptEvent | Nil;

  /**
   * VITE environment variables
   */
  const TRAKT_CLIENT_ID: string;
  const KLIPY_API_KEY: string;
  const TRAKT_MODE: 'development' | 'production' | 'test';
  const TRAKT_TARGET_ENVIRONMENT: Environment;

  const TRAKT_GIT_SHA: string;

  /**
   * Types
   */
  type BeforeInstallPromptEvent = Event & {
    prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>;
  };

  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }

  type Nil = null | undefined;

  type HttpsUrl = `https://${string}`;
  type MailToUrl = `mailto:${string}`;

  type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : Partial<T[P]>;
  };

  type DistributiveOmit<T, K extends keyof T> = T extends unknown
    ? Omit<T, K>
    : never;

  type DistributivePartial<T, K extends keyof T> = T extends unknown
    ? Omit<T, K> & { [P in K]?: T[P] }
    : never;

  type WithRequired<T, K extends keyof T> = T & Required<Pick<T, K>>;

  type ChildrenProps = {
    children: import('svelte').Snippet;
  };

  type IconProps = {
    size?: 'normal' | 'small';
  };

  type HTMLImageElementProps = {
    loading?: 'lazy' | 'eager';
    src: string;
    alt: string;
    'aria-labelledby'?: string;
    onload?: (event: Event) => void;
    onerror?: (event: Event) => void;
  };

  type HTMLInputElementProps = {
    value?: string;
  };

  type HTMLElementProps = {
    disabled?: boolean;
    'data-testid'?: string;
    'data-autofocus'?: boolean;

    /** Keyboard */
    onkeydown?: (event: KeyboardEvent) => void;
    onkeydowncapture?: (event: KeyboardEvent) => void;
    onkeypress?: (event: KeyboardEvent) => void;
    onkeypresscapture?: (event: KeyboardEvent) => void;
    onkeyup?: (event: KeyboardEvent) => void;
    onkeyupcapture?: (event: KeyboardEvent) => void;

    /** Focus */
    onblur?: (event: FocusEvent) => void;
    onblurcapture?: (event: FocusEvent) => void;
    onfocus?: (event: FocusEvent) => void;
    onfocuscapture?: (event: FocusEvent) => void;
    onfocusin?: (event: FocusEvent) => void;
    onfocusincapture?: (event: FocusEvent) => void;
    onfocusout?: (event: FocusEvent) => void;
    onfocusoutcapture?: (event: FocusEvent) => void;

    /** Mouse */
    onclick?: (event: MouseEvent) => void;
    onclickcapture?: (event: MouseEvent) => void;
    oncontextmenu?: (event: MouseEvent) => void;
    oncontextmenucapture?: (event: MouseEvent) => void;
    ondblclick?: (event: MouseEvent) => void;
    ondblclickcapture?: (event: MouseEvent) => void;
    onmousedown?: (event: MouseEvent) => void;
    onmousedowncapture?: (event: MouseEvent) => void;
    onmouseenter?: (event: MouseEvent) => void;
    onmouseentercapture?: (event: MouseEvent) => void;
    onmouseleave?: (event: MouseEvent) => void;
    onmouseleavecapture?: (event: MouseEvent) => void;
    onmousemove?: (event: MouseEvent) => void;
    onmousemovecapture?: (event: MouseEvent) => void;
    onmouseout?: (event: MouseEvent) => void;
    onmouseoutcapture?: (event: MouseEvent) => void;
    onmouseover?: (event: MouseEvent) => void;
    onmouseovercapture?: (event: MouseEvent) => void;
    onmouseup?: (event: MouseEvent) => void;
    onmouseupcapture?: (event: MouseEvent) => void;

    /** Pointer */
    onpointerdown?: (event: PointerEvent) => void;
    onpointerdowncapture?: (event: PointerEvent) => void;
    onpointermove?: (event: PointerEvent) => void;
    onpointermovecapture?: (event: PointerEvent) => void;
    onpointerup?: (event: PointerEvent) => void;
    onpointerupcapture?: (event: PointerEvent) => void;
    onpointercancel?: (event: PointerEvent) => void;
    onpointercancelcapture?: (event: PointerEvent) => void;
    onpointerover?: (event: PointerEvent) => void;
    onpointerovercapture?: (event: PointerEvent) => void;
    onpointerout?: (event: PointerEvent) => void;
    onpointeroutcapture?: (event: PointerEvent) => void;
    onpointerenter?: (event: PointerEvent) => void;
    onpointerentercapture?: (event: PointerEvent) => void;
    onpointerleave?: (event: PointerEvent) => void;
    onpointerleavecapture?: (event: PointerEvent) => void;
    ongotpointercapture?: (event: PointerEvent) => void;
    ongotpointercapturecapture?: (event: PointerEvent) => void;
    onlostpointercapture?: (event: PointerEvent) => void;
    onlostpointercapturecapture?: (event: PointerEvent) => void;

    /** Touch */
    ontouchcancel?: (event: TouchEvent) => void;
    ontouchcancelcapture?: (event: TouchEvent) => void;
    ontouchend?: (event: TouchEvent) => void;
    ontouchendcapture?: (event: TouchEvent) => void;
    ontouchmove?: (event: TouchEvent) => void;
    ontouchmovecapture?: (event: TouchEvent) => void;
    ontouchstart?: (event: TouchEvent) => void;
    ontouchstartcapture?: (event: TouchEvent) => void;
  };

  type HTMLAnchorProps = {
    href: string | Nil;
    target?: '_blank' | '_self' | '_parent' | '_top';
    rel?: string;
    noscroll?: boolean;
    replacestate?: boolean;

    // FIXME: make mandatory
    label?: string;
  };

  type AudienceProps = {
    audience: 'authenticated' | 'public' | 'all' | 'director' | 'vip' | 'free';
  };

  export type ButtonProps = {
    label: string;
    'aria-pressed'?: 'true' | 'false' | 'mixed';
    'aria-expanded'?: boolean;
    'aria-controls'?: string;
    type?: 'button' | 'submit' | 'reset';
    value?: string;
  } & HTMLElementProps &
    ChildrenProps;

  export type CheckboxProps = {
    label: string;
    checked?: boolean;
  } & HTMLInputElementProps &
    HTMLElementProps;

  export type TypesenseConfig = {
    keys: {
      media: {
        default: string;
      };
      people: string;
    };
    server: string;
  };

  namespace App {
    // interface Error {}
    interface Locals {
      theme: import('$lib/features/theme/models/Theme.ts').Theme;
      oidcAuth:
        | import('$lib/features/auth/models/OidcAuthToken.ts').OidcAuthToken
        | Nil;
      typesense: TypesenseConfig;
      isLegitimateBot: boolean;
    }
    // interface PageData {}
    interface PageState {
      preservedFilters?: Record<string, string>;
      isPlayingGame?: boolean;
      drawerTraps?: string[];
    }
    // interface Platform {}
    interface Platform {
      context?: import('@cloudflare/workers-types').ExecutionContext;
      env: {
        R2_WALTER: import('@cloudflare/workers-types').R2Bucket;
        R2_IMMUTABLE: import('@cloudflare/workers-types').R2Bucket;
        R2_IMPORT_REPORTS: import('@cloudflare/workers-types').R2Bucket;
        REPORT_RATE_LIMIT?: import('@cloudflare/workers-types').RateLimit;
        IMPORT_REPORTS_TOKEN: string;
        IMPORT_REPORTS_REPO: string;
      };
    }
  }

  namespace svelteHTML {
    interface HTMLAttributes {
      /**
       * Works only in conjunction with the `clickOutside` action.
       */
      onclickoutside?: (ev: CustomEvent) => void;
      /**
       * Works only in conjunction with the `unlockOnHorizontalWheel` action.
       */
      onhorizontalwheel?: (ev: CustomEvent) => void;
      /**
       * Works only in conjunction with the `trackVisibleRange` action.
       */
      onvisiblerange?: (
        ev: CustomEvent<
          import('$lib/utils/actions/VisibleRange.ts').VisibleRange
        >,
      ) => void;
      /**
       * Works only in conjunction with the `touchScroll` action.
       */
      ontouchscroll?: (ev: CustomEvent) => void;
      onscrollbarscroll?: (ev: CustomEvent) => void;
      onfiles?: (ev: CustomEvent<{ files: FileList }>) => void;
    }

    interface IntrinsicElements {
      'svelte:window': {
        onerror?: (event: ErrorEvent) => void;
      };
    }
  }
}

export {};
