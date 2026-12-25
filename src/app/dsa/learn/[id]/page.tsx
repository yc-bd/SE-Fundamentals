import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import LessonQuiz from "@/components/algo/LessonQuiz";
import { QUIZ_IDS } from "@/games/algo/path";
import { quizTitle } from "@/games/algo/quiz";

type Params = PageProps<"/dsa/learn/[id]">["params"];

export function generateStaticParams() {
  return QUIZ_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/learn/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: QUIZ_IDS.includes(id) ? `${id} ${quizTitle(id)} 퀴즈 — 알고리즘-수련` : "알고리즘-수련" };
}

export default function LearnPage({ params }: PageProps<"/dsa/learn/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Learn params={params} />
    </Suspense>
  );
}

async function Learn({ params }: { params: Params }) {
  const { id } = await params;
  if (!QUIZ_IDS.includes(id)) notFound();
  return <LessonQuiz id={id} />;
}
