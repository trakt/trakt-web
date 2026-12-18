export function createDateFormatCache(options: Intl.DateTimeFormatOptions) {
  const formatters = new Map<string, Intl.DateTimeFormat>();

  return (locale: string): Intl.DateTimeFormat => {
    const cached = formatters.get(locale);
    if (cached) return cached;

    const formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(locale, formatter);

    return formatter;
  };
}
