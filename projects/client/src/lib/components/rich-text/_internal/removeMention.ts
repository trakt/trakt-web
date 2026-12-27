import type { Editor } from '@tiptap/core';

export function removeMention(editor: Editor) {
  const chain = editor.chain().focus().extendMarkRange('link');

  return chain
    .command(({ tr, commands }) => {
      const { from, to } = tr.selection;
      const isTag = tr.doc.textBetween(from, to).startsWith('@');

      return isTag ? commands.deleteSelection() : commands.unsetLink();
    })
    .run();
}
