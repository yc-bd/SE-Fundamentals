import type { Metadata } from "next";
import PathView from "@/components/algo/PathView";

export const metadata: Metadata = {
  title: "기초 레벨 — 알고리즘-수련",
  description: "코딩테스트용 파이썬 문법부터 비트마스크 DP까지, 짧은 퀴즈와 브라우저 채점으로.",
};

export default function AlgoLevelsPage() {
  return <PathView />;
}
