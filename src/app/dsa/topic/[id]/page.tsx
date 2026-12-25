import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import TrainView from "@/components/algo/train/TrainView";
import { TOPICS, getTopic } from "@/games/algo/data/curriculum";

type Params = PageProps<"/dsa/topic/[id]">["params"];

export function generateStaticParams() {
  return TOPICS.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/dsa/topic/[id]">): Promise<Metadata> {
  const t = getTopic((await params).id);
  return { title: t ? `${t.ko} — 알고리즘-수련` : "알고리즘-수련" };
}

export default function TopicPage({ params }: PageProps<"/dsa/topic/[id]">) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <TopicContent params={params} />
    </Suspense>
  );
}

async function TopicContent({ params }: { params: Params }) {
  const t = getTopic((await params).id);
  if (!t) notFound();
  return <TrainView topicId={t.id} />;
}
