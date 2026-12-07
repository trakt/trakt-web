export type HoardTimeToGo =
  | { unit: 'days'; count: number }
  | { unit: 'months'; count: number }
  | { unit: 'years'; years: number; months: number };
