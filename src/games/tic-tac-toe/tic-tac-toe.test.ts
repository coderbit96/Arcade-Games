import { describe, expect, it } from "vitest";
import { getComputerMove } from "@/games/tic-tac-toe/computer";
import { getBestMove } from "@/games/tic-tac-toe/minimax";
import { getAvailableMoves, getWinner } from "@/games/tic-tac-toe/winner";
import type { TicTacToeBoard } from "@/games/tic-tac-toe/types";

describe("tic-tac-toe rules", () => {
  it("detects a winner", () => {
    const board: TicTacToeBoard = [
      "X",
      "X",
      "X",
      null,
      "O",
      null,
      null,
      null,
      "O",
    ];

    expect(getWinner(board)).toEqual({
      winner: "X",
      winningCells: [0, 1, 2],
      isDraw: false,
    });
  });

  it("detects a draw", () => {
    const board: TicTacToeBoard = [
      "X",
      "O",
      "X",
      "X",
      "O",
      "O",
      "O",
      "X",
      "X",
    ];

    expect(getWinner(board)).toEqual({
      winner: null,
      winningCells: [],
      isDraw: true,
    });
  });

  it("returns only empty cells as valid moves", () => {
    const board: TicTacToeBoard = [
      "X",
      null,
      "O",
      null,
      "X",
      null,
      "O",
      null,
      null,
    ];

    expect(getAvailableMoves(board)).toEqual([1, 3, 5, 7, 8]);
  });

  it("finds a blocking move on medium difficulty", () => {
    const board: TicTacToeBoard = [
      "X",
      "X",
      null,
      null,
      "O",
      null,
      null,
      null,
      null,
    ];

    expect(
      getComputerMove({
        board,
        computerSymbol: "O",
        playerSymbol: "X",
        difficulty: "medium",
      }),
    ).toBe(2);
  });

  it("finds a winning move before blocking on medium difficulty", () => {
    const board: TicTacToeBoard = [
      "O",
      "O",
      null,
      "X",
      "X",
      null,
      null,
      null,
      null,
    ];

    expect(
      getComputerMove({
        board,
        computerSymbol: "O",
        playerSymbol: "X",
        difficulty: "medium",
      }),
    ).toBe(2);
  });

  it("uses minimax to avoid an immediate loss", () => {
    const board: TicTacToeBoard = [
      "X",
      "X",
      null,
      null,
      "O",
      null,
      null,
      null,
      null,
    ];

    expect(getBestMove(board, "O", "X")).toBe(2);
  });

  it("uses minimax to choose an immediate win", () => {
    const board: TicTacToeBoard = [
      "O",
      "O",
      null,
      "X",
      "X",
      null,
      null,
      null,
      null,
    ];

    expect(getBestMove(board, "O", "X")).toBe(2);
  });

  it("hard computer uses the minimax decision", () => {
    const board: TicTacToeBoard = [
      "X",
      "X",
      null,
      null,
      "O",
      null,
      null,
      null,
      null,
    ];

    expect(
      getComputerMove({
        board,
        computerSymbol: "O",
        playerSymbol: "X",
        difficulty: "hard",
      }),
    ).toBe(2);
  });
});
