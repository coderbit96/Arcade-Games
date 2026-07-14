import { cn } from "@/lib/class-names";
import type { GameSlug } from "@/types/games";

type GamePreviewProps = {
  slug: GameSlug;
  className?: string;
};

export function GamePreview({ slug, className }: GamePreviewProps) {
  if (slug === "snake") {
    return (
      <div
        className={cn(
          "relative min-h-40 overflow-hidden rounded-md border border-emerald-300/20 bg-slate-950",
          className,
        )}
        aria-hidden
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(52,211,153,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(52,211,153,0.12)_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute left-8 top-16 h-4 w-28 rounded-full bg-emerald-300 shadow-[0_0_24px_rgba(110,231,183,0.7)]" />
        <div className="absolute left-28 top-16 h-20 w-4 rounded-full bg-emerald-300 shadow-[0_0_24px_rgba(110,231,183,0.7)]" />
        <div className="absolute left-28 top-32 h-4 w-24 rounded-full bg-emerald-300 shadow-[0_0_24px_rgba(110,231,183,0.7)]" />
        <div className="absolute right-12 top-10 size-4 rounded bg-rose-300 shadow-[0_0_18px_rgba(253,164,175,0.7)]" />
      </div>
    );
  }

  if (slug === "tic-tac-toe") {
    return (
      <div
        className={cn(
          "grid min-h-40 place-items-center rounded-md border border-sky-300/20 bg-slate-950 p-5",
          className,
        )}
        aria-hidden
      >
        <div className="grid aspect-square w-32 grid-cols-3 gap-2">
          {["X", "", "O", "", "X", "", "O", "", "X"].map((mark, index) => (
            <div
              key={`${mark}-${index}`}
              className="grid place-items-center rounded border border-sky-300/25 bg-sky-300/5 text-2xl font-black text-cyan-100"
            >
              {mark}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid min-h-40 place-items-center overflow-hidden rounded-md border border-amber-300/20 bg-slate-950 p-5",
        className,
      )}
      aria-hidden
    >
      <div className="relative grid aspect-square w-32 grid-cols-2 gap-2 rounded-lg border border-white/10 bg-white/5 p-2">
        <div className="rounded-md bg-rose-400/80" />
        <div className="rounded-md bg-emerald-300/80" />
        <div className="rounded-md bg-sky-300/80" />
        <div className="rounded-md bg-amber-300/80" />
        <div className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-slate-950 text-sm font-black text-white shadow-lg">
          6
        </div>
      </div>
    </div>
  );
}
