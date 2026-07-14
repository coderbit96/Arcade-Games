import { WINNING_COMBINATIONS } from "@/games/tic-tac-toe/constants";
import type { TicTacToeBoard, WinnerResult } from "@/games/tic-tac-toe/types";

export function getWinner(board: TicTacToeBoard): WinnerResult {
  for (const combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination;
    const symbol = board[a];

    if (symbol && symbol === board[b] && symbol === board[c]) {
      return {
        winner: symbol,
        winningCells: [...combination],
        isDraw: false,
      };
    }
  }

  return {
    winner: null,
    winningCells: [],
    isDraw: board.every(Boolean),
  };
}

export function getAvailableMoves(board: TicTacToeBoard) {
  return board
    .map((cell, index) => (cell === null ? index : null))
    .filter((index): index is number => index !== null);
}
