import type { Metadata } from "next";
import TrainHome from "@/components/algo/train/TrainHome";

export const metadata: Metadata = {
  title: "DSA 수련 — SE Fundamentals",
  description: "SW마에스트로 코딩테스트 대비: 0장 파이썬 손 풀기 던전부터 1~11장 핵심 로드맵, 한 줄 코드 해설, 7일 뒤 재풀이까지.",
};

export default function AlgoPage() {
  return <TrainHome />;
}
