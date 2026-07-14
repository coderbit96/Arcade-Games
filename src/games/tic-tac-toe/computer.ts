import { CENTER_CELL, CORNER_CELLS } from "@/games/tic-tac-toe/constants";
import { getBestMove } from "@/games/tic-tac-toe/minimax";
import { getAvailableMoves, getWinner } from "@/games/tic-tac-toe/winner";
import type {
  ComputerMoveOptions,
  TicTacToeBoard,
  TicTacToeSymbol,
} from "@/games/tic-tac-toe/types";

export function getRandomMove(board: TicTacToeBoard) {
  const moves = getAvailableMoves(board);
  return moves[Math.floor(Math.random() * moves.length)] ?? -1;
}

export function findImmediateMove(
  board: TicTacToeBoard,
  symbol: TicTacToeSymbol,
) {
  for (const move of getAvailableMoves(board)) {
    const nextBoard = [...board];
    nextBoard[move] = symbol;

    if (getWinner(nextBoard).winner === symbol) {
      return move;
    }
  }

  return -1;
}

function getCenterMove(board: TicTacToeBoard) {
  return board[CENTER_CELL] === null ? CENTER_CELL : -1;
}

function getCornerMove(board: TicTacToeBoard) {
  return CORNER_CELLS.find((cell) => board[cell] === null) ?? -1;
}

export function getComputerMove({
  board,
  computerSymbol,
  playerSymbol,
  difficulty,
}: ComputerMoveOptions) {
  if (difficulty === "easy") {
    return getRandomMove(board);
  }

  if (difficulty === "medium") {
    const winningMove = findImmediateMove(board, computerSymbol);
    if (winningMove !== -1) {
      return winningMove;
    }

    const blockingMove = findImmediateMove(board, playerSymbol);
    if (blockingMove !== -1) {
      return blockingMove;
    }

    const centerMove = getCenterMove(board);
    if (centerMove !== -1) {
      return centerMove;
    }

    const cornerMove = getCornerMove(board);
    if (cornerMove !== -1) {
      return cornerMove;
    }

    return getRandomMove(board);
  }

  return getBestMove(board, computerSymbol, playerSymbol);
}
