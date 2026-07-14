import type { Difficulty } from "@/types/games";

export type SnakeDirection = "up" | "down" | "left" | "right";

export type SnakePoint = {
  x: number;
  y: number;
};

export type SnakeStatus = "idle" | "playing" | "paused" | "game-over";

export type SnakeGameState = {
  snake: SnakePoint[];
  food: SnakePoint;
  direction: SnakeDirection;
  pendingDirection: SnakeDirection;
  score: number;
  status: SnakeStatus;
  difficulty: Difficulty;
};

export type SnakeEngineOptions = {
  difficulty: Difficulty;
  onStateChange: (state: SnakeGameState) => void;
};
