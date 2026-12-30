type Wheel = {
  from: string;
  to: string;
  isDigit: boolean;
};

export function toWheels(before: string, after: string): Wheel[] {
  const previous = [...before].reverse();

  return [...after]
    .reverse()
    .map((to, index) => ({
      from: previous.at(index) ?? '',
      to,
      isDigit: /\p{Nd}/u.test(to),
    }))
    .reverse();
}
