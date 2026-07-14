"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { GamePreview } from "@/components/game-card/game-preview";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { GameDefinition } from "@/types/games";

type ArcadeGameCardProps = {
  game: GameDefinition;
};

export function ArcadeGameCard({ game }: ArcadeGameCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.24 }}
      className="h-full"
    >
      <Card className="flex h-full flex-col p-4 transition hover:border-cyan-300/40 hover:shadow-[0_24px_90px_rgba(8,145,178,0.18)]">
        <GamePreview slug={game.slug} />
        <div className="mt-5 flex flex-1 flex-col">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">
              {game.modeSummary}
            </p>
            <h3 className="mt-2 text-2xl font-black text-white">{game.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {game.cardDescription}
            </p>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
              <dt className="text-slate-500">Mode</dt>
              <dd className="mt-1 font-semibold text-slate-100">
                {game.modeSummary}
              </dd>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
              <dt className="text-slate-500">Difficulty</dt>
              <dd className="mt-1 font-semibold text-slate-100">
                {game.difficulty}
              </dd>
            </div>
          </dl>
          <ButtonLink
            href={`/games/${game.slug}`}
            className="mt-5 w-full"
            aria-label={`Play ${game.title}`}
          >
            <Play aria-hidden className="size-4" />
            Play
          </ButtonLink>
        </div>
      </Card>
    </motion.article>
  );
}
