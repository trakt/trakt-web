import { BehaviorSubject, map, type Observable, Subject } from 'rxjs';
import type { OfflineAction } from '../models/OfflineAction.ts';
import type { OfflineActionsStorage } from './OfflineActionsStorage.ts';

export type OfflineActionsStore = {
  actions$: Observable<OfflineAction[]>;
  enqueued$: Observable<OfflineAction>;
  current: () => OfflineAction[];
  enqueue: (action: OfflineAction) => Promise<void>;
  remove: (ids: string[]) => Promise<void>;
  refresh: () => Promise<void>;
};

function toDomain(endpoint: OfflineAction['endpoint']) {
  return endpoint.split(':').at(0);
}

// Same domain + same key set = the newer action supersedes the older one
// (e.g. mark watched then unmark while offline leaves only the unmark).
function isSuperseded(queued: OfflineAction, incoming: OfflineAction): boolean {
  return (
    queued.accountId === incoming.accountId &&
    toDomain(queued.endpoint) === toDomain(incoming.endpoint) &&
    queued.keys.length === incoming.keys.length &&
    queued.keys.every((key) => incoming.keys.includes(key))
  );
}

export function createOfflineActionsStore(
  storage: OfflineActionsStorage,
  readAccountId: () => string | null = () => null,
): OfflineActionsStore {
  const isOwned = ({ accountId }: OfflineAction) =>
    accountId == null || accountId === readAccountId();
  const actions = new BehaviorSubject<OfflineAction[]>([]);
  const enqueued = new Subject<OfflineAction>();

  // A rejected link would brick every later mutation, so each one settles:
  // persistence is best-effort and the in-memory queue stays authoritative.
  const settled = (task: Promise<unknown>) => task.catch(() => undefined);

  // Serializes hydration and every mutation so concurrent enqueues never
  // clobber each other's storage writes.
  let pending: Promise<unknown> = settled(
    storage.read().then((stored) => {
      actions.next([...stored, ...actions.getValue()]);
    }),
  );

  const mutate = (updater: (current: OfflineAction[]) => OfflineAction[]) => {
    pending = settled(
      pending.then(() => {
        const next = updater(actions.getValue());
        actions.next(next);
        return storage.write(next);
      }),
    );
    return pending.then(() => undefined);
  };

  return {
    actions$: actions.pipe(map((queued) => queued.filter(isOwned))),
    enqueued$: enqueued.asObservable(),
    current: () => actions.getValue().filter(isOwned),
    enqueue: (action) => {
      enqueued.next(action);

      return mutate((current) => [
        ...current.filter((queued) => !isSuperseded(queued, action)),
        action,
      ]);
    },
    remove: (ids) =>
      mutate((current) => current.filter((queued) => !ids.includes(queued.id))),
    refresh: () => {
      pending = settled(
        pending.then(async () => {
          actions.next(await storage.read());
        }),
      );
      return pending.then(() => undefined);
    },
  };
}
