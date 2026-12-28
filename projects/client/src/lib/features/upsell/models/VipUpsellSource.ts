import { z } from 'zod';

const PROMOTION_SOURCE_PATTERN = /^promotion-[a-z0-9-]{1,48}$/;

export const VipUpsellSourceSchema = z.union([
  z.enum([
    'account-settings',
    'all-time-stats',
    'clean-up-sort',
    'connected-apps',
    'delete-account',
    'direct',
    'footer',
    'footer-link',
    'for-you-sort',
    'home-nudge',
    'import',
    'jellyfin-settings-add-server',
    'jellyfin-settings-collection-limit',
    'jellyfin-settings-sync',
    'leaderboard-viewer',
    'library-collection-limit',
    'lists',
    'mir',
    'movie-lore',
    'navbar',
    'navbar-mobile',
    'payment-failed',
    'plex-settings-add-server',
    'plex-settings-collection-limit',
    'plex-settings-sync',
    'plex-settings-webhook',
    'preview-features',
    'profile-settings',
    'profile-settings-manage',
    'reality-check',
    'recommendation-reasons',
    'season-recap',
    'sentiment',
    'show-lore',
    'smart-list',
    'soundtrack',
    'soundtrack-drawer',
    'streaming-services-settings',
    'trivia',
    'welcome',
    'welcome-banner',
    'yir',
    'yir-all-time',
    'yir-community',
    'yir-email',
  ]),
  z.custom<`promotion-${string}`>(
    (value) =>
      typeof value === 'string' && PROMOTION_SOURCE_PATTERN.test(value),
  ),
]);

export type VipUpsellSource = z.infer<typeof VipUpsellSourceSchema>;
