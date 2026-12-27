import type { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it } from 'vitest';
import { createRichTextEditor } from './createRichTextEditor.ts';
import { removeMention } from './removeMention.ts';

let editor: Editor | null = null;

async function removeFrom(markdown: string) {
  editor = await createRichTextEditor({
    element: document.createElement('div'),
    markdown,
    placeholder: '',
    label: '',
    autofocus: false,
    onUpdate: () => {},
    onTransaction: () => {},
    onMentionChange: () => {},
    onMentionKeyDown: () => false,
  });
  editor.commands.setTextSelection(6);
  removeMention(editor);

  return editor.getMarkdown();
}

describe('util: removeMention', () => {
  afterEach(() => editor?.destroy());

  it('should delete a tagged friend, so nobody is notified', async () => {
    const result = await removeFrom(
      'hi [@bob](https://app.trakt.tv/profile/bob) there',
    );

    expect(result).not.toContain('bob');
    expect(result).toContain('there');
  });

  it('should keep the name of a cast member as plain text', async () => {
    const result = await removeFrom(
      'hi [Steve Carell](https://app.trakt.tv/people/steve-carell) there',
    );

    expect(result).toBe('hi Steve Carell there');
  });
});
