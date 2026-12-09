export type PersonAwardRow = {
  key: string;
  ceremony: string;
  category: string;
  /** The title the award was for, when the API names one. */
  title: string | null;
  isWin: boolean;
};
