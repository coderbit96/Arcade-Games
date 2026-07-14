import {
  getFinalStep,
  getPositionForStep,
  isHomePathStep,
  isSafePosition,
  positionsEqual,
  tokenOccupiesCommonPath,
} from "@/games/ludo/board-path";
import { PLAYER_YARDS } from "@/games/ludo/constants";
import type {
  BoardPosition,
  LudoGameState,
  LudoPlayer,
  LudoToken,
  PlayerColor,
} from "@/games/ludo/types";

export function getCurrentPlayer(state: LudoGameState): LudoPlayer {
  return (
    state.players.find((player) => player.color === state.currentPlayer) ??
    state.players[0]
  );
}

export function getTokenById(state: LudoGameState, tokenId: string) {
  for (const player of state.players) {
    const token = player.tokens.find((candidate) => candidate.id === tokenId);
    if (token) {
      return token;
    }
  }

  return null;
}

function getTokensAtPosition(
  state: LudoGameState,
  position: BoardPosition | null,
) {
  return state.players
    .flatMap((player) => player.tokens)
    .filter((token) => positionsEqual(token.boardPosition, position));
}

function getBlockAtPosition(
  state: LudoGameState,
  position: BoardPosition | null,
  ownerToIgnore?: PlayerColor,
) {
  if (!position) {
    return null;
  }

  for (const player of state.players) {
    if (player.color === ownerToIgnore) {
      continue;
    }

    const tokens = player.tokens.filter(
      (token) =>
        tokenOccupiesCommonPath(token) &&
        !isSafePosition(token.boardPosition) &&
        positionsEqual(token.boardPosition, position),
    );

    if (tokens.length >= 2) {
      return {
        color: player.color,
        tokens,
      };
    }
  }

  return null;
}

function pathHasOpponentBlock(
  state: LudoGameState,
  token: LudoToken,
  targetStep: number,
) {
  for (let step = token.currentStep + 1; step <= targetStep; step += 1) {
    if (isHomePathStep(step)) {
      continue;
    }

    const position = getPositionForStep(token.playerColor, step);
    const block = getBlockAtPosition(state, position, token.playerColor);

    if (block) {
      return true;
    }
  }

  return false;
}

export function canTokenMove(state: LudoGameState, token: LudoToken) {
  const diceValue = state.diceValue;

  if (
    !diceValue ||
    !state.diceRolled ||
    state.isTokenMoving ||
    state.gameStatus !== "playing" ||
    state.winner ||
    token.playerColor !== state.currentPlayer ||
    token.hasFinished
  ) {
    return false;
  }

  if (token.status === "yard") {
    const startPosition = getPositionForStep(token.playerColor, 0);
    return diceValue === 6 && !getBlockAtPosition(state, startPosition, token.playerColor);
  }

  const targetStep = token.currentStep + diceValue;
  const finalStep = getFinalStep(token.playerColor);

  if (targetStep > finalStep) {
    return false;
  }

  return !pathHasOpponentBlock(state, token, targetStep);
}

export function getValidTokenIds(state: LudoGameState) {
  return getCurrentPlayer(state)
    .tokens.filter((token) => canTokenMove(state, token))
    .map((token) => token.id);
}

export function applyCanMoveFlags(state: LudoGameState): LudoGameState {
  const validMoves = getValidTokenIds(state);

  return {
    ...state,
    validMoves,
    players: state.players.map((player) => ({
      ...player,
      tokens: player.tokens.map((token) => ({
        ...token,
        canMove: validMoves.includes(token.id),
      })),
    })),
  };
}

export function getCaptureOnLanding(
  state: LudoGameState,
  mover: LudoToken,
  landingPosition: BoardPosition | null,
) {
  if (
    !landingPosition ||
    isHomePathStep(mover.currentStep) ||
    isSafePosition(landingPosition)
  ) {
    return [];
  }

  const opponentTokens = getTokensAtPosition(state, landingPosition).filter(
    (token) =>
      token.playerColor !== mover.playerColor &&
      token.status === "active" &&
      !isSafePosition(token.boardPosition),
  );

  return opponentTokens.length === 1 ? opponentTokens : [];
}

export function sendTokenToYard(token: LudoToken, yardIndex: number): LudoToken {
  return {
    ...token,
    currentStep: -1,
    boardPosition: PLAYER_YARDS[token.playerColor][yardIndex],
    status: "yard",
    canMove: false,
    hasFinished: false,
  };
}

export function getNextPlayer(state: LudoGameState): PlayerColor {
  const currentIndex = state.players.findIndex(
    (player) => player.color === state.currentPlayer,
  );
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % state.players.length;

  return state.players[nextIndex]?.color ?? "red";
}
