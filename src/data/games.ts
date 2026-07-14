import type { GameDefinition, GameSlug } from "@/types/games";

export const games: GameDefinition[] = [
  {
    slug: "snake",
    title: "Snake Game",
    shortTitle: "Snake",
    description: "Single-player score chase with speed settings and saved runs.",
    cardDescription: "Guide the neon trail, collect energy, and keep the run alive.",
    modeSummary: "Single player",
    difficulty: "Medium",
    accentClassName: "border-emerald-400/40 bg-emerald-400/10 text-emerald-100",
    previewClassName: "from-emerald-400 via-lime-300 to-cyan-300",
    modes: [{ id: "single-player", label: "Single player" }],
  },
  {
    slug: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    shortTitle: "Tic-Tac-Toe",
    description: "Player vs Computer rounds with local stats and outcomes.",
    cardDescription: "Outthink the computer across crisp tactical rounds.",
    modeSummary: "Player vs Computer",
    difficulty: "Easy",
    accentClassName: "border-sky-400/40 bg-sky-400/10 text-sky-100",
    previewClassName: "from-sky-400 via-indigo-300 to-fuchsia-300",
    modes: [{ id: "player-vs-computer", label: "Player vs Computer" }],
  },
  {
    slug: "ludo",
    title: "Ludo",
    shortTitle: "Ludo",
    description: "Four-player Pass and Play plus Player vs Computer sessions.",
    cardDescription: "Roll, race, and protect tokens in a compact board setup.",
    modeSummary: "4 Player Pass and Play / Player vs Computer",
    difficulty: "Strategic",
    accentClassName: "border-amber-300/40 bg-amber-300/10 text-amber-100",
    previewClassName: "from-amber-300 via-rose-300 to-violet-300",
    modes: [
      { id: "pass-and-play", label: "Four-player Pass and Play" },
      { id: "player-vs-computer", label: "Player vs Computer" },
    ],
  },
];

export function getGame(slug: string): GameDefinition | undefined {
  return games.find((game) => game.slug === slug);
}

export function isGameSlug(value: string): value is GameSlug {
  return games.some((game) => game.slug === value);
}
