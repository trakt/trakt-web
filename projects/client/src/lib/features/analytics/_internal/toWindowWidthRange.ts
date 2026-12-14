type WindowWidthRange =
  | '769-1023'
  | '1024-1279'
  | '1280-1439'
  | '1440-1919'
  | '1920-2559'
  | '2560-3839'
  | '3840+';

const RANGES: ReadonlyArray<{ below: number; range: WindowWidthRange }> = [
  { below: 1024, range: '769-1023' },
  { below: 1280, range: '1024-1279' },
  { below: 1440, range: '1280-1439' },
  { below: 1920, range: '1440-1919' },
  { below: 2560, range: '1920-2559' },
  { below: 3840, range: '2560-3839' },
];

export function toWindowWidthRange(width: number): WindowWidthRange {
  return RANGES.find(({ below }) => width < below)?.range ?? '3840+';
}
