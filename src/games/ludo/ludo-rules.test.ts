import { describe, expect, it } from "vitest";
import { createInitialLudoState } from "@/games/ludo/constants";
import { chooseComputerToken } from "@/games/ludo/computer-ai";
import { rollLudoDice } from "@/games/ludo/dice";
import { getFinalStep, getPositionForStep } from "@/games/ludo/board-path";
import { getMovementSteps } from "@/games/ludo/movement";
import { ludoReducer } from "@/games/ludo/reducer";
import { applyCanMoveFlags, getTokenById } from "@/games/ludo/rules";
import type { LudoGameState } from "@/games/ludo/types";

function createCaptureState(redStep: number, greenStep: number): LudoGameState {
  const redPosition = getPositionForStep("red", redStep);
  const greenPosition = getPositionForStep("red", greenStep);
  const state = createInitialLudoState("pass-and-play");

  return applyCanMoveFlags({
    ...state,
    currentPlayer: "red",
    diceValue: greenStep - redStep,
    diceRolled: true,
    gameStatus: "playing",
    players: state.players.map((player) => {
      if (player.color === "red") {
        return {
          ...player,
          isCurrentPlayer: true,
          tokens: player.tokens.map((token, index) =>
            index === 0
              ? {
                  ...token,
                  currentStep: redStep,
                  boardPosition: redPosition,
                  status: "active",
                }
              : token,
          ),
        };
      }

      if (player.color === "green") {
        return {
          ...player,
          isCurrentPlayer: false,
          tokens: player.tokens.map((token, index) =>
            index === 0
              ? {
                  ...token,
                  currentStep: 10,
                  boardPosition: greenPosition,
                  status: "active",
                }
              : token,
          ),
        };
      }

      return {
        ...player,
        isCurrentPlayer: false,
      };
    }),
  });
}

function moveTokenThroughReducer(state: LudoGameState, tokenId: string) {
  let nextState = ludoReducer(state, { type: "begin-token-move", tokenId });
  const token = getTokenById(nextState, tokenId);

  if (!token || !nextState.diceValue) {
    return nextState;
  }

  for (const step of getMovementSteps(token, nextState.diceValue)) {
    nextState = ludoReducer(nextState, {
      type: "animate-token-step",
      tokenId,
      step: step.step,
      position: step.position,
    });
  }

  return ludoReducer(nextState, { type: "complete-token-move", tokenId });
}

function createRedTokenState(step: number, diceValue: number) {
  const initialState = createInitialLudoState("pass-and-play");

  return applyCanMoveFlags({
    ...initialState,
    currentPlayer: "red",
    diceValue,
    diceRolled: true,
    gameStatus: "playing",
    players: initialState.players.map((player) => ({
      ...player,
      isCurrentPlayer: player.color === "red",
      tokens: player.tokens.map((token, index) =>
        player.color === "red" && index === 0
          ? {
              ...token,
              currentStep: step,
              boardPosition: getPositionForStep("red", step),
              status: step >= 48 ? "home-path" : "active",
              hasFinished: false,
            }
          : token,
      ),
    })),
  });
}

