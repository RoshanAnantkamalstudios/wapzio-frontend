// Meta rejects a template body that starts or ends on a variable ("Leading or
// trailing params not allowed"). Punctuation and markdown next to the variable
// don't count as text, so "...for {{3}}." is rejected too. The backend runs the
// same check before every Meta call; this copy warns while the body is typed.

// Built with RegExp: the ES2017 tsconfig target rejects u-flag property escapes in a literal.
const EDGE_FILLER = new RegExp("^[^\\p{L}\\p{N}\\p{S}{}]+|[^\\p{L}\\p{N}\\p{S}{}]+$", "gu");

export const bodyEdgeVariableError = (text: string): string | null => {
  const core = (text || "").replace(EDGE_FILLER, "");
  const leading = core.match(/^\{\{\s*([^{}]+?)\s*\}\}/);
  if (leading) return `Message body can't start with a variable ({{${leading[1]}}}). Add a word before it, e.g. "Hi {{${leading[1]}}}".`;
  const trailing = core.match(/\{\{\s*([^{}]+?)\s*\}\}$/);
  if (trailing) return `Message body can't end with a variable ({{${trailing[1]}}}), even with a full stop after it. Add a few words after it.`;
  return null;
};

// The editor holds HTML; the rule is about the text the customer reads.
export const htmlToPlainText = (html: string) => (html || "").replace(/<[^>]*>/g, " ").replace(/&[#a-z0-9]+;/gi, " ");
