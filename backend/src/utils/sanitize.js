/**
 * Strip ASCII control chars, trim whitespace, and remove angle-bracket HTML tags
 * from untrusted text input before storing. Output is also escaped by React on render.
 */
function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    // Remove control characters except newline/tab
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Remove script/style blocks completely
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    // Strip remaining HTML tags
    .replace(/<[^>]*>/g, '')
    .trim();
}

function sanitizeSingleLine(value) {
  return sanitizeText(value).replace(/\s+/g, ' ').trim();
}

/**
 * Normalize Indian mobile input by stripping spaces, dashes, or +91 prefix.
 */
function normalizeMobile(value) {
  if (typeof value !== 'string') return '';
  let digits = value.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91')) {
    digits = digits.slice(3);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.trim();
}

/**
 * HTML-escape helper for any non-React text output contexts.
 */
function escapeHtml(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = {
  sanitizeText,
  sanitizeSingleLine,
  normalizeMobile,
  escapeHtml,
};
