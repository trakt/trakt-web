import { defineContext } from '$lib/utils/context/defineContext.ts';

type SummaryStage = {
  readonly isRevealed: boolean;
};

/*
  Lets the header and its strip start their entrance when the page is shown,
  not when it mounts hidden underneath the placeholder. Read outside a stage
  (any other host of the header), there is no stage and nothing waits.
*/
export const summaryStageContext = defineContext<SummaryStage>();
