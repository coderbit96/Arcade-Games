import type { StateStorage } from "zustand/middleware";
import { createInitialLudoState } from "@/games/ludo/constants";
import type {
  ArcadeStorageData,
  Difficulty,
  GameSlug,
  LudoStatistics,
  SavedLudoMatch,
  TicTacToeMatchScore,
  TicTacToeStatistics,
} from "@/types/games";
import type {
  BoardPosition,
  GameMode as LudoMode,
  GameStatus as LudoStatus,
  LudoGameState,
  PlayerColor,
  PlayerType,
  TokenStatus,
} from "@/games/ludo/types";

export const storageKeys = {
  gameState: "arcade-platform-state",
} as const;

const gameSlugs: GameSlug[] = ["snake", "tic-tac-toe", "ludo"];
const difficulties: Difficulty[] = ["easy", "medium", "hard"];
const ludoColors: PlayerColor[] = ["red", "green", "yellow", "blue"];
const ludoModes: LudoMode[] = ["pass-and-play", "computer"];
const ludoStatuses: LudoStatus[] = ["idle", "playing", "paused", "finished"];
const playerTypes: PlayerType[] = ["human", "computer"];
const tokenStatuses: TokenStatus[] = ["yard", "active", "home-path", "finished"];

export const defaultTicTacToeStatistics: TicTacToeStatistics = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
};

export const defaultTicTacToeMatchScore: TicTacToeMatchScore = {
  playerScore: 0,
  computerScore: 0,
  draws: 0,
  matchLength: 3,
};

export const defaultLudoStatistics: LudoStatistics = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  tokensFinished: 0,
};

export const defaultArcadeData: ArcadeStorageData = {
  settings: {
    reducedMotion: false,
    selectedDifficulty: "medium",
    snakeDifficulty: "medium",
    ticTacToeDifficulty: "medium",
    ludoDifficulty: "medium",
    passDeviceOverlayEnabled: true,
    confirmBeforeRestart: true,
  },
  snakeHighScore: 0,
  ticTacToeMatchScore: defaultTicTacToeMatchScore,
  ticTacToeStatistics: defaultTicTacToeStatistics,
  ludoStatistics: defaultLudoStatistics,
  recentlyPlayedGame: null,
  savedLudoMatch: null,
  totals: {
    totalGamesPlayed: 0,
    totalWins: 0,
    totalLosses: 0,
    totalDraws: 0,
  },
};

