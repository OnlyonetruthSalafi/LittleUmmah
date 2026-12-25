import type { Text } from '@/i18n/config';

export const BALANCE_ROUNDS = 3;
export const MAX_BLOCKS = 4;
// น้ำหนักเป็นหน่วยของเล่น เรียงตามของจริง: ผลไม้ลูกเล็กเบาที่สุด แตงโมหนักที่สุด
export const balanceObjects = [
  { id: 'apple', weight: 1, label: { th: 'แอปเปิล', en: 'Apple' } },
  { id: 'orange', weight: 1, label: { th: 'ส้ม', en: 'Orange' } },
  { id: 'watermelon', weight: 4, label: { th: 'แตงโม', en: 'Watermelon' } },
  { id: 'pumpkin', weight: 3, label: { th: 'ฟักทอง', en: 'Pumpkin' } },
  { id: 'basket', weight: 2, label: { th: 'ตะกร้า', en: 'Basket' } },
  { id: 'book', weight: 2, label: { th: 'หนังสือ', en: 'Book' } },
] satisfies { id: string; weight: number; label: Text }[];
export const balanceText = {
  balance: { th: 'เติมบล็อกให้สมดุล', en: 'Add blocks to balance' },
  compare: { th: 'ฝั่งไหนหนักกว่า?', en: 'Which side is heavier?' },
  left: { th: 'ซ้ายหนักกว่า', en: 'Left is heavier' },
  right: { th: 'ขวาหนักกว่า', en: 'Right is heavier' },
  equal: { th: 'เท่ากันแล้ว', en: 'Both sides are equal' },
  praise: { th: 'เท่ากันแล้ว เก่งมาก', en: 'Balanced! Well done' },
  correct: { th: 'สังเกตได้ดีมาก', en: 'Great observing!' },
  retry: { th: 'ลองดูตาชั่ง แล้วลองอีกครั้งนะ', en: 'Look at the scale and try again' },
  tooMuch: { th: 'ขวาหนักไป แตะบล็อกบนจานเพื่อเอาออก', en: 'Too heavy. Tap a block on the pan to take it off.' },
  more: { th: 'ซ้ายยังหนักกว่า เติมบล็อกอีก', en: 'Left is still heavier. Add a block.' },
  guess: { th: 'ทายก่อน แล้วดูตาชั่งเฉลย', en: 'Make a guess, then watch the scale' },
  unit: { th: '{n} หน่วย', en: 'Units: {n}' },
  block: { th: 'วางบล็อก {n} หน่วยบนจานขวา', en: 'Put the {n}-unit block on the right pan' },
  remove: { th: 'นำบล็อก {n} หน่วยกลับถาด', en: 'Return the {n}-unit block to the tray' },
  drag: { th: 'แตะบล็อก หรือลากไปวางบนจานขวา', en: 'Tap a block or drag it to the right pan' },
  full: { th: 'จานเต็มแล้ว แตะบล็อกเพื่อนำออกก่อนนะ', en: 'The pan is full. Tap a block to remove it first.' },
  chooseLeft: { th: 'จานซ้ายหนักกว่า', en: 'The left pan is heavier' },
  chooseRight: { th: 'จานขวาหนักกว่า', en: 'The right pan is heavier' },
  chooseEqual: { th: 'เท่ากัน', en: 'Equal' },
} satisfies Record<string, Text>;
export const balanceVoice = {
  'name-balance-scale': { th: 'ตาชั่งสมดุล', en: 'Balance Scale' },
  'game-balance-scale': balanceText.balance,
  'howto-balance-scale-2': { th: 'มาชั่งของกับครูนะ แตะบล็อก หรือลากไปวางบนจานขวา จุดหนึ่งจุดคือหนึ่งหน่วย ถ้าหนักเกินไป แตะบล็อกบนจานเพื่อเอาออก พอคานตรงนิ่ง ก็คือสองฝั่งเท่ากันแล้ว ถ้าครูถามว่าฝั่งไหนหนักกว่า ให้หนูทายก่อน แล้วดูตาชั่งเฉลยนะ', en: 'Weigh things with me. Tap a block, or drag it to the right pan. Each dot is one unit. If it is too heavy, tap a block on the pan to take it off. When the beam rests level, both sides are equal. If I ask which side is heavier, make a guess and watch the scale.' },
  'balance-left': balanceText.left,
  'balance-right': balanceText.right,
  'balance-equal': balanceText.praise,
  'balance-retry': balanceText.retry,
  'balance-correct': balanceText.correct,
  'balance-compare': balanceText.compare,
} satisfies Record<string, Text>;
