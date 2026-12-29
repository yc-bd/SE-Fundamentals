/** Values travel as JSON text (big integers stay exact) and are shown and typed as Python literals. */

/** Splits into strings and the text between them, so only the latter is rewritten. */
const TOKENS = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^"']+|["']/g;

/** JSON text → Python literal. */
export const toPython = (json: string) =>
  (json.match(TOKENS) ?? []).map((t) => (t[0] === '"' ? t : t.replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None"))).join("");

/** A Python literal typed by the learner → JSON text, or null when it is not one. */
export function toJson(text: string): string | null {
  const json = (text.match(TOKENS) ?? [])
    .map((t) => {
      if (t.length > 1 && t[0] === "'") return `"${t.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"')}"`;
      if (t[0] === '"') return t;
      return t
        .replace(/\(/g, "[")
        .replace(/\)/g, "]")
        .replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false")
        .replace(/\bNone\b/g, "null")
        .replace(/,\s*\]/g, "]");
    })
    .join("")
    .trim();
  try {
    JSON.parse(json);
    return json;
  } catch {
    return null;
  }
}

/** For the screen: maps and tables get one row per line. */
export function pretty(json: string): string {
  const text = toPython(json);
  if (text.length < 28 || text.length > 20_000 || text[0] !== "[") return text;
  const rows: string[] = [];
  let depth = 0;
  let quote = false;
  let start = 1;
  let nested = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === '"') quote = false;
    } else if (c === '"') quote = true;
    else if (c === "[") {
      if (++depth === 2) nested = true;
    } else if (c === "]") depth--;
    else if (c === "," && depth === 1) {
      rows.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  rows.push(text.slice(start, -1).trim());
  const map = rows.length > 1 && rows[0].length > 4 && rows.every((r) => r[0] === '"' && r.length === rows[0].length);
  return nested || map ? `[\n${rows.map((r) => `  ${r}`).join(",\n")}\n]` : text;
}
