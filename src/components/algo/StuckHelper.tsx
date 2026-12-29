"use client";

import { useState } from "react";
import { diagnoseSpeed, explainError } from "@/games/algo/diagnose";
import { getFn, hintFor, pretty, type FnCase } from "@/games/algo/fn";
import { GUIDES } from "@/games/algo/guides";
import { OPTIMAL } from "@/games/algo/optimal";
import { hashSeed, shuffle } from "@/games/algo/quiz";
import type { Problem } from "@/games/algo/types";
import { findCounterexample, type SearchResult } from "./counterexample";

export type StuckMode = "understand" | "approach" | "implement" | "wrong" | "slow" | "error";

const MODES: { id: StuckMode; label: string; desc: string }[] = [
  { id: "understand", label: "문제가 이해 안 돼요", desc: "쉬운 말 + 예제 따라가기" },
  { id: "approach", label: "어떻게 풀지 모르겠어요", desc: "질문을 따라 아이디어 찾기" },
  { id: "implement", label: "코드로 못 옮기겠어요", desc: "정답 코드를 한 줄씩" },
  { id: "wrong", label: "틀렸습니다가 떠요", desc: "작은 입력으로 반례 찾기" },
  { id: "slow", label: "시간 초과가 나요", desc: "내 코드의 느린 곳 찾기" },
  { id: "error", label: "에러가 나요", desc: "에러 뜻과 고칠 곳" },
];

interface Props {
  problem: Problem;
  example: FnCase;
  code: string;
  mode: StuckMode | null;
  recommended: StuckMode | null;
  lastError: string | null;
  onMode: (m: StuckMode) => void;
  onUseInput: (args: string[]) => void;
}

export default function StuckHelper({ problem, example, code, mode, recommended, lastError, onMode, onUseInput }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-amber-400">어디서 막혔나요?</h2>
        <p className="text-sm text-stone-400">막힌 지점을 고르면 거기서부터 답을 찾아가도록 도와줄게요. 답을 바로 주기보다 스스로 찾는 길을 먼저 보여 줘요.</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onMode(m.id)}
            aria-pressed={mode === m.id}
            className={`relative rounded-xl border p-3 text-left transition-colors ${
              mode === m.id ? "border-amber-500 bg-amber-950/40" : "border-stone-800 bg-stone-950/40 hover:border-stone-600"
            }`}
          >
            {recommended === m.id ? (
              <span className="absolute -top-2 right-2 rounded bg-amber-500 px-1.5 text-[10px] font-bold text-stone-950">추천</span>
            ) : null}
            <span className="block text-sm font-medium text-stone-100">{m.label}</span>
            <span className="block text-xs text-stone-500">{m.desc}</span>
          </button>
        ))}
      </div>

      <div className="border-t border-stone-800 pt-4">
        {mode === "understand" ? <Understand problem={problem} example={example} onNext={() => onMode("approach")} /> : null}
        {mode === "approach" ? <Approach key={problem.id} problem={problem} onNext={() => onMode("implement")} /> : null}
        {mode === "implement" ? <Implement key={problem.id} problem={problem} code={code} /> : null}
        {mode === "wrong" ? <Wrong key={problem.id} problem={problem} code={code} onUseInput={onUseInput} /> : null}
        {mode === "slow" ? <Slow problem={problem} code={code} /> : null}
        {mode === "error" ? <ErrorView key={problem.id} problem={problem} code={code} lastError={lastError} onUseInput={onUseInput} /> : null}
        {mode === null ? <p className="text-sm text-stone-500">위에서 막힌 지점을 골라 주세요.</p> : null}
      </div>
    </div>
  );
}

function Box({ children, label, tone }: { children: string; label?: string; tone?: "error" | "ok" }) {
  return (
    <div>
      {label ? <div className="mb-1 text-xs font-medium text-stone-500">{label}</div> : null}
      <pre
        className={`max-h-56 overflow-auto rounded-lg border p-3 font-mono text-[13px] leading-5 whitespace-pre ${
          tone === "error"
            ? "border-rose-900/60 bg-rose-950/30 text-rose-200"
            : tone === "ok"
              ? "border-emerald-900/60 bg-emerald-950/20 text-emerald-200"
              : "border-stone-800 bg-stone-950 text-stone-200"
        }`}
      >
        {children}
      </pre>
    </div>
  );
}

function NextButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-sm font-medium text-amber-400 hover:text-amber-300">
      {children}
    </button>
  );
}

function Understand({ problem, example, onNext }: { problem: Problem; example: FnCase; onNext: () => void }) {
  const g = GUIDES[problem.id];
  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-1 text-sm font-semibold text-stone-100">한 줄로 말하면</h3>
        <p className="rounded-lg bg-stone-950/60 p-3 text-stone-100">{g.restate}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Box label="입출력 예 #1 입력">{showArgs(problem, example.args)}</Box>
        <Box label="return 할 값">{pretty(example.expected)}</Box>
      </div>
      <div>
        <h3 className="mb-1 text-sm font-semibold text-stone-100">예제를 손으로 따라가 보면</h3>
        <ol className="list-decimal space-y-1 pl-5">
          {g.trace.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
      </div>
      <p className="text-sm text-stone-400">
        팁: 종이에 예제를 직접 따라가 보면 &lsquo;무엇을 반복하는지&rsquo;가 보여요. 그 반복이 곧 코드의 반복문이에요.
      </p>
      <NextButton onClick={onNext}>이해했어요. 푸는 방법 생각하기 →</NextButton>
    </div>
  );
}

function Approach({ problem, onNext }: { problem: Problem; onNext: () => void }) {
  const g = GUIDES[problem.id];
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const done = step >= g.steps.length;

  if (done) {
    const o = OPTIMAL[problem.id];
    return (
      <div className="space-y-3">
        <p className="font-semibold text-emerald-300">생각의 흐름을 모두 따라왔어요.</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {g.steps.map((s, i) => (
            <li key={i}>
              <span className="text-stone-100">{s.choices[s.answer]}</span> — <span className="text-stone-400">{s.why}</span>
            </li>
          ))}
        </ol>
        {o ? (
          <p className="rounded-lg bg-stone-950/60 p-3">
            <span className="font-semibold text-amber-300">그래서 최적해 아이디어는:</span> {o.best.idea}{" "}
            <span className="font-mono text-amber-300">{o.best.complexity}</span>
          </p>
        ) : null}
        <p className="text-sm text-stone-400">이제 이 아이디어로 직접 코드를 써 보세요. 그래도 막히면 다음 단계에서 정답 코드를 한 줄씩 볼 수 있어요.</p>
        <div className="flex gap-4">
          <NextButton onClick={onNext}>코드로 옮기는 게 막혀요 →</NextButton>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPicked([]);
            }}
            className="text-sm text-stone-500 hover:text-stone-300"
          >
            처음부터 다시
          </button>
        </div>
      </div>
    );
  }

  const s = g.steps[step];
  const choiceOrder = shuffle(s.choices.map((_, i) => i), hashSeed(`guide-${problem.id}-${step}`));
  const correct = picked.includes(s.answer);
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-amber-500 tabular-nums">
        생각 {step + 1} / {g.steps.length}
      </p>
      <p className="font-medium text-stone-100">{s.q}</p>
      <div className="space-y-2">
        {choiceOrder.map(i => {
          const chosen = picked.includes(i);
          const tone = chosen ? (i === s.answer ? "border-emerald-600 bg-emerald-950/30 text-emerald-200" : "border-rose-700 bg-rose-950/30 text-rose-200") : "border-stone-700 bg-stone-950/40 text-stone-200 hover:border-stone-500";
          return (
            <button
              key={i}
              type="button"
              disabled={correct}
              onClick={() => setPicked((p) => (p.includes(i) ? p : [...p, i]))}
              className={`block w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-default ${tone}`}
            >
              {s.choices[i]}
            </button>
          );
        })}
      </div>
      {picked.length > 0 && !correct ? (
        <p className="text-sm text-rose-300">아쉬워요. 다른 보기를 골라 보세요. 예제를 떠올리면 판단이 쉬워요.</p>
      ) : null}
      {correct ? (
        <>
          <p className="rounded-lg bg-emerald-950/30 p-3 text-sm text-emerald-100">
            <b>맞아요.</b> {s.why}
          </p>
          <NextButton
            onClick={() => {
              setStep(step + 1);
              setPicked([]);
            }}
          >
            {step + 1 < g.steps.length ? "다음 생각 →" : "정리하기 →"}
          </NextButton>
        </>
      ) : null}
    </div>
  );
}

