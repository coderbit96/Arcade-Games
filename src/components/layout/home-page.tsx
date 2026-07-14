"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Bot,
  Cpu,
  Gauge,
  HardDrive,
  History,
  Keyboard,
  Settings2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ArcadeGameCard } from "@/components/game-card/arcade-game-card";
import { GamePreview } from "@/components/game-card/game-preview";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, SectionCard } from "@/components/ui/card";
import { games } from "@/data/games";
import { useArcadeData } from "@/hooks/settings/use-arcade-data";
import { useArcadeSettings } from "@/hooks/settings/use-arcade-settings";
import { useGameStore } from "@/store/game-store";

const features = [
  {
    title: "Local persistence",
    description: "Settings, scores, saved games, and stats use localStorage.",
    icon: HardDrive,
  },
  {
    title: "Fast arcade sessions",
    description: "Each game is designed for quick rounds and clean restarts.",
    icon: Gauge,
  },
  {
    title: "Computer opponents",
    description: "Tic-Tac-Toe and Ludo include player-vs-computer modes.",
    icon: Bot,
  },
  {
    title: "Keyboard friendly",
    description: "Controls and navigation expose visible focus states.",
    icon: Keyboard,
  },
];

export function HomePage() {
  const { settings, setSnakeDifficulty } = useArcadeSettings();
  const updateSettings = useGameStore((state) => state.updateSettings);
  const clearSavedLudoMatch = useGameStore((state) => state.clearSavedLudoMatch);
  const {
    snakeHighScore,
    recentlyPlayedGame,
    savedLudoMatch,
    totals,
    resetAllData,
  } = useArcadeData();

  const recentlyPlayed =
    games.find((game) => game.slug === recentlyPlayedGame) ??
    (savedLudoMatch ? games.find((game) => game.slug === "ludo") : undefined) ??
    games[0];

  return (
    <main className="flex-1">
      <PageContainer className="grid gap-16 py-10 md:py-16">
        <section className="grid min-h-[calc(100dvh-12rem)] items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
          >
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-cyan-100">
              Local arcade platform
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-black leading-[0.98] text-white sm:text-6xl lg:text-7xl">
              Arcade Games
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
              Play Snake, Tic-Tac-Toe, and Ludo in a responsive dark arcade
              interface with local saves, stats, settings, and polished
              game-ready routes.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#games" size="lg">
                <Sparkles aria-hidden className="size-5" />
                Play Now
              </ButtonLink>
              <ButtonLink href="/how-to-play" variant="secondary" size="lg">
                How to Play
              </ButtonLink>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.32, delay: 0.08 }}
            className="grid gap-4"
          >
            <Card className="p-4">
              <GamePreview slug="snake" className="min-h-72" />
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <p className="text-2xl font-black text-white">3</p>
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Games
                  </p>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <p className="text-2xl font-black text-white">4</p>
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Modes
                  </p>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <p className="text-2xl font-black text-white">0ms</p>
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Network
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </section>

        <section id="games" className="scroll-mt-28">
          <SectionHeading
            eyebrow="Game library"
            title="Choose your next run"
            description="Every card links to a dedicated game route and includes mode and difficulty details."
          />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {games.map((game) => (
              <ArcadeGameCard key={game.slug} game={game} />
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionCard aria-labelledby="recent-heading">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-md border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
                <History aria-hidden className="size-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  Recently played
                </p>
                <h2 id="recent-heading" className="text-2xl font-black text-white">
                  {recentlyPlayed.title}
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              {savedLudoMatch && recentlyPlayed.slug === "ludo"
                ? "A saved session is ready to continue from this browser."
                : "No saved session yet. Snake is queued as the starter game."}
            </p>
            <ButtonLink href={`/games/${recentlyPlayed.slug}`} className="mt-5">
              Continue
            </ButtonLink>
          </SectionCard>

          {savedLudoMatch ? (
            <SectionCard aria-labelledby="continue-ludo-heading">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-md border border-emerald-300/25 bg-emerald-300/10 text-emerald-200">
                  <History aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                    Continue game
                  </p>
                  <h2
                    id="continue-ludo-heading"
                    className="text-2xl font-black text-white"
                  >
                    Saved Ludo Match
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                {savedLudoMatch.gameMode === "computer"
                  ? "Player vs Computer"
                  : "Pass and Play"}{" "}
                saved {new Date(savedLudoMatch.savedAt).toLocaleString()}.
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <ButtonLink href="/games/ludo">Continue Game</ButtonLink>
                <Button
                  type="button"
                  variant="danger"
                  onClick={clearSavedLudoMatch}
                >
                  Delete Saved Game
                </Button>
              </div>
            </SectionCard>
          ) : null}

          <SectionCard id="statistics" className="scroll-mt-28" aria-labelledby="stats-heading">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-md border border-fuchsia-300/25 bg-fuchsia-300/10 text-fuchsia-200">
                <BarChart3 aria-hidden className="size-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  Player statistics
                </p>
                <h2 id="stats-heading" className="text-2xl font-black text-white">
                  Local summary
                </h2>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Plays", totals.totalGamesPlayed],
                ["Wins", totals.totalWins],
                ["Best", snakeHighScore],
                ["Saved", savedLudoMatch ? 1 : 0],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-md border border-white/10 bg-white/[0.04] p-3"
                >
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 text-2xl font-black text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </SectionCard>
        </section>

        <section>
          <SectionHeading
            eyebrow="Platform features"
            title="Built for quick local play"
            description="The interface is dark, responsive, full-screen friendly, and ready for game engines to plug in."
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <SectionCard key={feature.title}>
                  <Icon aria-hidden className="size-6 text-cyan-200" />
                  <h3 className="mt-4 text-lg font-black text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {feature.description}
                  </p>
                </SectionCard>
              );
            })}
          </div>
        </section>

        <section
          id="how-to-play"
          className="grid scroll-mt-28 gap-4 lg:grid-cols-[0.95fr_1.05fr]"
        >
          <div>
            <SectionHeading
              eyebrow="How to play"
              title="Pick a game, choose a mode, start the session"
              description="Snake is single player, Tic-Tac-Toe is Player vs Computer, and Ludo supports four-player Pass and Play plus Player vs Computer."
            />
          </div>
          <div className="grid gap-3">
            {[
              ["1", "Choose a game from the library."],
              ["2", "Select the supported mode on the game page."],
              ["3", "Use local saves and statistics to track progress."],
            ].map(([step, label]) => (
              <div
                key={step}
                className="flex gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-4"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-cyan-300 text-sm font-black text-slate-950">
                  {step}
                </span>
                <p className="self-center text-sm font-semibold text-slate-200">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="settings" className="scroll-mt-28">
          <SectionHeading
            eyebrow="Settings"
            title="Tune the arcade feel"
            description="These settings persist locally and are available across game routes."
          />
          <div className="mt-6 grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
            <SectionCard aria-label="Turn handoff setting">
              <Settings2 aria-hidden className="size-6 text-cyan-200" />
              <h3 className="mt-4 text-xl font-black text-white">Ludo</h3>
              <label className="mt-5 flex items-center justify-between gap-4 rounded-md border border-white/10 bg-white/[0.04] p-4">
                <span className="font-semibold text-slate-200">
                  Pass-device overlay
                </span>
                <input
                  type="checkbox"
                  checked={settings.passDeviceOverlayEnabled}
                  onChange={(event) =>
                    updateSettings({
                      passDeviceOverlayEnabled: event.currentTarget.checked,
                    })
                  }
                  className="size-5 accent-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                />
              </label>
            </SectionCard>
            <SectionCard aria-label="Snake speed setting">
              <Cpu aria-hidden className="size-6 text-fuchsia-200" />
              <h3 className="mt-4 text-xl font-black text-white">
                Difficulty
              </h3>
              <div className="mt-5 grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((difficulty) => (
                  <Button
                    key={difficulty}
                    type="button"
                    variant={
                      settings.snakeDifficulty === difficulty
                        ? "primary"
                        : "secondary"
                    }
                    onClick={() => setSnakeDifficulty(difficulty)}
                    className="capitalize"
                  >
                    {difficulty}
                  </Button>
                ))}
              </div>
              <Button
                type="button"
                variant="ghost"
                className="mt-4"
                onClick={resetAllData}
              >
                <Trophy aria-hidden className="size-4" />
                Reset All Data
              </Button>
            </SectionCard>
          </div>
        </section>
      </PageContainer>
    </main>
  );
}
