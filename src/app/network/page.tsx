import type { Metadata } from "next";
import TrackGame from "@/components/learning/TrackGame";
import { networkTrack } from "@/games/learning/network";

export const metadata: Metadata = {
  title: "네트워크 기본 — SE Fundamentals",
  description: networkTrack.description,
};

export default function NetworkPage() {
  return <TrackGame track={networkTrack} />;
}
