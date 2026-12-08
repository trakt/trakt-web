import type { Snippet } from 'svelte';

export type YirShareTileProps = {
  label: string;
  alt: string;
  src: string;
  fileName: string;
  ratio: number;
  actions: Snippet<[File]>;
  onready?: (file: File) => void;
};
