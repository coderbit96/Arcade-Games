import { getAvailableMoves, getWinner } from "@/games/tic-tac-toe/winner";
import type { TicTacToeBoard, TicTacToeSymbol } from "@/games/tic-tac-toe/types";

type MinimaxResult = {
  move: number;
  score: number;
};

function cloneWithMove(
  board: TicTacToeBoard,
  move: number,
  symbol: TicTacToeSymbol,
) {
  const nextBoard = [...board];
  nextBoard[move] = symbol;
  return nextBoard;
}

function minimax(
  board: TicTacToeBoard,
  computerSymbol: TicTacToeSymbol,
  playerSymbol: TicTacToeSymbol,
  maximizing: boolean,
  depth: number,
): MinimaxResult {
  const result = getWinner(board);

  if (result.winner === computerSymbol) {
    return { move: -1, score: 10 - depth };
  }

  if (result.winner === playerSymbol) {
    return { move: -1, score: depth - 10 };
  }

  if (result.isDraw) {
    return { move: -1, score: 0 };
  }

  const moves = getAvailableMoves(board);
  let best: MinimaxResult = {
    move: moves[0],
    score: maximizing ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
  };

  for (const move of moves) {
    const nextBoard = cloneWithMove(
      board,
      move,
      maximizing ? computerSymbol : playerSymbol,
    );
    const resultForMove = minimax(
      nextBoard,
      computerSymbol,
      playerSymbol,
      !maximizing,
      depth + 1,
    );

    if (maximizing && resultForMove.score > best.score) {
      best = { move, score: resultForMove.score };
    }

    if (!maximizing && resultForMove.score < best.score) {
      best = { move, score: resultForMove.score };
    }
  }

  return best;
}

export function getBestMove(
  board: TicTacToeBoard,
  computerSymbol: TicTacToeSymbol,
  playerSymbol: TicTacToeSymbol,
) {
  return minimax(board, computerSymbol, playerSymbol, true, 0).move;
}
