import { FOOTER_CLASS_NAME } from '$lib/sections/footer/constants.ts';
import { BehaviorSubject } from 'rxjs';
import { onMount } from 'svelte';

export function useFooterHeight() {
  const footerHeight = new BehaviorSubject(0);

  onMount(() => {
    const footer = globalThis.document.querySelector(`.${FOOTER_CLASS_NAME}`);
    if (!footer) {
      return;
    }

    const observer = new ResizeObserver(() => {
      footerHeight.next(footer.clientHeight);
    });

    observer.observe(footer);

    return () => {
      observer.disconnect();
    };
  });

  return {
    footerHeight: footerHeight.asObservable(),
  };
}
