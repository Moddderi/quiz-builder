import Link from "next/link";
import { useRouter } from "next/router";
import type { ReactNode } from "react";

const links = [
  { href: "/quizzes", label: "Quizzes" },
  { href: "/create", label: "New quiz" },
];

function isActive(pathname: string, href: string) {
  if (href === "/quizzes") {
    return pathname === "/quizzes" || pathname.startsWith("/quizzes/");
  }

  return pathname === href;
}

export function Layout({ children }: { children: ReactNode }) {
  const router = useRouter();

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-10">
        <div className="h-1 bg-blue" />
        <header className="border-b border-line bg-white/85 backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-serif text-xl tracking-tight text-ink"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-blue text-sm font-semibold text-white">
                Q
              </span>
              Quiz Builder
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              {links.map((link) => {
                const active = isActive(router.pathname, link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-full px-3 py-1.5 font-semibold transition-colors duration-200 ${
                      active ? "bg-blue-soft text-blue-dark" : "text-muted hover:text-ink"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>
      </div>
      <main key={router.asPath} className="page-in mx-auto max-w-3xl px-4 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
