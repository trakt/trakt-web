import { cubicOut } from 'svelte/easing';
import { crossfade, fade } from 'svelte/transition';

const [leave, enter] = crossfade({
  duration: 320,
  easing: cubicOut,
  fallback: (node, { duration }) =>
    fade(node, { duration: duration === 0 ? 0 : 150 }),
});

export const navbarIndicator = { leave, enter };
