import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomePage } from "@/components/layout/home-page";

describe("HomePage", () => {
  it("renders the game catalog", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: "Arcade Games",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("heading", { name: "Snake Game" }).length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Tic-Tac-Toe" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Ludo" }).length).toBeGreaterThan(0);
  });
});
