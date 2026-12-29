"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { hintFor, pretty, starterOf, toJson, toPython, type FnSpec } from "@/games/algo/fn";
import CodeEditor from "../CodeEditor";
import RunnerChip from "../RunnerChip";
import { highlightPython } from "./PyHighlight";
import { firstFailure, scoreOf, type CaseResult, type Solve, type SolveReport } from "./useSolve";

const ms = (t: number) => `${t < 100 ? t.toFixed(2) : Math.round(t)}ms`;
/** Longest hidden input shown after a failed submission. */
const REVEAL = 400;

/** Right side of the solving screen: editor, 실행 결과 and the button bar. */
export default function SolvePanel({
  solve,
  code,
  onCode,
  reveal = false,
  afterPass,
  afterFail,
  tools,
  fill = true,
}: {
  solve: Solve;
  code: string;
  onCode: (code: string) => void;
  /** Show the first hidden test that failed. */
  reveal?: boolean;
  /** Shown under a full score. */
  afterPass?: ReactNode;
  /** Shown under a failed run or submission. */
  afterFail?: ReactNode;
  /** Extra buttons on the left of the bar. */
  tools?: ReactNode;
  /** Fill the height of the column on a wide screen. */
  fill?: boolean;
}) {
  const { task, own, setOwn, report, failed, running, run, submit, exam } = solve;
  const [adding, setAdding] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const starter = starterOf(task.spec);
  const mode = report?.mode;

  useEffect(() => {
    if (!running) return;
    // On a phone the results are below the editor.
    resultRef.current?.scrollIntoView({ block: "nearest" });
  }, [running]);

  const reset = () => {
    if (code !== starter && !window.confirm("작성한 코드를 지우고 처음 코드로 되돌릴까요?")) return;
    onCode(starter);
  };
  const quiet = "rounded-lg border border-stone-600 bg-stone-800 px-3.5 py-2 text-sm font-medium text-stone-100 hover:border-stone-400 disabled:opacity-50";

  return (
    <section className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-700 bg-stone-900 ${fill ? "lg:h-full" : ""}`}>
      <div className="flex items-center justify-between gap-3 border-b border-stone-700 bg-stone-900 pr-3 text-sm">
        <span className="border-b-2 border-amber-500 px-4 py-2 font-mono text-stone-100">solution.py</span>
        <span className="flex items-center gap-3 text-xs text-stone-500">
          <RunnerChip />
          <span className="hidden sm:inline">Python3</span>
        </span>
      </div>
      <div className={`h-[20rem] ${fill ? "lg:h-auto lg:min-h-[12rem] lg:flex-[3]" : ""} [&>div]:rounded-none [&>div]:border-0`}>
        <CodeEditor value={code} onChange={onCode} onRun={run} onRunAlt={submit} minHeight="min-h-0" label="solution.py 코드" highlight={highlightPython} />
      </div>

      <div ref={resultRef} className={`flex min-h-[11rem] flex-col border-t border-stone-700 bg-stone-950/60 ${fill ? "lg:min-h-0 lg:flex-[2]" : ""}`}>
        <div className="flex items-center justify-between gap-3 border-b border-stone-800 px-4 py-2 text-sm">
          <h2 className="font-semibold text-stone-200">{mode === "submit" ? "채점 결과" : "실행 결과"}</h2>
          {running && report ? (
            <span className="text-xs text-amber-300 tabular-nums">
              {running === "submit" ? "채점 중" : "실행 중"} {report.total ? `${report.results.length} / ${report.total}` : "…"}
            </span>
          ) : null}
        </div>
        <div className={`flex-1 space-y-3 p-4 text-sm ${fill ? "lg:overflow-y-auto" : ""}`} aria-live="polite">
          {failed ? <p className="text-rose-300">{failed}</p> : null}
          {!report && !failed ? <p className="text-stone-500">실행 결과가 여기에 표시됩니다.</p> : null}
          {report?.mode === "run" ? <RunResults spec={task.spec} report={report} /> : null}
          {report?.mode === "submit" ? (
            <SubmitResults spec={task.spec} examples={task.examples.length} report={report} reveal={reveal && !exam} exam={exam}>
              {report.done ? (firstFailure(report) ? afterFail : afterPass) : null}
            </SubmitResults>
          ) : null}
          {report?.mode === "run" && report.done && firstFailure(report) ? afterFail : null}
        </div>
      </div>

      {adding ? <CaseEditor spec={task.spec} first={task.examples[0]?.args ?? []} own={own} onChange={setOwn} onClose={() => setAdding(false)} exam={exam} /> : null}
      <div className="flex flex-wrap items-center gap-2 border-t border-stone-700 bg-stone-900 px-3 py-2.5">
        <button type="button" aria-expanded={adding} onClick={() => setAdding(!adding)} className="rounded-lg px-2 py-2 text-sm text-stone-400 hover:text-stone-100">
          테스트 케이스 추가하기{own.length ? <span className="ml-1 text-amber-300 tabular-nums">({own.length})</span> : null}
        </button>
        {tools}
        <span className="ml-auto flex flex-wrap gap-2">
          <button type="button" onClick={reset} disabled={!!running} className={quiet}>
            초기화
          </button>
          <button type="button" onClick={run} disabled={!!running} title="Ctrl+Enter" className={quiet}>
            코드 실행
          </button>
          <button type="button" onClick={submit} disabled={!!running} title="Ctrl+Shift+Enter" className="rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50">
            제출 후 채점하기
          </button>
        </span>
      </div>
    </section>
  );
}

function RunResults({ spec, report }: { spec: FnSpec; report: SolveReport }) {
  const graded = report.results.filter((r) => r.verdict);
  const passed = graded.filter((r) => r.verdict === "pass").length;
  return (
    <>
      {report.results.map((r, i) => (
        <CaseCard key={i} title={`테스트 ${i + 1}${r.own ? " (내가 추가함)" : ""}`} spec={spec} r={r} />
      ))}
      {report.done && graded.length ? (
        <p className={`font-semibold ${passed === graded.length ? "text-emerald-300" : "text-stone-200"}`}>
          테스트 결과: <span className="tabular-nums">{graded.length}</span>개 중 <span className="tabular-nums">{passed}</span>개 성공
          {passed === graded.length ? <span className="ml-2 font-normal text-stone-400">이제 제출해서 숨은 테스트도 통과하는지 보세요.</span> : null}
        </p>
      ) : null}
    </>
  );
}

function CaseCard({ title, spec, r }: { title: string; spec: FnSpec; r: CaseResult }) {
  const { out, verdict } = r;
  const value = out.problem === "none" ? "None" : out.problem === "type" ? `<${out.value}>` : out.value !== null ? pretty(out.value) : null;
  const hint = verdict !== "pass" && (r.expected !== null || verdict || out.problem) ? hintFor(out, r.expected ?? "") : null;
  const row = "grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 border-t border-stone-800 px-3 py-2";
  const pre = "max-h-44 overflow-auto font-mono text-[13px] leading-5 whitespace-pre-wrap [overflow-wrap:anywhere] text-stone-100";
  return (
    <div className="overflow-hidden rounded-xl border border-stone-700 bg-stone-900/60">
      <p className="flex items-center justify-between gap-3 bg-stone-800/60 px-3 py-1.5 font-semibold text-stone-200">
        <span className="tabular-nums">{title}</span>
        {verdict ? <Mark verdict={verdict} /> : null}
      </p>
      <div className={`${row} border-t-0`}>
        <span className="text-stone-500">입력값</span>
        <pre className={pre}>{spec.params.map((p, i) => `${p.name} = ${pretty(r.args[i])}`).join("\n")}</pre>
      </div>
      {r.expected !== null ? (
        <div className={row}>
          <span className="text-stone-500">기댓값</span>
          <pre className={pre}>{pretty(r.expected)}</pre>
        </div>
      ) : null}
      <div className={row}>
        <span className="text-stone-500">실행 결과</span>
        <div className="min-w-0 space-y-1.5">
          {verdict === "pass" ? (
            <p className="text-sky-300">테스트를 통과하였습니다.</p>
          ) : verdict === "time" ? (
            <p className="text-rose-300">시간 초과</p>
          ) : verdict === "error" ? (
            <pre className={`${pre} text-rose-200`}>{out.error}</pre>
          ) : out.problem === "missing" ? (
            <p className="text-rose-300">solution 함수가 없습니다.</p>
          ) : verdict === "wrong" ? (
            <p className="text-rose-300">
              실행한 결괏값 <code className="font-mono whitespace-pre-wrap [overflow-wrap:anywhere]">{value}</code>이(가) 기댓값과 다릅니다.
            </p>
          ) : (
            <pre className={pre}>{value}</pre>
          )}
          {hint ? <p className="rounded-lg bg-stone-950/70 px-2.5 py-1.5 leading-6 text-amber-100">💡 {hint}</p> : null}
        </div>
      </div>
      {out.stdout ? (
        <div className={row}>
          <span className="text-stone-500">출력</span>
          <pre className={pre}>{out.stdout.trimEnd()}</pre>
        </div>
      ) : null}
    </div>
  );
}

const MARK = { pass: ["통과", "text-emerald-300"], wrong: ["실패", "text-rose-300"], error: ["실패 (런타임 에러)", "text-rose-300"], time: ["실패 (시간 초과)", "text-rose-300"] } as const;

function Mark({ verdict }: { verdict: keyof typeof MARK }) {
  return <span className={`font-semibold ${MARK[verdict][1]}`}>{MARK[verdict][0]}</span>;
}

function SubmitResults({ spec, examples, report, reveal, exam, children }: { spec: FnSpec; /** How many of the first tests are the shown examples. */ examples: number; report: SolveReport; reveal: boolean; exam: boolean; children: ReactNode }) {
  const score = scoreOf(report);
  const bad = firstFailure(report);
  const small = bad && bad.args.join().length + (bad.expected?.length ?? 0) <= REVEAL;
  const hint = bad && !exam ? hintFor(bad.out, bad.expected ?? "") : null;
  return (
    <>
      {report.done ? (
        <div className={`rounded-xl border px-3 py-2.5 ${bad ? "border-stone-700 bg-stone-900/70" : "border-emerald-700/60 bg-emerald-950/30"}`}>
          <p className={`font-semibold tabular-nums ${bad ? "text-stone-100" : "text-emerald-300"}`}>
            {bad ? "" : "정답입니다! "}합계: {score.toFixed(1)} / 100.0
          </p>
          {bad && score >= 50 ? <p className="text-stone-400">반은 넘었어요. 큰 뼈대는 맞으니 놓친 경우만 찾으면 돼요.</p> : null}
        </div>
      ) : null}
      {report.done && bad && reveal && small ? (
        <CaseCard title="처음으로 실패한 테스트" spec={spec} r={bad} />
      ) : report.done && hint ? (
        <p className="rounded-lg bg-stone-900 px-3 py-2 leading-6 text-amber-100">💡 {bad!.verdict === "wrong" && !bad!.out.problem ? report.results.indexOf(bad!) < examples ? "입출력 예부터 아직 맞지 않아요. ‘코드 실행’을 누르면 내 답과 기댓값을 나란히 볼 수 있어요." : "예제에 없는 경우를 놓쳤어요. 가장 작은 값, 가장 큰 값, 같은 값이 여러 번 나올 때를 떠올려 보세요." : hint}</p>
      ) : null}
      {children}
      <div>
        <p className="mb-1 text-xs font-semibold text-stone-500">정확성 테스트</p>
        <ul className="grid max-h-56 gap-x-6 gap-y-1 overflow-y-auto sm:grid-cols-2">
          {report.results.map((r, i) => (
            <li key={i} className="flex gap-2 tabular-nums">
              <span className="text-stone-400">테스트 {i + 1}</span>
              <span className="text-stone-600">〉</span>
              <Mark verdict={r.verdict ?? "wrong"} />
              {r.verdict === "pass" ? <span className="text-stone-500">({ms(r.out.timeMs)})</span> : null}
            </li>
          ))}
        </ul>
        {report.stopped ? <p className="mt-1 text-xs text-stone-500">시간 초과가 이어져서 남은 테스트 {report.total - report.results.length}개는 실행하지 않고 실패로 셌어요.</p> : null}
      </div>
    </>
  );
}

/** Own test cases: one field per parameter, typed as Python values. */
function CaseEditor({ spec, first, own, onChange, onClose, exam }: { spec: FnSpec; first: string[]; own: string[][]; onChange: (own: string[][]) => void; onClose: () => void; exam: boolean }) {
  const [values, setValues] = useState(() => first.map(toPython));
  const [bad, setBad] = useState<number | null>(null);
  const add = () => {
    const args = values.map(toJson);
    const at = args.findIndex((a) => a === null);
    setBad(at < 0 ? null : at);
    if (at < 0) onChange([...own, args as string[]]);
  };
  return (
    <div className="max-h-[22rem] shrink-0 space-y-3 overflow-y-auto border-t border-stone-700 bg-stone-900 p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-stone-400">값을 바꿔서 추가한 뒤 코드 실행을 누르세요. {exam ? "" : "기댓값은 자동으로 구해요."}</p>
        <button type="button" onClick={onClose} aria-label="닫기" className="px-1 text-stone-400 hover:text-stone-100">
          ✕
        </button>
      </div>
      {spec.params.map((p, i) => (
        <label key={p.name} className="block space-y-1">
          <span className="font-mono text-xs text-stone-400">{p.name}</span>
          <textarea
            value={values[i]}
            rows={values[i].length > 60 ? 3 : 1}
            onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))}
            spellCheck={false}
            className={`w-full resize-y rounded-lg border bg-stone-950 px-3 py-2 font-mono text-[13px] text-stone-100 outline-none focus:border-amber-500 ${bad === i ? "border-rose-500" : "border-stone-700"}`}
          />
          {bad === i ? <span className="text-xs text-rose-300">읽을 수 없는 값이에요. 문자열은 따옴표로 감싸고, 리스트는 [1, 2]처럼 적어 주세요.</span> : null}
        </label>
      ))}
      <button type="button" onClick={add} className="rounded-lg border border-amber-600 px-3 py-1.5 font-semibold text-amber-300 hover:bg-amber-950">
        추가
      </button>
      {own.length ? (
        <ul className="space-y-1">
          {own.map((args, i) => (
            <li key={i} className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-stone-300">{args.map((a, j) => `${spec.params[j].name} = ${toPython(a)}`).join(", ")}</code>
              <button type="button" onClick={() => onChange(own.filter((_, j) => j !== i))} className="text-xs text-stone-400 hover:text-rose-300">
                삭제
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
