type YesNo = 'yes' | 'no';

export type EditSectionsApplyTracking = {
  /** Route template (`/movies/[slug]`), never a resolved path. */
  page: string;
  reordered: YesNo;
  visibility: YesNo;
  reset: YesNo;
};
