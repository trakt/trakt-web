/**
 * One award or nomination for a title, in the shape the header rows show.
 * Built from Trakt's awards by useMediaAwards.
 */
export type MediaAward = {
  key: string;
  /** The awarding body, e.g. "Emmy". */
  body: string;
  /** What it was for, e.g. "Outstanding Drama Series". */
  category: string;
  year: number;
  /** `false` means nominated but did not win. */
  isWinner: boolean;
};
