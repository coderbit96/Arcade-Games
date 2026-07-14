"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Home, RotateCcw } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, SectionCard } from "@/components/ui/card";
import { EMPTY_BOARD, MATCH_LENGTHS } from "@/games/tic-tac-toe/constants";
import { getComputerMove } from "@/games/tic-tac-toe/computer";
import { getWinner } from "@/games/tic-tac-toe/winner";
import type {
  MatchLength,
  TicTacToeBoard,
  TicTacToeResult,
  TicTacToeSymbol,
} from "@/games/tic-tac-toe/types";
import { useArcadeSettings } from "@/hooks/settings/use-arcade-settings";
import { cn } from "@/lib/class-names";
import { useGameStore } from "@/store/game-store";
import type { Difficulty } from "@/types/games";

type Turn = "player" | "computer";

type SquareProps = {
  index: number;
  value: TicTacToeSymbol | null;
  highlighted: boolean;
  disabled: boolean;
  onMove: (index: number) => void;
  onKeyNavigate: (index: number, key: string) => void;
  buttonRef: (element: HTMLButtonElement | null) => void;
  reduceMotion: boolean;
};

const difficultyLabels: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

function getOtherSymbol(symbol: TicTacToeSymbol): TicTacToeSymbol {
  return symbol === "X" ? "O" : "X";
}

function getNeededWins(matchLength: MatchLength) {
  return Math.ceil(matchLength / 2);
}

function getWinningLineClass(cells: number[]) {
  const key = cells.join("-");

  const classes: Record<string, string> = {
    "0-1-2": "top-[16.6%] left-[9%] h-1 w-[82%]",
    "3-4-5": "top-1/2 left-[9%] h-1 w-[82%]",
    "6-7-8": "bottom-[16.6%] left-[9%] h-1 w-[82%]",
    "0-3-6": "left-[16.6%] top-[9%] h-1 w-[82%] rotate-90 origin-center",
    "1-4-7": "left-1/2 top-[9%] h-1 w-[82%] rotate-90 origin-center",
    "2-5-8": "right-[16.6%] top-[9%] h-1 w-[82%] rotate-90 origin-center",
    "0-4-8": "left-[3%] top-1/2 h-1 w-[94%] rotate-45 origin-center",
    "2-4-6": "left-[3%] top-1/2 h-1 w-[94%] -rotate-45 origin-center",
  };

  return classes[key] ?? "";
}

function Square({
  index,
  value,
  highlighted,
  disabled,
  onMove,
  onKeyNavigate,
  buttonRef,
  reduceMotion,
}: SquareProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={`Tic-Tac-Toe cell ${index + 1}${value ? ` occupied by ${value}` : ", empty"}`}
      disabled={disabled}
      onClick={() => onMove(index)}
      onKeyDown={(event) => onKeyNavigate(index, event.key)}
      className={cn(
        "grid aspect-square place-items-center rounded-lg border text-5xl font-black transition sm:text-6xl",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300",
        highlighted
          ? "border-cyan-200 bg-cyan-300/20 text-cyan-100 shadow-[0_0_26px_rgba(103,232,249,0.26)]"
          : "border-white/10 bg-white/[0.04] text-white hover:border-cyan-300/40 hover:bg-white/[0.08]",
      )}
    >
      {value ? (
        <motion.span
          key={value}
          initial={reduceMotion ? false : { scale: 0.55, opacity: 0, rotate: -8 }}
          animate={reduceMotion ? undefined : { scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.18 }}
        >
          {value}
        </motion.span>
      ) : null}
    </button>
  );
}

