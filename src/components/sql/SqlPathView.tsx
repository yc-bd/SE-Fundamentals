"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SQL_LEVELS, SQL_PROBLEMS, sqlCoreOf, sqlLevelUnlocked, sqlProblemsOf, sqlSolveXp } from "@/games/sql/levels";
import { SQL_CHEATSHEET_TITLE } from "@/games/sql/cheatsheet";
import { levelIn } from "@/games/sql/content";
import { DIALECT_LABEL } from "@/games/sql/dialect";
import { unfoldedAtFirst } from "@/games/path/units";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo, type AlgoProgress } from "@/lib/algoStorage";
import ExamCards from "@/components/exam/ExamCards";
import FavoritesPanel from "@/components/favorites/FavoritesPanel";
import DialectToggle, { useSqlDialect } from "./DialectToggle";
import { LAYOUT_CLASS, NodeTrail, PathHeader, QuestCard, SIDEBAR_CLASS, StatCard, PathUnitSection, usePathSelection, useUnitFolds, type UiNode } from "@/components/path/PathUI";
import StudyPlanCard from "@/components/path/StudyPlanCard";

export default function SqlPathView() {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);

  return (
    <main className="flex w-full flex-1 flex-col pb-10">
      <PathHeader title="SQL 수련">
        <a href="#fav-sql" className="text-sm text-stone-400 hover:text-amber-300" title="즐겨찾기" aria-label="즐겨찾기로 이동">
          ⭐{p && p.favorites.length ? <span className="ml-0.5 text-xs tabular-nums">{p.favorites.filter((f) => f.track === "sql").length}</span> : null}
        </a>
        <Link href="/sql/cheatsheet" className="text-sm text-stone-400 hover:text-amber-300" title={SQL_CHEATSHEET_TITLE}>
          📘
        </Link>
      </PathHeader>

      {!p ? (
        <div className="flex-1" />
      ) : (
        <>
          <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-10">
            <DialectToggle note />
          </div>
          <div className={LAYOUT_CLASS}>
            <Path progress={p} />
            <Sidebar progress={p} />
          </div>
        </>
      )}
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:px-10">
        <ExamCards track="sql" progress={p ?? null} />
        <Link href="/rehearsal" className="rounded-xl border border-amber-700 px-4 py-3 text-amber-200 hover:bg-amber-950">2차 대비 혼합 보스전 · 120분 도전 →</Link>
      </div>
    </main>
  );
}

function Path({ progress }: { progress: AlgoProgress }) {
  const solved = progress.sqlSolved;
  const next = SQL_PROBLEMS.find((q) => !solved.includes(q.id) && sqlLevelUnlocked(q.level, solved));
  const dialect = useSqlDialect();
  const selection = usePathSelection();
  const fold = useUnitFolds(
    "sql",
    unfoldedAtFirst(SQL_LEVELS.map((lv) => ({ name: lv.title, left: sqlCoreOf(lv.level).filter((q) => !solved.includes(q.id)).length }))),
  );

  return (
    <div className="space-y-4">
      <StudyPlanCard track="sql" />
      <PathUnitSection
        id="unit-sheet"
        fold={fold("sheet")}
        kicker="시작 전 · 참고"
        title={SQL_CHEATSHEET_TITLE}
        goal={`작성 순서 vs 실행 순서, 레벨별 문법과 팁, ${DIALECT_LABEL[dialect]} 함수 사전 (건너뛰어도 돼요)`}
        open
        done={0}
        total={0}
      >
        <NodeTrail
          nodes={[{ key: "sheet", icon: "📘", title: SQL_CHEATSHEET_TITLE, kind: "Cheatsheet · 언제든 다시 보기", href: "/sql/cheatsheet", state: "open", optional: true }]}
          selection={selection}
        />
      </PathUnitSection>
      {SQL_LEVELS.map((lv) => {
        const open = sqlLevelUnlocked(lv.level, solved);
        const probs = sqlProblemsOf(lv.level);
        const nodes: UiNode[] = probs.map((q, i) => ({
          key: q.id,
          icon: q.exam ? "🏆" : q.extra ? "➕" : i === 0 ? "📘" : "⌨️",
          title: q.title,
          kind: `${q.exam ? "코테형 문제" : q.extra ? "보충 문제" : i === 0 ? "개념 + 문제" : "문제"} · ${q.id}`,
          href: `/sql/${q.id}`,
          state: solved.includes(q.id) ? "done" : !open ? "locked" : next?.id === q.id ? "current" : "open",
          xp: sqlSolveXp(lv.level),
          optional: q.extra,
        }));
        return (
          <PathUnitSection
            key={lv.level}
            id={`unit-${lv.level}`}
            fold={fold(lv.title)}
            kicker={`레벨 ${lv.level}`}
            title={lv.title}
            goal={levelIn(lv, dialect).goal}
            open={open}
            done={probs.filter((q) => solved.includes(q.id)).length}
            total={probs.length}
            lockedHint={`레벨 ${lv.level - 1}의 문제가 하나만 남으면 열려요. (보충 문제는 안 풀어도 돼요)`}
          >
            <NodeTrail nodes={nodes} selection={selection} />
          </PathUnitSection>
        );
      })}
    </div>
  );
}

function Sidebar({ progress }: { progress: AlgoProgress }) {
  const done = SQL_PROBLEMS.filter((q) => progress.sqlSolved.includes(q.id)).length;
  const dialect = useSqlDialect();
  return (
    <aside className={SIDEBAR_CLASS}>
      <FavoritesPanel track="sql" progress={progress} className="scroll-mt-20" />
      <QuestCard progress={progress} />
      <StatCard
        rows={[
          { label: "총 XP", value: `${progress.xp}`, accent: true },
          { label: "해결한 SQL 문제", value: `${done} / ${SQL_PROBLEMS.length}` },
        ]}
      />
      <p className="text-xs leading-5 text-stone-600">
        SW마에스트로 코딩테스트 대비용으로 직접 만든 연습 문제예요. 공식 자료가 아니에요. 쿼리는 브라우저 안에서 도는{" "}
        {dialect === "postgres" ? "PostgreSQL(PGlite)" : "MariaDB(MySQL 호환 데이터베이스)"}로 실행돼요.
      </p>
    </aside>
  );
}
