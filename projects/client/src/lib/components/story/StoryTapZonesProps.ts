import type { StoryTapZone } from './StoryTapZone.ts';

export type StoryTapZonesProps = {
  zones: ReadonlyArray<{
    zone: StoryTapZone;
    label: string;
    isPressed?: boolean;
  }>;
  onTap: (zone: StoryTapZone, event: MouseEvent) => void;
  onPressStart: (event: PointerEvent) => void;
  onPressEnd: () => void;
};
