"use client";

import Link from "next/link";
import { PATH_PROBLEMS, stepLabel } from "@/games/algo/levels";
import { useState, useSyncExternalStore } from "react";
import { CAMP_WORLDS, getCampBoss } from "@/games/algo/camp";
import { KIND_LABEL, PATH, defaultOpenUnits, isDone, pathStates, shownUnits, unitOpen, type NodeKind, type PathNode, type Section } from "@/games/algo/path";
import { weekOf } from "@/games/algo/plan";
import { programmersFor } from "@/games/algo/practice";
import { getSqlProblem } from "@/games/sql/levels";
import { BadgeCard, RankCard } from "@/components/path/RewardCards";
import { getAlgoProgress, getServerAlgoProgress, setStart, subscribeAlgo, type AlgoProgress } from "@/lib/algoStorage";
import { LAYOUT_CLASS, NodeTrail, PathHeader, QuestCard, SIDEBAR_CLASS, StatCard, PathUnitSection, usePathSelection, useUnitFolds, type UiNode } from "@/components/path/PathUI";
import FavoritesPanel from "@/components/favorites/FavoritesPanel";
import { drillsOfLevel } from "@/games/algo/bank";
import PlanCard from "./PlanCard";

const ICON: Record<NodeKind, string> = { learn: "📘", practice: "🛠️", quiz: "💡", solve: "⌨️", sheet: "📄", exam: "⏱️", boss: "👾", drill: "✍️", sql: "🗄️" };

const SECTION: Record<Section, { icon: string; name: string; goal: string }> = {
  drill: { icon: "✍️", name: "손으로 더 쓰기", goal: "빈 편집기에서 처음부터. 30분 안에 안 풀리면 힌트를 봐요" },
  sql: { icon: "🗄️", name: "SQL", goal: "시험의 5번째 문제. 하루에 한두 개씩, 문법은 SQL 페이지의 설명을 봐요" },
  exam: { icon: "⏱️", name: "모의고사", goal: "알고리즘 4문제 + SQL 1문제, 120분. 진짜 시험처럼 한 번에 봐요" },
};

/** Similar problems outside, for every step where code is written. */
function outsideLinks(n: PathNode) {
  if (n.kind === "sql") {
    const links = getSqlProblem(n.ref)!.practice;
    const pg = links.filter((l) => l.site === "프로그래머스");
    return pg.length ? pg : links;
  }
  return n.kind === "solve" || n.kind === "practice" || n.kind === "drill" ? programmersFor(n.ref) : [];
}

export default function PathView() {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      <PathHeader title="기초 레벨" back="/dsa" backLabel="알고리즘-수련으로">
        {p && p.missed.length ? (
          <Link href="/dsa/rematch" className="text-sm whitespace-nowrap text-rose-300 hover:text-rose-200" title="복수전: 틀린 문제 다시 풀기" aria-label={`복수전, 틀린 문제 ${p.missed.length}개`}>
            ⚔️<span className="ml-0.5 text-xs tabular-nums">{p.missed.length}</span>
          </Link>
        ) : null}
        <a href="#fav-algo" className="text-sm text-stone-400 hover:text-amber-300" title="즐겨찾기" aria-label="즐겨찾기로 이동">
          ⭐{p && p.favorites.length ? <span className="ml-0.5 text-xs tabular-nums">{p.favorites.filter((f) => f.track === "algo").length}</span> : null}
        </a>
        <Link href="/dsa/cheatsheet" className="text-sm text-stone-400 hover:text-amber-300" title="(DSA for Python) Cheatsheet">
          📄
        </Link>
      </PathHeader>

      {!p ? (
        <div className="flex-1" />
      ) : (
        <div className={LAYOUT_CLASS}>
          <Path progress={p} />
          <Sidebar progress={p} />
        </div>
      )}
    </main>
  );
}

