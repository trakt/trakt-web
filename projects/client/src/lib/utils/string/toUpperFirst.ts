export function toUpperFirst(text: string, locale: string): string {
  const [first = '', ...rest] = Array.from(text);

  return first.toLocaleUpperCase(locale) + rest.join('');
}
