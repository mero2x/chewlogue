/* ============================================
   丸 (Maru) - Markdown Parser
   Wrapper for marked.js and DOMPurify
   ============================================ */

/**
 * Parse YAML frontmatter from markdown content
 * @param {string} content - Markdown content with frontmatter
 * @returns {Object} Object with frontmatter and body
 */
export function parseFrontmatter(content) {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return {
      frontmatter: {},
      body: content
    };
  }

  const frontmatterText = match[1];
  const body = match[2];

  // Simple YAML parser for basic key-value pairs
  const frontmatter = {};
  const lines = frontmatterText.split('\n');

  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;

    const key = line.slice(0, colonIndex).trim();
    let value = line.slice(colonIndex + 1).trim();

    // Remove quotes if present
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    // Handle arrays (e.g., tags: [tag1, tag2])
    if (value.startsWith('[') && value.endsWith(']')) {
      const arrayContent = value.slice(1, -1);
      frontmatter[key] = arrayContent
        .split(',')
        .map(item => item.trim().replace(/^["']|["']$/g, ''));
    } else if (value === 'null') {
      frontmatter[key] = null;
    } else if (value === 'true') {
      frontmatter[key] = true;
    } else if (value === 'false') {
      frontmatter[key] = false;
    } else {
      frontmatter[key] = value;
    }
  }

  return {
    frontmatter,
    body
  };
}

/**
 * Configure and parse markdown to HTML
 * @param {string} markdown - Markdown content
 * @returns {string} HTML string
 */
export function parseMarkdown(markdown) {
  if (typeof marked === 'undefined') {
    console.error('marked.js is not loaded');
    return markdown;
  }

  // Configure marked options
  marked.setOptions({
    gfm: true,
    breaks: true,
    headerIds: true,
    mangle: false
  });

  try {
    return marked.parse(markdown);
  } catch (error) {
    console.error('Error parsing markdown:', error);
    return markdown;
  }
}

/**
 * Sanitize HTML to prevent XSS attacks
 * @param {string} html - HTML string
 * @returns {string} Sanitized HTML string
 */
export function sanitizeHTML(html) {
  if (typeof DOMPurify === 'undefined') {
    console.error('DOMPurify is not loaded');
    return html;
  }

  try {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre', 'blockquote',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'a', 'img',
        'hr',
        'table', 'thead', 'tbody', 'tr', 'th', 'td'
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'id'],
      ALLOW_DATA_ATTR: false
    });
  } catch (error) {
    console.error('Error sanitizing HTML:', error);
    return html;
  }
}

/**
 * Parse markdown and sanitize the result
 * @param {string} markdown - Markdown content
 * @returns {string} Sanitized HTML string
 */
export function parseAndSanitize(markdown) {
  const html = parseMarkdown(markdown);
  return sanitizeHTML(html);
}

