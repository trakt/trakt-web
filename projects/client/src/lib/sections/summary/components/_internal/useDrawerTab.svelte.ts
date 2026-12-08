import { page } from '$app/state';
import { replaceDrawerUrl } from '$lib/components/drawer/replaceDrawerUrl.ts';
import { TAB_PARAM } from '$lib/sections/summary/constants.ts';
import { SvelteURL } from 'svelte/reactivity';

type UseDrawerTabProps<Tab extends string> = {
  parse: (value: string | null) => Tab;
  onChange: (tab: Tab) => void;
};

export function useDrawerTab<Tab extends string>({
  parse,
  onChange,
}: UseDrawerTabProps<Tab>) {
  let activeTab = $state(parse(page.url.searchParams.get(TAB_PARAM)));

  function onTabChange(value: string) {
    const tab = parse(value);
    activeTab = tab;
    onChange(tab);

    const url = new SvelteURL(page.url);
    url.searchParams.set(TAB_PARAM, value);
    replaceDrawerUrl(url, { keepFocus: true });
  }

  return {
    get activeTab() {
      return activeTab;
    },
    onTabChange,
  };
}
