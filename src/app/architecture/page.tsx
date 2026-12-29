import type { Metadata } from "next";
import TrackGame from "@/components/learning/TrackGame";
import { architectureTrack } from "@/games/learning/architecture";

export const metadata: Metadata = {
  title: "시스템 아키텍처 기본 — SE Fundamentals",
  description: architectureTrack.description,
};

export default function ArchitecturePage() {
  return <TrackGame track={architectureTrack} />;
}
