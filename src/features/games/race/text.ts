import type { Text } from '@/i18n/config';

export const race = {
  title: { th: 'สนามแข่งรถ', en: 'Race track' },
  start: { th: 'ออกสตาร์ต', en: 'Start race' },
  again: { th: 'แข่งรอบต่อไป', en: 'Race again' },
  intro: { th: 'ช่วยนูรีขับรถผ่านช่องธงทองจนถึงเส้นชัย', en: 'Help Nuri drive through the golden gates to the finish.' },
  steer: { th: 'มองหาช่องธงทอง แล้วเลือกเลนให้รถ', en: 'Find the golden flags and choose a lane.' },
  blocked: { th: 'เลนนี้มีกรวย ลองช่องที่มีธงทองนะ', en: 'There’s a cone here. Try the lane with golden flags.' },
  passed: { th: 'ผ่านแล้ว ไปด่านถัดไปกัน!', en: 'Clear! On to the next gate.' },
  finish: { th: 'เข้าเส้นชัยแล้ว!', en: 'Across the finish line!' },
  credited: { th: 'รอบนี้รับเหรียญแล้ว', en: 'This race has already been rewarded.' },
  lane: { left: { th: 'เลนซ้าย', en: 'Left lane' }, middle: { th: 'เลนกลาง', en: 'Middle lane' }, right: { th: 'เลนขวา', en: 'Right lane' } },
  flag: { th: 'ธงทอง', en: 'Golden flags' },
  cone: { th: 'กรวย', en: 'Cone' },
  lap: (n: number): Text => ({ th: `รอบที่ ${n}`, en: `Race ${n}` }),
  gates: (n: number, total: number): Text => ({ th: `ด่าน ${n}/${total}`, en: `Gate ${n} of ${total}` }),
  reward: (n: number): Text => ({ th: `ได้รับ ${n} เหรียญ`, en: `You earned ${n} coins` }),
};
