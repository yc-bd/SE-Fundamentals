"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Ctrl/Cmd+Enter. */
  onRun?: () => void;
  /** Ctrl/Cmd+Shift+Enter. */
  onRunAlt?: () => void;
  /** Tailwind min-height class for the editor box. */
  minHeight?: string;
  label?: string;
  /** Coloured version of the code, drawn under the transparent textarea text. */
  highlight?: (code: string) => ReactNode;
  indent?: string;
}

/** Plain textarea editor with line numbers, Tab indent and auto-indent. */
export default function CodeEditor({ value, onChange, onRun, onRunAlt, minHeight = "min-h-[22rem]", label = "파이썬 코드 편집기", highlight, indent: INDENT = "    " }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const paint = useRef<HTMLPreElement>(null);
  const lineCount = value.split("\n").length;

  const replace = (start: number, end: number, text: string, cursor: number) => {
    const el = ref.current!;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = cursor;
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: t } = el;
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey && onRunAlt) onRunAlt();
      else onRun?.();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      if (e.shiftKey) {
        const head = value.slice(lineStart, lineStart + INDENT.length);
        const remove = head.length - head.trimStart().length;
        if (remove > 0) replace(lineStart, lineStart + remove, "", Math.max(lineStart, s - remove));
      } else {
        replace(s, t, INDENT, s + INDENT.length);
      }
      return;
    }
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const line = value.slice(lineStart, s);
      let indent = line.match(/^\s*/)![0];
      if (INDENT.length === 4 && /:\s*(#.*)?$/.test(line)) indent += INDENT;
      replace(s, t, "\n" + indent, s + 1 + indent.length);
    }
  };

  return (
    <div className={`flex h-full ${minHeight} overflow-hidden rounded-xl border border-stone-700 bg-stone-950 font-mono text-[13px] leading-5`}>
      <div
        ref={gutter}
        aria-hidden
        className="w-10 shrink-0 overflow-hidden border-r border-stone-800 bg-stone-900/60 py-3 pr-2 text-right text-stone-600 tabular-nums select-none"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        {highlight ? (
          <pre ref={paint} aria-hidden className="pointer-events-none absolute top-0 left-0 m-0 min-w-full px-3 py-3 font-mono whitespace-pre text-stone-100 will-change-transform" style={{ tabSize: 4 }}>
            {highlight(value)}
          </pre>
        ) : null}
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={(e) => {
            const { scrollTop, scrollLeft } = e.currentTarget;
            if (gutter.current) gutter.current.scrollTop = scrollTop;
            if (paint.current) paint.current.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={label}
          className={`absolute inset-0 h-full w-full resize-none bg-transparent px-3 py-3 font-mono whitespace-pre caret-amber-400 outline-none ${highlight ? "text-transparent selection:bg-amber-500/30 selection:text-transparent" : "text-stone-100"}`}
          style={{ tabSize: 4 }}
        />
      </div>
    </div>
  );
}
