export function createFormatCache<T>(create: (intlLocale: string) => T) {
  const formatters = new Map<string, T>();

  return (intlLocale: string): T => {
    const cached = formatters.get(intlLocale);
    if (cached) return cached;

    const formatter = create(intlLocale);
    formatters.set(intlLocale, formatter);

    return formatter;
  };
}
