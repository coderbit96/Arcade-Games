import type {
  BoardPosition,
  LudoBoardCell,
  LudoGameState,
  LudoPlayer,
  PlayerColor,
} from "@/games/ludo/types";

export const LUDO_BOARD_SIZE = 15;
export const LUDO_TOKEN_COUNT = 4;
export const PLAYER_COLORS: PlayerColor[] = ["red", "green", "yellow", "blue"];

export const LUDO_BASE_PATH: BoardPosition[] = [
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 },
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  { row: 0, col: 7 },
  { row: 0, col: 8 },
  { row: 1, col: 8 },
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 },
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  { row: 7, col: 14 },
  { row: 8, col: 14 },
  { row: 8, col: 13 },
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 },
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  { row: 14, col: 7 },
  { row: 14, col: 6 },
  { row: 13, col: 6 },
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 },
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  { row: 7, col: 0 },
  { row: 6, col: 0 },
];

export const PLAYER_START_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

export const PLAYER_YARDS: Record<PlayerColor, BoardPosition[]> = {
  red: [
    { row: 2, col: 2 },
    { row: 2, col: 4 },
    { row: 4, col: 2 },
    { row: 4, col: 4 },
  ],
  green: [
    { row: 2, col: 10 },
    { row: 2, col: 12 },
    { row: 4, col: 10 },
    { row: 4, col: 12 },
  ],
  yellow: [
    { row: 10, col: 10 },
    { row: 10, col: 12 },
    { row: 12, col: 10 },
    { row: 12, col: 12 },
  ],
  blue: [
    { row: 10, col: 2 },
    { row: 10, col: 4 },
    { row: 12, col: 2 },
    { row: 12, col: 4 },
  ],
};

export const PLAYER_HOME_PATHS: Record<PlayerColor, BoardPosition[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
    { row: 7, col: 6 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
    { row: 6, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
    { row: 7, col: 8 },
  ],
  blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
    { row: 8, col: 7 },
  ],
};

export const SAFE_PATH_INDICES = [0, 8, 13, 21, 26, 34, 39, 47];

export function getPlayerPath(color: PlayerColor) {
  const start = PLAYER_START_INDEX[color];
  return [
    ...LUDO_BASE_PATH.slice(start),
    ...LUDO_BASE_PATH.slice(0, start),
    ...PLAYER_HOME_PATHS[color],
  ];
}

export const PLAYER_PATHS: Record<PlayerColor, BoardPosition[]> = {
  red: getPlayerPath("red"),
  green: getPlayerPath("green"),
  yellow: getPlayerPath("yellow"),
  blue: getPlayerPath("blue"),
};

function createTokens(color: PlayerColor) {
  return Array.from({ length: LUDO_TOKEN_COUNT }, (_, index) => ({
    id: `${color}-${index + 1}`,
    playerColor: color,
    currentStep: -1,
    boardPosition: PLAYER_YARDS[color][index],
    status: "yard" as const,
    canMove: false,
    hasFinished: false,
  }));
}

export function createInitialLudoPlayers(gameMode: "pass-and-play" | "computer") {
  const colors: PlayerColor[] =
    gameMode === "computer" ? ["red", "green"] : PLAYER_COLORS;

  return colors.map((color, index) => ({
    id: `player-${color}`,
    name:
      gameMode === "computer" && color === "green"
        ? "Computer"
        : `${color[0].toUpperCase()}${color.slice(1)} Player`,
    color,
    playerType: gameMode === "computer" && color === "green" ? "computer" : "human",
    tokens: createTokens(color),
    finishedTokenCount: 0,
    isCurrentPlayer: index === 0,
  })) satisfies LudoPlayer[];
}

export function createInitialLudoState(
  gameMode: "pass-and-play" | "computer" = "pass-and-play",
): LudoGameState {
  return {
    currentPlayer: "red",
    diceValue: null,
    diceRolled: false,
    validMoves: [],
    consecutiveSixCount: 0,
    gameStatus: "idle",
    winner: null,
    gameMode,
    turnNumber: 1,
    moveHistory: [],
    players: createInitialLudoPlayers(gameMode),
    isTokenMoving: false,
    notification: null,
    lastCapture: null,
    matchStartedAt: null,
    matchEndedAt: null,
  };
}

export function createBoardCells(): LudoBoardCell[] {
  const pathLookup = new Map(
    LUDO_BASE_PATH.map((position, index) => [`${position.row}-${position.col}`, index]),
  );

  return Array.from({ length: LUDO_BOARD_SIZE * LUDO_BOARD_SIZE }, (_, index) => {
    const row = Math.floor(index / LUDO_BOARD_SIZE);
    const col = index % LUDO_BOARD_SIZE;
    const key = `${row}-${col}`;
    const pathIndex = pathLookup.get(key);
    const homeColor = PLAYER_COLORS.find((color) =>
      PLAYER_HOME_PATHS[color].some(
        (position) => position.row === row && position.col === col,
      ),
    );
    const redYard = row >= 0 && row <= 5 && col >= 0 && col <= 5;
    const greenYard = row >= 0 && row <= 5 && col >= 9 && col <= 14;
    const yellowYard = row >= 9 && row <= 14 && col >= 9 && col <= 14;
    const blueYard = row >= 9 && row <= 14 && col >= 0 && col <= 5;
    const center = row >= 6 && row <= 8 && col >= 6 && col <= 8;

    if (center) {
      const color =
        row === 6 && col === 7
          ? "green"
          : row === 7 && col === 6
            ? "red"
            : row === 7 && col === 8
              ? "yellow"
              : row === 8 && col === 7
                ? "blue"
                : undefined;

      return { row, col, type: "center", color };
    }

    if (homeColor) {
      return { row, col, type: "home-path", color: homeColor };
    }

    if (typeof pathIndex === "number") {
      const color = PLAYER_COLORS.find(
        (playerColor) => pathIndex === PLAYER_START_INDEX[playerColor],
      );

      return {
        row,
        col,
        pathIndex,
        color,
        type: color
          ? "start"
          : SAFE_PATH_INDICES.includes(pathIndex)
            ? "safe"
            : "path",
      };
    }

    if (redYard) {
      return { row, col, type: "yard", color: "red" };
    }

    if (greenYard) {
      return { row, col, type: "yard", color: "green" };
    }

    if (yellowYard) {
      return { row, col, type: "yard", color: "yellow" };
    }

    if (blueYard) {
      return { row, col, type: "yard", color: "blue" };
    }

    return { row, col, type: "empty" };
  });
}
