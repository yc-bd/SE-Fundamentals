import Link from "next/link";
import { WEAPONS, isMoreDone, lectureUrl, moreHref, type Lecture, type Lesson, type Topic } from "@/games/algo/data/curriculum";
import { difficultyOf } from "@/games/algo/difficulty";
import { getSheetTopic, sheetHref } from "@/games/algo/sheet";
import type { AlgoProgress } from "@/lib/algoStorage";
import { Codes, Picture, SelfCheck, TopicWords, Why } from "../sheet/SheetParts";
import LineByLineCode from "./LineByLineCode";
import { DIFFICULTY_TONE } from "./bits";

/** Step 1, reading side: an everyday picture and code first, the summary after it. */
export default function LessonCards({ topic, progress, solvedLessons = [] }: { topic: Topic; progress: AlgoProgress; solvedLessons?: readonly string[] }) {
  const { lesson } = topic;
  const [main, ...others] = (lesson?.sheet ?? []).map((id) => getSheetTopic(id)!);
  return (
    <div className="space-y-6">
      <p className="text-base leading-7 text-stone-200">{topic.summary}</p>
      {main ? (
        <>
          <Block title="그림으로 이해하기">
            <Picture topic={main} />
          </Block>
          <Block title="코드로 이해하기 (한 줄씩)">
            <Codes topic={main} />
          </Block>
          <Block title="왜 그럴까?">
            <Why items={main.why} />
          </Block>
          <Block title="이해했는지 확인하기">
            <SelfCheck items={main.check} />
          </Block>
          <TopicWords topic={main} />
        </>
      ) : null}
      {others.length ? (
        <Block title="함께 알면 좋은 것">
          <div className="space-y-2">
            {others.map((t) => (
              <details key={t.id} className="rounded-xl border border-stone-800 px-4 py-3">
                <summary className="cursor-pointer text-sm font-semibold text-stone-100">{t.title}</summary>
                <div className="mt-4 space-y-5">
                  <Picture topic={t} />
                  <Codes topic={t} />
                  <Link href={sheetHref(t.id)} className="inline-block text-sm text-amber-300 hover:text-amber-200">
                    Cheatsheet에서 이유와 확인 문제까지 보기 →
                  </Link>
                </div>
              </details>
            ))}
          </div>
        </Block>
      ) : null}
      {lesson ? <Core lesson={lesson} /> : <p className="rounded-xl border border-dashed border-stone-700 px-4 py-3 text-sm text-stone-400">개념 카드와 대표 문제는 준비 중이에요. 지금은 해설강의와 시각화를 보고, 아래의 몸풀기 퀴즈와 같은 유형 문제로 연습할 수 있어요.</p>}
      <Warmups topic={topic} solvedLessons={solvedLessons} />
      <Lectures items={topic.lectures} />
      {topic.weapons.length ? (
        <Block title="이 주제에 쓰는 파이썬 도구 (한 줄씩)">
          <ul className="space-y-4">
            {topic.weapons.map((id) => {
              const w = WEAPONS[id];
              return (
                <li key={id} className="space-y-1.5">
                  <p className="text-sm leading-6 text-stone-300">
                    <code className="mr-2 font-mono font-semibold text-amber-300">{w.name}</code>
                    {w.when}
                  </p>
                  <LineByLineCode code={w.code} output={w.output} notes={w.notes} defaultOpen />
                </li>
              );
            })}
          </ul>
        </Block>
      ) : null}
      {lesson ? (
        <Block title="자주 하는 실수">
          <Bullets items={lesson.pitfalls} />
        </Block>
      ) : null}
      <MoreProblems topic={topic} progress={progress} />
    </div>
  );
}

