import { LogoMark } from "@/components/ui/icons";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-surface-subtle px-6 py-16">
      <div className="flex w-full max-w-xl flex-col gap-8">
        <div className="flex items-center gap-3">
          <LogoMark className="size-10" />
          <span className="text-h3 text-content-brand">VIT Carpool</span>
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-h1 sm:text-display text-content-brand">
            Share the journey home, or to the airport.
          </h1>
          <p className="text-body-lg text-content-secondary">
            A travel-intent platform built exclusively for VIT Vellore students
            to discover compatible travel companions. We&apos;re still building
            it.
          </p>
        </div>
        <p className="text-body-sm text-content-muted">
          Nothing is bookable yet. This page is a placeholder.
        </p>
      </div>
    </main>
  );
}
