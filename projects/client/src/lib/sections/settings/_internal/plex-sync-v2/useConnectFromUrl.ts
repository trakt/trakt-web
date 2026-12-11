import { goto } from '$app/navigation';
import { page } from '$app/state';
import { onMount } from 'svelte';

const CONNECT_PARAM = 'connect';

type ConnectFromUrlProps = {
  provider: 'plex' | 'jellyfin';
  start: () => void;
};

export function useConnectFromUrl({ provider, start }: ConnectFromUrlProps) {
  onMount(() => {
    if (page.url.searchParams.get(CONNECT_PARAM) !== provider) return;

    const url = new URL(page.url);
    url.searchParams.delete(CONNECT_PARAM);
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });

    start();
  });
}
