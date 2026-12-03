import type { Text } from '@/i18n/config';

export const t = {
  title: { th: 'ท่าเรือขนสินค้า', en: 'Cargo Harbor' },
  cargo: { th: 'สินค้าบนท่า', en: 'Dockside cargo' },
  start: { th: 'เริ่มขนสินค้า', en: 'Start loading' },
  intro: { th: 'จัดลังให้พอดีท้องเรือ แล้วส่งไปที่', en: 'Fit every crate on board and sail to' },
  place: { th: 'แตะช่องที่จะวางมุมทองของลัง', en: 'Tap where the gold corner should land' },
  cold: { th: 'วางผักกาดให้ทับช่องเกล็ดหิมะ', en: 'Cover the snowflake with lettuce' },
  lift: { th: 'ยกลังกลับแล้ว ลองวางใหม่ได้', en: 'Lifted. Pick a new spot.' },
  turn: { th: 'หมุนลัง', en: 'Rotate' },
  help: { th: 'ใบ้ตำแหน่ง', en: 'Hint' },
  ghost: { th: 'แตะช่องรูปสมอเพื่อวางลัง', en: 'Tap the anchor to land this load' },
  stuck: { th: 'พื้นที่เหลือไม่พอ แตะลังบนเรือเพื่อยกกลับ', en: 'Tap a loaded crate to make room' },
  wrong: { th: 'วางตรงนี้ไม่ได้ ลองหมุนหรือขยับลัง', en: 'Try turning or shifting this load' },
  ready: { th: 'สินค้าครบแล้ว พร้อมออกเรือ', en: 'All cargo aboard. Ready to sail!' },
  sail: { th: 'ออกเรือ', en: 'Set sail' },
  delivered: { th: 'ส่งสินค้าถึงท่าแล้ว', en: 'Cargo delivered' },
  next: { th: 'รับงานเที่ยวถัดไป', en: 'Next voyage' },
  credited: { th: 'บันทึกเที่ยวเรือนี้แล้ว', en: 'Voyage already recorded' },
  retry: { th: 'บันทึกไม่ได้ กดออกเรือเพื่อลองอีกครั้ง', en: 'Tap Set sail to retry saving' },
} satisfies Record<string,Text>;
export const goods = [
  { name:{ th:'ส้ม', en:'Oranges' }, icon:'orange', tint:'#cb7431' },
  { name:{ th:'ผักกาด', en:'Lettuce' }, icon:'lettuce', tint:'#51864f' },
  { name:{ th:'ข้าวโพด', en:'Corn' }, icon:'corn', tint:'#b78d2c' },
  { name:{ th:'มะเขือเทศ', en:'Tomatoes' }, icon:'tomato', tint:'#ad5042' },
];
