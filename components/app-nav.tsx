"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/onboarding", label: "Plan" },
  { href: "/tutors", label: "Tutors" },
  { href: "/review", label: "Review" },
  { href: "/progress", label: "Progress" }
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
      <div
        className="container"
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <Link href="/tutors" style={{ fontWeight: 700 }}>
          Praktika Web
        </Link>
        <nav style={{ display: "flex", gap: "0.75rem" }}>
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: "0.45rem 0.7rem",
                  borderRadius: 10,
                  background: active ? "rgba(130,107,255,0.3)" : "transparent"
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
