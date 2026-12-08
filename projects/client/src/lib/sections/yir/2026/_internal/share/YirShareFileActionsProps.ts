import type { YirShareFormat } from './YirShareFormat.ts';

export type YirShareFileActionsProps = {
  file: File;
  title: string;
  format: YirShareFormat['key'];
  src: string;
};
