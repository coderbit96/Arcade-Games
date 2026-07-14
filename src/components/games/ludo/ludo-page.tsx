"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  ArrowLeft,
  DoorOpen,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, SectionCard } from "@/components/ui/card";
import { chooseComputerToken } from "@/games/ludo/computer-ai";
import {
  createBoardCells,
  createInitialLudoState,
  LUDO_BOARD_SIZE,
} from "@/games/ludo/constants";
import { rollLudoDice } from "@/games/ludo/dice";
import { getMovementSteps } from "@/games/ludo/movement";
import { ludoReducer } from "@/games/ludo/reducer";
import { getTokenById } from "@/games/ludo/rules";
import type {
  GameMode as LudoGameMode,
  LudoBoardCell,
  LudoGameState,
  LudoToken,
  PlayerColor,
} from "@/games/ludo/types";
import { useArcadeSettings } from "@/hooks/settings/use-arcade-settings";
import { cn } from "@/lib/class-names";
import { useGameStore } from "@/store/game-store";

const boardCells = createBoardCells();
const ANIMATION_STEP_MS = 120;

const colorClasses: Record<PlayerColor, string> = {
  red: "border-rose-300/50 bg-rose-500/20 text-rose-100",
  green: "border-emerald-300/50 bg-emerald-500/20 text-emerald-100",
  yellow: "border-yellow-200/60 bg-yellow-300/25 text-yellow-100",
  blue: "border-sky-300/50 bg-sky-500/20 text-sky-100",
};

const tokenColorClasses: Record<PlayerColor, string> = {
  red: "border-rose-100 bg-rose-500 text-white",
  green: "border-emerald-100 bg-emerald-500 text-white",
  yellow: "border-yellow-100 bg-yellow-300 text-slate-950",
  blue: "border-sky-100 bg-sky-500 text-white",
};

function getCellClassName(cell: LudoBoardCell) {
  if (cell.type === "center" && cell.color) {
    return cn(colorClasses[cell.color], "border-[#2a2019]/40");
  }

  if (cell.type === "center") {
    return "border-[#2a2019]/40 bg-slate-900 text-white";
  }

  if (cell.type === "yard" && cell.color) {
    return cn(colorClasses[cell.color], "border-[#2a2019]/25");
  }

  if (cell.type === "home-path" && cell.color) {
    return cn(colorClasses[cell.color], "border-[#2a2019]/40 shadow-inner");
  }

  if (cell.type === "start" && cell.color) {
    return cn(colorClasses[cell.color], "border-[#2a2019]/40 ring-2 ring-white/70");
  }

  if (cell.type === "safe") {
    return "border-[#2a2019]/40 bg-white text-yellow-400";
  }

  if (cell.type === "path") {
    return "border-[#2a2019]/40 bg-white text-slate-950";
  }

  return "border-[#2a2019]/10 bg-[#8a7766]";
}

function isYardStarCell(cell: LudoBoardCell) {
  return (
    (cell.color === "red" && cell.row === 3 && cell.col === 3) ||
    (cell.color === "green" && cell.row === 3 && cell.col === 11) ||
    (cell.color === "yellow" && cell.row === 11 && cell.col === 11) ||
    (cell.color === "blue" && cell.row === 11 && cell.col === 3)
  );
}

function getTokensForCell(state: LudoGameState, cell: LudoBoardCell) {
  return state.players
    .flatMap((player) => player.tokens)
    .filter(
      (token) =>
        token.boardPosition?.row === cell.row && token.boardPosition.col === cell.col,
    );
}

function formatDuration(start: string | null, end: string | null) {
  if (!start || !end) {
    return "0:00";
  }

  const seconds = Math.max(
    0,
    Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000),
  );
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function Token({
  token,
  movable,
  captured,
  selected,
  onSelect,
}: {
  token: LudoToken;
  movable: boolean;
  captured: boolean;
  selected: boolean;
  onSelect: (tokenId: string) => void;
}) {
  return (
    <button
      type="button"
      disabled={!movable}
      onClick={() => onSelect(token.id)}
      aria-label={`${token.playerColor} token ${token.id}${movable ? ", movable" : ""}`}
      className={cn(
        "relative grid size-5 place-items-center rounded-full border text-[10px] font-black shadow-lg transition before:absolute before:-inset-2 before:content-[''] sm:size-6",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300",
        tokenColorClasses[token.playerColor],
        movable && "scale-110 animate-pulse ring-2 ring-cyan-200",
        selected && "ring-2 ring-fuchsia-200",
        captured && "animate-bounce",
      )}
    >
      {token.id.split("-")[1]}
    </button>
  );
}

