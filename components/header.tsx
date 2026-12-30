"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setTheme, useIsDark } from "@/lib/use-theme";

const pages = [
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();
  const dark = useIsDark();
  return (
    <header className="site-header">
      <Link href="/" className="mark" aria-label="HP, Harshil Patel, home">
        HP
      </Link>
      <nav aria-label="Main">
        {pages.map((p) => (
          <Link key={p.href} href={p.href} aria-current={path.startsWith(p.href) ? "page" : undefined}>
            {p.label}
          </Link>
        ))}
      </nav>
      <button type="button" className="theme" aria-pressed={dark} aria-label="Dark mode" onClick={() => setTheme(dark ? "light" : "dark")}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
