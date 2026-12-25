import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MockProblemView from "@/components/exam/MockProblemView";
import { MOCK_PROBLEMS, getMockProblem } from "@/games/algo/mockProblems";

type Params = PageProps<"/dsa/mock/[id]">["params"];

export function generateStaticParams() {
  return MOCK_PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/mock/[id]">): Promise<Metadata> {
  const p = getMockProblem((await params).id);
  return { title: p ? `${p.title} — 랜덤 모의고사 문제 · 알고리즘-수련` : "알고리즘-수련" };
}

export default function MockProblemPage({ params }: PageProps<"/dsa/mock/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <MockProblem params={params} />
    </Suspense>
  );
}

async function MockProblem({ params }: { params: Params }) {
  const p = getMockProblem((await params).id);
  if (!p) notFound();
  return <MockProblemView id={p.id} />;
}
