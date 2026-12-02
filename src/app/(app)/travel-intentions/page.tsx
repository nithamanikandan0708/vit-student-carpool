import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/app-shell/ComingSoon";
import { buttonStyles } from "@/components/ui/Button";

export const metadata: Metadata = { title: "My Travel Plans · VIT Carpool" };

export default function TravelPlansPage() {
  return (
    <ComingSoon title="My Travel Plans">
      <Link href="/travel-intentions/new" className={buttonStyles("primary", "mt-2 w-fit")}>
        Create travel intention
      </Link>
    </ComingSoon>
  );
}