describe("ludo rules", () => {
  it("uses a mockable dice random function", () => {
    expect(rollLudoDice(() => 0)).toBe(1);
    expect(rollLudoDice(() => 0.999)).toBe(6);
  });

  it("always rolls dice values from one to six", () => {
    expect(rollLudoDice(() => 0.16)).toBe(1);
    expect(rollLudoDice(() => 0.34)).toBe(3);
    expect(rollLudoDice(() => 0.84)).toBe(6);
  });

  it("opens a token from the yard only after rolling six", () => {
    let state = ludoReducer(createInitialLudoState("pass-and-play"), {
      type: "start-game",
      gameMode: "pass-and-play",
    });

    state = ludoReducer(state, { type: "roll-dice", value: 6 });
    expect(state.validMoves).toContain("red-1");

    state = moveTokenThroughReducer(state, "red-1");
    const token = getTokenById(state, "red-1");

    expect(token?.status).toBe("active");
    expect(token?.currentStep).toBe(0);
  });

  it("moves a token by the dice value", () => {
    const state = createRedTokenState(0, 3);
    const movedState = moveTokenThroughReducer(state, "red-1");
    const token = getTokenById(movedState, "red-1");

    expect(token?.currentStep).toBe(3);
    expect(token?.boardPosition).toEqual(getPositionForStep("red", 3));
  });

  it("requires an exact value to enter the final home cell", () => {
    const finalStep = getFinalStep("red");
    const tooFarState = createRedTokenState(finalStep - 1, 2);
    const exactState = createRedTokenState(finalStep - 1, 1);

    expect(tooFarState.validMoves).not.toContain("red-1");
    expect(exactState.validMoves).toContain("red-1");
  });

  it("grants an extra turn after rolling six", () => {
    let state = ludoReducer(createInitialLudoState("pass-and-play"), {
      type: "start-game",
      gameMode: "pass-and-play",
    });

    state = ludoReducer(state, { type: "roll-dice", value: 6 });
    state = moveTokenThroughReducer(state, "red-1");

    expect(state.currentPlayer).toBe("red");
    expect(state.diceRolled).toBe(false);
    expect(state.turnNumber).toBe(1);
  });

  it("cancels the turn after three consecutive sixes", () => {
    const state = {
      ...createInitialLudoState("pass-and-play"),
      gameStatus: "playing" as const,
      consecutiveSixCount: 2,
    };
    const nextState = ludoReducer(state, { type: "roll-dice", value: 6 });

    expect(nextState.currentPlayer).toBe("green");
    expect(nextState.consecutiveSixCount).toBe(0);
    expect(nextState.notification).toBe("Third consecutive six. Turn cancelled.");
  });

  it("captures one opponent token on a non-safe cell", () => {
    let state = createCaptureState(0, 1);

    state = ludoReducer(state, { type: "begin-token-move", tokenId: "red-1" });
    state = ludoReducer(state, {
      type: "animate-token-step",
      tokenId: "red-1",
      step: 1,
      position: getPositionForStep("red", 1)!,
    });
    state = ludoReducer(state, { type: "complete-token-move", tokenId: "red-1" });

    const greenToken = state.players
      .find((player) => player.color === "green")!
      .tokens.find((token) => token.id === "green-1")!;

    expect(greenToken.status).toBe("yard");
    expect(state.lastCapture?.capturedTokenId).toBe("green-1");
    expect(state.currentPlayer).toBe("red");
  });

  it("does not capture an opponent token on a safe cell", () => {
    let state = createCaptureState(7, 8);

    state = ludoReducer(state, { type: "begin-token-move", tokenId: "red-1" });
    state = ludoReducer(state, {
      type: "animate-token-step",
      tokenId: "red-1",
      step: 8,
      position: getPositionForStep("red", 8)!,
    });
    state = ludoReducer(state, { type: "complete-token-move", tokenId: "red-1" });

    const greenToken = state.players
      .find((player) => player.color === "green")!
      .tokens.find((token) => token.id === "green-1")!;

    expect(greenToken.status).toBe("active");
    expect(state.lastCapture).toBeNull();
  });

  it("prevents landing on an opponent block", () => {
    const position = getPositionForStep("red", 1);
    const state = createCaptureState(0, 1);
    const blockedState = applyCanMoveFlags({
      ...state,
      players: state.players.map((player) =>
        player.color === "green"
          ? {
              ...player,
              tokens: player.tokens.map((token, index) =>
                index < 2
                  ? {
                      ...token,
                      currentStep: 10 + index,
                      boardPosition: position,
                      status: "active",
                    }
                  : token,
              ),
            }
          : player,
      ),
    });

    expect(blockedState.validMoves).not.toContain("red-1");
  });

  it("hard computer chooses a finishing move", () => {
    const initialState = createInitialLudoState("computer");
    const finalStep = getFinalStep("green");
    const state = applyCanMoveFlags({
      ...initialState,
      currentPlayer: "green",
      diceValue: 1,
      diceRolled: true,
      gameStatus: "playing",
      players: initialState.players.map((player) => ({
        ...player,
        isCurrentPlayer: player.color === "green",
        tokens: player.tokens.map((token, index) => {
          if (player.color !== "green") {
            return token;
          }

          if (index === 0) {
            return {
              ...token,
              currentStep: finalStep - 1,
              boardPosition: getPositionForStep("green", finalStep - 1),
              status: "home-path",
            };
          }

          if (index === 1) {
            return {
              ...token,
              currentStep: 0,
              boardPosition: getPositionForStep("green", 0),
              status: "active",
            };
          }

          return token;
        }),
      })),
    });

    expect(chooseComputerToken(state, "hard", () => 0)?.id).toBe("green-1");
  });

  it("hard computer chooses a capture when available", () => {
    const initialState = createInitialLudoState("computer");
    const capturePosition = getPositionForStep("green", 1);
    const state = applyCanMoveFlags({
      ...initialState,
      currentPlayer: "green",
      diceValue: 1,
      diceRolled: true,
      gameStatus: "playing",
      players: initialState.players.map((player) => ({
        ...player,
        isCurrentPlayer: player.color === "green",
        tokens: player.tokens.map((token, index) => {
          if (player.color === "red" && index === 0) {
            return {
              ...token,
              currentStep: 1,
              boardPosition: capturePosition,
              status: "active",
            };
          }

          if (player.color === "green" && index === 0) {
            return {
              ...token,
              currentStep: 0,
              boardPosition: getPositionForStep("green", 0),
              status: "active",
            };
          }

          if (player.color === "green" && index === 1) {
            return {
              ...token,
              currentStep: 20,
              boardPosition: getPositionForStep("green", 20),
              status: "active",
            };
          }

          return token;
        }),
      })),
    });

    expect(chooseComputerToken(state, "hard", () => 0)?.id).toBe("green-1");
  });

  it("declares a winner after all four tokens finish", () => {
    const finalStep = getFinalStep("red");
    let state = createRedTokenState(finalStep - 1, 1);

    state = {
      ...state,
      players: state.players.map((player) =>
        player.color === "red"
          ? {
              ...player,
              tokens: player.tokens.map((token, index) =>
                index > 0
                  ? {
                      ...token,
                      currentStep: finalStep,
                      boardPosition: getPositionForStep("red", finalStep),
                      status: "finished",
                      hasFinished: true,
                    }
                  : token,
              ),
            }
          : player,
      ),
    };

    const finishedState = moveTokenThroughReducer(state, "red-1");

    expect(finishedState.winner).toBe("red");
    expect(finishedState.gameStatus).toBe("finished");
  });
});
