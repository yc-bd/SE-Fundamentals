import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SqlProblemView from "@/components/sql/SqlProblemView";
import { SQL_MOCK_PROBLEMS, getSqlMockProblem } from "@/games/sql/mockProblems";

type Params = PageProps<"/sql/mock/[id]">["params"];

export function generateStaticParams() {
  return SQL_MOCK_PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/sql/mock/[id]">): Promise<Metadata> {
  const p = getSqlMockProblem((await params).id);
  return { title: p ? `${p.title} — 랜덤 모의고사 문제 · SQL 수련` : "SQL 수련" };
}

export default function SqlMockProblemPage({ params }: PageProps<"/sql/mock/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <SqlMockProblem params={params} />
    </Suspense>
  );
}

async function SqlMockProblem({ params }: { params: Params }) {
  const p = getSqlMockProblem((await params).id);
  if (!p) notFound();
  return <SqlProblemView id={p.id} mock />;
}
