import type { Metadata } from "next";
import MockBankView from "@/components/exam/MockBankView";

export const metadata: Metadata = { title: "랜덤 모의고사 문제 — 알고리즘-수련" };

export default function AlgoMockBankPage() {
  return <MockBankView track="algo" />;
}
