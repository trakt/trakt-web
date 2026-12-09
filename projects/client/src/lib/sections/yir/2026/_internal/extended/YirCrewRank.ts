export type YirCrewRank = Readonly<{
  name: string;
  avatar: { url: string } | null;
  hours: number;
  isMe: boolean;
}>;
