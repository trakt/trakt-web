type LoreTitleRef = {
  type: 'movie' | 'show';
  item: { id: number };
};

export type LoreTitleState = {
  isSeen: (title: LoreTitleRef) => boolean;
  isMustWatch: (title: LoreTitleRef) => boolean;
};
