import { fireEvent, render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SummaryPoster from './SummaryPoster.svelte';

const skeleton = (container: HTMLElement) =>
  container.querySelector('.poster-skeleton');

describe('SummaryPoster', () => {
  it('should hold the skeleton until a new poster loads', () => {
    const { container } = render(SummaryPoster, {
      props: { src: 'https://example.com/first-time.jpg', alt: 'First time' },
    });

    expect(skeleton(container)).not.toBeNull();
  });

  it('should skip the skeleton for a poster already shown this visit', async () => {
    const first = render(SummaryPoster, {
      props: { src: 'https://example.com/seen-before.jpg', alt: 'Seen' },
    });
    const image = first.container.querySelector('img');
    if (image) await fireEvent.load(image);
    first.unmount();

    const again = render(SummaryPoster, {
      props: { src: 'https://example.com/seen-before.jpg', alt: 'Seen' },
    });

    expect(skeleton(again.container)).toBeNull();
  });
});
