import type { Metadata } from "next";
import AlgoCheatsheetView from "@/components/algo/AlgoCheatsheetView";
import { CHEATSHEET_TITLE } from "@/games/algo/syntax";

export const metadata: Metadata = {
  title: `${CHEATSHEET_TITLE} — 알고리즘-수련`,
  description: "문제의 단서로 도구 고르기, 조용히 틀리는 파이썬 함정, 해시 · 정렬 · 스택 · 힙, 격자 · 백트래킹 · BFS, 누적 합 · 이분 탐색 · 그리디 · DP를 한 줄씩 실행하며 정리.",
};

export default function AlgoCheatsheetPage() {
  return <AlgoCheatsheetView />;
}
