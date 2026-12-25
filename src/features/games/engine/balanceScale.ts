import { balanceObjects } from '../data/balanceScale.ts';

export type Weight = 1 | 2 | 3;
export type Comparison = 'left' | 'right' | 'equal';
/** left/right คือผลรวมหน่วยของของบนจาน — น้ำหนักติดกับสิ่งของเสมอ (balanceObjects) ไม่สุ่ม */
export type BalanceQuestion = { id: string; mode: 'balance' | 'compare'; leftObjects: number[]; rightObjects: number[]; left: number; right: number };

export const MAX_TILT = 12;
export function totalWeight(blocks: readonly number[]): number { return blocks.reduce((sum, n) => sum + n, 0); }
export function compareWeights(left: number, right: number): Comparison { return left > right ? 'left' : left < right ? 'right' : 'equal'; }
// Positive CSS rotation lowers the right arm; heavier left requires negative rotation.
export function balanceAngle(left: number, right: number): number { return Math.max(-MAX_TILT, Math.min(MAX_TILT, (right - left) * 4)); }
export function weightsForLevel(level: number): Weight[] { return level <= 1 ? [1] : level === 2 ? [1, 2] : [1, 2, 3]; }

const weigh = (objects: number[]) => totalWeight(objects.map(i => balanceObjects[i].weight));
function question(mode: BalanceQuestion['mode'], leftObjects: number[], rightObjects: number[]): BalanceQuestion {
  return { id: `${mode}-${leftObjects.join('+')}-${rightObjects.join('+')}`, mode, leftObjects, rightObjects, left: weigh(leftObjects), right: weigh(rightObjects) };
}
export function questionPool(level: number, round: number): BalanceQuestion[] {
  const all = balanceObjects.map((_, i) => i);
  if (level >= 3 && round % 2 === 0) return all.flatMap(a => all.filter(b => b !== a).map(b => question('compare', [a], [b])));
  // ด่าน 3 ชั่งของสองชิ้นรวมกัน ต้องรวมหน่วยก่อนเลือกบล็อก
  if (level >= 3) return all.flatMap(a => all.filter(b => b > a).map(b => question('balance', [a, b], []))).filter(q => q.left >= 4);
  return all.map(a => question('balance', [a], [])).filter(q => level <= 1 ? q.left <= 3 : q.left >= 2);
}
export function nextBalanceQuestion(level: number, round: number, previous = '', random = Math.random()): BalanceQuestion {
  const pool = questionPool(level, round).filter(q => q.id !== previous);
  return pool[Math.min(pool.length - 1, Math.max(0, Math.floor(random * pool.length)))];
}
export function acceptsBalance(question: BalanceQuestion, blocks: readonly number[], choice?: Comparison): boolean {
  return question.mode === 'compare' ? choice === compareWeights(question.left, question.right) : totalWeight(blocks) === question.left;
}

/** คานตาชั่งเป็นสปริงหน่วง: แกว่งเลยจุดหยุดแล้วค่อยๆ นิ่ง เหมือนตาชั่งจริง */
export type Swing = { angle: number; speed: number };
export function swingStep({ angle, speed }: Swing, target: number, seconds: number): Swing {
  const nextSpeed = speed + ((target - angle) * 46 - speed * 4.2) * seconds;
  return { angle: angle + nextSpeed * seconds, speed: nextSpeed };
}
export function atRest({ angle, speed }: Swing, target: number): boolean { return Math.abs(target - angle) < .06 && Math.abs(speed) < .25; }
