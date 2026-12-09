import { describe, expect, it } from 'vitest';
import { AnalyticsEvent } from './AnalyticsEvent.ts';

describe('analytics: history events', () => {
  it('should use the event names to register with the server', () => {
    expect([
      AnalyticsEvent.HistoryDrawerToggle,
      AnalyticsEvent.HistoryToRateToggle,
      AnalyticsEvent.HistoryDayJump,
      AnalyticsEvent.HistoryGroupToggle,
      AnalyticsEvent.HistoryShareOpen,
      AnalyticsEvent.HistoryShareExport,
      AnalyticsEvent.HistoryViewToggle,
    ]).toEqual([
      'history.drawer-toggle',
      'history.to-rate-toggle',
      'history.day-jump',
      'history.group-toggle',
      'history.share-open',
      'history.share-export',
      'history.view-toggle',
    ]);
  });
});
