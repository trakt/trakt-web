export type ShareTargetView = {
  kind: 'movie' | 'show' | 'season' | 'episode' | 'person' | 'list';
  tag: string;
  title: string;
  subtitle: string | null;
  href: string;
  image: HttpsUrl | null;
};
