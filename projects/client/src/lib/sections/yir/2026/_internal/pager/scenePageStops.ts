type Scene = Readonly<{
  top: number;
  height: number;
  padStart: number;
  padEnd: number;
}>;

type ScenePageStopsProps = Readonly<{
  scenes: ReadonlyArray<Scene>;
  viewport: number;
  header: number;
  scrollable: number;
}>;

const TALL_SCENE_STEP = 0.85;
const LEAD = 24;

function stopsWithin(scene: Scene, viewport: number, header: number) {
  if (Math.abs(scene.height - viewport) <= 1) return [scene.top];

  const room = viewport - header;
  const contentTop = scene.top + scene.padStart;
  const content = scene.height - scene.padStart - scene.padEnd;

  if (content <= room) {
    return [contentTop - header - (room - content) / 2];
  }

  const first = contentTop - header - LEAD;
  const last = contentTop + content - viewport + LEAD;
  const pages = Math.max(
    1,
    Math.round((last - first) / (room * TALL_SCENE_STEP)),
  );
  const step = (last - first) / pages;
  const inner = Array.from(
    { length: pages },
    (_, index) => first + (index + 1) * step,
  );

  return [first, ...inner];
}

export function scenePageStops({
  scenes,
  viewport,
  header,
  scrollable,
}: ScenePageStopsProps): ReadonlyArray<number> {
  const stops = [
    0,
    ...scenes.flatMap((scene) => stopsWithin(scene, viewport, header)),
    scrollable,
  ].map((stop) => Math.round(Math.min(Math.max(stop, 0), scrollable)));

  return [...new Set(stops)].toSorted((a, b) => a - b);
}
