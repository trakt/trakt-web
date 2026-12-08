import { BehaviorSubject } from 'rxjs';
import { playerContextAccessors } from './playerContextAccessors.ts';

export type PlayerContextType = {
  embedId: BehaviorSubject<string | Nil>;
  isLoading: BehaviorSubject<boolean>;
  isPreloaded: BehaviorSubject<boolean>;
  shouldAutoplay: BehaviorSubject<boolean>;
};

export function createPlayerContext() {
  const embedId = new BehaviorSubject<string | Nil>(null);
  const isLoading = new BehaviorSubject<boolean>(false);
  const isPreloaded = new BehaviorSubject<boolean>(false);
  const shouldAutoplay = new BehaviorSubject<boolean>(false);

  const ctx = playerContextAccessors.provide(() => ({
    embedId,
    isLoading,
    isPreloaded,
    shouldAutoplay,
  }));

  return ctx;
}
