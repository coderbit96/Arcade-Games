"use client";

import { useGameStore } from "@/store/game-store";

export function useArcadeData() {
  const snakeHighScore = useGameStore((state) => state.snakeHighScore);
  const ticTacToeStatistics = useGameStore(
    (state) => state.ticTacToeStatistics,
  );
  const ludoStatistics = useGameStore((state) => state.ludoStatistics);
  const recentlyPlayedGame = useGameStore((state) => state.recentlyPlayedGame);
  const savedLudoMatch = useGameStore((state) => state.savedLudoMatch);
  const totals = useGameStore((state) => state.totals);
  const resetAllData = useGameStore((state) => state.resetAllData);

  return {
    snakeHighScore,
    ticTacToeStatistics,
    ludoStatistics,
    recentlyPlayedGame,
    savedLudoMatch,
    totals,
    resetAllData,
  };
}
