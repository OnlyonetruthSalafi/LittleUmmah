import type { Label } from './catalog';
import type { symbols } from './content';

// Each clue names a feature children can see on the corresponding toy.
export const discoveryClues: Record<typeof symbols[number]['id'], Label> = {
  moon: { th: 'โค้งบางเหมือนเสี้ยวบนฟ้า', en: 'A sliver with two pointed tips' },
  sparkle: { th: 'ฉันมีแฉกและส่องแสงบนฟ้า', en: 'I have points and shine in the sky' },
  mushaf: { th: 'ฉันกางหน้าให้อ่านอัลกุรอาน', en: 'My open pages hold the Quran' },
  lantern: { th: 'ฉันมีหูหิ้วและให้แสงสว่าง', en: 'Carry me by my handle for light' },
  jug: { th: 'จับหูฉันแล้วเอียงเทน้ำได้', en: 'Hold my handle and tip me to pour' },
  mat: { th: 'ฉันปูบนพื้นเวลาละหมาด', en: 'Unroll me for prayer' },
  letters: { th: 'ฉันเป็นบล็อกที่มีตัวอักษร', en: 'Find the block marked with a letter' },
  maze: { th: 'ตามทางคดเคี้ยวของฉันไปหาทางออก', en: 'Follow my winding paths to the exit' },
};
