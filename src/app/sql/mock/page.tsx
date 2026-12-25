import type { Metadata } from "next";
import MockBankView from "@/components/exam/MockBankView";

export const metadata: Metadata = { title: "랜덤 모의고사 문제 — SQL 수련" };

export default function SqlMockBankPage() {
  return <MockBankView track="sql" />;
}
