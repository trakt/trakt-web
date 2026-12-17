type SettleArrivalProps = {
  isArrived: boolean;
  isMorphing: boolean;
};

const hasEnd = (animation: Animation) =>
  Number.isFinite(animation.effect?.getComputedTiming().endTime ?? Infinity);

export function settleArrival(
  node: HTMLElement,
  { isArrived, isMorphing }: SettleArrivalProps,
) {
  const apply = (props: SettleArrivalProps) => {
    node.getAnimations({ subtree: true }).forEach((animation) => {
      if (props.isArrived && hasEnd(animation)) animation.finish();
      if (props.isMorphing) animation.pause();
      else if (animation.playState === 'paused') animation.play();
    });
  };

  apply({ isArrived, isMorphing });

  return { update: apply };
}
