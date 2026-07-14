"use client";

import type { Difficulty, GameSettings } from "@/types/games";
import { useGameStore } from "@/store/game-store";

export function useArcadeSettings() {
  const settings = useGameStore((state) => state.settings);
  const updateSettings = useGameStore((state) => state.updateSettings);
  const setSelectedDifficulty = useGameStore(
    (state) => state.setSelectedDifficulty,
  );

  return {
    settings,
    updateSettings: (nextSettings: Partial<GameSettings>) =>
      updateSettings(nextSettings),
    setSelectedDifficulty: (difficulty: Difficulty) =>
      setSelectedDifficulty(difficulty),
    setSnakeDifficulty: (difficulty: Difficulty) =>
      updateSettings({ snakeDifficulty: difficulty, selectedDifficulty: difficulty }),
    setTicTacToeDifficulty: (difficulty: Difficulty) =>
      updateSettings({
        ticTacToeDifficulty: difficulty,
        selectedDifficulty: difficulty,
      }),
    setLudoDifficulty: (difficulty: Difficulty) =>
      updateSettings({ ludoDifficulty: difficulty, selectedDifficulty: difficulty }),
  };
}
