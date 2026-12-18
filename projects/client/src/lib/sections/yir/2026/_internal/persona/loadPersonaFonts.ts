export function loadPersonaFonts(url: string) {
  if (document.querySelector(`link[href="${url}"]`)) return;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.addEventListener('error', () => link.remove());
  document.head.appendChild(link);
}
