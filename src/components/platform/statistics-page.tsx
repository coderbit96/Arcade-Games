"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Clock3,
  Medal,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/card";
import { games } from "@/data/games";
import { useGameStore } from "@/store/game-store";
import type { GameSlug } from "@/types/games";

const gameLabels: Record<GameSlug, string> = {
  snake: "Snake",
  "tic-tac-toe": "Tic-Tac-Toe",
  ludo: "Ludo",
};

type SummaryCard = {
  label: string;
  value: number;
  icon: LucideIcon;
};

function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function StatisticsPage() {
  const totals = useGameStore((state) => state.totals);
  const snakeHighScore = useGameStore((state) => state.snakeHighScore);
  const ticTacToeStatistics = useGameStore((state) => state.ticTacToeStatistics);
  const ludoStatistics = useGameStore((state) => state.ludoStatistics);
  const recentlyPlayedGame = useGameStore((state) => state.recentlyPlayedGame);
  const savedLudoMatch = useGameStore((state) => state.savedLudoMatch);
  const resetStatistics = useGameStore((state) => state.resetStatistics);

  const ticTacToePlays = ticTacToeStatistics.gamesPlayed;
  const ludoPlays = ludoStatistics.gamesPlayed;
  const snakePlays = Math.max(
    0,
    totals.totalGamesPlayed - ticTacToePlays - ludoPlays,
  );
  const gameCounts = [
    { game: "snake" as const, plays: snakePlays },
    { game: "tic-tac-toe" as const, plays: ticTacToePlays },
    { game: "ludo" as const, plays: ludoPlays },
  ];
  const mostPlayed = gameCounts.reduce((best, item) =>
    item.plays > best.plays ? item : best,
  );
  const winPercentage =
    totals.totalGamesPlayed > 0
      ? (totals.totalWins / totals.totalGamesPlayed) * 100
      : 0;
  const recentGame =
    recentlyPlayedGame ??
    (savedLudoMatch ? "ludo" : null);
  const summaryCards: SummaryCard[] = [
    {
      label: "Total games",
      value: totals.totalGamesPlayed,
      icon: BarChart3,
    },
    { label: "Wins", value: totals.totalWins, icon: Trophy },
    { label: "Losses", value: totals.totalLosses, icon: Target },
    { label: "Draws", value: totals.totalDraws, icon: Medal },
  ];

  function handleResetStatistics() {
    if (window.confirm("Reset all saved statistics and high scores?")) {
      resetStatistics();
    }
  }

  return (
    <main className="flex-1">
      <PageContainer className="grid gap-8 py-8 md:py-12">
        <SectionHeading
          eyebrow="Statistics"
          title="Your local arcade record"
          description="These numbers are stored in this browser only and can be reset any time."
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map(({ label, value, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: index * 0.03 }}
            >
              <SectionCard>
                <Icon aria-hidden className="size-6 text-cyan-200" />
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  {label}
                </p>
                <p className="mt-2 text-4xl font-black text-white">{value}</p>
              </SectionCard>
            </motion.div>
          ))}
        </div>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionCard>
            <h2 className="text-2xl font-black text-white">Game Breakdown</h2>
            <div className="mt-5 grid gap-3">
              {gameCounts.map((item) => {
                const game = games.find((candidate) => candidate.slug === item.game);
                const percentage =
                  totals.totalGamesPlayed > 0
                    ? (item.plays / totals.totalGamesPlayed) * 100
                    : 0;

                return (
                  <div key={item.game} className="rounded-md border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-black text-white">
                          {game?.title ?? gameLabels[item.game]}
                        </p>
                        <p className="text-sm text-slate-400">
                          {item.plays} plays
                        </p>
                      </div>
                      <span className="text-sm font-bold text-cyan-200">
                        {formatPercent(percentage)}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-cyan-300"
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard>
            <h2 className="text-2xl font-black text-white">Highlights</h2>
            <dl className="mt-5 grid gap-3">
              {[
                ["Snake high score", snakeHighScore],
                ["Win percentage", formatPercent(winPercentage)],
                ["Most-played game", gameLabels[mostPlayed.game]],
                [
                  "Recently played",
                  recentGame ? gameLabels[recentGame] : "No games yet",
                ],
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="flex items-center justify-between gap-4 rounded-md border border-white/10 bg-white/[0.04] p-4"
                >
                  <dt className="text-sm font-semibold text-slate-300">
                    {label}
                  </dt>
                  <dd className="text-right text-lg font-black text-white">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </SectionCard>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <SectionCard>
            <h2 className="text-xl font-black text-white">Tic-Tac-Toe Results</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              {[
                ["Played", ticTacToeStatistics.gamesPlayed],
                ["Wins", ticTacToeStatistics.wins],
                ["Losses", ticTacToeStatistics.losses],
                ["Draws", ticTacToeStatistics.draws],
                ["Current streak", ticTacToeStatistics.currentStreak],
                ["Best streak", ticTacToeStatistics.bestStreak],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-md bg-white/[0.04] p-3">
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 text-2xl font-black text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>

          <SectionCard>
            <h2 className="text-xl font-black text-white">Ludo Results</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              {[
                ["Played", ludoStatistics.gamesPlayed],
                ["Wins", ludoStatistics.wins],
                ["Losses", ludoStatistics.losses],
                ["Draws", ludoStatistics.draws],
                ["Tokens finished", ludoStatistics.tokensFinished],
                [
                  "Saved match",
                  savedLudoMatch ? new Date(savedLudoMatch.savedAt).toLocaleDateString() : "None",
                ],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-md bg-white/[0.04] p-3">
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 text-2xl font-black text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>
        </section>

        <SectionCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Clock3 aria-hidden className="size-6 text-cyan-200" />
            <p className="text-sm text-slate-300">
              Resetting statistics keeps settings and saved games intact.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <ButtonLink href="/#games" variant="secondary">
              Play a Game
            </ButtonLink>
            <Button type="button" variant="danger" onClick={handleResetStatistics}>
              <RotateCcw aria-hidden className="size-4" />
              Reset Statistics
            </Button>
          </div>
        </SectionCard>
      </PageContainer>
    </main>
  );
}
