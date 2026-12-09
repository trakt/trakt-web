import type { HistoryNote } from '$lib/requests/models/HistoryNote.ts';

export const HistoryNotesMappedMock: HistoryNote[] = [
  {
    id: 301,
    historyId: 9001,
    notes: 'Rewatched with Kevin. Still lose it at the portals.',
    updatedAt: new Date('2025-11-21T20:15:00.000Z'),
  },
  {
    id: 302,
    historyId: 9002,
    notes: 'Slow start, great finale.',
    updatedAt: new Date('2025-11-23T10:30:00.000Z'),
  },
];