function Core({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <Block title="한 번 더 정리하면">
        <Bullets items={lesson.points} />
      </Block>
      <Block title="문제에 이런 말이 있으면 떠올려요">
        <dl className="divide-y divide-stone-800 rounded-xl border border-stone-800 text-sm">
          {lesson.triggers.map((t) => (
            <div key={t.sign} className="grid gap-x-3 px-3 py-2 sm:grid-cols-2">
              <dt className="text-stone-400">{t.sign}</dt>
              <dd className="font-medium text-amber-200">{t.use}</dd>
            </div>
          ))}
        </dl>
      </Block>
      <Block title="얼마나 걸릴까? (시간 · 공간)">
        <p className="mb-2 text-sm leading-6 text-stone-400">O(1)은 자료가 많아도 그대로, O(N)은 자료만큼, O(N²)은 자료 × 자료만큼 걸린다는 뜻이에요.</p>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-stone-500">
            <tr>
              <th className="py-1 pr-2 font-medium">할 일</th>
              <th className="py-1 pr-2 font-medium">시간</th>
              <th className="py-1 font-medium">공간</th>
            </tr>
          </thead>
          <tbody>
            {lesson.costs.map((c) => (
              <tr key={c.what} className="border-t border-stone-800 align-top">
                <td className="py-1.5 pr-2 text-stone-300">{c.what}</td>
                <td className="py-1.5 pr-2 font-mono text-amber-300">{c.time}</td>
                <td className="py-1.5 font-mono text-stone-400">{c.space}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Block>
    </>
  );
}

function Lectures({ items }: { items: readonly Lecture[] }) {
  if (!items.length) return null;
  return (
    <Block title="추천 해설강의">
      <p className="mb-2 text-xs text-stone-500">영어 강의예요. YouTube 설정에서 자막 자동 번역을 켤 수 있어요.</p>
      <ul className="space-y-1.5">
        {items.map((l) => (
          <li key={l.videoId}>
            <a href={lectureUrl(l)} target="_blank" rel="noopener noreferrer" className="group block rounded-lg border border-stone-800 px-3 py-2 hover:border-amber-500">
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-stone-100 group-hover:text-amber-300">{l.title} ↗</span>
                <span className="shrink-0 text-xs text-stone-500 tabular-nums">{l.length}</span>
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-stone-400">
                <span className="mr-2 font-medium text-amber-300">{l.channel}</span>
                {l.note}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Block>
  );
}

/** Bite-sized quizzes from the old gamified path, to warm up before coding from scratch. */
export function Warmups({ topic, solvedLessons }: { topic: Topic; solvedLessons: readonly string[] }) {
  const items = topic.warmups ?? [];
  if (!items.length) return null;
  return (
    <Block title="몸풀기 퀴즈 (손코딩 전 2분 워밍업)">
      <ul className="space-y-1.5">
        {items.map((w) => {
          const done = solvedLessons.includes(w.id);
          return (
            <li key={w.id}>
              <Link href={`/dsa/learn/${w.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-stone-800 bg-stone-900/50 px-3 py-2 text-sm text-stone-200 hover:border-amber-500 hover:text-amber-300">
                <span>
                  <span className="mr-2" aria-hidden>
                    💡
                  </span>
                  {w.title}
                </span>
                <span className={`shrink-0 text-xs ${done ? "font-semibold text-emerald-400" : "text-amber-300/80"}`}>{done ? "✓ 완료" : "+XP →"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}

/** Same-pattern problems that already live elsewhere on this site. */
export function MoreProblems({ topic, progress }: { topic: Topic; progress: AlgoProgress }) {
  if (!topic.more.length) return null;
  return (
    <Block title="같은 유형 더 풀기">
      <ul className="space-y-1.5">
        {topic.more.map((m) => {
          const done = isMoreDone(m.id, progress);
          const level = difficultyOf(m.id);
          return (
            <li key={m.id}>
              <Link href={moreHref(m.id)} className="flex items-center justify-between gap-3 rounded-lg border border-stone-800 px-3 py-2 text-sm text-stone-200 hover:border-amber-500 hover:text-amber-300">
                <span className="min-w-0 flex-1">
                  <span className={`mr-2 text-xs font-semibold ${DIFFICULTY_TONE[level]}`}>{level}</span>
                  {m.title}
                </span>
                <span className={done ? "text-emerald-400" : "text-stone-600"}>{done ? "✓ 해결" : "→"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Block>
  );
}

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-stone-100">{title}</h3>
      {children}
    </section>
  );
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-stone-300 marker:text-amber-600">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}
