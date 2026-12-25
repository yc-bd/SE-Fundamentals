import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ExamView from "@/components/exam/ExamView";
import { examsOf, getExam } from "@/games/exam/exams";

type Params = PageProps<"/sql/exam/[id]">["params"];

export function generateStaticParams() {
  return examsOf("sql").map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/sql/exam/[id]">): Promise<Metadata> {
  const e = getExam((await params).id);
  return { title: e ? `${e.title} — 모의고사 · SQL 수련` : "SQL 수련" };
}

export default function ExamPage({ params }: PageProps<"/sql/exam/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Exam params={params} />
    </Suspense>
  );
}

async function Exam({ params }: { params: Params }) {
  const e = getExam((await params).id);
  if (!e || e.track !== "sql") notFound();
  return <ExamView examId={e.id} />;
}
