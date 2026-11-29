import type { Ledger } from '../smoothie/model';

export const lanes = ['left', 'middle', 'right'] as const;
export type Lane = typeof lanes[number];
export const courses: readonly (readonly Lane[])[] = [
  ['middle', 'left', 'right', 'middle'],
  ['right', 'middle', 'left', 'middle', 'right'],
  ['left', 'right', 'middle', 'left', 'right', 'left'],
];
export function courseFor(races: number) {
  return courses[races % courses.length];
}
/** Credit the lap and the coins together, even when two tabs finish the same race. */
export function finishRace(shop: Ledger, startingRaces: number): Ledger {
  if (shop.races !== startingRaces) return shop;
  return { ...shop, races: shop.races + 1, coins: shop.coins + courseFor(startingRaces).length };
}
