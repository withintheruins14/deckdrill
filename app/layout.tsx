import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import SettingsButton from "@/components/SettingsButton";
import SiteNav from "@/components/SiteNav";
import { SITE_NAME, SITE_URL } from "@/lib/catalog";
import { DESCRIPTION, KEYWORDS } from "@/lib/seo";
import "./globals.css";

const TITLE = "deckdrill — your Anki deck as MP3 drills, in your own voice";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · deckdrill" },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  category: "education",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: "/", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7ece4" },
    { media: "(prefers-color-scheme: dark)", color: "#141a1a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:m-3 focus:rounded focus:bg-panel focus:px-3 focus:py-2">
          Skip to content
        </a>
        <header className="border-b border-rule">
          <div className="mx-auto flex min-h-14 max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 sm:flex-nowrap sm:px-6 sm:py-0">
            <Link href="/" className="text-lg font-bold tracking-tight">
              deckdrill
            </Link>
            {/* On phones the links get their own row under the logo and Keys button. */}
            <SiteNav />
            <div className="ml-auto">
              <SettingsButton />
            </div>
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-rule text-sm text-slate">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-5 sm:px-6">
            <span>Your keys stay in your browser. The relay forwards each request and keeps nothing.</span>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/download" className="hover:text-ink">Desktop app</Link>
              <Link href="/llms.txt" className="hover:text-ink">llms.txt</Link>
              <a href="/api/mcp" className="hover:text-ink">MCP server</a>
              <Link href="/legal" className="hover:text-ink">Terms &amp; licenses</Link>
              <Link href="/#contact" className="hover:text-ink">Contact</Link>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
