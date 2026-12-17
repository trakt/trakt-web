import { replaceState } from '$app/navigation';
import { page } from '$app/state';

export const yirSceneMemory = {
  read: (key: string): number | null => page.state.yirScenes?.[key] ?? null,
  write: (key: string, value: number | null) =>
    replaceState('', {
      ...page.state,
      yirScenes: { ...page.state.yirScenes, [key]: value },
    }),
};
