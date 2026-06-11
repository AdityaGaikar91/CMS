/**
 * Recursively extracts plain text from a Tiptap/ProseMirror JSON node.
 */
export function extractPlainTextFromTiptap(node: any): string {
  if (!node) return '';

  if (typeof node === 'string') {
    // If somehow a raw string was passed
    try {
      const parsed = JSON.parse(node);
      return extractPlainTextFromTiptap(parsed);
    } catch {
      return node;
    }
  }

  let text = '';

  if (node.type === 'text' && typeof node.text === 'string') {
    text += node.text;
  }

  if (Array.isArray(node.content)) {
    for (const child of node.content) {
      const childText = extractPlainTextFromTiptap(child);
      if (childText) {
        // Add a space between block elements to prevent word concatenation
        text += (text && !text.endsWith(' ') ? ' ' : '') + childText;
      }
    }
  } else if (Array.isArray(node)) {
    // In case the root is an array of nodes
    for (const child of node) {
      const childText = extractPlainTextFromTiptap(child);
      if (childText) {
        text += (text && !text.endsWith(' ') ? ' ' : '') + childText;
      }
    }
  }

  return text.trim();
}
