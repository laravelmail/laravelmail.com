// Extract a generated email ({subject, body}) from assistant output.
// The model may wrap the JSON in prose ("Here is an example email: ...").
// Returns { before, email: {subject, body}, after } or null.

export function extractEmail(content) {
  if (!content || typeof content !== "string") return null;
  const start = content.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < content.length; i++) {
    const ch = content[i];
    if (escaped) { escaped = false; continue; }
    if (ch === "\\") { if (inString) escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const candidate = content.slice(start, i + 1);
        try {
          const parsed = JSON.parse(candidate);
          if (
            parsed &&
            typeof parsed === "object" &&
            typeof parsed.subject === "string" &&
            typeof parsed.body === "string" &&
            parsed.subject.trim() !== "" &&
            parsed.body.trim() !== ""
          ) {
            return {
              before: content.slice(0, start).trim(),
              email: { subject: parsed.subject, body: parsed.body },
              after: content.slice(i + 1).trim(),
            };
          }
        } catch (e) {
          // not valid JSON; fall through
        }
        return null;
      }
    }
  }
  return null;
}

// Highlight [Placeholder] tokens inside body text.
// Returns an array of { text, placeholder } segments.
export function segmentPlaceholders(text) {
  const parts = [];
  const re = /\[[^\[\]]{1,60}\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), placeholder: false });
    parts.push({ text: m[0], placeholder: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), placeholder: false });
  return parts;
}
