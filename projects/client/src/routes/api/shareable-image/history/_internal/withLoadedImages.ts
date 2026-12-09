import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';

type WithLoadedImagesProps = {
  data: HistoryShareData;
  loaded: ReadonlySet<string>;
};

function keepLoaded(url: string | Nil, loaded: ReadonlySet<string>) {
  return url && loaded.has(url) ? url : null;
}

export function withLoadedImages({
  data,
  loaded,
}: WithLoadedImagesProps): HistoryShareData {
  return {
    ...data,
    imageUrl: keepLoaded(data.imageUrl, loaded),
    user: {
      ...data.user,
      avatarUrl: keepLoaded(data.user.avatarUrl, loaded),
    },
  };
}
