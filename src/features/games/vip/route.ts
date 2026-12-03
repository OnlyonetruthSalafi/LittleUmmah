import type { Text } from '@/i18n/config';
import { vip } from './content';
import type { Stop } from './trail';

const gardenTarget = 15;
const restaurantTarget = 10;

export type Place = {
  stop: Stop; name: Text; href: string; enter: Text; walk: Text; arrive: Text;
  pin: { x: number; y: number }; hit: [x1: number, y1: number, x2: number, y2: number];
};
/** Every place on the trail, in walking order. Coordinates are the world map's. */
export const places: Place[] = [
  { stop: 'shop', name: vip.shop, href: '/games/vip/smoothie-shop', enter: vip.open, walk: vip.walk, arrive: vip.arrive,
    pin: { x: 630, y: 101 }, hit: [565, 95, 704, 245] },
  { stop: 'garden', name: { th: 'สวนผัก', en: 'Garden' }, href: '/games/vip/garden',
    enter: { th: 'เข้าสวนผัก', en: 'Enter the garden' }, walk: { th: 'เดินไปสวนผัก', en: 'Walk to the garden' },
    arrive: { th: 'ถึงสวนผักแล้ว', en: 'You’re at the garden' },
    pin: { x: 866, y: 226 }, hit: [790, 225, 955, 345] },
  { stop: 'restaurant', name: { th: 'ร้านอาหาร', en: 'Restaurant' }, href: '/games/vip/restaurant',
    enter: { th: 'เข้าร้านอาหาร', en: 'Enter the restaurant' }, walk: { th: 'เดินไปร้านอาหาร', en: 'Walk to the restaurant' },
    arrive: { th: 'ถึงร้านอาหารแล้ว', en: 'You’re at the restaurant' },
    pin: { x: 968, y: 106 }, hit: [915, 115, 1025, 215] },
  { stop: 'race', name: { th: 'สนามแข่งรถ', en: 'Race track' }, href: '/games/vip/race',
    enter: { th: 'เข้าสนามแข่ง', en: 'Enter the race track' }, walk: { th: 'เดินไปสนามแข่ง', en: 'Walk to the race track' },
    arrive: { th: 'ถึงสนามแข่งรถแล้ว', en: 'You’re at the race track' },
    pin: { x: 560, y: 536 }, hit: [470, 545, 652, 635] },
  { stop: 'harbor', name: { th: 'ท่าเรือขนสินค้า', en: 'Cargo Harbor' }, href: '/games/vip/harbor',
    enter: { th: 'เข้าท่าเรือ', en: 'Enter the harbor' }, walk: { th: 'เดินไปท่าเรือ', en: 'Walk to the harbor' },
    arrive: { th: 'ถึงท่าเรือขนสินค้าแล้ว', en: 'You’re at the cargo harbor' },
    pin: { x: 265, y: 604 }, hit: [170, 613, 353, 707] },
];
export type IslandGoal = { stop: Exclude<Stop, 'shop'>; earned: number; target: number; hint: Text };
export function islandProgress(smoothieCoins: number, gardenCoins: number, meals: number, races: number, testing = false): { open: Stop[]; goal?: IslandGoal } {
  if (process.env.NODE_ENV === 'development' && testing) return { open: places.map(p => p.stop) };
  if (smoothieCoins < gardenTarget) {
    const left = gardenTarget - smoothieCoins;
    return { open: ['shop'], goal: { stop: 'garden', earned: smoothieCoins, target: gardenTarget,
      hint: { th: `ขายน้ำปั่นอีก ${left} เหรียญเพื่อเปิดสวนผัก`, en: `Earn ${left} more ${left === 1 ? 'coin' : 'coins'} selling smoothies to open the garden` } } };
  }
  if (gardenCoins < restaurantTarget) {
    const left = restaurantTarget - gardenCoins;
    return { open: ['shop', 'garden'], goal: { stop: 'restaurant', earned: gardenCoins, target: restaurantTarget,
      hint: { th: `ขายผักอีก ${left} เหรียญเพื่อเปิดร้านอาหาร`, en: `Earn ${left} more ${left === 1 ? 'coin' : 'coins'} selling vegetables to open the restaurant` } } };
  }
  if (meals < 1) return { open: ['shop', 'garden', 'restaurant'], goal: { stop: 'race', earned: meals, target: 1,
    hint: { th: 'เสิร์ฟอาหารให้เพื่อน 1 มื้อเพื่อเปิดสนามแข่ง', en: 'Serve one meal to open the race track' } } };
  if (races < 1) return { open: ['shop', 'garden', 'restaurant', 'race'], goal: { stop: 'harbor', earned: races, target: 1,
    hint: { th: 'แข่งรถให้จบ 1 รอบ เพื่อเปิดท่าเรือขนสินค้า', en: 'Finish one race to open Cargo Harbor' } } };
  return { open: places.map(place => place.stop) };
}
