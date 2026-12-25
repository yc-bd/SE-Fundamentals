import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProblemView from "@/components/algo/ProblemView";
import { PROBLEMS, getProblem } from "@/games/algo/levels";

type Params = PageProps<"/dsa/[id]">["params"];

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/[id]">): Promise<Metadata> {
  const p = getProblem((await params).id);
  return { title: p ? `${p.id} ${p.title} — 알고리즘-수련` : "알고리즘-수련" };
}

export default function ProblemPage({ params }: PageProps<"/dsa/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Problem params={params} />
    </Suspense>
  );
}

async function Problem({ params }: { params: Params }) {
  const p = getProblem((await params).id);
  if (!p) notFound();
  return <ProblemView id={p.id} />;
}
