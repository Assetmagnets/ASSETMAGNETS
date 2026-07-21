import DOMPurify from 'dompurify';

/**
 * Professional markdown-to-HTML renderer for chatbot responses.
 * Supports: **bold**, *italic*, - bullet lists, 1. numbered lists, ### headings, \n newlines
 * Also handles: links, emoji preservation, nested formatting.
 * 🛡️ Security: Uses DOMPurify to strip any malicious XSS payloads.
 */
export function renderMarkdown(text: string): string {
  if (!text) return '';

  let html = text
    // Escape basic HTML entities (DOMPurify will handle the heavy lifting)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Headings: ### Text (must be at line start)
    .replace(/^####\s+(.+)$/gm, '<h5>$1</h5>')
    .replace(/^###\s+(.+)$/gm, '<h4>$1</h4>')
    .replace(/^##\s+(.+)$/gm, '<h3>$1</h3>')
    // Bold: **text**
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic: *text* (but not inside words like "don*t")
    .replace(/(?<!\w)\*([^*]+?)\*(?!\w)/g, '<em>$1</em>')
    // Inline code: `text`
    .replace(/`(.+?)`/g, '<code>$1</code>')
    // Links: [text](url) — convert to clickable links
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = html.split('\n');
  let inUnorderedList = false;
  let inOrderedList = false;
  const processed: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check for unordered list item (starts with - or * or •)
    const isUlItem = line.match(/^[-*•]\s+(.+)/);
    // Check for ordered list item (starts with number.)
    const isOlItem = line.match(/^(\d+)\.\s+(.+)/);

    // Handle Unordered Lists
    if (isUlItem) {
      if (inOrderedList) { processed.push('</ol>'); inOrderedList = false; }
      if (!inUnorderedList) { processed.push('<ul>'); inUnorderedList = true; }
      processed.push(`<li>${isUlItem[1]}</li>`);
      continue;
    }

    // Handle Ordered Lists
    if (isOlItem) {
      if (inUnorderedList) { processed.push('</ul>'); inUnorderedList = false; }
      if (!inOrderedList) { processed.push('<ol>'); inOrderedList = true; }
      processed.push(`<li>${isOlItem[2]}</li>`);
      continue;
    }

    // Handle regular text (close any open lists first)
    if (inUnorderedList) { processed.push('</ul>'); inUnorderedList = false; }
    if (inOrderedList) { processed.push('</ol>'); inOrderedList = false; }

    if (line.length > 0) {
      // Don't wrap headings in <p> tags
      if (line.startsWith('<h')) {
        processed.push(line);
      } else {
        processed.push(`<p>${line}</p>`);
      }
    } else if (i > 0 && i < lines.length - 1) {
      // Preserve intentional blank lines as spacing (but not leading/trailing)
      processed.push('<div class="md-spacer"></div>');
    }
  }

  // Close any lists that were still open at the end
  if (inUnorderedList) processed.push('</ul>');
  if (inOrderedList) processed.push('</ol>');

  const rawHtml = processed.join('');
  
  // 🛡️ Ensure no malicious scripts execute via dangerouslySetInnerHTML
  return DOMPurify.sanitize(rawHtml, {
    ADD_TAGS: ['div'],
    ADD_ATTR: ['class', 'target', 'rel'],
  });
}
