export function anyOf<Context>(
  ...rules: ReadonlyArray<(context: Context) => boolean>
) {
  return (context: Context): boolean => rules.some((rule) => rule(context));
}
