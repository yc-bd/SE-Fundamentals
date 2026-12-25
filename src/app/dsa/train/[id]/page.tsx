import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import TrainView from "@/components/algo/train/TrainView";
import { TRAIN_PROBLEMS, getTrainProblem } from "@/games/algo/data/curriculum";

type Params = PageProps<"/dsa/train/[id]">["params"];

export function generateStaticParams() {
  return TRAIN_PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/train/[id]">): Promise<Metadata> {
  const p = getTrainProblem((await params).id);
  return { title: p ? `${p.title} — 알고리즘-수련` : "알고리즘-수련" };
}

export default function TrainPage({ params }: PageProps<"/dsa/train/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <TrainContent params={params} />
    </Suspense>
  );
}

async function TrainContent({ params }: { params: Params }) {
  const p = getTrainProblem((await params).id);
  if (!p) notFound();
  return <TrainView topicId={p.topic} problemId={p.id} />;
}