function Dice({ value, rolling }: { value: number | null; rolling: boolean }) {
  return (
    <div
      aria-label={value ? `Dice value ${value}` : "Dice not rolled"}
      className={cn(
        "grid size-20 place-items-center rounded-lg border border-cyan-300/30 bg-white/[0.06] text-4xl font-black text-white shadow-[0_0_36px_rgba(103,232,249,0.16)]",
        rolling && "animate-spin",
      )}
    >
      {rolling ? "?" : value ?? "-"}
    </div>
  );
}

export function LudoPage() {
  const { settings, setLudoDifficulty } = useArcadeSettings();
  const recordRecentlyPlayed = useGameStore((state) => state.recordRecentlyPlayed);
  const recordGameResult = useGameStore((state) => state.recordGameResult);
  const saveLudoMatch = useGameStore((state) => state.saveLudoMatch);
  const savedLudoMatch = useGameStore((state) => state.savedLudoMatch);
  const clearSavedLudoMatch = useGameStore((state) => state.clearSavedLudoMatch);
  const [gameMode, setGameMode] = useState<LudoGameMode>("pass-and-play");
  const [state, dispatch] = useReducer(
    ludoReducer,
    createInitialLudoState("pass-and-play"),
  );
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [diceRolling, setDiceRolling] = useState(false);
  const [handoverPlayer, setHandoverPlayer] = useState<PlayerColor | null>(null);
  const recordedWinnerRef = useRef<PlayerColor | null>(null);
  const previousPlayerRef = useRef<PlayerColor>("red");
  const computerActionRef = useRef(false);
  const movementRunRef = useRef(0);

  const currentPlayer = useMemo(
    () => state.players.find((player) => player.color === state.currentPlayer),
    [state.currentPlayer, state.players],
  );

  const computerThinking =
    state.gameMode === "computer" &&
    currentPlayer?.playerType === "computer" &&
    state.gameStatus === "playing" &&
    !state.isTokenMoving &&
    !state.winner;

  const selectedComputerToken = useMemo(() => {
    if (!computerThinking || !state.diceRolled) {
      return null;
    }

    return (
      chooseComputerToken(state, settings.ludoDifficulty, () => 0.99)?.id ?? null
    );
  }, [computerThinking, settings.ludoDifficulty, state]);

  const saveCurrentGame = useCallback(
    (nextState = state) => {
      if (nextState.winner || nextState.gameStatus === "finished") {
        return;
      }

      saveLudoMatch({
        gameMode: nextState.gameMode,
        state: nextState,
        difficulty: settings.ludoDifficulty,
        savedAt: new Date().toISOString(),
      });
    },
    [saveLudoMatch, settings.ludoDifficulty, state],
  );

  function startNewGame(nextMode = gameMode) {
    if (
      settings.confirmBeforeRestart &&
      (state.gameStatus === "playing" || state.gameStatus === "paused") &&
      !window.confirm("Start a new Ludo game?")
    ) {
      return false;
    }

    recordRecentlyPlayed("ludo");
    recordedWinnerRef.current = null;
    setHandoverPlayer(null);
    dispatch({ type: "start-game", gameMode: nextMode });
    return true;
  }

  function handleModeChange(nextMode: LudoGameMode) {
    if (!startNewGame(nextMode)) {
      return;
    }

    setGameMode(nextMode);
  }

  function rollDice(value = rollLudoDice()) {
    if (
      state.gameStatus !== "playing" ||
      state.diceRolled ||
      state.isTokenMoving ||
      state.winner ||
      diceRolling
    ) {
      return;
    }

    setDiceRolling(true);
    window.setTimeout(() => {
      setDiceRolling(false);
      dispatch({ type: "roll-dice", value });
    }, 420);
  }

  const moveToken = useCallback(async (tokenId: string) => {
    if (!state.validMoves.includes(tokenId) || state.isTokenMoving) {
      return;
    }

    const token = getTokenById(state, tokenId);
    if (!token || !state.diceValue) {
      return;
    }

    const steps = getMovementSteps(token, state.diceValue);
    if (steps.length === 0) {
      return;
    }

    const runId = movementRunRef.current + 1;
    movementRunRef.current = runId;

    dispatch({ type: "begin-token-move", tokenId });

    for (const step of steps) {
      await new Promise((resolve) => window.setTimeout(resolve, ANIMATION_STEP_MS));
      if (movementRunRef.current !== runId) {
        return;
      }
      dispatch({
        type: "animate-token-step",
        tokenId,
        step: step.step,
        position: step.position,
      });
    }

    await new Promise((resolve) => window.setTimeout(resolve, ANIMATION_STEP_MS));
    if (movementRunRef.current !== runId) {
      return;
    }
    dispatch({ type: "complete-token-move", tokenId });
  }, [state]);

  useEffect(() => {
    return () => {
      movementRunRef.current += 1;
    };
  }, []);

  function resumeSavedGame() {
    if (!savedLudoMatch) {
      return;
    }

    setGameMode(savedLudoMatch.gameMode);
    setLudoDifficulty(savedLudoMatch.difficulty);
    recordedWinnerRef.current = null;
    setHandoverPlayer(null);
    dispatch({ type: "load-game", state: savedLudoMatch.state });
  }

  useEffect(() => {
    if (
      !state.isTokenMoving &&
      (state.gameStatus === "playing" || state.gameStatus === "paused")
    ) {
      saveCurrentGame(state);
    }
  }, [saveCurrentGame, state]);

  useEffect(() => {
    const handleBeforeUnload = () => saveCurrentGame(state);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveCurrentGame, state]);

  useEffect(() => {
    if (
      state.gameMode === "pass-and-play" &&
      settings.passDeviceOverlayEnabled &&
      state.gameStatus === "playing" &&
      !state.winner &&
      previousPlayerRef.current !== state.currentPlayer
    ) {
      setHandoverPlayer(state.currentPlayer);
    }

    previousPlayerRef.current = state.currentPlayer;
  }, [
    settings.passDeviceOverlayEnabled,
    state.currentPlayer,
    state.gameMode,
    state.gameStatus,
    state.winner,
  ]);

  useEffect(() => {
    if (!state.winner || recordedWinnerRef.current === state.winner) {
      return;
    }

    recordedWinnerRef.current = state.winner;
    recordGameResult("ludo", state.winner === "red" ? "win" : "loss");
    clearSavedLudoMatch();
  }, [clearSavedLudoMatch, recordGameResult, settings, state.winner]);

  useEffect(() => {
    if (
      state.gameMode !== "computer" ||
      currentPlayer?.playerType !== "computer" ||
      state.gameStatus !== "playing" ||
      state.isTokenMoving ||
      state.winner
    ) {
      return;
    }

    if (!state.diceRolled) {
      if (computerActionRef.current) {
        return;
      }

      computerActionRef.current = true;
      const timeoutId = window.setTimeout(() => {
        dispatch({ type: "roll-dice", value: rollLudoDice() });
        computerActionRef.current = false;
      }, 650);
      return () => {
        window.clearTimeout(timeoutId);
        computerActionRef.current = false;
      };
    }

    if (computerActionRef.current) {
      return;
    }

    const token = chooseComputerToken(
      state,
      settings.ludoDifficulty,
      Math.random,
    );
    if (token) {
      computerActionRef.current = true;
      const timeoutId = window.setTimeout(() => {
        void moveToken(token.id).finally(() => {
          computerActionRef.current = false;
        });
      }, 650);
      return () => {
        window.clearTimeout(timeoutId);
        computerActionRef.current = false;
      };
    }
  }, [
    currentPlayer?.playerType,
    moveToken,
    settings,
    settings.ludoDifficulty,
    state,
  ]);

  const hideBoardActions = Boolean(handoverPlayer);
  const diceDisabled =
    state.gameStatus !== "playing" ||
    state.diceRolled ||
    state.isTokenMoving ||
    Boolean(state.winner) ||
    diceRolling ||
    hideBoardActions;
  const winnerPlayer = state.players.find((player) => player.color === state.winner);

  return (
    <main className="flex-1">
      <PageContainer className="grid gap-6 py-8 md:py-12">
        <button
          type="button"
          onClick={() => setShowExitConfirm(true)}
          className="inline-flex w-fit items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-slate-300 transition hover:border-cyan-300/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to games
        </button>

        <section className="grid gap-4 xl:grid-cols-[1fr_380px]">
          <Card className="p-4 md:p-5">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">
                  Four player Ludo
                </p>
                <h1 className="mt-2 text-4xl font-black text-white md:text-6xl">
                  Ludo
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
                <p className="text-xl font-black capitalize text-white">
                  {winnerPlayer?.name ?? currentPlayer?.name ?? state.currentPlayer}
                </p>
                {computerThinking ? (
                  <p className="mt-1 text-xs font-semibold text-cyan-200">
                    Computer is thinking
                  </p>
                ) : null}
              </div>
            </div>

            {state.notification ? (
              <div
                role="status"
                className="mb-4 rounded-md border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-100"
              >
                {state.notification}
              </div>
            ) : null}

            <div
              className="grid aspect-square w-full max-w-3xl gap-0 rounded-lg border-[10px] border-[#2b211b] bg-[#8a7766] p-3 shadow-[inset_0_0_0_4px_rgba(0,0,0,0.28)]"
              style={{
                gridTemplateColumns: `repeat(${LUDO_BOARD_SIZE}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${LUDO_BOARD_SIZE}, minmax(0, 1fr))`,
              }}
              aria-label="Ludo board"
            >
              {boardCells.map((cell) => {
                const tokens = getTokensForCell(state, cell);

                return (
                  <div
                    key={`${cell.row}-${cell.col}`}
                    className={cn(
                      "relative grid min-h-0 place-items-center border text-[9px] font-bold",
                      getCellClassName(cell),
                    )}
                    aria-label={`${cell.type} cell row ${cell.row + 1} column ${cell.col + 1}`}
                  >
                    {cell.type === "safe" ? "★" : null}
                    {isYardStarCell(cell) ? (
                      <span className="text-3xl leading-none text-current drop-shadow">
                        ★
                      </span>
                    ) : null}
                    {cell.type === "center" && cell.row === 7 && cell.col === 7
                      ? "★"
                      : null}
                    {tokens.length > 0 ? (
                      <div className="absolute inset-0 grid grid-cols-2 place-items-center gap-0.5 p-0.5">
                        {tokens.map((token) => (
                          <Token
                            key={token.id}
                            token={token}
                            movable={
                              !hideBoardActions &&
                              state.validMoves.includes(token.id)
                            }
                            captured={
                              state.lastCapture?.capturedTokenId === token.id
                            }
                            selected={selectedComputerToken === token.id}
                            onSelect={(tokenId) => {
                              void moveToken(tokenId);
                            }}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <aside className="grid content-start gap-4">
            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Dice
              </h2>
              <div className="mt-3 flex items-center gap-4">
                <Dice value={state.diceValue} rolling={diceRolling} />
                <Button
                  type="button"
                  onClick={() => rollDice()}
                  disabled={diceDisabled}
                >
                  Roll Dice
                </Button>
              </div>
              <p className="mt-3 text-sm text-slate-400">
                {computerThinking
                  ? "Computer is thinking."
                  : state.diceRolled
                  ? state.validMoves.length > 0
                    ? "Select a highlighted token."
                    : "No valid moves."
                  : "Roll once per permitted turn."}
              </p>
              {selectedComputerToken ? (
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
                  Selected: {selectedComputerToken}
                </p>
              ) : null}
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Game mode
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["pass-and-play", "computer"] as const).map((mode) => (
                  <Button
                    key={mode}
                    type="button"
                    variant={gameMode === mode ? "primary" : "secondary"}
                    onClick={() => handleModeChange(mode)}
                  >
                    {mode === "pass-and-play" ? "Pass & Play" : "Vs Computer"}
                  </Button>
                ))}
              </div>
              {savedLudoMatch ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button type="button" variant="secondary" onClick={resumeSavedGame}>
                    Continue Game
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={clearSavedLudoMatch}
                  >
                    Delete Save
                  </Button>
                </div>
              ) : null}
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Computer difficulty
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((difficulty) => (
                  <Button
                    key={difficulty}
                    type="button"
                    variant={
                      settings.ludoDifficulty === difficulty
                        ? "primary"
                        : "secondary"
                    }
                    className="capitalize"
                    onClick={() => setLudoDifficulty(difficulty)}
                  >
                    {difficulty}
                  </Button>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Controls
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button type="button" onClick={() => startNewGame()}>
                  <Play aria-hidden className="size-4" />
                  New Game
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => dispatch({ type: "pause" })}
                  disabled={state.gameStatus !== "playing"}
                >
                  <Pause aria-hidden className="size-4" />
                  Pause
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => dispatch({ type: "resume" })}
                  disabled={state.gameStatus !== "paused"}
                >
                  <Play aria-hidden className="size-4" />
                  Resume
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => startNewGame()}
                >
                  <RotateCcw aria-hidden className="size-4" />
                  Restart
                </Button>
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Players
              </h2>
              <div className="mt-3 grid gap-2">
                {state.players.map((player) => (
                  <div
                    key={player.id}
                    className={cn(
                      "rounded-md border p-3",
                      colorClasses[player.color],
                      player.isCurrentPlayer && "ring-2 ring-cyan-300/50",
                    )}
                  >
                    <label className="block">
                      <span className="sr-only">{player.color} player name</span>
                      <input
                        value={player.name}
                        onChange={(event) =>
                          dispatch({
                            type: "set-player-name",
                            color: player.color,
                            name: event.currentTarget.value,
                          })
                        }
                        className="w-full rounded-md border border-white/10 bg-slate-950/60 px-2 py-1 font-bold text-white outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                      />
                    </label>
                    <p className="text-sm capitalize text-slate-300">
                      {player.playerType} - {player.finishedTokenCount} finished
                    </p>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Move history
              </h2>
              <ul className="mt-3 grid gap-2 text-sm text-slate-300">
                {state.moveHistory.length > 0 ? (
                  state.moveHistory.map((item) => (
                    <li key={`${item.turnNumber}-${item.description}`}>
                      Turn {item.turnNumber}: {item.description}
                    </li>
                  ))
                ) : (
                  <li>No moves yet.</li>
                )}
              </ul>
            </SectionCard>
          </aside>
        </section>

        {showExitConfirm ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ludo-exit-title"
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur"
          >
            <div className="w-full max-w-sm rounded-lg border border-cyan-300/30 bg-slate-950 p-5 text-center shadow-2xl">
              <DoorOpen aria-hidden className="mx-auto size-8 text-cyan-200" />
              <h2
                id="ludo-exit-title"
                className="mt-3 text-2xl font-black text-white"
              >
                Exit Ludo?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Your current unsaved board setup will stay on this screen only.
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowExitConfirm(false)}
                >
                  Continue
                </Button>
                <ButtonLink href="/#games" variant="danger">
                  Exit
                </ButtonLink>
              </div>
            </div>
          </div>
        ) : null}

        {handoverPlayer ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ludo-handover-title"
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/85 p-4 backdrop-blur"
          >
            <div className="w-full max-w-sm rounded-lg border border-cyan-300/30 bg-slate-950 p-5 text-center shadow-2xl">
              <h2
                id="ludo-handover-title"
                className="text-2xl font-black text-white"
              >
                Pass the device to{" "}
                {state.players.find((player) => player.color === handoverPlayer)
                  ?.name ?? `${handoverPlayer} Player`}
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Board actions are paused until the next player starts their turn.
              </p>
              <Button
                type="button"
                className="mt-5"
                onClick={() => setHandoverPlayer(null)}
              >
                Start Turn
              </Button>
            </div>
          </div>
        ) : null}

        {state.winner && winnerPlayer ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ludo-winner-title"
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur"
          >
            <div className="w-full max-w-sm rounded-lg border border-cyan-300/30 bg-slate-950 p-5 text-center shadow-2xl">
              <Trophy aria-hidden className="mx-auto size-9 text-cyan-200" />
              <h2
                id="ludo-winner-title"
                className="mt-3 text-3xl font-black text-white"
              >
                {winnerPlayer.name} wins
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Turns: {state.turnNumber}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Duration: {formatDuration(state.matchStartedAt, state.matchEndedAt)}
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Button onClick={() => startNewGame()}>
                  <RotateCcw aria-hidden className="size-4" />
                  Play Again
                </Button>
                <ButtonLink href="/" variant="secondary">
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
