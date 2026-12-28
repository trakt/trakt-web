import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { delay, NEVER, type Observable, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addNoteDrawerStore } from './_internal/addNoteDrawerStore.ts';
import type { NoteDrawerProps } from './models/NoteDrawerProps.ts';
import { useAddNoteDrawer } from './useAddNoteDrawer.ts';

const PROPS: NoteDrawerProps = {
  type: 'drop',
  title: 'Heretic',
  id: 1,
  mediaType: 'movie',
};

const EMPTY_NOTES = { movies: new Map(), shows: new Map() };

const state = vi.hoisted(() => ({
  isVip: false,
  limits: null as unknown as Observable<unknown>,
  notes: null as unknown as Observable<unknown>,
}));
const track = vi.hoisted(() => vi.fn());
const notify = vi.hoisted(() => vi.fn());

vi.mock('$lib/features/action-toast/useActionToast.ts', () => ({
  useActionToast: () => ({ notify }),
}));

vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: vi.fn(() => ({ track })),
}));

vi.mock('$lib/features/auth/stores/useUser.ts', () => ({
  useUser: () => ({
    user: of({ isVip: state.isVip }),
    limits: state.limits,
    notes: state.notes,
  }),
}));

const limitsAt = (current: number) =>
  of({ totalNotes: { current, free: 5, vip: 100 } });

describe('feature: useAddNoteDrawer', () => {
  const onDrawer = vi.fn();
  let subscription: { unsubscribe: () => void };

  beforeEach(() => {
    state.isVip = false;
    state.limits = limitsAt(5);
    state.notes = of(EMPTY_NOTES);
    addNoteDrawerStore.close();
    vi.clearAllMocks();
    subscription = addNoteDrawerStore.subscribe(onDrawer);
  });

  afterEach(() => {
    subscription.unsubscribe();
    vi.useRealTimers();
  });

  it('should record a vip gate when a free user hits the notes limit', async () => {
    await useAddNoteDrawer().open(PROPS);

    expect(useTrack).toHaveBeenCalledWith(AnalyticsEvent.VipGate);
    expect(track).toHaveBeenCalledExactlyOnceWith({ feature: 'notes' });
    expect(onDrawer).toHaveBeenLastCalledWith(null);
  });

  it('should not record a vip gate for a vip at their own limit', async () => {
    state.isVip = true;
    state.limits = limitsAt(100);

    await useAddNoteDrawer().open(PROPS);

    expect(track).not.toHaveBeenCalled();
  });

  it('should not record a vip gate below the limit', async () => {
    state.limits = limitsAt(1);

    await useAddNoteDrawer().open(PROPS);

    expect(track).not.toHaveBeenCalled();
    expect(onDrawer).toHaveBeenLastCalledWith(PROPS);
  });

  it('should open the drawer when limits and notes load slowly', async () => {
    vi.useFakeTimers();
    state.limits = limitsAt(1).pipe(delay(3000));
    state.notes = of(EMPTY_NOTES).pipe(delay(3000));

    const opened = useAddNoteDrawer().open(PROPS);
    await vi.advanceTimersByTimeAsync(3000);
    await opened;

    expect(onDrawer).toHaveBeenLastCalledWith(PROPS);
    expect(notify).not.toHaveBeenCalled();
  });

  it('should open the drawer when the limits are unavailable', async () => {
    state.limits = of(null);

    await useAddNoteDrawer().open(PROPS);

    expect(onDrawer).toHaveBeenLastCalledWith(PROPS);
  });

  it('should show an error instead of the drawer when the notes never load', async () => {
    vi.useFakeTimers();
    state.limits = limitsAt(1);
    state.notes = NEVER;

    const opened = useAddNoteDrawer().open(PROPS);
    await vi.advanceTimersByTimeAsync(10_000);
    await opened;

    expect(onDrawer).toHaveBeenLastCalledWith(null);
    expect(notify).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ variant: 'error' }),
    );
  });
});
