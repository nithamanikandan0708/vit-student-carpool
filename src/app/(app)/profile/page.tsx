import type { Metadata } from "next";
import { ComingSoon } from "@/components/app-shell/ComingSoon";

export const metadata: Metadata = { title: "Profile · VIT Carpool" };

export default function ProfilePage() {
  return <ComingSoon title="Profile" />;
}
