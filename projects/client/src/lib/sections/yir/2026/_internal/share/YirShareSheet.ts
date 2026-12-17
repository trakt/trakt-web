export type YirShareSheet = {
  title: string;
  url: string;
  image: string;
  isPrivate: boolean;
  images: ReadonlyArray<{
    format: 'feed' | 'story';
    url: string;
    fileName: string;
  }>;
};
