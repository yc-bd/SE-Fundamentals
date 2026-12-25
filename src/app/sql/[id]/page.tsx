import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SqlProblemView from "@/components/sql/SqlProblemView";
import { SQL_PROBLEMS, getSqlProblem } from "@/games/sql/levels";

type Params = PageProps<"/sql/[id]">["params"];

export function generateStaticParams() {
  return SQL_PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/sql/[id]">): Promise<Metadata> {
  const p = getSqlProblem((await params).id);
  return { title: p ? `SQL ${p.id} ${p.title} — SQL 수련` : "SQL 수련" };
}

export default function SqlProblemPage({ params }: PageProps<"/sql/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Problem params={params} />
    </Suspense>
  );
}

async function Problem({ params }: { params: Params }) {
  const p = getSqlProblem((await params).id);
  if (!p) notFound();
  return <SqlProblemView id={p.id} />;
}
