type QueryValues = Record<string, string | Nil>;

function toRawUrl(input: RequestInfo | URL): string {
  return input instanceof Request ? input.url : input.toString();
}

export function withQueryFetch(
  baseFetch: typeof fetch,
  query: QueryValues,
): typeof fetch {
  const entries = Object.entries(query).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );
  if (entries.length === 0) return baseFetch;

  const search = new URLSearchParams(entries).toString();

  return (input, init) => {
    const raw = toRawUrl(input);
    const url = `${raw}${raw.includes('?') ? '&' : '?'}${search}`;

    return baseFetch(
      input instanceof Request ? new Request(url, input) : url,
      init,
    );
  };
}
