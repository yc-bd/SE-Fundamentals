import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MockProblemView from "@/components/exam/MockProblemView";
import { getDrill } from "@/games/algo/bank";
import { DRILL_PROBLEMS } from "@/games/algo/drillProblems";
import { stepLabel } from "@/games/algo/levels";

type Params = PageProps<"/dsa/drill/[id]">["params"];

export function generateStaticParams() {
  return DRILL_PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/drill/[id]">): Promise<Metadata> {
  const p = getDrill((await params).id);
  return { title: p ? `${p.title} — ${stepLabel(p.level)} 추가 문제 · 알고리즘-수련` : "알고리즘-수련" };
}

export default function DrillProblemPage({ params }: PageProps<"/dsa/drill/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <DrillProblem params={params} />
    </Suspense>
  );
}

async function DrillProblem({ params }: { params: Params }) {
  const p = getDrill((await params).id);
  if (!p) notFound();
  return <MockProblemView id={p.id} />;
}
