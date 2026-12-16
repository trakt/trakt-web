import type { ListTarget } from '$lib/models/ListTarget.ts';

export type InlineListsHost = {
  open: (request: { title: string; target: ListTarget }) => boolean;
};
