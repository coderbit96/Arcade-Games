import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { MobileMenu } from "@/components/navigation/mobile-menu";
import { navLinks } from "@/components/navigation/nav-links";

export function MainNavigation() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
          aria-label="Arcade Games home"
        >
          <span className="grid size-11 place-items-center rounded-lg border border-cyan-300/40 bg-cyan-300/10 text-cyan-200 shadow-[0_0_28px_rgba(103,232,249,0.25)]">
            <Gamepad2 aria-hidden className="size-6" />
          </span>
          <span>
            <span className="block text-base font-black uppercase tracking-[0.16em] text-white">
              Arcade
            </span>
            <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">
              Games
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => {
              const LinkIcon = link.icon;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                  >
                    <LinkIcon aria-hidden className="size-4 text-cyan-200" />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <MobileMenu />
      </div>
    </header>
  );
}
