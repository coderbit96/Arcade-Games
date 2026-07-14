"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  defaultArcadeData,
  safeLocalStorage,
  sanitizeArcadeData,
  storageKeys,
} from "@/lib/storage";
import type {
  ArcadeStorageData,
  Difficulty,
  GameOutcome,
  GameSettings,
  GameSlug,
  SavedLudoMatch,
  TicTacToeMatchScore,
} from "@/types/games";

type ArcadeStore = ArcadeStorageData & {
  updateSettings: (settings: Partial<GameSettings>) => void;
  setSelectedDifficulty: (difficulty: Difficulty) => void;
  setSnakeHighScore: (score: number) => void;
  recordRecentlyPlayed: (game: GameSlug) => void;
  recordGameResult: (game: GameSlug, outcome: GameOutcome, score?: number) => void;
  updateTicTacToeMatchScore: (score: Partial<TicTacToeMatchScore>) => void;
  saveLudoMatch: (match: SavedLudoMatch) => void;
  clearSavedLudoMatch: () => void;
  resetAllData: () => void;
  resetStatistics: () => void;
};

function cloneDefaultData(): ArcadeStorageData {
  return {
    ...defaultArcadeData,
    settings: { ...defaultArcadeData.settings },
    ticTacToeStatistics: { ...defaultArcadeData.ticTacToeStatistics },
    ticTacToeMatchScore: { ...defaultArcadeData.ticTacToeMatchScore },
    ludoStatistics: { ...defaultArcadeData.ludoStatistics },
    totals: { ...defaultArcadeData.totals },
  };
}

function incrementTotals(
  totals: ArcadeStorageData["totals"],
  outcome: GameOutcome,
) {
  return {
    totalGamesPlayed: totals.totalGamesPlayed + 1,
    totalWins: totals.totalWins + (outcome === "win" ? 1 : 0),
    totalLosses: totals.totalLosses + (outcome === "loss" ? 1 : 0),
    totalDraws: totals.totalDraws + (outcome === "draw" ? 1 : 0),
  };
}

export const useGameStore = create<ArcadeStore>()(
  persist(
    (set) => ({
      ...cloneDefaultData(),
      updateSettings: (settings) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ...settings,
          },
        })),
      setSelectedDifficulty: (difficulty) =>
        set((state) => ({
          settings: { ...state.settings, selectedDifficulty: difficulty },
        })),
      setSnakeHighScore: (score) =>
        set((state) => ({
          snakeHighScore: Math.max(state.snakeHighScore, score),
        })),
      recordRecentlyPlayed: (game) => set({ recentlyPlayedGame: game }),
      recordGameResult: (game, outcome, score = 0) =>
        set((state) => {
          const totals = incrementTotals(state.totals, outcome);

          if (game === "snake") {
            return {
              totals,
              recentlyPlayedGame: game,
              snakeHighScore: Math.max(state.snakeHighScore, score),
            };
          }

          if (game === "tic-tac-toe") {
            const currentStreak =
              outcome === "win" ? state.ticTacToeStatistics.currentStreak + 1 : 0;

            return {
              totals,
              recentlyPlayedGame: game,
              ticTacToeStatistics: {
                gamesPlayed: state.ticTacToeStatistics.gamesPlayed + 1,
                wins:
                  state.ticTacToeStatistics.wins + (outcome === "win" ? 1 : 0),
                losses:
                  state.ticTacToeStatistics.losses +
                  (outcome === "loss" ? 1 : 0),
                draws:
                  state.ticTacToeStatistics.draws + (outcome === "draw" ? 1 : 0),
                currentStreak,
                bestStreak: Math.max(
                  state.ticTacToeStatistics.bestStreak,
                  currentStreak,
                ),
              },
            };
          }

          return {
            totals,
            recentlyPlayedGame: game,
            ludoStatistics: {
              ...state.ludoStatistics,
              gamesPlayed: state.ludoStatistics.gamesPlayed + 1,
              wins: state.ludoStatistics.wins + (outcome === "win" ? 1 : 0),
              losses:
                state.ludoStatistics.losses + (outcome === "loss" ? 1 : 0),
              draws: state.ludoStatistics.draws + (outcome === "draw" ? 1 : 0),
            },
          };
        }),
      updateTicTacToeMatchScore: (score) =>
        set((state) => ({
          ticTacToeMatchScore: {
            ...state.ticTacToeMatchScore,
            ...score,
          },
        })),
      saveLudoMatch: (match) =>
        set({
          savedLudoMatch: match,
          recentlyPlayedGame: "ludo",
        }),
      clearSavedLudoMatch: () => set({ savedLudoMatch: null }),
      resetAllData: () => set(cloneDefaultData()),
      resetStatistics: () =>
        set((state) => ({
          snakeHighScore: 0,
          ticTacToeMatchScore: {
            ...defaultArcadeData.ticTacToeMatchScore,
          },
          ticTacToeStatistics: {
            ...defaultArcadeData.ticTacToeStatistics,
          },
          ludoStatistics: {
            ...defaultArcadeData.ludoStatistics,
          },
          totals: {
            ...defaultArcadeData.totals,
          },
          recentlyPlayedGame: state.recentlyPlayedGame,
        })),
    }),
    {
      name: storageKeys.gameState,
      storage: createJSONStorage(() => safeLocalStorage),
      version: 3,
      migrate: (persistedState) => sanitizeArcadeData(persistedState),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...sanitizeArcadeData(persistedState),
      }),
    },
  ),
);
