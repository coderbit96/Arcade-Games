import type { LudoGameState, GameMode as LudoMode } from "@/games/ludo/types";

export type GameSlug = "snake" | "tic-tac-toe" | "ludo";

export type GameMode =
  | "single-player"
  | "player-vs-computer"
  | "pass-and-play";

export type GameOutcome = "win" | "loss" | "draw" | "completed";

export type Difficulty = "easy" | "medium" | "hard";

export type GameModeDefinition = {
  id: GameMode;
  label: string;
};

export type GameDefinition = {
  slug: GameSlug;
  title: string;
  shortTitle: string;
  description: string;
  cardDescription: string;
  modeSummary: string;
  difficulty: "Easy" | "Medium" | "Strategic";
  accentClassName: string;
  previewClassName: string;
  modes: GameModeDefinition[];
};

export type GameSettings = {
  reducedMotion: boolean;
  selectedDifficulty: Difficulty;
  snakeDifficulty: Difficulty;
  ticTacToeDifficulty: Difficulty;
  ludoDifficulty: Difficulty;
  passDeviceOverlayEnabled: boolean;
  confirmBeforeRestart: boolean;
};

export type GameStatistics = {
  plays: number;
  wins: number;
  losses: number;
  draws: number;
  bestScore: number;
  lastPlayedAt?: string;
};

export type TicTacToeStatistics = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
};

export type TicTacToeMatchScore = {
  playerScore: number;
  computerScore: number;
  draws: number;
  matchLength: 3 | 5;
};

export type LudoStatistics = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  tokensFinished: number;
};

export type SavedLudoMatch = {
  gameMode: LudoMode;
  state: LudoGameState;
  difficulty: Difficulty;
  savedAt: string;
};

export type ArcadeTotals = {
  totalGamesPlayed: number;
  totalWins: number;
  totalLosses: number;
  totalDraws: number;
};

export type ArcadeStorageData = {
  settings: GameSettings;
  snakeHighScore: number;
  ticTacToeMatchScore: TicTacToeMatchScore;
  ticTacToeStatistics: TicTacToeStatistics;
  ludoStatistics: LudoStatistics;
  recentlyPlayedGame: GameSlug | null;
  savedLudoMatch: SavedLudoMatch | null;
  totals: ArcadeTotals;
};
