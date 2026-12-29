export type SendToFriendsProps = {
  path: string;
  source: string;
  friendIds?: ReadonlyArray<number>;
  onClose: () => void;
};
