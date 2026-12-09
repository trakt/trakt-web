import { SvelteSet } from 'svelte/reactivity';

export type OpenStacks = {
  isOpen: (key: string) => boolean;
  toggle: (key: string) => void;
};

export function openStacks(): OpenStacks {
  const keys = new SvelteSet<string>();

  return {
    isOpen: (key) => keys.has(key),
    toggle: (key) => {
      if (keys.delete(key)) return;
      keys.add(key);
    },
  };
}
