import { escapeJsonForScriptTag } from './escapeJsonForScriptTag.ts';

export function toJsonLdScriptTag(jsonLd: string): string {
  return `<script type="application/ld+json">${escapeJsonForScriptTag(jsonLd)}</script>`;
}
