import type { Ledger } from '../smoothie/model';

export const lanes = ['left', 'middle', 'right'] as const;
export type Lane = typeof lanes[number];
export const courses: readonly (readonly Lane[])[] = [
  ['middle', 'left', 'right', 'middle'],
  ['right', 'middle', 'left', 'middle', 'right'],
  ['left', 'right', 'middle', 'left', 'right', 'left'],
  ['right', 'left', 'middle', 'right'],
  ['middle', 'right', 'left', 'right', 'middle', 'left'],
];
export function courseFor(races: number) {
  return courses[races % courses.length];
}
/** Credit the lap and the coins together, even when two tabs finish the same race. */
export const lapChoices = [1, 2, 3] as const;
export type LapCount = typeof lapChoices[number];
export function finishRace(shop: Ledger, startingRaces: number, result?: { circuit:number; ms:number; laps?:LapCount }): Ledger {
  if (shop.races !== startingRaces) return shop;
  const circuit=result?.circuit ?? startingRaces%courses.length;
  const raceBests=[...shop.raceBests];
  const laps=result?.laps ?? 1;
  if(!lapChoices.includes(laps))return shop;
  if (result) {
    if (!courses[circuit] || !Number.isSafeInteger(result.ms) || result.ms<=0) return shop;
    raceBests[circuit]=Math.min(raceBests[circuit] || Infinity,result.ms);
  }
  return { ...shop, raceBests, races: shop.races + 1, coins: shop.coins + courseFor(circuit).length*laps };
}
