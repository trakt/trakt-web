import { toPathValue } from './toPathValue.ts';

type RequestArgs = { params?: Record<string, unknown> };
type Endpoint = (args?: RequestArgs, ...rest: unknown[]) => Promise<unknown>;

const toRequestArgs = (args: RequestArgs | undefined) => {
  if (!args?.params) return args;

  return {
    ...args,
    params: Object.fromEntries(
      Object.entries(args.params).map(([key, value]) => [
        key,
        toPathValue(value),
      ]),
    ),
  };
};

const toEndpoint =
  (endpoint: Endpoint): Endpoint =>
  async (args, ...rest) =>
    endpoint(toRequestArgs(args), ...rest);

/**
 * `@ts-rest/core` inserts `params` into the path as they are, so a value that
 * holds a separator would address a different endpoint.
 */
export function withPathValues<TClient extends object>(
  client: TClient,
): TClient {
  return new Proxy(client, {
    get(target, key) {
      const value: unknown = Reflect.get(target, key);

      if (typeof value === 'function') return toEndpoint(value as Endpoint);
      if (typeof value === 'object' && value !== null) {
        return withPathValues(value);
      }

      return value;
    },
  });
}
