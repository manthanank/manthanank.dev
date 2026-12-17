const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape untrusted text before inserting into HTML strings. */
export function escapeHtml(value: string): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Render minimal markdown (bold and bullet lists) from untrusted text.
 * Escapes all HTML first so user input and model output cannot inject markup.
 */
export function parseSafeMarkdown(text: string, options: { blockLists?: boolean } = {}): string {
  const escaped = escapeHtml(text);
  const withBold = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  if (!options.blockLists) {
    return withBold
      .replace(/^\s*\*\s+(.+)$/gm, '• $1')
      .replace(/\n/g, '<br />');
  }

  return withBold
    .replace(/^\s*\*\s+(.+)$/gm, '<li>$1</li>')
    .replace(/(?:<li>.*?<\/li>\n?)+/g, (group) => `<ul>${group.replace(/\n/g, '')}</ul>`)
    .split('\n\n')
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('<ul>') || trimmed.startsWith('<li>')) return trimmed;
      return `<p>${trimmed.replace(/\n/g, '<br />')}</p>`;
    })
    .join('');
}
