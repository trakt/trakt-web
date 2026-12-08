type FetchWithBearerTokenProps = {
  fetch: typeof globalThis.fetch;
  token: string;
};

export function fetchWithBearerToken({
  fetch,
  token,
}: FetchWithBearerTokenProps): typeof globalThis.fetch {
  return (input, init) => {
    const headers = new Headers(init?.headers);
    headers.set('Authorization', `Bearer ${token}`);

    return fetch(input, { ...init, headers });
  };
}
