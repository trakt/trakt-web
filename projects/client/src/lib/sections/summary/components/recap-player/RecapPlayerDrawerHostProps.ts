import type { Snippet } from 'svelte';
import type { SeasonRecapDrawerHostProps } from '../recap/SeasonRecapDrawerHostProps.ts';

export type RecapPlayerDrawerHostProps = SeasonRecapDrawerHostProps & {
  /** The recap drawer without pictures. */
  fallback: Snippet;
};
