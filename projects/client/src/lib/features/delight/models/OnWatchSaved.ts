import type { WatchEffect } from './WatchEffect.ts';

export type OnWatchSaved = (effect: WatchEffect) => Promise<void> | void;
