export function toTelegramShareUrl({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const params = new URLSearchParams({ url, text: title });
  return `https://t.me/share/url?${params}`;
}