function Path({ progress }: { progress: AlgoProgress }) {
  const states = pathStates(progress);
  const fold = useUnitFolds("algo", defaultOpenUnits(progress));
  const selection = usePathSelection();
  const [preview, setPreview] = useState(false);
  const { shown, next } = shownUnits(progress);

  return (
    <div className="space-y-4">
      <PlanCard progress={progress} />
      {(preview ? PATH : shown).map((unit) => {
        const open = unitOpen(unit.level, progress);
        const done = unit.nodes.filter((n) => isDone(n, progress)).length;
        const nodes: UiNode[] = unit.nodes.map((n) => ({
          key: n.key,
          icon: n.kind === "boss" ? getCampBoss(n.ref)!.icon : ICON[n.kind],
          title: n.title,
          kind: n.world ? (n.kind === "learn" ? "스테이지" : n.kind === "practice" ? "실전 미션" : KIND_LABEL[n.kind]) : `${KIND_LABEL[n.kind]}${n.kind === "solve" || n.kind === "quiz" || n.kind === "sql" ? ` · ${n.ref}` : ""}`,
          href: n.href,
          state: states[n.key],
          xp: n.xp,
          optional: n.kind === "sheet",
          boss: n.kind === "boss",
          links: outsideLinks(n),
        }));
        const week = weekOf(unit.level);
        const main = nodes.filter((_, k) => !unit.nodes[k].section);
        const sections = (["drill", "sql", "exam"] as const).filter((s) => unit.nodes.some((n) => n.section === s));
        const worlds = CAMP_WORLDS.filter((w) => unit.nodes.some((n) => n.world === w.id));
        return (
          <PathUnitSection
            key={unit.name}
            id={`unit-${unit.level + 1}`}
            fold={fold(unit.name)}
            kicker={unit.level < 0 ? unit.difficulty : `${stepLabel(unit.level)}${week ? ` · ${week}주차` : ""} · ${unit.difficulty}`}
            title={unit.name}
            goal={unit.goal}
            open={open}
            done={done}
            total={unit.nodes.length}
            lockedHint={unlockHint(unit.level)}
          >
            {worlds.length ? (
              worlds.map((w) => {
                const inWorld = nodes.filter((_, k) => unit.nodes[k].world === w.id);
                return (
                  <div key={w.id} className="mt-10">
                    <WorldHeader icon={w.icon} name={`${w.id}구역 · ${w.name}`} goal={w.goal} cleared={inWorld.at(-1)!.state === "done"} />
                    <NodeTrail nodes={inWorld} selection={selection} />
                  </div>
                );
              })
            ) : (
              <NodeTrail nodes={main} selection={selection} />
            )}
            {sections.map((s) => {
              const inSection = nodes.filter((_, k) => unit.nodes[k].section === s);
              return (
                <div key={s} className="mt-12">
                  <WorldHeader {...SECTION[s]} cleared={inSection.every((n) => n.state === "done")} clearedLabel="완료" />
                  <NodeTrail nodes={inSection} selection={selection} />
                </div>
              );
            })}
            <DrillLink level={unit.level} open={open} />
          </PathUnitSection>
        );
      })}
      {next ? (
        <section aria-label="다음 단계" className="space-y-3 rounded-2xl border border-dashed border-stone-700 px-4 py-4 text-center">
          <p className="font-semibold text-stone-200">
            🔒 다음은 <span className="tabular-nums">{stepLabel(next.level)}</span> · {next.name}
          </p>
          <p className="text-sm text-stone-400">{unlockHint(next.level)}</p>
          <div className="flex flex-wrap justify-center gap-2 text-sm">
            {next.level === 2 ? (
              <button type="button" onClick={() => setStart(1)} className="rounded-lg border border-amber-700 px-3 py-1.5 font-medium text-amber-200 hover:bg-amber-950">
                파이썬은 익숙해요, 2단계부터 풀기
              </button>
            ) : null}
            <button type="button" aria-expanded={preview} onClick={() => setPreview(!preview)} className="rounded-lg px-3 py-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200">
              {preview ? "잠긴 단계 숨기기" : "잠긴 단계 미리 보기"}
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

const unlockHint = (level: number) => (level === 2 ? "1단계의 네 구역이 한 단계만 남으면 열려요. 보스를 잡으면 그 구역은 끝난 것으로 쳐요." : "바로 앞 단계의 코테 문제가 하나만 남으면 열려요.");

function WorldHeader({ icon, name, goal, cleared, clearedLabel = "정복" }: { icon: string; name: string; goal: string; cleared: boolean; clearedLabel?: string }) {
  return (
    <div className="mx-auto flex max-w-lg items-center gap-3">
      <span className="text-4xl" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-stone-100">
          {name}
          {cleared ? <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">{clearedLabel}</span> : null}
        </h3>
        <p className="text-sm leading-6 text-stone-400">{goal}</p>
      </div>
    </div>
  );
}

/** The other extra problems of a level (단계별 추가 문제); never gates the path. */
function DrillLink({ level, open }: { level: number; open: boolean }) {
  const n = drillsOfLevel(level).length;
  if (!n) return null;
  return (
    <div className="mt-8 flex justify-center">
      <Link
        href={`/dsa/drill#lv-${level}`}
        className={`rounded-full border px-4 py-2 text-sm ${
          open ? "border-stone-700 bg-stone-900/70 text-stone-300 hover:border-amber-600 hover:text-amber-200" : "border-stone-800 text-stone-600 hover:text-stone-400"
        }`}
      >
        📚 {stepLabel(level)} 추가 문제 <span className="tabular-nums">{n}</span>개 <span className="text-stone-500">(선택)</span>
      </Link>
    </div>
  );
}

/** Every step where a program or a query is written by hand. */
const CODING = PATH.flatMap((u) => u.nodes).filter((n) => ["solve", "practice", "drill", "sql"].includes(n.kind));

function Sidebar({ progress }: { progress: AlgoProgress }) {
  return (
    <aside className={SIDEBAR_CLASS}>
      <RankCard xp={progress.xp} />
      {progress.missed.length ? (
        <Link href="/dsa/rematch" className="block rounded-2xl border border-rose-800/70 bg-rose-950/30 p-4 hover:border-rose-500">
          <span className="block font-semibold text-rose-200">
            ⚔️ 복수전 <span className="tabular-nums">{progress.missed.length}</span>문제
          </span>
          <span className="text-sm text-stone-400">틀렸던 문제를 한 번에 맞혀 지워요</span>
        </Link>
      ) : null}
      <FavoritesPanel track="algo" progress={progress} className="scroll-mt-20" />
      <QuestCard progress={progress} />
      <StatCard
        rows={[
          { label: "총 XP", value: `${progress.xp}`, accent: true },
          { label: "코테 문제", value: `${PATH_PROBLEMS.filter((x) => progress.solved.includes(x.id)).length} / ${PATH_PROBLEMS.length}` },
          { label: "직접 쓴 코드 (전체)", value: `${CODING.filter((n) => isDone(n, progress)).length} / ${CODING.length}` },
        ]}
      />
      <BadgeCard progress={progress} />
      <p className="text-xs leading-5 text-stone-600">
        SW마에스트로 코딩테스트 대비용으로 직접 만든 연습 문제예요. 공식 자료가 아니에요. 파이썬은 브라우저 안에서 실행되고 코드는 서버로 가지 않아요.
      </p>
    </aside>
  );
}
