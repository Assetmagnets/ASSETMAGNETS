/**
 * Simple markdown-to-HTML renderer.
 * Supports: **bold**, *italic*, - bullet lists, \n newlines
 */
export function renderMarkdown(text: string): string {
  if (!text) return '';

  let html = text
    // Escape HTML entities
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Bold: **text**
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic: *text*
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code: `text`
    .replace(/`(.+?)`/g, '<code>$1</code>');

  // Convert lines starting with - or • into list items
  const lines = html.split('\n');
  let inList = false;
  const processed: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/^[-•]\s/)) {
      if (!inList) {
        processed.push('<ul>');
        inList = true;
      }
      processed.push(`<li>${trimmed.replace(/^[-•]\s/, '')}</li>`);
    } else {
      if (inList) {
        processed.push('</ul>');
        inList = false;
      }
      if (trimmed.length > 0) {
        processed.push(`<p>${trimmed}</p>`);
      }
    }
  }
  if (inList) processed.push('</ul>');

  return processed.join('');
}
