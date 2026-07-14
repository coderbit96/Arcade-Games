import type { Difficulty } from "@/types/games";

export type TicTacToeSymbol = "X" | "O";
export type TicTacToeCell = TicTacToeSymbol | null;
export type TicTacToeBoard = TicTacToeCell[];
export type TicTacToeResult = "player" | "computer" | "draw" | null;
export type MatchLength = 3 | 5;

export type WinnerResult = {
  winner: TicTacToeSymbol | null;
  winningCells: number[];
  isDraw: boolean;
};

export type ComputerMoveOptions = {
  board: TicTacToeBoard;
  computerSymbol: TicTacToeSymbol;
  playerSymbol: TicTacToeSymbol;
  difficulty: Difficulty;
};