export function canUseLocalStorage() {
  return typeof window !== "undefined" && "localStorage" in window;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toSafeNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function toDifficulty(value: unknown): Difficulty {
  return difficulties.includes(value as Difficulty)
    ? (value as Difficulty)
    : defaultArcadeData.settings.selectedDifficulty;
}

function toGameSlug(value: unknown): GameSlug | null {
  return gameSlugs.includes(value as GameSlug) ? (value as GameSlug) : null;
}

function toLudoColor(value: unknown, fallback: PlayerColor): PlayerColor {
  return ludoColors.includes(value as PlayerColor) ? (value as PlayerColor) : fallback;
}

function toLudoMode(value: unknown): LudoMode {
  return ludoModes.includes(value as LudoMode) ? (value as LudoMode) : "pass-and-play";
}

function toLudoStatus(value: unknown): LudoStatus {
  return ludoStatuses.includes(value as LudoStatus)
    ? (value as LudoStatus)
    : "playing";
}

function toBoardPosition(value: unknown): BoardPosition | null {
  if (!isRecord(value)) {
    return null;
  }

  const row = toSafeNumber(value.row, Number.NaN);
  const col = toSafeNumber(value.col, Number.NaN);

  return Number.isFinite(row) && Number.isFinite(col) ? { row, col } : null;
}

function sanitizeTicTacToeStatistics(value: unknown): TicTacToeStatistics {
  const stats = isRecord(value) ? value : {};

  return {
    gamesPlayed: toSafeNumber(stats.gamesPlayed),
    wins: toSafeNumber(stats.wins),
    losses: toSafeNumber(stats.losses),
    draws: toSafeNumber(stats.draws),
    currentStreak: toSafeNumber(stats.currentStreak),
    bestStreak: toSafeNumber(stats.bestStreak),
  };
}

function sanitizeTicTacToeMatchScore(value: unknown): TicTacToeMatchScore {
  const score = isRecord(value) ? value : {};
  const matchLength = score.matchLength === 5 ? 5 : 3;

  return {
    playerScore: toSafeNumber(score.playerScore),
    computerScore: toSafeNumber(score.computerScore),
    draws: toSafeNumber(score.draws),
    matchLength,
  };
}

function sanitizeLudoStatistics(value: unknown): LudoStatistics {
  const stats = isRecord(value) ? value : {};

  return {
    gamesPlayed: toSafeNumber(stats.gamesPlayed),
    wins: toSafeNumber(stats.wins),
    losses: toSafeNumber(stats.losses),
    draws: toSafeNumber(stats.draws),
    tokensFinished: toSafeNumber(stats.tokensFinished),
  };
}

function sanitizeSavedLudoMatch(value: unknown): SavedLudoMatch | null {
  if (!isRecord(value)) {
    return null;
  }

  const stateRecord = isRecord(value.state) ? value.state : null;
  if (!stateRecord) {
    return null;
  }

  const gameMode = toLudoMode(value.gameMode ?? stateRecord.gameMode);
  const baseState = createInitialLudoState(gameMode);
  const winner = ludoColors.includes(stateRecord.winner as PlayerColor)
    ? (stateRecord.winner as PlayerColor)
    : null;
  const gameStatus = toLudoStatus(stateRecord.gameStatus);

  if (winner || gameStatus === "finished") {
    return null;
  }

  const state: LudoGameState = {
    ...baseState,
    currentPlayer: toLudoColor(stateRecord.currentPlayer, baseState.currentPlayer),
    diceValue:
      typeof stateRecord.diceValue === "number" &&
      stateRecord.diceValue >= 1 &&
      stateRecord.diceValue <= 6
        ? stateRecord.diceValue
        : null,
    diceRolled:
      typeof stateRecord.diceRolled === "boolean" ? stateRecord.diceRolled : false,
    validMoves: Array.isArray(stateRecord.validMoves)
      ? stateRecord.validMoves.filter((move): move is string => typeof move === "string")
      : [],
    consecutiveSixCount: toSafeNumber(stateRecord.consecutiveSixCount),
    gameStatus,
    winner: null,
    gameMode,
    turnNumber: Math.max(1, toSafeNumber(stateRecord.turnNumber, 1)),
    moveHistory: Array.isArray(stateRecord.moveHistory)
      ? stateRecord.moveHistory
          .filter(isRecord)
          .map((item) => ({
            turnNumber: Math.max(1, toSafeNumber(item.turnNumber, 1)),
            playerColor: toLudoColor(item.playerColor, "red"),
            tokenId: typeof item.tokenId === "string" ? item.tokenId : undefined,
            diceValue:
              typeof item.diceValue === "number" ? item.diceValue : undefined,
            description:
              typeof item.description === "string" ? item.description : "Move",
          }))
          .slice(0, 8)
      : [],
    players: Array.isArray(stateRecord.players)
      ? stateRecord.players.filter(isRecord).map((player, playerIndex) => {
          const color = toLudoColor(player.color, ludoColors[playerIndex] ?? "red");
          const basePlayer =
            baseState.players.find((candidate) => candidate.color === color) ??
            baseState.players[playerIndex] ??
            baseState.players[0];

          return {
            ...basePlayer,
            id: typeof player.id === "string" ? player.id : basePlayer.id,
            name: typeof player.name === "string" ? player.name : basePlayer.name,
            color,
            playerType: playerTypes.includes(player.playerType as PlayerType)
              ? (player.playerType as PlayerType)
              : basePlayer.playerType,
            isCurrentPlayer:
              typeof player.isCurrentPlayer === "boolean"
                ? player.isCurrentPlayer
                : color === stateRecord.currentPlayer,
            tokens: Array.isArray(player.tokens)
              ? player.tokens.filter(isRecord).map((token, tokenIndex) => {
                  const baseToken = basePlayer.tokens[tokenIndex] ?? basePlayer.tokens[0];
                  const status = tokenStatuses.includes(token.status as TokenStatus)
                    ? (token.status as TokenStatus)
                    : baseToken.status;

                  return {
                    ...baseToken,
                    id: typeof token.id === "string" ? token.id : baseToken.id,
                    playerColor: color,
                    currentStep:
                      typeof token.currentStep === "number"
                        ? token.currentStep
                        : baseToken.currentStep,
                    boardPosition:
                      toBoardPosition(token.boardPosition) ?? baseToken.boardPosition,
                    status,
                    canMove:
                      typeof token.canMove === "boolean" ? token.canMove : false,
                    hasFinished:
                      typeof token.hasFinished === "boolean"
                        ? token.hasFinished
                        : status === "finished",
                  };
                })
              : basePlayer.tokens,
            finishedTokenCount: toSafeNumber(player.finishedTokenCount),
          };
        })
      : baseState.players,
    isTokenMoving: false,
    notification:
      typeof stateRecord.notification === "string" ? stateRecord.notification : null,
    lastCapture: null,
    matchStartedAt:
      typeof stateRecord.matchStartedAt === "string"
        ? stateRecord.matchStartedAt
        : new Date().toISOString(),
    matchEndedAt: null,
  };

  return {
    gameMode,
    state,
    difficulty: toDifficulty(value.difficulty),
    savedAt: typeof value.savedAt === "string" ? value.savedAt : new Date().toISOString(),
  };
}

export function sanitizeArcadeData(value: unknown): ArcadeStorageData {
  const data = isRecord(value) ? value : {};
  const settings = isRecord(data.settings) ? data.settings : {};
  const totals = isRecord(data.totals) ? data.totals : {};

  return {
    settings: {
      reducedMotion:
        typeof settings.reducedMotion === "boolean"
          ? settings.reducedMotion
          : defaultArcadeData.settings.reducedMotion,
      selectedDifficulty: toDifficulty(settings.selectedDifficulty),
      snakeDifficulty: toDifficulty(
        settings.snakeDifficulty ?? settings.selectedDifficulty,
      ),
      ticTacToeDifficulty: toDifficulty(
        settings.ticTacToeDifficulty ?? settings.selectedDifficulty,
      ),
      ludoDifficulty: toDifficulty(
        settings.ludoDifficulty ?? settings.selectedDifficulty,
      ),
      passDeviceOverlayEnabled:
        typeof settings.passDeviceOverlayEnabled === "boolean"
          ? settings.passDeviceOverlayEnabled
          : defaultArcadeData.settings.passDeviceOverlayEnabled,
      confirmBeforeRestart:
        typeof settings.confirmBeforeRestart === "boolean"
          ? settings.confirmBeforeRestart
          : defaultArcadeData.settings.confirmBeforeRestart,
    },
    snakeHighScore: toSafeNumber(data.snakeHighScore),
    ticTacToeMatchScore: sanitizeTicTacToeMatchScore(data.ticTacToeMatchScore),
    ticTacToeStatistics: sanitizeTicTacToeStatistics(data.ticTacToeStatistics),
    ludoStatistics: sanitizeLudoStatistics(data.ludoStatistics),
    recentlyPlayedGame: toGameSlug(data.recentlyPlayedGame),
    savedLudoMatch: sanitizeSavedLudoMatch(data.savedLudoMatch),
    totals: {
      totalGamesPlayed: toSafeNumber(totals.totalGamesPlayed),
      totalWins: toSafeNumber(totals.totalWins),
      totalLosses: toSafeNumber(totals.totalLosses),
      totalDraws: toSafeNumber(totals.totalDraws),
    },
  };
}

export const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    if (!canUseLocalStorage()) {
      return null;
    }

    try {
      const value = window.localStorage.getItem(name);
      if (!value) {
        return null;
      }

      JSON.parse(value);
      return value;
    } catch {
      window.localStorage.removeItem(name);
      return null;
    }
  },
  setItem: (name, value) => {
    if (!canUseLocalStorage()) {
      return;
    }

    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore write failures so gameplay never crashes because of storage.
    }
  },
  removeItem: (name) => {
    if (!canUseLocalStorage()) {
      return;
    }

    window.localStorage.removeItem(name);
  },
};
