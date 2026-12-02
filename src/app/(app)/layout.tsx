import Link from "next/link";
import type { ReactNode } from "react";
import { AppNav } from "@/components/app-shell/AppNav";
import { LogoMark } from "@/components/ui/icons";

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 rounded-vit-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
    >
      <LogoMark className="size-9" />
      <span className="text-h3 text-content-brand">VIT Carpool</span>
    </Link>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-subtle lg:flex-row">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-vit-md bg-surface-primary px-4 py-2 text-label text-content-on-primary focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:gap-8 lg:border-r lg:border-line-default lg:bg-surface-page lg:p-4">
        <div className="px-2 pt-2">
          <Brand />
        </div>
        <AppNav variant="sidebar" />
        <p className="mt-auto px-2 text-caption text-content-muted">Exclusively for VIT Vellore students.</p>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="flex items-center border-b border-line-default bg-surface-page px-4 py-3 lg:hidden">
          <Brand />
        </header>
        <div className="flex-1 pb-24 lg:pb-0">{children}</div>
      </div>

      {/* Mobile bottom tab bar */}
      <AppNav variant="tabbar" />
    </div>
  );
}
