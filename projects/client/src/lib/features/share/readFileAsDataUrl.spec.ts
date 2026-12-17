import { describe, expect, it } from 'vitest';
import { readFileAsDataUrl } from './readFileAsDataUrl.ts';

describe('util: readFileAsDataUrl', () => {
  it('should encode the file as a data url', async () => {
    const file = new File(['jpeg'], 'card.jpg', { type: 'image/jpeg' });

    expect(await readFileAsDataUrl(file)).toBe(
      'data:image/jpeg;base64,anBlZw==',
    );
  });
});
