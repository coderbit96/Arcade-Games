import type { ReactNode } from "react";

type ArcadeBackgroundProps = {
  children: ReactNode;
};

export function ArcadeBackground({ children }: ArcadeBackgroundProps) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-slate-950 text-slate-100">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:44px_44px]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -left-24 top-24 size-80 rounded-full bg-cyan-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-0 right-0 size-96 rounded-full bg-fuchsia-500/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0)_0%,rgba(2,6,23,0.8)_70%)]"
      />
      <div className="relative z-10 flex min-h-dvh flex-col">{children}</div>
    </div>
  );
}
