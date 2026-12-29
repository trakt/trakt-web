import { BehaviorSubject } from 'rxjs';

/** Holds the props of the open drawer, or `null` while it is closed. */
export function createDrawerStore<T>() {
  const subject = new BehaviorSubject<T | null>(null);

  return {
    subscribe: subject.subscribe.bind(subject),
    open: (props: T) => subject.next(props),
    close: () => subject.next(null),
  };
}
