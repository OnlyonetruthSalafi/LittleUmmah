import type { Text } from '@/i18n/config';
import type { Ledger } from '../smoothie/model';

export const ingredients = {
  lettuce: { th: 'ผักกาดฉีก', en: 'Torn lettuce' },
  tomato: { th: 'มะเขือเทศหั่น', en: 'Tomato slices' },
  bread: { th: 'ขนมปัง', en: 'Bread' },
  pumpkin: { th: 'ฟักทองนึ่ง', en: 'Steamed pumpkin' },
  water: { th: 'น้ำซุป', en: 'Broth' },
  corn: { th: 'ข้าวโพด', en: 'Corn cob' },
  butter: { th: 'เนย', en: 'Butter' },
  rice: { th: 'ข้าวสวย', en: 'Cooked rice' },
  egg: { th: 'ไข่ไก่', en: 'Egg' },
} satisfies Record<string, Text>;
export type Ingredient = keyof typeof ingredients;
export const utensils = {
  spoon: { th: 'ช้อนไม้', en: 'Wooden spoon' },
  tongs: { th: 'คีมคีบ', en: 'Tongs' },
  masher: { th: 'ที่บด', en: 'Masher' },
  ladle: { th: 'กระบวย', en: 'Ladle' },
  brush: { th: 'แปรงทาเนย', en: 'Pastry brush' },
  spatula: { th: 'ตะหลิว', en: 'Turner' },
  whisk: { th: 'ตะกร้อตีไข่', en: 'Whisk' },
} satisfies Record<string, Text>;
export type Utensil = keyof typeof utensils;
type Step = { tool: Utensil; action: Text; turns: number };
function step(tool: Utensil, th: string, en: string, turns: number): Step {
  return { tool, action: { th, en }, turns };
}
export type Meal = {
  id: 'salad' | 'sandwich' | 'pumpkin-soup' | 'grilled-corn' | 'fried-rice' | 'pumpkin-egg';
  name: Text;
  customer: 'hadi' | 'safi' | 'sabir';
  recipe: readonly Ingredient[];
  pantry: readonly Ingredient[];
  steps: readonly Step[];
  rack: readonly Utensil[];
  vessel: 'bowl' | 'board' | 'pot' | 'grill' | 'pan';
  coins: number;
};
export const meals: readonly Meal[] = [
  { id: 'salad', name: { th: 'สลัดผัก', en: 'Garden salad' }, customer: 'hadi',
    recipe: ['lettuce', 'tomato'], pantry: ['tomato', 'bread', 'lettuce'],
    steps: [step('spoon','คลุกผักในชาม','Toss the salad',3)], rack: ['ladle','spoon','brush'], vessel: 'bowl', coins: 4 },
  { id: 'sandwich', name: { th: 'แซนด์วิชผัก', en: 'Veggie sandwich' }, customer: 'safi',
    recipe: ['bread', 'lettuce', 'tomato'], pantry: ['lettuce', 'tomato', 'bread'],
    steps: [step('tongs','คีบขนมปังวางแผ่นบน','Place the top slice',1)], rack: ['tongs','masher','spoon'], vessel: 'board', coins: 5 },
  { id: 'pumpkin-soup', name: { th: 'ซุปฟักทอง', en: 'Pumpkin soup' }, customer: 'sabir',
    recipe: ['pumpkin', 'water'], pantry: ['water', 'pumpkin', 'tomato'],
    steps: [step('masher','บดฟักทองให้นุ่ม','Mash the pumpkin',3),step('ladle','ตักซุปใส่ถ้วย','Ladle soup into the bowl',1)],
    rack: ['spoon','ladle','masher'], vessel: 'pot', coins: 4 },
  { id: 'grilled-corn', name: { th: 'ข้าวโพดย่างเนย', en: 'Buttered grilled corn' }, customer: 'hadi',
    recipe: ['corn','butter'], pantry: ['butter','corn','rice'],
    steps: [step('brush','ทาเนยบนฝักข้าวโพด','Brush butter over the corn',2),step('tongs','พลิกข้าวโพดให้สุกทั้งสองด้าน','Turn the corn on the grill',2)],
    rack: ['tongs','whisk','brush'], vessel: 'grill', coins: 6 },
  { id: 'fried-rice', name: { th: 'ข้าวผัดไข่', en: 'Egg fried rice' }, customer: 'safi',
    recipe: ['egg','rice','tomato'], pantry: ['rice','tomato','egg'],
    steps: [step('spatula','ผัดไข่กับข้าวให้เข้ากัน','Stir-fry the egg and rice',3),step('spoon','ตักข้าวผัดใส่จาน','Spoon the rice onto the plate',2)],
    rack: ['spoon','brush','spatula'], vessel: 'pan', coins: 7 },
  { id: 'pumpkin-egg', name: { th: 'ฟักทองผัดไข่', en: 'Pumpkin and scrambled egg' }, customer: 'sabir',
    recipe: ['egg','pumpkin'], pantry: ['pumpkin','bread','egg'],
    steps: [step('whisk','ตีไข่ในชามผสม','Whisk the egg in the bowl',2),step('spatula','ผัดฟักทองกับไข่ในกระทะ','Fold the pumpkin into the egg in the pan',3)],
    rack: ['spatula','whisk','ladle'], vessel: 'pan', coins: 7 },
];
export const mealFor = (eaten: number) => meals[eaten % meals.length];
export type Kitchen = { added: number; step: number; turns: number; tool: Utensil | null };
export const emptyKitchen: Kitchen = { added: 0, step: 0, turns: 0, tool: null };
export function addIngredient(meal: Meal, kitchen: Kitchen, item: Ingredient): Kitchen {
  if (meal.recipe[kitchen.added] !== item) return kitchen;
  return { ...kitchen, added: kitchen.added + 1 };
}
export function equip(meal: Meal, kitchen: Kitchen, tool: Utensil): Kitchen {
  if (kitchen.added !== meal.recipe.length || meal.steps[kitchen.step]?.tool !== tool || kitchen.tool) return kitchen;
  return { ...kitchen, tool };
}
export function prepare(meal: Meal, kitchen: Kitchen): Kitchen {
  const instruction = meal.steps[kitchen.step];
  if (!instruction || kitchen.added !== meal.recipe.length || kitchen.tool !== instruction.tool) return kitchen;
  if (kitchen.turns + 1 === instruction.turns) return { ...kitchen, step: kitchen.step + 1, turns: 0, tool: null };
  return { ...kitchen, turns: kitchen.turns + 1 };
}
export const readyToServe = (meal: Meal, kitchen: Kitchen) => kitchen.added === meal.recipe.length && kitchen.step === meal.steps.length;

export const RESTAURANT_KEY = 'little-ummah:games:restaurant:v1';
export function readLunch(raw: string | null): { eaten: number } {
  try {
    const n = JSON.parse(raw ?? 'null')?.eaten;
    if (Number.isSafeInteger(n) && n >= 0) return { eaten: n };
  } catch { /* Start at the first ticket when the old save is unreadable. */ }
  return { eaten: 0 };
}

/** Write the receipt and the coins together. A second tap or tab cannot sell the same ticket twice. */
export function serveMeal(shop: Ledger, oldEaten: number, ticket: number, kitchen: Kitchen): Ledger {
  const meal = mealFor(ticket);
  if (!readyToServe(meal, kitchen) || Math.max(shop.mealsServed, oldEaten) !== ticket) return shop;
  return { ...shop, coins: shop.coins + meal.coins, mealsServed: ticket + 1 };
}
