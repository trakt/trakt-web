const SENSITIVE_PARAMS = ['slurm', 'code', 'state'];
const PARAM_START = '^|[?&#]|&amp;|%(?:25)*(?:3F|26|23)';
const PARAM_VALUE = `(?:(?!%(?:25)*(?:26|23))[^&#\\s"'])+`;
const SENSITIVE_PAIR = new RegExp(
  `(${PARAM_START})(${SENSITIVE_PARAMS.join('|')})(=|%(?:25)*3D)${PARAM_VALUE}`,
  'gi',
);
const SENSITIVE_JSON = /(\\*"slurm\\*"\s*:\s*\\*")[^"\\]+/g;
const REPLACEMENT = '$1$2$3[Filtered]';
const FILTERED = '[Filtered]';
const MAX_DEPTH = 12;

const SCRUBBED_SECTIONS = [
  'request',
  'contexts',
  'spans',
  'breadcrumbs',
  'extra',
  'tags',
  'message',
  'exception',
  'transaction',
  'user',
  'logentry',
  'fingerprint',
  'attributes',
] as const;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Object.prototype.toString.call(value) === '[object Object]';

const isSensitiveEntry = (value: unknown): value is [string, string] =>
  Array.isArray(value) &&
  value.length === 2 &&
  SENSITIVE_PARAMS.includes(value.at(0)) &&
  typeof value.at(1) === 'string';

function scrubEntry([key, value]: [string, unknown], depth: number) {
  const isSensitive = key === 'slurm' && value !== null && value !== undefined;

  return [key, isSensitive ? FILTERED : scrubValue(value, depth)];
}

function scrubValue(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') {
    return value
      .replace(SENSITIVE_PAIR, REPLACEMENT)
      .replace(SENSITIVE_JSON, `$1${FILTERED}`);
  }
  if (depth >= MAX_DEPTH) return value;
  if (isSensitiveEntry(value)) return [value.at(0), FILTERED];
  if (Array.isArray(value)) {
    return value.map((item) => scrubValue(item, depth + 1));
  }
  if (!isPlainObject(value)) return value;

  return Object.fromEntries(
    Object.entries(value).map((entry) => scrubEntry(entry, depth + 1)),
  );
}

export function scrubSensitiveParams<T extends object>(event: T): T {
  const scrubbed = SCRUBBED_SECTIONS.filter((section) => section in event).map(
    (section) => [section, scrubValue(Reflect.get(event, section))],
  );

  return { ...event, ...Object.fromEntries(scrubbed) };
}
