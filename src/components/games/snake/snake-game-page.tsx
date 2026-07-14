"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Home,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, SectionCard } from "@/components/ui/card";
import { SNAKE_GRID_SIZE } from "@/games/snake/constants";
import { SnakeEngine } from "@/games/snake/engine";
import type {
  SnakeDirection,
  SnakeGameState,
  SnakePoint,
} from "@/games/snake/types";
import { useArcadeSettings } from "@/hooks/settings/use-arcade-settings";
import { useGameStore } from "@/store/game-store";
import type { Difficulty } from "@/types/games";

const difficultyLabels: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const keyMap: Record<string, SnakeDirection> = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};

const directionButtons: Array<{
  direction: SnakeDirection;
  label: string;
  icon: typeof ArrowUp;
  className: string;
}> = [
  { direction: "up", label: "Move up", icon: ArrowUp, className: "col-start-2" },
  {
    direction: "left",
    label: "Move left",
    icon: ArrowLeft,
    className: "col-start-1 row-start-2",
  },
  {
    direction: "right",
    label: "Move right",
    icon: ArrowRight,
    className: "col-start-3 row-start-2",
  },
  {
    direction: "down",
    label: "Move down",
    icon: ArrowDown,
    className: "col-start-2 row-start-3",
  },
];

function drawSnakeBoard(
  canvas: HTMLCanvasElement,
  state: SnakeGameState | null,
  dpr: number,
) {
  const context = canvas.getContext("2d");

  if (!context || !state) {
    return;
  }

  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  const cellSize = Math.min(width, height) / SNAKE_GRID_SIZE;

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#020617";
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(103, 232, 249, 0.08)";
  context.lineWidth = 1;
  for (let index = 0; index <= SNAKE_GRID_SIZE; index += 1) {
    const position = index * cellSize;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, height);
    context.stroke();
    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(width, position);
    context.stroke();
  }

  const drawCell = (point: SnakePoint, color: string, inset = 2) => {
    context.fillStyle = color;
    context.fillRect(
      point.x * cellSize + inset,
      point.y * cellSize + inset,
      cellSize - inset * 2,
      cellSize - inset * 2,
    );
  };

  state.snake.forEach((segment, index) => {
    drawCell(segment, index === 0 ? "#67e8f9" : "#34d399", index === 0 ? 1 : 2);
  });

  context.beginPath();
  context.fillStyle = "#fb7185";
  context.arc(
    state.food.x * cellSize + cellSize / 2,
    state.food.y * cellSize + cellSize / 2,
    Math.max(4, cellSize * 0.32),
    0,
    Math.PI * 2,
  );
  context.fill();
}

