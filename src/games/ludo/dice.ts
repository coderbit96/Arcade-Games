export type DiceRandom = () => number;

export function rollLudoDice(random: DiceRandom = Math.random) {
  return Math.floor(random() * 6) + 1;
}
