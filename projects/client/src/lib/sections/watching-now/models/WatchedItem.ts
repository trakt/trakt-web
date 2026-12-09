export type WatchedItem =
  | {
      type: 'episode';
      title: string;
      season: number;
      number: number;
      href: string;
    }
  | {
      type: 'movie';
      title: string;
      href: string;
    };
