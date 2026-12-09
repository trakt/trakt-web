import type { HistoryNoteResponse } from '$lib/requests/models/HistoryNoteResponse.ts';

export const HistoryNotesResponseMock: HistoryNoteResponse[] = [
  {
    attached_to: { type: 'history', id: 9001 },
    note: {
      id: 301,
      notes: 'Rewatched with Kevin. Still lose it at the portals.',
      created_at: '2025-11-21T20:15:00.000Z',
      updated_at: '2025-11-21T20:15:00.000Z',
    },
  },
  {
    attached_to: { type: 'history', id: 9002 },
    note: {
      id: 302,
      notes: 'Slow start, great finale.',
      created_at: '2025-11-22T09:00:00.000Z',
      updated_at: '2025-11-23T10:30:00.000Z',
    },
  },
];