export function SnakeGamePage() {
  const { settings, setSnakeDifficulty } = useArcadeSettings();
  const snakeHighScore = useGameStore((state) => state.snakeHighScore);
  const setSnakeHighScore = useGameStore((state) => state.setSnakeHighScore);
  const recordGameResult = useGameStore((state) => state.recordGameResult);
  const recordRecentlyPlayed = useGameStore((state) => state.recordRecentlyPlayed);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SnakeEngine | null>(null);
  const dprRef = useRef(1);
  const gameStateRef = useRef<SnakeGameState | null>(null);
  const initialDifficultyRef = useRef(settings.snakeDifficulty);
  const recordedGameOverScoreRef = useRef<number | null>(null);
  const previousScoreRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const [gameState, setGameState] = useState<SnakeGameState | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  const redraw = useCallback((state: SnakeGameState | null) => {
    if (!canvasRef.current) {
      return;
    }

    drawSnakeBoard(canvasRef.current, state, dprRef.current);
  }, []);

  useEffect(() => {
    const engine = new SnakeEngine({
      difficulty: initialDifficultyRef.current,
      onStateChange: (state) => {
        gameStateRef.current = state;
        setGameState(state);
        redraw(state);
      },
    });

    engineRef.current = engine;

    return () => {
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
      }
      engine.stop();
      engineRef.current = null;
    };
  }, [redraw]);

  useEffect(() => {
    engineRef.current?.setDifficulty(settings.snakeDifficulty);
  }, [settings.snakeDifficulty]);

  useEffect(() => {
    const board = boardRef.current;
    const canvas = canvasRef.current;

    if (!board || !canvas) {
      return;
    }

    const resizeCanvas = () => {
      const rect = board.getBoundingClientRect();
      const size = Math.max(280, Math.floor(Math.min(rect.width, rect.height)));
      const dpr = window.devicePixelRatio || 1;
      dprRef.current = dpr;
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      redraw(gameStateRef.current);
    };

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(board);
    resizeCanvas();

    return () => observer.disconnect();
  }, [redraw]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = keyMap[event.code];

      if (event.code === "Space") {
        event.preventDefault();
        const status = engineRef.current?.getState().status;

        if (status === "playing") {
          engineRef.current?.pause();
        } else if (status === "paused") {
          engineRef.current?.resume();
        }

        return;
      }

      if (!direction) {
        return;
      }

      event.preventDefault();
      engineRef.current?.changeDirection(direction);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const shouldPreventScroll =
      gameState?.status === "playing" || gameState?.status === "paused";

    if (!shouldPreventScroll) {
      return;
    }

    const preventTouchScroll = (event: TouchEvent) => {
      if (boardRef.current?.contains(event.target as Node)) {
        event.preventDefault();
      }
    };

    document.body.style.overscrollBehavior = "none";
    window.addEventListener("touchmove", preventTouchScroll, { passive: false });

    return () => {
      document.body.style.overscrollBehavior = "";
      window.removeEventListener("touchmove", preventTouchScroll);
    };
  }, [gameState?.status]);

  useEffect(() => {
    if (!gameState) {
      return;
    }

    previousScoreRef.current = gameState.score;
  }, [gameState, settings]);

  useEffect(() => {
    if (!gameState || gameState.status !== "game-over") {
      return;
    }

    if (recordedGameOverScoreRef.current === gameState.score) {
      return;
    }

    recordedGameOverScoreRef.current = gameState.score;
    setSnakeHighScore(gameState.score);
    recordGameResult("snake", "loss", gameState.score);
  }, [gameState, recordGameResult, setSnakeHighScore, settings]);

  function handleCountdownStart(restart = false) {
    recordedGameOverScoreRef.current = null;
    previousScoreRef.current = 0;
    recordRecentlyPlayed("snake");
    engineRef.current?.pause();
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
    }
    setCountdown(3);

    let nextValue = 3;
    countdownTimerRef.current = window.setInterval(() => {
      nextValue -= 1;

      if (nextValue > 0) {
        setCountdown(nextValue);
        return;
      }

      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      setCountdown(null);

      if (restart) {
        engineRef.current?.restart();
      } else {
        engineRef.current?.start();
      }
    }, 700);
  }

  function handleStart() {
    handleCountdownStart(false);
  }

  function handleRestart() {
    if (
      settings.confirmBeforeRestart &&
      !window.confirm("Restart the current Snake game?")
    ) {
      return;
    }

    handleCountdownStart(true);
  }

  function handleDirection(direction: SnakeDirection) {
    engineRef.current?.changeDirection(direction);
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;

    if (!start) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 24) {
      return;
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      handleDirection(deltaX > 0 ? "right" : "left");
    } else {
      handleDirection(deltaY > 0 ? "down" : "up");
    }
  }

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
          <Card className="p-4 md:p-5">
            <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">
                  Single player
                </p>
                <h1 className="mt-2 text-4xl font-black text-white md:text-6xl">
                  Snake Game
                </h1>
              </div>
              <div
                role="status"
                aria-live="polite"
                className="grid grid-cols-2 gap-3 text-right"
              >
                <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Score
                  </p>
                  <p className="text-3xl font-black text-white">
                    {gameState?.score ?? 0}
                  </p>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    High
                  </p>
                  <p className="text-3xl font-black text-white">
                    {Math.max(snakeHighScore, gameState?.score ?? 0)}
                  </p>
                </div>
              </div>
            </div>

            <div
              ref={boardRef}
              className="relative grid aspect-square w-full touch-none place-items-center overflow-hidden rounded-lg border border-cyan-300/20 bg-slate-950 shadow-[0_0_60px_rgba(8,145,178,0.12)]"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <canvas
                ref={canvasRef}
                className="block max-h-full max-w-full"
                aria-label="Snake game board"
              />
              {countdown ? (
                <div
                  className="absolute inset-0 grid place-items-center bg-slate-950/45 text-8xl font-black text-cyan-200 backdrop-blur-[2px]"
                  aria-live="assertive"
                >
                  {countdown}
                </div>
              ) : null}
              {gameState?.status === "game-over" ? (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="snake-game-over-title"
                  className="absolute inset-0 grid place-items-center bg-slate-950/80 p-6 backdrop-blur-sm"
                >
                  <div className="w-full max-w-sm rounded-lg border border-rose-300/30 bg-slate-950 p-5 text-center shadow-2xl">
                    <h2
                      id="snake-game-over-title"
                      className="text-3xl font-black text-white"
                    >
                      Game Over
                    </h2>
                    <p className="mt-2 text-sm text-slate-300">
                      Final score: {gameState.score}
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      High score: {Math.max(snakeHighScore, gameState.score)}
                    </p>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      <Button onClick={handleRestart}>
                        <RotateCcw aria-hidden className="size-4" />
                        Restart
                      </Button>
                      <ButtonLink href="/" variant="secondary">
                        <Home aria-hidden className="size-4" />
                        Return Home
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </Card>

          <aside className="grid content-start gap-4">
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
                      settings.snakeDifficulty === difficulty
                        ? "primary"
                        : "secondary"
                    }
                    className="capitalize"
                    onClick={() => setSnakeDifficulty(difficulty)}
                    disabled={gameState?.status === "playing"}
                  >
                    {difficultyLabels[difficulty]}
                  </Button>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Controls
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button type="button" onClick={handleStart}>
                  <Play aria-hidden className="size-4" />
                  Start
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => engineRef.current?.pause()}
                  disabled={gameState?.status !== "playing"}
                >
                  <Pause aria-hidden className="size-4" />
                  Pause
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => engineRef.current?.resume()}
                  disabled={gameState?.status !== "paused"}
                >
                  <Play aria-hidden className="size-4" />
                  Resume
                </Button>
                <Button type="button" variant="secondary" onClick={handleRestart}>
                  <RotateCcw aria-hidden className="size-4" />
                  Restart
                </Button>
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Direction pad
              </h2>
              <div className="mt-3 grid grid-cols-3 grid-rows-3 gap-2">
                {directionButtons.map((control) => {
                  const Icon = control.icon;

                  return (
                    <Button
                      key={control.direction}
                      type="button"
                      variant="secondary"
                      size="icon"
                      aria-label={control.label}
                      className={control.className}
                      onClick={() => handleDirection(control.direction)}
                    >
                      <Icon aria-hidden className="size-5" />
                    </Button>
                  );
                })}
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Instructions
              </h2>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-300">
                <li>Use arrow keys or WASD to steer.</li>
                <li>Press Spacebar to pause or resume.</li>
                <li>Swipe on the board or use the direction pad on mobile.</li>
                <li>Eat food to grow and increase your score.</li>
                <li>Avoid walls and your own body.</li>
                <li>Speed increases gradually as your score climbs.</li>
              </ul>
            </SectionCard>
          </aside>
        </section>
      </PageContainer>
    </main>
  );
}
