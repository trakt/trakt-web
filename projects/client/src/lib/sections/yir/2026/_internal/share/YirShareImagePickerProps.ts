import type { YirShareSheet } from './YirShareSheet.ts';

type YirShareImage = YirShareSheet['images'][number];

export type YirShareImagePickerProps = {
  images: YirShareSheet['images'];
  mode: 'share' | 'save' | 'open';
  previewOf: (image: YirShareImage) => string | undefined;
  onPick: (image: YirShareImage) => void;
};
