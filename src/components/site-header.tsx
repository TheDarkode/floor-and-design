import Link from "next/link";

const nav = [
  { href: "/catalogue", label: "Catalogue" },
  { href: "/devis", label: "Devis" },
  { href: "/blog", label: "Journal" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="font-serif text-lg font-semibold tracking-tight">
          Floor <span className="text-clay">and</span> Design
        </Link>
        <nav
          aria-label="Navigation principale"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-ink/70 transition-colors hover:text-clay"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
