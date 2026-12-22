import { stripMarkdownLinks } from './stripMarkdownLinks.ts';

const EMPHASIS = /(^|[^\w*])(\*{1,3})(\S(?:.*?\S)?)\2(?!\w)/g;

export function toPlainText(markdown: string): string {
  return stripMarkdownLinks(markdown).replace(EMPHASIS, '$1$3');
}
