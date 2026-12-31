type Point = { x: number; y: number };

export type ListsFlightProps = {
  src: string;
  from: Point;
  to: Point;
  onland: () => void;
};
