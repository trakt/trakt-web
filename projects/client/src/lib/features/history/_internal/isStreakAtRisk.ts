type IsStreakAtRiskParams = {
  streakCount: number;
  playsToday: number;
  isLive: boolean;
};

export function isStreakAtRisk({
  streakCount,
  playsToday,
  isLive,
}: IsStreakAtRiskParams) {
  return streakCount > 0 && playsToday === 0 && !isLive;
}
