import type { StreamingConnection } from '$lib/requests/models/StreamingConnection.ts';
import { describe, expect, it } from 'vitest';
import { toWelcomeSyncServices } from './toWelcomeSyncServices.ts';

function connection(
  id: string,
  overrides: Partial<StreamingConnection> = {},
): StreamingConnection {
  return {
    id,
    key: `streaming-connection-${id}`,
    name: id,
    isConnectable: true,
    isConnected: false,
    isActive: false,
    isFreeSynced: false,
    ...overrides,
  };
}

describe('util: toWelcomeSyncServices', () => {
  it('should keep only connectable services', () => {
    const result = toWelcomeSyncServices([
      connection('netflix', { isConnectable: false }),
      connection('hulu'),
    ]);

    expect(result.map(({ id }) => id)).to.deep.equal(['hulu']);
  });

  it('should skip services that are already connected', () => {
    const result = toWelcomeSyncServices([
      connection('netflix', { isConnected: true }),
      connection('hulu'),
    ]);

    expect(result.map(({ id }) => id)).to.deep.equal(['hulu']);
  });

  it('should keep every remaining service in order', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
    const result = toWelcomeSyncServices(ids.map((id) => connection(id)));

    expect(result.map(({ id }) => id)).to.deep.equal(ids);
  });

  it('should hide youtube and fandango', () => {
    const result = toWelcomeSyncServices([
      connection('youtube'),
      connection('vudu'),
      connection('hulu'),
    ]);

    expect(result.map(({ id }) => id)).to.deep.equal(['hulu']);
  });

  it('should return nothing when no service is connectable', () => {
    expect(
      toWelcomeSyncServices([connection('a', { isConnectable: false })]),
    ).to.deep.equal([]);
  });
});
