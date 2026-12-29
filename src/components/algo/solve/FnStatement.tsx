import type { ReactNode } from "react";
import { pretty, type FnCase, type FnSpec } from "@/games/algo/fn";

/** Text with `code` marks. */
export function Rich({ children }: { children: string }) {
  return children.split("`").map((t, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-stone-800 px-1.5 py-0.5 font-mono text-[0.88em] break-words text-amber-200">
        {t}
      </code>
    ) : (
      t
    ),
  );
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5 border-t border-stone-800 pt-4 first:border-t-0 first:pt-0">
      <h2 className="text-[15px] font-semibold text-stone-100">{title}</h2>
      {children}
    </section>
  );
}

/** 문제 설명 · 제한사항 · 입출력 예 · 입출력 예 설명, in the order real coding tests show them. */
export default function FnStatement({ spec, examples, plain = false, children }: { spec: FnSpec; examples: FnCase[]; /** Exam: only the problem, no extra help. */ plain?: boolean; children?: ReactNode }) {
  const matched = spec.examples.length === examples.length;
  return (
    <div className="space-y-5 text-[15px] leading-7 text-stone-300">
      <Part title="문제 설명">
        {spec.story.map((s, i) => (
          <p key={i} className="whitespace-pre-line">
            <Rich>{s}</Rich>
          </p>
        ))}
        {plain ? null : (
          <details className="group rounded-xl border border-stone-700 bg-stone-950/40 px-3 py-2 text-sm">
            <summary className="cursor-pointer list-none font-medium text-amber-300 select-none">
              <span className="mr-1 inline-block transition-transform group-open:rotate-90">▸</span>
              쉽게 말하면?
            </summary>
            <p className="mt-1.5 leading-6 text-stone-200">
              <Rich>{spec.easy}</Rich>
            </p>
          </details>
        )}
      </Part>
      <Part title="제한사항">
        <ul className="list-disc space-y-1 pl-5 tabular-nums">
          {spec.params.map((p) => (
            <li key={p.name}>
              <Rich>{`\`${p.name}\`: ${p.desc}`}</Rich>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="입출력 예">
        <div className="overflow-x-auto rounded-lg border border-stone-700">
          <table className="w-full border-collapse text-left font-mono text-[13px] leading-5">
            <thead>
              <tr className="bg-stone-800/80 text-stone-200">
                {spec.params.map((p) => (
                  <th key={p.name} className="border-r border-stone-700 px-3 py-2 font-semibold">
                    {p.name}
                  </th>
                ))}
                <th className="px-3 py-2 font-semibold">result</th>
              </tr>
            </thead>
            <tbody>
              {examples.map((ex, i) => (
                <tr key={i} className="border-t border-stone-700 align-top">
                  {[...ex.args, ex.expected].map((v, c) => (
                    <td key={c} className={`px-3 py-2 whitespace-pre text-stone-100 ${c < ex.args.length ? "border-r border-stone-700" : ""}`}>
                      {pretty(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Part>
      <Part title="입출력 예 설명">
        {spec.examples.map((e, i) => (
          <div key={i}>
            {matched ? <p className="text-sm font-semibold text-stone-400 tabular-nums">입출력 예 #{i + 1}</p> : null}
            <p className="whitespace-pre-line">
              <Rich>{e}</Rich>
            </p>
          </div>
        ))}
      </Part>
      {plain ? null : (
        <details className="group rounded-xl border border-stone-800 bg-stone-950/40 px-3 py-2 text-sm">
          <summary className="cursor-pointer list-none text-stone-400 select-none hover:text-stone-200">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">▸</span>
            solution 함수가 처음이라면
          </summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 leading-6">
            <li>
              <Rich>{`입력을 직접 읽지 않아요. ${spec.params.map((p) => `\`${p.name}\``).join(", ")}에 값이 이미 들어 있어요. input()은 쓰지 않아요.`}</Rich>
            </li>
            <li>
              <Rich>{"답을 구했으면 화면에 찍지 말고 `return 답`으로 돌려줘요."}</Rich>
            </li>
            <li>
              <Rich>{"중간 값이 궁금하면 `print(값)`을 넣고 코드 실행을 눌러 보세요. ‘출력’ 칸에 보이고 채점에는 영향이 없어요."}</Rich>
            </li>
          </ol>
        </details>
      )}
      {children}
    </div>
  );
}
