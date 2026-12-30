import { escapeHtml } from '$lib/utils/string/escapeHtml.ts';

export function renderMarkdown(render: () => string, text: string): string {
  try {
    return render();
  } catch {
    return escapeHtml(text);
  }
}
