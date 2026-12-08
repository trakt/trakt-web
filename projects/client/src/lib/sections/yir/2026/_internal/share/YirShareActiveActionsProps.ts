import type { YirShareFormat } from './YirShareFormat.ts';

export type YirShareActiveActionsProps = {
  format: YirShareFormat['key'];
  src: string;
  file: File | undefined;
  title: string;
  pageUrl: string;
};
