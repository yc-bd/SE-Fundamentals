/** Code box shared by the learning pages. */
export function Pre({ children, label, tone }: { children: string; label?: string; tone?: "error" }) {
  return (
    <div>
      {label ? <div className="mb-1 text-xs font-medium text-stone-500">{label}</div> : null}
      <pre
        className={`max-h-64 overflow-auto rounded-lg border p-3 font-mono text-[13px] leading-5 whitespace-pre ${
          tone === "error" ? "border-rose-900/60 bg-rose-950/30 text-rose-200" : "border-stone-800 bg-stone-950 text-stone-200"
        }`}
      >
        {children}
      </pre>
    </div>
  );
}
