import {
  SNAKE_BASE_SPEED_MS,
  SNAKE_GRID_SIZE,
  SNAKE_INITIAL_LENGTH,
  SNAKE_MIN_SPEED_MS,
  SNAKE_SCORE_PER_FOOD,
} from "@/games/snake/constants";
import { isSelfCollision, isWallCollision, pointsEqual } from "@/games/snake/collision";
import { createFood } from "@/games/snake/food";
import type {
  SnakeDirection,
  SnakeEngineOptions,
  SnakeGameState,
  SnakePoint,
} from "@/games/snake/types";
import type { Difficulty } from "@/types/games";

function createInitialSnake(): SnakePoint[] {
  const center = Math.floor(SNAKE_GRID_SIZE / 2);

  return Array.from({ length: SNAKE_INITIAL_LENGTH }, (_, index) => ({
    x: center - index,
    y: center,
  }));
}

function createInitialState(difficulty: Difficulty): SnakeGameState {
  const snake = createInitialSnake();

  return {
    snake,
    food: createFood(snake),
    direction: "right",
    pendingDirection: "right",
    score: 0,
    status: "idle",
    difficulty,
  };
}

function getNextHead(head: SnakePoint, direction: SnakeDirection): SnakePoint {
  switch (direction) {
    case "up":
      return { x: head.x, y: head.y - 1 };
    case "down":
      return { x: head.x, y: head.y + 1 };
    case "left":
      return { x: head.x - 1, y: head.y };
    case "right":
      return { x: head.x + 1, y: head.y };
  }
}

function isOppositeDirection(a: SnakeDirection, b: SnakeDirection) {
  return (
    (a === "up" && b === "down") ||
    (a === "down" && b === "up") ||
    (a === "left" && b === "right") ||
    (a === "right" && b === "left")
  );
}

export class SnakeEngine {
  private state: SnakeGameState;
  private frameId: number | null = null;
  private lastStepAt = 0;
  private readonly onStateChange: (state: SnakeGameState) => void;

  constructor(options: SnakeEngineOptions) {
    this.state = createInitialState(options.difficulty);
    this.onStateChange = options.onStateChange;
    this.emit();
  }

  getState() {
    return this.state;
  }

  setDifficulty(difficulty: Difficulty) {
    this.state = {
      ...this.state,
      difficulty,
    };
    this.emit();
  }

  start() {
    if (this.state.status === "playing") {
      return;
    }

    if (this.state.status === "game-over") {
      this.restart();
      return;
    }

    this.state = {
      ...this.state,
      status: "playing",
    };
    this.lastStepAt = 0;
    this.emit();
    this.schedule();
  }

  pause() {
    if (this.state.status !== "playing") {
      return;
    }

    this.state = {
      ...this.state,
      status: "paused",
    };
    this.cancel();
    this.emit();
  }

  resume() {
    if (this.state.status !== "paused") {
      return;
    }

    this.state = {
      ...this.state,
      status: "playing",
    };
    this.lastStepAt = 0;
    this.emit();
    this.schedule();
  }

  restart() {
    this.cancel();
    this.state = {
      ...createInitialState(this.state.difficulty),
      status: "playing",
    };
    this.lastStepAt = 0;
    this.emit();
    this.schedule();
  }

  stop() {
    this.cancel();
  }

  changeDirection(direction: SnakeDirection) {
    if (isOppositeDirection(direction, this.state.direction)) {
      return;
    }

    this.state = {
      ...this.state,
      pendingDirection: direction,
    };
  }

  private schedule() {
    this.cancel();
    this.frameId = window.requestAnimationFrame((timestamp) => this.loop(timestamp));
  }

  private cancel() {
    if (this.frameId !== null) {
      window.cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  private loop(timestamp: number) {
    if (this.state.status !== "playing") {
      return;
    }

    if (this.lastStepAt === 0) {
      this.lastStepAt = timestamp;
    }

    if (timestamp - this.lastStepAt >= this.getStepDuration()) {
      this.tick();
      this.lastStepAt = timestamp;
    }

    if (this.state.status === "playing") {
      this.frameId = window.requestAnimationFrame((nextTimestamp) =>
        this.loop(nextTimestamp),
      );
    }
  }

  private getStepDuration() {
    const baseSpeed = SNAKE_BASE_SPEED_MS[this.state.difficulty];
    const minSpeed = SNAKE_MIN_SPEED_MS[this.state.difficulty];
    const speedBoost = Math.floor(this.state.score / 50) * 8;

    return Math.max(minSpeed, baseSpeed - speedBoost);
  }

  private tick() {
    const direction = this.state.pendingDirection;
    const nextHead = getNextHead(this.state.snake[0], direction);
    const ateFood = pointsEqual(nextHead, this.state.food);
    const nextSnake = [nextHead, ...this.state.snake];

    if (!ateFood) {
      nextSnake.pop();
    }

    if (
      isWallCollision(nextHead) ||
      isSelfCollision(nextHead, ateFood ? this.state.snake : nextSnake.slice(1))
    ) {
      this.state = {
        ...this.state,
        direction,
        pendingDirection: direction,
        status: "game-over",
      };
      this.cancel();
      this.emit();
      return;
    }

    this.state = {
      ...this.state,
      snake: nextSnake,
      food: ateFood ? createFood(nextSnake) : this.state.food,
      direction,
      pendingDirection: direction,
      score: ateFood ? this.state.score + SNAKE_SCORE_PER_FOOD : this.state.score,
    };
    this.emit();
  }

  private emit() {
    this.onStateChange({
      ...this.state,
      snake: this.state.snake.map((segment) => ({ ...segment })),
      food: { ...this.state.food },
    });
  }
}
