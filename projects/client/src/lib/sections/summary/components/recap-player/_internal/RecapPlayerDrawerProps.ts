import type { RecapScenes } from '$lib/requests/models/RecapScenes.ts';
import type { SeasonRecap } from '$lib/requests/models/SeasonRecap.ts';
import type { SeasonRecapDrawerHostProps } from '../../recap/SeasonRecapDrawerHostProps.ts';

export type RecapPlayerDrawerProps = SeasonRecapDrawerHostProps & {
  recap: SeasonRecap;
  scenes: RecapScenes;
  isVip: boolean;
};
