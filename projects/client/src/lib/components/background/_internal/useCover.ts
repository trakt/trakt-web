import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { BehaviorSubject } from 'rxjs';
import { defineContext } from '$lib/utils/context/defineContext.ts';

type CoverData = {
  src: string;
  type: MediaType | 'main';
  colors?: [string, string];
};

type Cover =
  | {
      data: CoverData;
      state: 'change' | 'ready' | 'loading';
    }
  | {
      data: undefined;
      state: 'no-cover';
    };

type CoverContextData = {
  cover: BehaviorSubject<Cover>;
};

const coverContext = defineContext<CoverContextData>();

export function useCover() {
  const { cover } = coverContext.provide(() => ({
    cover: new BehaviorSubject<Cover>({
      data: undefined,
      state: 'no-cover',
    }),
  }));

  return { cover };
}
