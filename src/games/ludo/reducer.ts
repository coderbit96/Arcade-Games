import { getFinalStep, getPositionForStep, isHomePathStep } from "@/games/ludo/board-path";
import { createInitialLudoState, PLAYER_YARDS } from "@/games/ludo/constants";
import {
  applyCanMoveFlags,
  getCaptureOnLanding,
  getNextPlayer,
  getTokenById,
  sendTokenToYard,
} from "@/games/ludo/rules";
import type {
  LudoAction,
  LudoGameState,
  LudoMoveHistoryItem,
  LudoToken,
  PlayerColor,
} from "@/games/ludo/types";

function appendHistory(
  state: LudoGameState,
  item: Omit<LudoMoveHistoryItem, "turnNumber" | "playerColor">,
) {
  return [
    {
      turnNumber: state.turnNumber,
      playerColor: state.currentPlayer,
      ...item,
    },
    ...state.moveHistory,
  ].slice(0, 8);
}

function updateCurrentPlayer(state: LudoGameState, nextPlayer: PlayerColor) {
  return {
    ...state,
    currentPlayer: nextPlayer,
    players: state.players.map((player) => ({
      ...player,
      isCurrentPlayer: player.color === nextPlayer,
    })),
  };
}

function advanceTurn(state: LudoGameState, keepTurn: boolean) {
  const nextPlayer = keepTurn ? state.currentPlayer : getNextPlayer(state);

  return updateCurrentPlayer(
    {
      ...state,
      diceValue: null,
      diceRolled: false,
      validMoves: [],
      consecutiveSixCount: keepTurn ? state.consecutiveSixCount : 0,
      turnNumber: keepTurn ? state.turnNumber : state.turnNumber + 1,
      isTokenMoving: false,
    },
    nextPlayer,
  );
}

function updateToken(
  state: LudoGameState,
  tokenId: string,
  updater: (token: LudoToken, tokenIndex: number) => LudoToken,
) {
  return {
    ...state,
    players: state.players.map((player) => ({
      ...player,
      tokens: player.tokens.map((token, index) =>
        token.id === tokenId ? updater(token, index) : token,
      ),
    })),
  };
}

function recalculateFinishedCounts(state: LudoGameState) {
  return {
    ...state,
    players: state.players.map((player) => ({
      ...player,
      finishedTokenCount: player.tokens.filter((token) => token.hasFinished)
        .length,
    })),
  };
}

function declareWinnerIfNeeded(state: LudoGameState) {
  const winner = state.players.find(
    (player) => player.finishedTokenCount === player.tokens.length,
  );

  if (!winner) {
    return state;
  }

  return {
    ...state,
    winner: winner.color,
    gameStatus: "finished" as const,
    isTokenMoving: false,
    validMoves: [],
    notification: `${winner.name} wins the match.`,
    matchEndedAt: new Date().toISOString(),
  };
}

function cancelThirdSix(state: LudoGameState, diceValue: number) {
  const history = appendHistory(state, {
    diceValue,
    description: `${state.currentPlayer} rolled a third six and lost the turn`,
  });

  return advanceTurn(
    {
      ...state,
      diceValue,
      diceRolled: true,
      consecutiveSixCount: 0,
      moveHistory: history,
      notification: "Third consecutive six. Turn cancelled.",
    },
    false,
  );
}

function rollDice(state: LudoGameState, value: number) {
  if (
    state.gameStatus !== "playing" ||
    state.diceRolled ||
    state.isTokenMoving ||
    state.winner
  ) {
    return state;
  }

  const consecutiveSixCount = value === 6 ? state.consecutiveSixCount + 1 : 0;

  if (consecutiveSixCount > 2) {
    return cancelThirdSix(state, value);
  }

  const rolledState = applyCanMoveFlags({
    ...state,
    diceValue: value,
    diceRolled: true,
    consecutiveSixCount,
    moveHistory: appendHistory(state, {
      diceValue: value,
      description: `${state.currentPlayer} rolled ${value}`,
    }),
    notification: null,
  });

  if (rolledState.validMoves.length === 0) {
    return advanceTurn(
      {
        ...rolledState,
        moveHistory: appendHistory(rolledState, {
          diceValue: value,
          description: `${state.currentPlayer} had no valid moves`,
        }),
        notification: "No valid moves. Turn skipped.",
      },
      value === 6,
    );
  }

  return rolledState;
}

