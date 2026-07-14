import type { Difficulty } from "@/types/games";

export const SNAKE_GRID_SIZE = 24;
export const SNAKE_INITIAL_LENGTH = 3;
export const SNAKE_SCORE_PER_FOOD = 10;

export const SNAKE_BASE_SPEED_MS: Record<Difficulty, number> = {
  easy: 180,
  medium: 130,
  hard: 90,
};

export const SNAKE_MIN_SPEED_MS: Record<Difficulty, number> = {
  easy: 95,
  medium: 70,
  hard: 52,
};
