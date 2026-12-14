type MessagePart = {
  readonly text: string;
  readonly isValue: boolean;
};

const MARK = '\u0000';

export function toMessageParts<K extends string>({
  format,
  values,
}: {
  format: (inputs: Record<K, string>) => string;
  values: Readonly<Record<K, string>>;
}): ReadonlyArray<MessagePart> {
  const keys = Object.keys(values) as K[];
  const markers = Object.fromEntries(
    keys.map((key) => [key, `${MARK}${key}${MARK}`]),
  ) as Record<K, string>;

  return format(markers)
    .split(MARK)
    .map((segment, index) =>
      index % 2 === 1
        ? { text: values[segment as K] ?? segment, isValue: true }
        : { text: segment, isValue: false },
    )
    .filter((part) => part.text !== '');
}
