const TOKEN =
  /(#.*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|\b(\d[\d_]*(?:\.\d+)?)\b|\b(def|return|if|elif|else|for|while|in|not|and|or|is|break|continue|pass|import|from|as|lambda|True|False|None|nonlocal|global|class|try|except|finally|with|yield|del)\b|\b(print|len|range|int|str|list|dict|set|tuple|sum|min|max|abs|sorted|enumerate|zip|map|any|all|reversed|round|ord|chr|float|bool|filter|pow|divmod)(?=\()/g;
const COLOR = ["text-stone-500", "text-emerald-300", "text-orange-300", "text-sky-400", "text-amber-300"];

/** Coloured Python as inline spans. Only colours differ, so it lines up with a textarea. */
export function highlightPython(code: string) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > at) out.push(code.slice(at, m.index));
    out.push(
      <span key={m.index} className={COLOR[m.slice(1).findIndex((g) => g !== undefined)]}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  // A last empty line needs a character to have height.
  out.push(code.slice(at) + "\n");
  return out;
}
