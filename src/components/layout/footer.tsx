import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/80">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-md border border-white/10 bg-white/5 text-cyan-200">
            <Gamepad2 aria-hidden className="size-5" />
          </span>
          <p>Local scores, saves, and settings stay in this browser.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/#games"
            className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            Games
          </Link>
          <Link
            href="/how-to-play"
            className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            How to Play
          </Link>
          <Link
            href="/settings"
            className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}
