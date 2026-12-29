import type { Metadata } from "next";
import AlgoCheatsheetView from "@/components/algo/AlgoCheatsheetView";
import { CHEATSHEET_TITLE } from "@/games/algo/syntax";

export const metadata: Metadata = {
  title: `${CHEATSHEET_TITLE} — 알고리즘-수련`,
  description: "외우지 않고 이해하는 코딩테스트 정리. 문제 속 단서로 도구를 고르고, 비유와 손으로 따라가기, 줄마다 설명이 달린 solution 함수로 해시 · 스택 · 이분 탐색 · BFS · DP를 익혀요.",
};

export default function AlgoCheatsheetPage() {
  return <AlgoCheatsheetView />;
}
