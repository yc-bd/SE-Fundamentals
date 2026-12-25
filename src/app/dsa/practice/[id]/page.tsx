import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PracticeView from "@/components/algo/PracticeView";
import { ALL_PRACTICES, getPractice } from "@/games/algo/chapters";

type Params = PageProps<"/dsa/practice/[id]">["params"];

export function generateStaticParams() {
  return ALL_PRACTICES.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/practice/[id]">): Promise<Metadata> {
  const p = getPractice((await params).id);
  return { title: p ? `${p.title} — 연습 문제 · 알고리즘-수련` : "알고리즘-수련" };
}

export default function PracticePage({ params }: PageProps<"/dsa/practice/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Practice params={params} />
    </Suspense>
  );
}

async function Practice({ params }: { params: Params }) {
  const p = getPractice((await params).id);
  if (!p) notFound();
  return <PracticeView id={p.id} />;
}
