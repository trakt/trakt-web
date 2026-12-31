const pad = (value: number) => String(value).padStart(2, '0');

export function toRewindTime(runtimeMinutes: number, progress: number): string {
  const seconds = Math.round(runtimeMinutes * 60 * (1 - progress));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;

  return `${hours}:${pad(minutes)}:${pad(seconds % 60)}`;
}