function Implement({ problem, code }: { problem: Problem; code: string }) {
  const lines = getFn(problem.id).answer.split("\n");
  const [shown, setShown] = useState(0);
  const nextBlock = () => {
    let i = shown;
    while (i < lines.length && lines[i].trim() === "") i++;
    while (i < lines.length && lines[i].trim() !== "") i++;
    setShown(Math.min(lines.length, Math.max(i, shown + 1)));
  };
  const findings = diagnoseSpeed(code, getFn(problem.id).answer, GUIDES[problem.id].scale);
  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-400">
        정답 코드를 조금씩 열어 보세요. 한 줄 볼 때마다 &lsquo;왜 이 줄이 필요한지&rsquo; 생각하고, 다음 줄을 먼저 직접 써 본 뒤 비교하면 훨씬 오래 기억돼요.
      </p>
      <div className="overflow-x-auto rounded-lg border border-stone-800 bg-stone-950 p-3 font-mono text-[13px] leading-5">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-3 whitespace-pre">
            <span className="w-6 shrink-0 text-right text-stone-600 tabular-nums select-none">{i + 1}</span>
            {i < shown ? (
              <span className="text-stone-100">{l || " "}</span>
            ) : (
              <span className="text-stone-700 select-none">{l.trim() ? l.replace(/\S/g, "·") : " "}</span>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={shown >= lines.length}
          onClick={() => setShown((n) => Math.min(lines.length, n + 1))}
          className="rounded-lg border border-stone-600 bg-stone-800 px-3 py-1.5 text-sm text-stone-100 hover:border-stone-400 disabled:opacity-40"
        >
          한 줄 더 보기
        </button>
        <button
          type="button"
          disabled={shown >= lines.length}
          onClick={nextBlock}
          className="rounded-lg border border-stone-600 bg-stone-800 px-3 py-1.5 text-sm text-stone-100 hover:border-stone-400 disabled:opacity-40"
        >
          한 덩어리 보기
        </button>
        <button
          type="button"
          disabled={shown >= lines.length}
          onClick={() => setShown(lines.length)}
          className="px-3 py-1.5 text-sm text-stone-500 hover:text-stone-300 disabled:opacity-40"
        >
          전부 보기
        </button>
        <span className="ml-auto self-center text-xs text-stone-500 tabular-nums">
          {shown} / {lines.length}줄
        </span>
      </div>
      {findings.length ? (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-stone-100">지금 내 코드에서 보이는 점</h3>
          <FindingList findings={findings} code={code} />
        </div>
      ) : null}
    </div>
  );
}

function FindingList({ findings, code }: { findings: ReturnType<typeof diagnoseSpeed>; code: string }) {
  const src = code.split("\n");
  return (
    <ul className="space-y-2">
      {findings.map((f, i) => (
        <li key={i} className={`rounded-lg border p-3 text-sm ${f.level === "warn" ? "border-amber-800/60 bg-amber-950/20" : "border-stone-800 bg-stone-950/40"}`}>
          <div className="font-medium text-stone-100">
            {f.level === "warn" ? "⚠ " : "ℹ "}
            {f.title}
            {f.line ? <span className="ml-2 text-xs font-normal text-stone-500 tabular-nums">{f.line}번 줄</span> : null}
          </div>
          {f.line && src[f.line - 1] ? (
            <pre className="mt-1 overflow-x-auto font-mono text-[12px] text-amber-200/90">{src[f.line - 1].trim()}</pre>
          ) : null}
          <p className="mt-1 text-stone-400">{f.detail}</p>
        </li>
      ))}
    </ul>
  );
}

function Edges({ problem }: { problem: Problem }) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-stone-100">이 문제에서 놓치기 쉬운 경우</h3>
      <ul className="list-disc space-y-0.5 pl-5 text-sm">
        {GUIDES[problem.id].edges.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

const showArgs = (problem: Problem, args: string[]) =>
  getFn(problem.id)
    .params.map((p, i) => `${p.name} = ${pretty(args[i])}`)
    .join("\n");

function useCounterexample(problem: Problem, code: string) {
  const [progress, setProgress] = useState<{ tried: number; total: number } | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [failed, setFailed] = useState(false);
  const running = progress !== null && result === null && !failed;
  const start = async () => {
    setResult(null);
    setFailed(false);
    setProgress({ tried: 0, total: 0 });
    try {
      setResult(await findCounterexample(problem, code, (tried, total) => setProgress({ tried, total })));
    } catch {
      setFailed(true);
    }
  };
  return { progress, result, running, failed, start };
}

function CounterexampleView({
  problem,
  search,
  onUseInput,
}: {
  problem: Problem;
  search: ReturnType<typeof useCounterexample>;
  onUseInput: (args: string[]) => void;
}) {
  const { progress, result, running, failed } = search;
  if (running && progress) {
    return (
      <p className="text-sm text-stone-300 tabular-nums">
        작은 입력으로 확인 중… {progress.tried} / {progress.total || "?"}
      </p>
    );
  }
  if (failed) return <p className="text-sm text-rose-300">파이썬을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>;
  if (!result) return null;
  if (!result.found) {
    return (
      <p className="rounded-lg bg-stone-950/60 p-3 text-sm">
        작은 입력 <span className="tabular-nums">{result.tried}</span>개에서는 모두 정답과 같았어요. 작은 경우는 맞는다는 뜻이니, 큰 입력에서만 드러나는 문제(시간, 큰
        수, 깊은 재귀)나 아래의 특이한 경우를 확인해 보세요.
      </p>
    );
  }
  const { args, expected, out } = result.found;
  const hint = hintFor(out, expected);
  return (
    <div className="space-y-2 rounded-xl border border-rose-800/60 bg-rose-950/20 p-3">
      <p className="text-sm font-semibold text-rose-200">
        반례를 찾았어요 ({result.tried}번째 입력).{" "}
        {out.timedOut ? "이 작은 입력에서 끝나지 않아요. 무한 루프를 의심하세요." : out.error ? "이 입력에서 에러가 나요." : "이 입력에서 답이 달라요."}
      </p>
      <Box label="입력값">{showArgs(problem, args)}</Box>
      <div className="grid gap-2 sm:grid-cols-2">
        <Box label="기댓값" tone="ok">{pretty(expected)}</Box>
        {out.error ? null : <Box label="내가 return 한 값">{out.value && !out.problem ? pretty(out.value) : "(없음)"}</Box>}
      </div>
      {out.error ? <Box label="에러" tone="error">{out.error}</Box> : null}
      {hint ? <p className="text-sm text-amber-100">💡 {hint}</p> : null}
      <p className="text-sm text-stone-300">이 입력을 손으로 따라가며 내 코드가 어디서 기대와 달라지는지 찾아보세요. 변수 값을 print로 찍어 보는 게 가장 빨라요.</p>
      <NextButton onClick={() => onUseInput(args)}>테스트 케이스로 추가하고 실행하기 →</NextButton>
    </div>
  );
}

function Wrong({ problem, code, onUseInput }: { problem: Problem; code: string; onUseInput: (args: string[]) => void }) {
  const search = useCounterexample(problem, code);
  return (
    <div className="space-y-4">
      <p className="text-sm">
        예제는 맞는데 제출하면 틀린다면, 예제에 없는 경우를 놓친 거예요. 작은 입력을 무작위로 많이 만들어 정답 풀이와 내 코드의 답을 비교해서,
        <b className="text-stone-100"> 가장 짧은 반례</b>를 찾아 줄게요.
      </p>
      <button
        type="button"
        onClick={search.start}
        disabled={search.running}
        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
      >
        {search.running ? "찾는 중…" : search.result ? "다시 찾기" : "반례 찾기"}
      </button>
      <CounterexampleView problem={problem} search={search} onUseInput={onUseInput} />
      <Edges problem={problem} />
    </div>
  );
}

function Slow({ problem, code }: { problem: Problem; code: string }) {
  const g = GUIDES[problem.id];
  const findings = diagnoseSpeed(code, getFn(problem.id).answer, g.scale);
  const o = OPTIMAL[problem.id];
  return (
    <div className="space-y-4">
      <p className="text-sm">
        시간 초과는 대부분 &lsquo;연산 횟수&rsquo; 문제예요. 브라우저 파이썬은 1초에 대략 수백만~천만 번 계산해요. 제약의 최댓값을 넣어 내 코드가 몇 번 도는지 세
        보세요.
      </p>
      <div>
        <h3 className="mb-1 text-sm font-semibold text-stone-100">내 코드 점검</h3>
        {findings.length ? (
          <FindingList findings={findings} code={code} />
        ) : (
          <p className="rounded-lg bg-stone-950/60 p-3 text-sm text-stone-400">
            눈에 띄는 느린 패턴은 찾지 못했어요. 무한 루프(while 조건이 끝나지 않음)나 메모 없는 재귀가 없는지, 그리고 아래 최적해와 반복 구조가 같은지
            비교해 보세요.
          </p>
        )}
      </div>
      {o ? (
        <div className="rounded-lg border border-stone-800 bg-stone-950/40 p-3 text-sm">
          <p>
            <span className="text-rose-300">단순 풀이</span> {o.naive.idea} — <span className="font-mono">{o.naive.complexity}</span>, {o.naive.ops}
          </p>
          <p className="mt-1">
            <span className="text-emerald-300">최적해</span> {o.best.idea} — <span className="font-mono text-amber-300">{o.best.complexity}</span>, {o.best.ops}
          </p>
          <p className="mt-2 text-stone-400">내 코드가 단순 풀이 쪽이라면, &lsquo;반복 안에서 매번 다시 하는 일&rsquo;을 미리 한 번만 하도록 바꾸는 게 핵심이에요.</p>
        </div>
      ) : null}
    </div>
  );
}

function ErrorView({
  problem,
  code,
  lastError,
  onUseInput,
}: {
  problem: Problem;
  code: string;
  lastError: string | null;
  onUseInput: (args: string[]) => void;
}) {
  const search = useCounterexample(problem, code);
  const src = code.split("\n");
  const e = lastError ? explainError(lastError) : null;
  return (
    <div className="space-y-4">
      {e ? (
        <div className="space-y-2 rounded-xl border border-rose-800/60 bg-rose-950/20 p-3">
          <p className="font-semibold text-rose-200">
            {e.type}
            {e.line ? <span className="ml-2 text-sm font-normal text-stone-400 tabular-nums">{e.line}번 줄</span> : null}
          </p>
          {e.message ? <p className="font-mono text-sm text-rose-100">{e.message}</p> : null}
          {e.line && src[e.line - 1] ? <Box label="문제가 난 줄">{src[e.line - 1]}</Box> : null}
          <ul className="list-disc space-y-0.5 pl-5 text-sm">
            {e.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-stone-400">최근 실행에서 에러가 없었어요. 코드 실행이나 제출을 한 뒤 다시 보거나, 아래에서 에러가 나는 작은 입력을 찾아보세요.</p>
      )}
      <div className="space-y-2">
        <p className="text-sm">에러가 나는 가장 작은 입력을 찾으면 원인을 훨씬 빨리 볼 수 있어요.</p>
        <button
          type="button"
          onClick={search.start}
          disabled={search.running}
          className="rounded-lg border border-stone-600 bg-stone-800 px-3 py-1.5 text-sm text-stone-100 hover:border-stone-400 disabled:opacity-50"
        >
          {search.running ? "찾는 중…" : "에러 나는 작은 입력 찾기"}
        </button>
        <CounterexampleView problem={problem} search={search} onUseInput={onUseInput} />
      </div>
    </div>
  );
}
