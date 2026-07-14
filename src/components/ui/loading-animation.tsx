import { cn } from "@/lib/class-names";

type LoadingAnimationProps = {
  className?: string;
  label?: string;
};

export function LoadingAnimation({
  className,
  label = "Loading arcade",
}: LoadingAnimationProps) {
  return (
    <div
      className={cn("grid place-items-center gap-4 text-center", className)}
      role="status"
      aria-live="polite"
    >
      <div className="relative size-16">
        <span className="absolute inset-0 rounded-lg border border-cyan-300/50 shadow-[0_0_32px_rgba(103,232,249,0.35)]" />
        <span className="absolute inset-2 animate-spin rounded-lg border-2 border-transparent border-t-cyan-300 border-r-fuchsia-300" />
        <span className="absolute inset-6 rounded bg-cyan-300" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-100">
        {label}
      </p>
    </div>
  );
}
