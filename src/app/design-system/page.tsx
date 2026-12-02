import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { DashboardIcon, ExploreIcon, PlansIcon, ProfileIcon } from "@/components/ui/icons";
import { NavigationItem } from "@/components/ui/NavigationItem";
import { SearchField } from "@/components/ui/SearchField";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TextInput } from "@/components/ui/TextInput";

export const metadata: Metadata = {
  title: "Design system · VIT Carpool",
  robots: { index: false },
};

const scales: Record<string, string[]> = {
  "Navy (primary)": ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"].map((s) => `navy-${s}`),
  "Teal (accent)": ["50", "100", "300", "500", "600", "700", "800"].map((s) => `teal-${s}`),
  "Gray (neutral)": ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"].map((s) => `gray-${s}`),
  Status: ["green-50", "green-700", "amber-50", "amber-700", "red-50", "red-700"],
};

const semantic = [
  "bg-page", "bg-subtle", "bg-muted", "bg-primary", "bg-primary-hover", "bg-primary-subtle", "bg-accent",
  "bg-accent-subtle", "bg-disabled", "border-default", "border-strong", "border-focus", "text-primary",
  "text-secondary", "text-muted", "text-accent",
];

const typeStyles: [string, string, string][] = [
  ["Display", "text-display", "Inter Bold 40/48"],
  ["Heading / H1", "text-h1", "Inter Bold 32/40"],
  ["Heading / H2", "text-h2", "Inter Semi Bold 24/32"],
  ["Heading / H3", "text-h3", "Inter Semi Bold 20/28"],
  ["Body / Large", "text-body-lg", "Inter Regular 18/28"],
  ["Body / Medium", "text-body", "Inter Regular 16/24"],
  ["Body / Small", "text-body-sm", "Inter Regular 14/20"],
  ["Label / Large", "text-label-lg", "Inter Semi Bold 16/24"],
  ["Label / Medium", "text-label", "Inter Semi Bold 14/20"],
  ["Label / Small", "text-label-sm", "Inter Medium 12/16"],
  ["Caption", "text-caption", "Inter Regular 12/16"],
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <h2 id={id} className="text-h2 border-b border-line-default pb-3 text-content-primary">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Swatch({ cssVar, label }: { cssVar: string; label: string }) {
  return (
    <li className="flex w-24 flex-col gap-1">
      <span
        className="h-14 rounded-vit-md border border-line-default"
        style={{ backgroundColor: `var(${cssVar})` }}
      />
      <span className="text-label-sm text-content-primary break-words">{label}</span>
    </li>
  );
}

/** Internal preview: available in development and test only; production responds 404. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-10 sm:px-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-h1 sm:text-display text-content-brand">VIT Carpool design system</h1>
        <p className="text-body text-content-secondary max-w-3xl">
          Tokens and components implemented from the Figma Design System. Values are provisional: they were
          transcribed from previously reported tokens and have not been freshly verified against the live
          Figma file.
        </p>
      </header>

      <Section id="colors" title="Color">
        {Object.entries(scales).map(([group, names]) => (
          <div key={group} className="flex flex-col gap-3">
            <h3 className="text-label-lg text-content-primary">{group}</h3>
            <ul className="flex flex-wrap gap-4">
              {names.map((n) => (
                <Swatch key={n} cssVar={`--color-vit-${n}`} label={n} />
              ))}
            </ul>
          </div>
        ))}
        <div className="flex flex-col gap-3">
          <h3 className="text-label-lg text-content-primary">Semantic</h3>
          <ul className="flex flex-wrap gap-4">
            {semantic.map((n) => (
              <Swatch key={n} cssVar={`--color-${n}`} label={n} />
            ))}
          </ul>
        </div>
      </Section>

      <Section id="typography" title="Typography (Inter)">
        <ul className="flex flex-col gap-4">
          {typeStyles.map(([name, cls, spec]) => (
            <li key={name} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
              <div className="w-48 shrink-0">
                <p className="text-label text-content-primary">{name}</p>
                <p className="text-caption text-content-muted">{spec}</p>
              </div>
              <p className={`${cls} text-content-primary`}>Share a ride across campus and beyond</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="radius-shadow" title="Radius and elevation">
        <ul className="flex flex-wrap gap-6">
          {(["sm", "md", "lg", "xl", "full"] as const).map((r) => (
            <li key={r} className="flex flex-col items-center gap-2">
              <span
                className="size-20 border border-line-primary bg-surface-primary-subtle"
                style={{ borderRadius: `var(--radius-vit-${r})` }}
              />
              <span className="text-label-sm text-content-primary">{r}</span>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-6 pt-2">
          {(["card", "raised", "overlay"] as const).map((s) => (
            <li
              key={s}
              className="flex h-24 w-52 items-center justify-center rounded-vit-lg bg-surface-page text-label text-content-primary"
              style={{ boxShadow: `var(--shadow-vit-${s})` }}
            >
              {s}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="buttons" title="Button">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button disabled>Primary disabled</Button>
          <Button variant="secondary" disabled>
            Secondary disabled
          </Button>
        </div>
      </Section>

      <Section id="inputs" title="Text input and search field">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextInput label="Destination" placeholder="e.g. Chennai Central" helperText="City, station or airport" />
          <TextInput label="Travel date" defaultValue="" error="Choose a travel date" />
          <TextInput label="Starting location" defaultValue="VIT Vellore" />
          <TextInput label="Notes (disabled)" placeholder="Unavailable" disabled helperText="Disabled field" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SearchField />
          <SearchField disabled />
        </div>
      </Section>

      <Section id="navigation" title="Navigation item">
        <nav aria-label="Example navigation" className="flex w-full max-w-60 flex-col gap-1">
          <NavigationItem href="#navigation" icon={<DashboardIcon />}>Dashboard</NavigationItem>
          <NavigationItem href="#navigation" icon={<ExploreIcon />}>Explore</NavigationItem>
          <NavigationItem href="#navigation" icon={<PlansIcon />} selected>My Travel Plans</NavigationItem>
          <NavigationItem href="#navigation" icon={<ProfileIcon />}>Profile</NavigationItem>
        </nav>
      </Section>

      <Section id="badges-avatars" title="Status badge and avatar">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="open" />
          <StatusBadge status="few-seats" />
          <StatusBadge status="full" />
          <StatusBadge status="completed" />
        </div>
        <div className="flex items-end gap-4">
          <Avatar name="Sample Student" size="sm" />
          <Avatar name="Sample Student" size="md" />
          <Avatar name="Sample Student" size="lg" />
        </div>
      </Section>
    </main>
  );
}
