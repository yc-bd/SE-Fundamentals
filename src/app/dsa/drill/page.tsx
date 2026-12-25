import type { Metadata } from "next";
import MockBankView from "@/components/exam/MockBankView";

export const metadata: Metadata = { title: "단계별 추가 문제 — 알고리즘-수련" };

export default function AlgoDrillBankPage() {
  return <MockBankView track="drill" />;
}
