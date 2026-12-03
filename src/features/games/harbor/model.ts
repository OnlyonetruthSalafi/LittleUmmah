import type { Text } from '@/i18n/config';
import type { Ledger } from '../smoothie/model';

type Point = [number, number];
export type Berth = { piece: number; x: number; y: number; turn: number };
export type Voyage = { port: Text; cols: number; rows: number; chart: string[]; pieces: Point[][]; chilled?: Point; reward: number };
// Each letter is one connected sling of crates. Dots are fittings fixed to the deck.
const charts = [
  { port: { th: 'ตลาดริมน้ำ', en: 'Riverside Market' }, rows: ['AABB','CCBB'] },
  { port: { th: 'เกาะสวนส้ม', en: 'Orange Grove' }, rows: ['AAAB','ACCB','.CCB'] },
  { port: { th: 'อ่าวประภาคาร', en: 'Lighthouse Bay' }, rows: ['ABBB','ABCC','AADC'] },
  { port: { th: 'สะพานหิน', en: 'Stone Bridge' }, rows: ['.AAB','AACB','DCCB'] },
  { port: { th: 'อ่าวจันทร์เสี้ยว', en: 'Crescent Cove' }, rows: ['ABBB','AABC','DDCC'] },
  { port: { th: 'หมู่เกาะมุก', en: 'Pearl Islands' }, rows: ['A.BB','AABC','DDDC'] },
];
export const portCount = charts.length;
export const draftKey = 'little-ummah:games:harbor:load:v1';

// The marked crate (first on the top row) lands on the tapped square.
export function orientation(points: Point[], turn: number): Point[] {
  const rotated = points.map(([px, py]): Point => {
    let x = px, y = py;
    for (let i = 0; i < turn; i++) [x, y] = [-y, x];
    return [x, y];
  }).sort((a,b) => a[1] - b[1] || a[0] - b[0]);
  const [ox, oy] = rotated[0];
  return rotated.map(([x, y]) => [x-ox, y-oy]);
}
export function voyageFor(number: number): Voyage {
  const { port, rows } = charts[number % portCount];
  const chart = Math.floor(number / portCount) % 2 ? rows.map(row => [...row].reverse().join('')) : rows;
  const groups: Point[][] = [];
  chart.forEach((row,y) => [...row].forEach((letter,x) => {
    if (letter !== '.') (groups[letter.charCodeAt(0) - 65] ??= []).push([x,y]);
  }));
  const pieces = groups.map((points,i) => orientation(points, number ? (number+i)%4 : 0));
  const chilled = number % portCount >= 2 ? groups[1][Math.floor(groups[1].length/2)] : undefined;
  return { port, chart, pieces, chilled, rows: chart.length, cols: chart[0].length, reward: pieces.length + chart.length };
}
export function cellsFor(voyage: Voyage, p: Berth): Point[] {
  return orientation(voyage.pieces[p.piece], p.turn).map(([dx,dy]) => [p.x+dx, p.y+dy]);
}
export function fits(v: Voyage, placed: Berth[], p: Berth): boolean {
  if (!Number.isInteger(p.piece) || !v.pieces[p.piece] || !Number.isInteger(p.turn) || p.turn < 0 || p.turn > 3 ||
      !Number.isInteger(p.x) || !Number.isInteger(p.y) || placed.some(other => other.piece === p.piece)) return false;
  const occupied = new Set(placed.flatMap(other => cellsFor(v,other).map(([x,y]) => y*v.cols+x)));
  const cells=cellsFor(v,p);
  const cold=v.chilled;
  if (cold && (p.piece===1) !== cells.some(([x,y])=>x===cold[0] && y===cold[1])) return false;
  return cells.every(([x,y]) => x>=0 && x<v.cols && y>=0 && y<v.rows && v.chart[y][x]!=='.' && !occupied.has(y*v.cols+x));
}
// Search from the child's actual layout; equivalent rotations need only be tried once.
export function routeHint(v: Voyage, placed: Berth[], selected: number): Berth | undefined {
  function search(layout: Berth[], piece: number): Berth | undefined {
    const shapes = new Set<string>();
    for (let turn=0; turn<4; turn++) {
      const shape = JSON.stringify(orientation(v.pieces[piece], turn));
      if (shapes.has(shape)) continue;
      shapes.add(shape);
      for (let y=0; y<v.rows; y++) for (let x=0; x<v.cols; x++) {
        const berth = { piece, turn, x, y };
        if (!fits(v, layout, berth)) continue;
        const next = [...layout, berth];
        const missing = v.pieces.findIndex((_,i) => !next.some(p => p.piece === i));
        if (missing < 0 || search(next, missing)) return berth;
      }
    }
  }
  if (v.pieces[selected] && !placed.some(p=>p.piece===selected)) return search(placed, selected);
}
export function readCargoDraft(raw: string | null, number: number, v: Voyage): Berth[] {
  try {
    const saved = JSON.parse(raw ?? 'null');
    if (saved?.number !== number || !Array.isArray(saved.placed) || saved.placed.length > v.pieces.length) return [];
    const checked: Berth[] = [];
    for (const p of saved.placed) {
      if (!p || !fits(v, checked, p)) return [];
      checked.push({ piece:p.piece, turn:p.turn, x:p.x, y:p.y });
    }
    return checked;
  } catch { return []; }
}
export function deliver(shop: Ledger, number: number, placed: Berth[]): Ledger {
  if (shop.voyages !== number) return shop;
  const v = voyageFor(number);
  if (placed.length !== v.pieces.length || !placed.every((p,i) => fits(v, placed.slice(0,i), p))) return shop;
  return { ...shop, voyages:number+1, coins:shop.coins+v.reward };
}
