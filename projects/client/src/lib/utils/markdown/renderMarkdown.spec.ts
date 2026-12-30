import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './renderMarkdown.ts';

describe('util: renderMarkdown', () => {
  it('should return the rendered markdown', () => {
    expect(renderMarkdown(() => '<b>hi</b>', '**hi**')).toBe('<b>hi</b>');
  });

  it('should return escaped text when rendering fails', () => {
    const fail = () => {
      throw new RangeError('Maximum call stack size exceeded');
    };

    expect(renderMarkdown(fail, '> <b>hi</b>')).toBe(
      '&gt; &lt;b&gt;hi&lt;/b&gt;',
    );
  });
});
