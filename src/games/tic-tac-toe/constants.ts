import type { MatchLength } from "@/games/tic-tac-toe/types";

export const EMPTY_BOARD = Array.from({ length: 9 }, () => null);

export const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export const MATCH_LENGTHS: MatchLength[] = [3, 5];
export const CENTER_CELL = 4;
export const CORNER_CELLS = [0, 2, 6, 8] as const;
