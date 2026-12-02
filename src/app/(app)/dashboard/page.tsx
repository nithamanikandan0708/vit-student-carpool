import type { Metadata } from "next";
import { ComingSoon } from "@/components/app-shell/ComingSoon";

export const metadata: Metadata = { title: "Dashboard · VIT Carpool" };

export default function DashboardPage() {
  return <ComingSoon title="Dashboard" />;
}
