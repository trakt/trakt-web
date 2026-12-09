export type FriendsLineMessages = {
  one: (params: { name: string }) => string;
  two: (params: { first: string; second: string }) => string;
  three: (params: { first: string; second: string; third: string }) => string;
  many: (params: { first: string; second: string; count: number }) => string;
  shortOne: (params: { name: string }) => string;
  shortMany: (params: { name: string; count: number }) => string;
};
