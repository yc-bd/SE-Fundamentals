import type { Metadata } from "next";
import ProfileView from "@/components/profile/ProfileView";

export const metadata: Metadata = { title: "내 기록 — Classic Game Gym" };

export default function ProfilePage() {
  return <ProfileView />;
}
