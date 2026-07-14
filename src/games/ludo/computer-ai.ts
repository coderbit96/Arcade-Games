import {
  getFinalStep,
  isSafePosition,
} from "@/games/ludo/board-path";
import { getMovementSteps } from "@/games/ludo/movement";
import { getCurrentPlayer, getTokenById } from "@/games/ludo/rules";
import type { Difficulty } from "@/types/games";
import type { EvaluatedMove, LudoGameState, LudoToken } from "@/games/ludo/types";

type MoveRandom = () => number;

function pickRandom<T>(items: T[], random: MoveRandom) {
  return items[Math.floor(random() * items.length)] ?? items[0];
}

function getLandingToken(token: LudoToken, state: LudoGameState) {
  if (!state.diceValue) {
    return null;
  }

  const steps = getMovementSteps(token, state.diceValue);
  const landing = steps.at(-1);

  if (!landing) {
    return null;
  }

  return {
    ...token,
    currentStep: landing.step,
    boardPosition: landing.position,
    status: landing.status,
    hasFinished: landing.status === "finished",
  } satisfies LudoToken;
}

function getOpponentTokens(state: LudoGameState, token: LudoToken) {
  return state.players
    .filter((player) => player.color !== token.playerColor)
    .flatMap((player) => player.tokens)
    .filter((candidate) => candidate.status === "active");
}

function wouldCapture(state: LudoGameState, token: LudoToken) {
  const landingToken = getLandingToken(token, state);
  if (!landingToken?.boardPosition || isSafePosition(landingToken.boardPosition)) {
    return false;
  }

  const opponents = getOpponentTokens(state, token).filter(
    (opponent) =>
      opponent.boardPosition?.row === landingToken.boardPosition?.row &&
      opponent.boardPosition.col === landingToken.boardPosition.col &&
      !isSafePosition(opponent.boardPosition),
  );

  return opponents.length === 1;
}

function movesToSafeCell(state: LudoGameState, token: LudoToken) {
  return Boolean(getLandingToken(token, state)?.boardPosition && isSafePosition(getLandingToken(token, state)?.boardPosition ?? null));
}

function isThreatened(state: LudoGameState, token: LudoToken) {
  if (!token.boardPosition || token.status !== "active" || isSafePosition(token.boardPosition)) {
    return false;
  }

  return getOpponentTokens(state, token).some((opponent) => {
    const distance = token.currentStep - opponent.currentStep;
    return distance > 0 && distance <= 6;
  });
}

function createsBlock(state: LudoGameState, token: LudoToken) {
  const landingToken = getLandingToken(token, state);
  if (!landingToken?.boardPosition) {
    return false;
  }

  const ownTokensAtLanding = getCurrentPlayer(state).tokens.filter(
    (candidate) =>
      candidate.id !== token.id &&
      candidate.boardPosition?.row === landingToken.boardPosition?.row &&
      candidate.boardPosition.col === landingToken.boardPosition.col,
  );

  return ownTokensAtLanding.length > 0;
}

function risksCapture(state: LudoGameState, token: LudoToken) {
  const landingToken = getLandingToken(token, state);
  if (!landingToken?.boardPosition || isSafePosition(landingToken.boardPosition)) {
    return false;
  }

  return getOpponentTokens(state, token).some((opponent) => {
    const distance = landingToken.currentStep - opponent.currentStep;
    return distance > 0 && distance <= 6;
  });
}

export function evaluateLudoMove(
  state: LudoGameState,
  tokenId: string,
): EvaluatedMove {
  const token = getTokenById(state, tokenId);
  if (!token || !state.diceValue) {
    return { tokenId, score: Number.NEGATIVE_INFINITY, reasons: ["invalid"] };
  }

  const landingToken = getLandingToken(token, state);
  if (!landingToken) {
    return { tokenId, score: Number.NEGATIVE_INFINITY, reasons: ["invalid"] };
  }

  const reasons: string[] = [];
  let score = 0;
  const finalStep = getFinalStep(token.playerColor);

  if (landingToken.currentStep === finalStep) {
    score += 1000;
    reasons.push("finish");
  }

  if (wouldCapture(state, token)) {
    score += 320;
    reasons.push("capture");
  }

  if (isThreatened(state, token)) {
    score += 120;
    reasons.push("escape-threat");
  }

  if (movesToSafeCell(state, token)) {
    score += 90;
    reasons.push("safe-cell");
  }

  if (token.status === "yard" && state.diceValue === 6) {
    score += 80;
    reasons.push("open-token");
  }

  if (createsBlock(state, token)) {
    score += 70;
    reasons.push("block");
  }

  score += landingToken.currentStep * 2;
  reasons.push("home-progress");

  if (risksCapture(state, token)) {
    score -= 90;
    reasons.push("capture-risk");
  }

  return { tokenId, score, reasons };
}

export function evaluateLudoMoves(state: LudoGameState): EvaluatedMove[] {
  return state.validMoves.map((tokenId) => evaluateLudoMove(state, tokenId));
}

export function chooseComputerToken(
  state: LudoGameState,
  difficulty: Difficulty,
  random: MoveRandom = Math.random,
) {
  const player = getCurrentPlayer(state);

  if (player.playerType !== "computer" || state.validMoves.length === 0) {
    return null;
  }

  if (difficulty === "easy" && random() < 0.72) {
    return getTokenById(state, pickRandom(state.validMoves, random));
  }

  const evaluatedMoves = evaluateLudoMoves(state);

  if (difficulty === "easy") {
    const strategic = evaluatedMoves.filter((move) =>
      move.reasons.some((reason) => reason === "finish" || reason === "capture"),
    );
    return getTokenById(
      state,
      (pickRandom(strategic.length > 0 ? strategic : evaluatedMoves, random)).tokenId,
    );
  }

  const mediumReasons = new Set([
    "finish",
    "capture",
    "escape-threat",
    "safe-cell",
    "open-token",
    "home-progress",
  ]);
  const moves =
    difficulty === "medium"
      ? evaluatedMoves.map((move) => ({
          ...move,
          score: move.reasons.some((reason) => mediumReasons.has(reason))
            ? move.score
            : 0,
        }))
      : evaluatedMoves;
  const bestScore = Math.max(...moves.map((move) => move.score));
  const bestMoves = moves.filter((move) => move.score === bestScore);

  return getTokenById(state, pickRandom(bestMoves, random).tokenId);
}
