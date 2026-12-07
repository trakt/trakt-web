export type CleanupTarget = {
  type: 'movie' | 'show';
  id: number;
  title: string;
  notes?: string | null;
};
