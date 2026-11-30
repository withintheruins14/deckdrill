"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/studio", label: "Studio" },
  { href: "/voice", label: "Your voice" },
  { href: "/demo", label: "Demo" },
  { href: "/download", label: "Download" },
];

export default function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="order-last -mb-2.5 flex w-full gap-5 whitespace-nowrap text-sm sm:order-none sm:mb-0 sm:w-auto sm:self-stretch">
      {nav.map((n) => {
        const on = pathname === n.href;
        return (
          <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
            className={`flex items-center border-b-2 py-1.5 sm:py-0 ${on ? "border-pine font-semibold text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
