import type { Metadata } from "next";
import { ComingSoon } from "@/components/app-shell/ComingSoon";

export const metadata: Metadata = { title: "Explore · VIT Carpool" };

export default function ExplorePage() {
  return <ComingSoon title="Explore" />;
}
