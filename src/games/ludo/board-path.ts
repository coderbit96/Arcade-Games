import {
  LUDO_BASE_PATH,
  PLAYER_PATHS,
  SAFE_PATH_INDICES,
} from "@/games/ludo/constants";
import type { BoardPosition, LudoToken, PlayerColor } from "@/games/ludo/types";

export const COMMON_PATH_LENGTH = LUDO_BASE_PATH.length;

export function getPathForPlayer(color: PlayerColor) {
  return PLAYER_PATHS[color];
}

export function getFinalStep(color: PlayerColor) {
  return getPathForPlayer(color).length - 1;
}

export function getPositionForStep(
  color: PlayerColor,
  step: number,
): BoardPosition | null {
  return getPathForPlayer(color)[step] ?? null;
}

export function isHomePathStep(step: number) {
  return step >= COMMON_PATH_LENGTH;
}

export function isSafeStep(step: number) {
  return step >= 0 && step < COMMON_PATH_LENGTH && SAFE_PATH_INDICES.includes(step);
}

export function isSafePosition(position: BoardPosition | null) {
  if (!position) {
    return false;
  }

  return SAFE_PATH_INDICES.some((index) =>
    positionsEqual(LUDO_BASE_PATH[index], position),
  );
}

export function positionsEqual(a: BoardPosition | null, b: BoardPosition | null) {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

export function tokenOccupiesCommonPath(token: LudoToken) {
  return token.status === "active" && token.currentStep >= 0;
}
