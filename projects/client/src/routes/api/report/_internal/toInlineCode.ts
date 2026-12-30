const LINE_BREAKS = /[\r\n]+/g;

export function toInlineCode(text: string): string {
  return `\`${text.replaceAll('`', "'").replace(LINE_BREAKS, ' ')}\``;
}
