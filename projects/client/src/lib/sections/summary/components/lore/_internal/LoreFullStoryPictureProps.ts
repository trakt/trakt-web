import type { LoreStoryScene } from './LoreStoryScene.ts';

export type LoreFullStoryPictureProps = {
  scene: LoreStoryScene;
  move: number;
  cover: HttpsUrl;
  isActive: boolean;
  isRunning: boolean;
  isDimmed: boolean;
};
