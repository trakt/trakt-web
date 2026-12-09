export function toWhatsAppShareUrl({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const text = encodeURIComponent(`${title} ${url}`);
  return `https://wa.me/?text=${text}`;
}
