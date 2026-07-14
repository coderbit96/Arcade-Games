import { SNAKE_GRID_SIZE } from "@/games/snake/constants";
import type { SnakePoint } from "@/games/snake/types";

export function pointsEqual(a: SnakePoint, b: SnakePoint) {
  return a.x === b.x && a.y === b.y;
}

export function isWallCollision(point: SnakePoint) {
  return (
    point.x < 0 ||
    point.y < 0 ||
    point.x >= SNAKE_GRID_SIZE ||
    point.y >= SNAKE_GRID_SIZE
  );
}

export function isSelfCollision(head: SnakePoint, body: SnakePoint[]) {
  return body.some((segment) => pointsEqual(head, segment));
}

export function isPointInsideSnake(point: SnakePoint, snake: SnakePoint[]) {
  return snake.some((segment) => pointsEqual(point, segment));
}
