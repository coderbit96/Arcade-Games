import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-5 py-12">
      <section className="w-full max-w-md rounded-lg border border-white/10 bg-white/[0.04] p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-lg border border-cyan-300/40 bg-cyan-300/10 text-cyan-200">
          <Gamepad2 aria-hidden className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-black text-white">
          Game not found
        </h1>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-md bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          Arcade
        </Link>
      </section>
    </main>
  );
}
