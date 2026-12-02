import type { Metadata } from "next";
import Link from "next/link";
import { HowItWorks } from "@/components/travel-intention/HowItWorks";
import { TravelIntentionForm } from "@/components/travel-intention/TravelIntentionForm";
import { InfoCallout } from "@/components/ui/InfoCallout";

export const metadata: Metadata = { title: "Create travel intention · VIT Carpool" };

export default function NewTravelIntentionPage() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-body-sm text-content-secondary">
          <li>
            <Link
              href="/travel-intentions"
              className="rounded-vit-sm underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
            >
              My Travel Plans
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Create travel intention</li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-2">
        <h1 className="text-h1 text-content-brand">Create travel intention</h1>
        <p className="max-w-2xl text-body text-content-secondary">
          Tell us where and when you plan to travel. We&apos;ll use your plan to help you find students heading the same
          way.
        </p>
      </header>

      <InfoCallout title="Creating a travel intention does not book transport" className="mt-6">
        It helps you discover students with compatible travel plans. Nothing is reserved or booked for you.
      </InfoCallout>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <TravelIntentionForm />
        <HowItWorks />
      </div>
    </main>
  );
}
