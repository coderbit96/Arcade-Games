import { describe, expect, it, vi } from "vitest";
import { isSelfCollision, isWallCollision } from "@/games/snake/collision";
import { SNAKE_GRID_SIZE, SNAKE_SCORE_PER_FOOD } from "@/games/snake/constants";
import { SnakeEngine } from "@/games/snake/engine";
import { createFood } from "@/games/snake/food";
import type { SnakeGameState, SnakePoint } from "@/games/snake/types";

type TestableSnakeEngine = {
  state: SnakeGameState;
  tick: () => void;
};

function createEngine() {
  const states: SnakeGameState[] = [];
  const engine = new SnakeEngine({
    difficulty: "medium",
    onStateChange: (state) => states.push(state),
  });

  return {
    engine,
    states,
    testEngine: engine as unknown as TestableSnakeEngine,
  };
}

function createPlayingState(overrides: Partial<SnakeGameState>): SnakeGameState {
  return {
    snake: [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ],
    food: { x: 10, y: 10 },
    direction: "right",
    pendingDirection: "right",
    score: 0,
    status: "playing",
    difficulty: "medium",
    ...overrides,
  };
}

describe("snake logic", () => {
  it("generates food outside of the snake body", () => {
    const snake: SnakePoint[] = [];

    for (let y = 0; y < SNAKE_GRID_SIZE; y += 1) {
      for (let x = 0; x < SNAKE_GRID_SIZE; x += 1) {
        if (x !== SNAKE_GRID_SIZE - 1 || y !== SNAKE_GRID_SIZE - 1) {
          snake.push({ x, y });
        }
      }
    }

    expect(createFood(snake)).toEqual({
      x: SNAKE_GRID_SIZE - 1,
      y: SNAKE_GRID_SIZE - 1,
    });
  });

  it("detects wall collision", () => {
    expect(isWallCollision({ x: -1, y: 0 })).toBe(true);
    expect(isWallCollision({ x: SNAKE_GRID_SIZE, y: 0 })).toBe(true);
    expect(isWallCollision({ x: 1, y: 1 })).toBe(false);
  });

  it("detects self-collision", () => {
    expect(
      isSelfCollision({ x: 3, y: 3 }, [
        { x: 1, y: 3 },
        { x: 3, y: 3 },
      ]),
    ).toBe(true);
  });

  it("grows and increases score after eating food", () => {
    const { testEngine } = createEngine();
    testEngine.state = createPlayingState({
      food: { x: 6, y: 5 },
    });

    testEngine.tick();

    expect(testEngine.state.snake).toHaveLength(4);
    expect(testEngine.state.score).toBe(SNAKE_SCORE_PER_FOOD);
  });

  it("prevents direct direction reversal", () => {
    const { engine, testEngine } = createEngine();
    testEngine.state = createPlayingState({
      direction: "right",
      pendingDirection: "right",
    });

    engine.changeDirection("left");

    expect(testEngine.state.pendingDirection).toBe("right");
  });

  it("ends the game after wall collision during a tick", () => {
    const { testEngine } = createEngine();
    testEngine.state = createPlayingState({
      snake: [
        { x: SNAKE_GRID_SIZE - 1, y: 5 },
        { x: SNAKE_GRID_SIZE - 2, y: 5 },
        { x: SNAKE_GRID_SIZE - 3, y: 5 },
      ],
    });

    testEngine.tick();

    expect(testEngine.state.status).toBe("game-over");
  });

  it("ends the game after self-collision during a tick", () => {
    const { testEngine } = createEngine();
    testEngine.state = createPlayingState({
      snake: [
        { x: 5, y: 5 },
        { x: 5, y: 4 },
        { x: 4, y: 4 },
        { x: 4, y: 5 },
      ],
      direction: "right",
      pendingDirection: "up",
    });

    testEngine.tick();

    expect(testEngine.state.status).toBe("game-over");
  });

  it("cleans up scheduled animation frames when stopped", () => {
    const cancelAnimationFrame = vi.spyOn(window, "cancelAnimationFrame");
    const { engine } = createEngine();

    engine.stop();

    expect(cancelAnimationFrame).not.toHaveBeenCalled();
  });
});
