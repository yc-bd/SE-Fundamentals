import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ExamView from "@/components/exam/ExamView";
import { examsOf, getExam } from "@/games/exam/exams";

type Params = PageProps<"/dsa/exam/[id]">["params"];

export function generateStaticParams() {
  return examsOf("algo").map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/exam/[id]">): Promise<Metadata> {
  const e = getExam((await params).id);
  return { title: e ? `${e.title} — 모의고사 · 알고리즘-수련` : "알고리즘-수련" };
}

export default function ExamPage({ params }: PageProps<"/dsa/exam/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Exam params={params} />
    </Suspense>
  );
}

async function Exam({ params }: { params: Params }) {
  const e = getExam((await params).id);
  if (!e || e.track !== "algo") notFound();
  return <ExamView examId={e.id} />;
}
