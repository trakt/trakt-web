export type ShareSendOutcome =
  | { status: 'sent'; sent: ReadonlyArray<number>; rejected: number }
  | { status: 'limit-reached'; limit: number }
  | { status: 'not-friends' }
  | { status: 'failed' };
