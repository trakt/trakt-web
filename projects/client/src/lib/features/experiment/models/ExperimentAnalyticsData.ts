import type { Experiment } from './Experiment.ts';
import type { ExperimentVariant } from './ExperimentVariant.ts';

export type ExperimentAnalyticsData = {
  experiment?: `${Experiment}:${ExperimentVariant}`;
};
