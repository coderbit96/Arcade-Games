import { SNAKE_GRID_SIZE } from "@/games/snake/constants";
import { isPointInsideSnake } from "@/games/snake/collision";
import type { SnakePoint } from "@/games/snake/types";

export function createFood(snake: SnakePoint[]): SnakePoint {
  const availableCells: SnakePoint[] = [];

  for (let y = 0; y < SNAKE_GRID_SIZE; y += 1) {
    for (let x = 0; x < SNAKE_GRID_SIZE; x += 1) {
      const point = { x, y };

      if (!isPointInsideSnake(point, snake)) {
        availableCells.push(point);
      }
    }
  }

  return availableCells[Math.floor(Math.random() * availableCells.length)] ?? {
    x: 0,
    y: 0,
  };
}
