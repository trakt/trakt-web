export type MotionRenderer = {
  resize: (size: { width: number; height: number }) => void;
  draw: (frame: { seconds: number; amount: number }) => void;
  dispose: () => void;
};
