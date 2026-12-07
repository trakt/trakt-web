export const SENDABLE_ROUTES = [
  { type: 'movie', pattern: /^\/movies\/[^/]+$/ },
  { type: 'person', pattern: /^\/people\/[^/]+$/ },
  { type: 'show', pattern: /^\/shows\/[^/]+$/ },
  { type: 'season', pattern: /^\/shows\/[^/]+\/seasons\/\d+$/ },
  { type: 'episode', pattern: /^\/shows\/[^/]+\/seasons\/\d+\/episodes\/\d+$/ },
  { type: 'list', pattern: /^\/users\/[^/]+\/lists\/(?!view$)[^/]+$/ },
  { type: 'list', pattern: /^\/lists\/official\/[^/]+$/ },
] as const;
