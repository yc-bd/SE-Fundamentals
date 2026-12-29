import type { Metadata } from "next";
import DifficultyListView from "@/components/algo/DifficultyListView";

export const metadata: Metadata = { title: "난이도순 전체 문제 — 알고리즘-수련" };

export default function ProblemsByDifficultyPage() {
  return <DifficultyListView />;
}
