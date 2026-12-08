type Cancel = () => void;

export function whenIdle(callback: () => void): Cancel {
  if (typeof globalThis.requestIdleCallback === 'function') {
    const handle = globalThis.requestIdleCallback(callback, { timeout: 1200 });
    return () => globalThis.cancelIdleCallback(handle);
  }

  const handle = setTimeout(callback, 200);
  return () => clearTimeout(handle);
}
