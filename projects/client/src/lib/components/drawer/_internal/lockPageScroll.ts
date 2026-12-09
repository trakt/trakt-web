export function lockPageScroll() {
  const root = document.documentElement;
  const { overflow, scrollbarGutter } = root.style;

  root.style.scrollbarGutter = 'stable';
  root.style.overflow = 'hidden';

  return () => {
    root.style.overflow = overflow;
    root.style.scrollbarGutter = scrollbarGutter;
  };
}
