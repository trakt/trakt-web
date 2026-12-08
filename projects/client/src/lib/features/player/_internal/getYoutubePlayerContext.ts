import { playerContextAccessors } from './playerContextAccessors.ts';

export function getPlayerContext() {
  return playerContextAccessors.get();
}
