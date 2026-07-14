export type PlayerColor = "red" | "green" | "yellow" | "blue";

export type GameMode = "pass-and-play" | "computer";

export type TokenStatus = "yard" | "active" | "home-path" | "finished";

export type PlayerType = "human" | "computer";

export type GameStatus = "idle" | "playing" | "paused" | "finished";

export type BoardPosition = {
  row: number;
  col: number;
};

export type LudoToken = {
  id: string;
  playerColor: PlayerColor;
  currentStep: number;
  boardPosition: BoardPosition | null;
  status: TokenStatus;
  canMove: boolean;
  hasFinished: boolean;
};

export type LudoPlayer = {
  id: string;
  name: string;
  color: PlayerColor;
  playerType: PlayerType;
  tokens: LudoToken[];
  finishedTokenCount: number;
  isCurrentPlayer: boolean;
};

export type LudoMoveHistoryItem = {
  turnNumber: number;
  playerColor: PlayerColor;
  tokenId?: string;
  diceValue?: number;
  description: string;
};

export type LudoGameState = {
  currentPlayer: PlayerColor;
  diceValue: number | null;
  diceRolled: boolean;
  validMoves: string[];
  consecutiveSixCount: number;
  gameStatus: GameStatus;
  winner: PlayerColor | null;
  gameMode: GameMode;
  turnNumber: number;
  moveHistory: LudoMoveHistoryItem[];
  players: LudoPlayer[];
  isTokenMoving: boolean;
  notification: string | null;
  lastCapture: {
    capturedTokenId: string;
    byTokenId: string;
  } | null;
  matchStartedAt: string | null;
  matchEndedAt: string | null;
};

export type LudoBoardCellType =
  | "empty"
  | "path"
  | "safe"
  | "start"
  | "home-path"
  | "center"
  | "yard";

export type LudoBoardCell = BoardPosition & {
  type: LudoBoardCellType;
  color?: PlayerColor;
  pathIndex?: number;
};

export type LudoAction =
  | { type: "start-game"; gameMode: GameMode }
  | { type: "load-game"; state: LudoGameState }
  | { type: "set-player-name"; color: PlayerColor; name: string }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "roll-dice"; value: number }
  | { type: "begin-token-move"; tokenId: string }
  | { type: "animate-token-step"; tokenId: string; step: number; position: BoardPosition }
  | { type: "complete-token-move"; tokenId: string }
  | { type: "clear-notification" };

export type EvaluatedMove = {
  tokenId: string;
  score: number;
  reasons: string[];
};
