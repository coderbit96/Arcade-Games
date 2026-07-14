import { describe, expect, it } from "vitest";
import { games, getGame } from "@/data/games";

describe("games registry", () => {
  it("registers the required games and modes", () => {
    expect(games.map((game) => game.slug)).toEqual([
      "snake",
      "tic-tac-toe",
      "ludo",
    ]);
    expect(getGame("snake")?.modes.map((mode) => mode.id)).toEqual([
      "single-player",
    ]);
    expect(getGame("tic-tac-toe")?.modes.map((mode) => mode.id)).toEqual([
      "player-vs-computer",
    ]);
    expect(getGame("ludo")?.modes.map((mode) => mode.id)).toEqual([
      "pass-and-play",
      "player-vs-computer",
    ]);
  });
});