function beginTokenMove(state: LudoGameState, tokenId: string) {
  if (!state.validMoves.includes(tokenId) || state.isTokenMoving) {
    return state;
  }

  return {
    ...state,
    isTokenMoving: true,
    validMoves: [],
    players: state.players.map((player) => ({
      ...player,
      tokens: player.tokens.map((token) => ({
        ...token,
        canMove: false,
      })),
    })),
  };
}

function animateTokenStep(
  state: LudoGameState,
  tokenId: string,
  step: number,
  position: { row: number; col: number },
) {
  return updateToken(state, tokenId, (token) => ({
    ...token,
    currentStep: step,
    boardPosition: position,
    status:
      step === getFinalStep(token.playerColor)
        ? "finished"
        : isHomePathStep(step)
          ? "home-path"
          : "active",
    hasFinished: step === getFinalStep(token.playerColor),
  }));
}

function completeTokenMove(state: LudoGameState, tokenId: string) {
  const movedToken = getTokenById(state, tokenId);
  if (!movedToken || !state.diceValue) {
    return state;
  }

  const finalStep = getFinalStep(movedToken.playerColor);
  const finalPosition = getPositionForStep(
    movedToken.playerColor,
    movedToken.currentStep,
  );
  const tokenAtFinal = {
    ...movedToken,
    boardPosition: finalPosition,
    status:
      movedToken.currentStep === finalStep
        ? "finished"
        : isHomePathStep(movedToken.currentStep)
          ? "home-path"
          : "active",
    hasFinished: movedToken.currentStep === finalStep,
  } satisfies LudoToken;

  let nextState = updateToken(state, tokenId, () => tokenAtFinal);
  const captures = getCaptureOnLanding(nextState, tokenAtFinal, finalPosition);
  let capturedTokenId: string | null = null;

  for (const capturedToken of captures) {
    capturedTokenId = capturedToken.id;
    nextState = updateToken(nextState, capturedToken.id, (_token, index) =>
      sendTokenToYard(capturedToken, index % PLAYER_YARDS[capturedToken.playerColor].length),
    );
  }

  nextState = recalculateFinishedCounts(nextState);
  nextState = declareWinnerIfNeeded(nextState);

  if (nextState.winner) {
    return {
      ...nextState,
      moveHistory: appendHistory(nextState, {
        tokenId,
        description: `${nextState.currentPlayer} finished the match`,
      }),
    };
  }

  const extraTurn = state.diceValue === 6 || captures.length > 0;
  const completedState = {
    ...nextState,
    lastCapture: capturedTokenId
      ? {
          capturedTokenId,
          byTokenId: tokenId,
        }
      : null,
    notification: capturedTokenId ? `${capturedTokenId} was captured.` : null,
    moveHistory: appendHistory(nextState, {
      tokenId,
      diceValue: state.diceValue,
      description: capturedTokenId
        ? `${tokenId} captured ${capturedTokenId}`
        : `${tokenId} moved ${state.diceValue}`,
    }),
  };

  return applyCanMoveFlags(advanceTurn(completedState, extraTurn));
}

export function ludoReducer(
  state: LudoGameState,
  action: LudoAction,
): LudoGameState {
  switch (action.type) {
    case "start-game":
      return {
        ...createInitialLudoState(action.gameMode),
        gameStatus: "playing",
        matchStartedAt: new Date().toISOString(),
        moveHistory: [
          {
            turnNumber: 1,
            playerColor: "red",
            description: "New game started",
          },
        ],
      };
    case "load-game":
      return applyCanMoveFlags({
        ...action.state,
        isTokenMoving: false,
        lastCapture: null,
        notification: "Saved game restored.",
      });
    case "set-player-name":
      return {
        ...state,
        players: state.players.map((player) =>
          player.color === action.color
            ? {
                ...player,
                name: action.name.trim() || player.name,
              }
            : player,
        ),
      };
    case "pause":
      return state.gameStatus === "playing"
        ? { ...state, gameStatus: "paused" }
        : state;
    case "resume":
      return state.gameStatus === "paused"
        ? { ...state, gameStatus: "playing" }
        : state;
    case "roll-dice":
      return rollDice(state, action.value);
    case "begin-token-move":
      return beginTokenMove(state, action.tokenId);
    case "animate-token-step":
      return animateTokenStep(state, action.tokenId, action.step, action.position);
    case "complete-token-move":
      return completeTokenMove(state, action.tokenId);
    case "clear-notification":
      return { ...state, notification: null, lastCapture: null };
  }
}
