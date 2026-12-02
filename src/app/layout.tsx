import type { Metadata } from "next";
// Inter is bundled locally (no build-time or runtime font download).
import "@fontsource-variable/inter/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "VIT Carpool",
  description: "Find compatible travel companions among VIT Vellore students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