export function TicTacToePage() {
  const { settings, setTicTacToeDifficulty } = useArcadeSettings();
  const recordGameResult = useGameStore((state) => state.recordGameResult);
  const recordRecentlyPlayed = useGameStore((state) => state.recordRecentlyPlayed);
  const ticTacToeMatchScore = useGameStore((state) => state.ticTacToeMatchScore);
  const updateTicTacToeMatchScore = useGameStore(
    (state) => state.updateTicTacToeMatchScore,
  );
  const reduceMotion = useReducedMotion();
  const [playerSymbol, setPlayerSymbol] = useState<TicTacToeSymbol>("X");
  const computerSymbol = useMemo(
    () => getOtherSymbol(playerSymbol),
    [playerSymbol],
  );
  const [board, setBoard] = useState<TicTacToeBoard>(EMPTY_BOARD);
  const [turn, setTurn] = useState<Turn>("player");
  const [winningCells, setWinningCells] = useState<number[]>([]);
  const [roundResult, setRoundResult] = useState<TicTacToeResult>(null);
  const [matchLength, setMatchLength] = useState<MatchLength>(
    ticTacToeMatchScore.matchLength,
  );
  const [playerScore, setPlayerScore] = useState(ticTacToeMatchScore.playerScore);
  const [computerScore, setComputerScore] = useState(
    ticTacToeMatchScore.computerScore,
  );
  const [drawCount, setDrawCount] = useState(ticTacToeMatchScore.draws);
  const [matchResult, setMatchResult] = useState<TicTacToeResult>(null);
  const squareRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const computerMoveTokenRef = useRef(0);

  const roundOver = roundResult !== null;
  const neededWins = getNeededWins(matchLength);
  const computerThinking = turn === "computer" && !roundOver && !matchResult;

  const finishRound = useCallback((
    nextBoard: TicTacToeBoard,
    result: TicTacToeResult,
    cells: number[],
  ) => {
    setBoard(nextBoard);
    setWinningCells(cells);
    setRoundResult(result);

    if (result === "player") {
      const nextPlayerScore = playerScore + 1;
      setPlayerScore(nextPlayerScore);
      updateTicTacToeMatchScore({ playerScore: nextPlayerScore });
      recordGameResult("tic-tac-toe", "win");
      if (nextPlayerScore >= neededWins) {
        setMatchResult("player");
      }
    } else if (result === "computer") {
      const nextComputerScore = computerScore + 1;
      setComputerScore(nextComputerScore);
      updateTicTacToeMatchScore({ computerScore: nextComputerScore });
      recordGameResult("tic-tac-toe", "loss");
      if (nextComputerScore >= neededWins) {
        setMatchResult("computer");
      }
    } else if (result === "draw") {
      setDrawCount((value) => value + 1);
      updateTicTacToeMatchScore({ draws: drawCount + 1 });
      recordGameResult("tic-tac-toe", "draw");
    }
  }, [
    computerScore,
    drawCount,
    neededWins,
    playerScore,
    recordGameResult,
    updateTicTacToeMatchScore,
  ]);

  const evaluateMove = useCallback((nextBoard: TicTacToeBoard, nextTurn: Turn) => {
    const winner = getWinner(nextBoard);

    if (winner.winner === playerSymbol) {
      finishRound(nextBoard, "player", winner.winningCells);
      return;
    }

    if (winner.winner === computerSymbol) {
      finishRound(nextBoard, "computer", winner.winningCells);
      return;
    }

    if (winner.isDraw) {
      finishRound(nextBoard, "draw", []);
      return;
    }

    setBoard(nextBoard);
    setTurn(nextTurn);
  }, [computerSymbol, finishRound, playerSymbol]);

  function handlePlayerMove(index: number) {
    if (
      board[index] ||
      turn !== "player" ||
      roundOver ||
      matchResult ||
      computerThinking
    ) {
      return;
    }

    recordRecentlyPlayed("tic-tac-toe");
    const nextBoard = [...board];
    nextBoard[index] = playerSymbol;
    evaluateMove(nextBoard, "computer");
  }

  function restartRound() {
    setBoard([...EMPTY_BOARD]);
    setWinningCells([]);
    setRoundResult(null);
    setTurn(playerSymbol === "X" ? "player" : "computer");
  }

  function resetMatch(nextMatchLength = matchLength) {
    if (
      settings.confirmBeforeRestart &&
      (playerScore > 0 || computerScore > 0 || drawCount > 0) &&
      !window.confirm("Reset the current Tic-Tac-Toe match?")
    ) {
      return;
    }

    setPlayerScore(0);
    setComputerScore(0);
    setDrawCount(0);
    setMatchResult(null);
    updateTicTacToeMatchScore({
      playerScore: 0,
      computerScore: 0,
      draws: 0,
      matchLength: nextMatchLength,
    });
    restartRound();
  }

  function handleSymbolChange(symbol: TicTacToeSymbol) {
    setPlayerSymbol(symbol);
    setPlayerScore(0);
    setComputerScore(0);
    setDrawCount(0);
    setMatchResult(null);
    updateTicTacToeMatchScore({
      playerScore: 0,
      computerScore: 0,
      draws: 0,
      matchLength,
    });
    setBoard([...EMPTY_BOARD]);
    setWinningCells([]);
    setRoundResult(null);
    setTurn(symbol === "X" ? "player" : "computer");
  }

  function handleKeyNavigate(index: number, key: string) {
    const movements: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: 3,
      ArrowUp: -3,
    };

    const delta = movements[key];
    if (!delta) {
      return;
    }

    const nextIndex = (index + delta + 9) % 9;
    squareRefs.current[nextIndex]?.focus();
  }

  useEffect(() => {
    if (turn !== "computer" || roundOver || matchResult) {
      return;
    }

    const moveToken = computerMoveTokenRef.current + 1;
    computerMoveTokenRef.current = moveToken;

    const timeoutId = window.setTimeout(() => {
      if (computerMoveTokenRef.current !== moveToken) {
        return;
      }

      const move = getComputerMove({
        board,
        computerSymbol,
        playerSymbol,
        difficulty: settings.ticTacToeDifficulty,
      });

      if (move === -1 || board[move]) {
        return;
      }

      const nextBoard = [...board];
      nextBoard[move] = computerSymbol;
      evaluateMove(nextBoard, "player");
    }, 420);

    return () => {
      window.clearTimeout(timeoutId);
      if (computerMoveTokenRef.current === moveToken) {
        computerMoveTokenRef.current += 1;
      }
    };
  }, [
    board,
    computerSymbol,
    evaluateMove,
    matchResult,
    playerSymbol,
    roundOver,
    settings.ticTacToeDifficulty,
    turn,
  ]);

  const resultText =
    matchResult === "player"
      ? "You won the match"
      : matchResult === "computer"
        ? "Computer won the match"
        : roundResult === "player"
          ? "You won the round"
          : roundResult === "computer"
            ? "Computer won the round"
            : roundResult === "draw"
              ? "Round drawn"
              : "";

  return (
    <main className="flex-1">
      <PageContainer className="grid gap-6 py-8 md:py-12">
        <Link
          href="/#games"
          className="inline-flex w-fit items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-slate-300 transition hover:border-cyan-300/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to games
        </Link>

        <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <Card className="relative p-4 md:p-5">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">
                  Player vs Computer
                </p>
                <h1 className="mt-2 text-4xl font-black text-white md:text-6xl">
                  Tic-Tac-Toe
                </h1>
              </div>
              <div
                role="status"
                aria-live="polite"
                className="rounded-md border border-white/10 bg-white/[0.04] p-3 text-right"
              >
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Current turn
                </p>
                <p className="text-xl font-black text-white">
                  {roundOver
                    ? "Round over"
                    : computerThinking
                      ? "Computer thinking..."
                    : turn === "player"
                      ? `Player (${playerSymbol})`
                      : `Computer (${computerSymbol})`}
                </p>
              </div>
            </div>

            <div className="relative mx-auto grid max-w-xl grid-cols-3 gap-3">
              {board.map((cell, index) => (
                <Square
                  key={index}
                  index={index}
                  value={cell}
                  highlighted={winningCells.includes(index)}
                  disabled={
                    Boolean(cell) ||
                    turn !== "player" ||
                    roundOver ||
                    computerThinking
                  }
                  onMove={handlePlayerMove}
                  onKeyNavigate={handleKeyNavigate}
                  reduceMotion={Boolean(reduceMotion || settings.reducedMotion)}
                  buttonRef={(element) => {
                    squareRefs.current[index] = element;
                  }}
                />
              ))}
              {winningCells.length > 0 ? (
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute rounded-full bg-cyan-200 shadow-[0_0_24px_rgba(103,232,249,0.75)] transition-all duration-300",
                    getWinningLineClass(winningCells),
                  )}
                />
              ) : null}
            </div>
          </Card>

          <aside className="grid content-start gap-4">
            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Score
              </h2>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ["Player", playerScore],
                  ["Computer", computerScore],
                  ["Draws", drawCount],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-md border border-white/10 bg-white/[0.04] p-3"
                  >
                    <dt className="text-xs font-semibold uppercase text-slate-500">
                      {label}
                    </dt>
                    <dd className="mt-1 text-2xl font-black text-white">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Player symbol
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["X", "O"] as const).map((symbol) => (
                  <Button
                    key={symbol}
                    type="button"
                    variant={playerSymbol === symbol ? "primary" : "secondary"}
                    onClick={() => handleSymbolChange(symbol)}
                  >
                    {symbol}
                  </Button>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Difficulty
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((difficulty) => (
                  <Button
                    key={difficulty}
                    type="button"
                    variant={
                      settings.ticTacToeDifficulty === difficulty
                        ? "primary"
                        : "secondary"
                    }
                    className="capitalize"
                    onClick={() => setTicTacToeDifficulty(difficulty)}
                  >
                    {difficultyLabels[difficulty]}
                  </Button>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Match
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {MATCH_LENGTHS.map((length) => (
                  <Button
                    key={length}
                    type="button"
                    variant={matchLength === length ? "primary" : "secondary"}
                    onClick={() => {
                      setMatchLength(length);
                      resetMatch(length);
                    }}
                  >
                    Best of {length}
                  </Button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button type="button" variant="secondary" onClick={restartRound}>
                  <RotateCcw aria-hidden className="size-4" />
                  Restart Round
                </Button>
                <Button type="button" variant="ghost" onClick={() => resetMatch()}>
                  Reset Match
                </Button>
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                How to play
              </h2>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-300">
                <li>Pick X or O, then claim empty squares.</li>
                <li>Use Tab to reach the board and arrow keys to move focus.</li>
                <li>Three in a row wins the round.</li>
                <li>Hard difficulty uses a minimax computer opponent.</li>
              </ul>
            </SectionCard>
          </aside>
        </section>

        {roundResult ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tic-tac-toe-result-title"
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur"
          >
            <div className="w-full max-w-sm rounded-lg border border-cyan-300/30 bg-slate-950 p-5 text-center shadow-2xl">
              <h2
                id="tic-tac-toe-result-title"
                className="text-3xl font-black text-white"
              >
                {matchResult ? "Match Winner" : resultText}
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                {matchResult ? `${resultText}. ` : null}
                Player {playerScore} - Computer {computerScore} - Draws{" "}
                {drawCount}
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Button onClick={() => (matchResult ? resetMatch() : restartRound())}>
                  <RotateCcw aria-hidden className="size-4" />
                  {matchResult ? "New Match" : "Next Round"}
                </Button>
                <ButtonLink href="/" variant="secondary">
                  <Home aria-hidden className="size-4" />
                  Return Home
                </ButtonLink>
              </div>
            </div>
          </div>
        ) : null}
      </PageContainer>
    </main>
  );
}
