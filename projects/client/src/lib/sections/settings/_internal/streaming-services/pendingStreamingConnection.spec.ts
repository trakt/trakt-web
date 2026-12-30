import { time } from '$lib/utils/timing/time.ts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pendingStreamingConnection } from './pendingStreamingConnection.ts';

describe('store: pendingStreamingConnection', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return nothing when no connection was started', () => {
    expect(pendingStreamingConnection.take()).toBeNull();
  });

  it('should return the started service once', () => {
    pendingStreamingConnection.start('netflix');

    expect(pendingStreamingConnection.take()).toBe('netflix');
    expect(pendingStreamingConnection.take()).toBeNull();
  });

  it('should forget a connection that was started too long ago', () => {
    pendingStreamingConnection.start('netflix');
    vi.advanceTimersByTime(time.hours(1) + 1);

    expect(pendingStreamingConnection.take()).toBeNull();
  });

  it('should ignore a value it cannot read', () => {
    localStorage.setItem('trakt-pending-streaming-connection', '{');

    expect(pendingStreamingConnection.take()).toBeNull();
  });
});
