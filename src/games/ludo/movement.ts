import {
  getFinalStep,
  getPositionForStep,
  isHomePathStep,
} from "@/games/ludo/board-path";
import type { LudoToken } from "@/games/ludo/types";

export function getMovementSteps(token: LudoToken, diceValue: number) {
  const startStep = token.status === "yard" ? -1 : token.currentStep;
  const targetStep = token.status === "yard" ? 0 : startStep + diceValue;
  const finalStep = getFinalStep(token.playerColor);

  if (targetStep > finalStep) {
    return [];
  }

  const steps = [];
  for (let step = startStep + 1; step <= targetStep; step += 1) {
    const position = getPositionForStep(token.playerColor, step);
    if (position) {
      steps.push({
        step,
        position,
        status:
          step === finalStep
            ? "finished"
            : isHomePathStep(step)
              ? "home-path"
              : "active",
      } as const);
    }
  }

  return steps;
}
