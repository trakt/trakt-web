import type { ProfileStatAvatar } from './ProfileStatAvatar.ts';

export type ProfileStatRowTone = 'gain' | 'tier';

export type ProfileStatRow = {
  key: string;
  value: string;
  label: string;
  tone?: ProfileStatRowTone;
  // A few faces shown after the value, such as followers.
  avatars?: ReadonlyArray<ProfileStatAvatar>;
};
