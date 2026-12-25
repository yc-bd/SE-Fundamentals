import type { Metadata } from "next";
import RematchView from "@/components/algo/RematchView";

export const metadata: Metadata = { title: "복수전 — 알고리즘-수련" };

export default function RematchPage() {
  return <RematchView />;
}
