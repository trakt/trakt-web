import { SvelteMap } from 'svelte/reactivity';

type TimelineEntry = { key: string };

type UseTimelineOpenStateProps<Entry extends TimelineEntry> = {
  entries: () => ReadonlyArray<Entry>;
  isLocked?: (entry: Entry) => boolean;
};

export function useTimelineOpenState<Entry extends TimelineEntry>({
  entries,
  isLocked = () => false,
}: UseTimelineOpenStateProps<Entry>) {
  const toggled = new SvelteMap<string, boolean>();

  const latestKey = $derived(entries().at(-1)?.key);
  const isOpen = (entry: Entry) =>
    !isLocked(entry) && (toggled.get(entry.key) ?? entry.key === latestKey);
  const openKeys = $derived(
    entries()
      .filter(isOpen)
      .map(({ key }) => key),
  );

  function onValueChange(next: ReadonlyArray<string>) {
    toggled.clear();
    entries().forEach(({ key }) => toggled.set(key, next.includes(key)));
  }

  function open(key: string) {
    toggled.set(key, true);
  }

  return {
    isOpen,
    get openKeys() {
      return openKeys;
    },
    onValueChange,
    open,
  };
}
