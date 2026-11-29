import type { Text } from '@/i18n/config';
export const lunch = {
  title: { th: 'ครัวริมทะเล', en: 'Seaside kitchen' },
  ticket: { th: 'ใบสั่งอาหาร', en: 'Food order' },
  talk: { th: 'รับออเดอร์จากลูกค้า', en: 'Take the customer’s order' },
  add: (item: Text): Text => ({ th: 'ใส่' + item.th, en: 'Add ' + item.en.toLowerCase() }),
  retry: (item: Text): Text => ({ th: 'ลองอีกครั้ง ขั้นนี้ใช้' + item.th, en: 'Try again. This step needs ' + item.en.toLowerCase() + '.' }),
  serve: { th: 'ยกจานให้ลูกค้า', en: 'Serve the customer' },
  served: { th: 'เสิร์ฟเรียบร้อยแล้ว', en: 'Order served!' },
  again: { th: 'รับลูกค้าคนถัดไป', en: 'Next customer' },
  pending: { th: 'กำลังรับเหรียญ', en: 'Collecting your coins' },
  error: { th: 'ลองแตะเสิร์ฟอีกครั้งนะ', en: 'Tap to serve again.' },
  pantry: { th: 'ถาดวัตถุดิบ', en: 'Ingredient tray' },
  station: { th: 'โต๊ะเตรียมอาหาร', en: 'Preparation counter' },
  choose: { th: 'แตะวัตถุดิบ หรือลากไปใส่จาน', en: 'Tap an ingredient or drag it onto the dish.' },
  handover: { th: 'แตะลูกค้า หรือลากจานไปให้', en: 'Tap the customer or drag the dish over.' },
  other: { th: 'เสิร์ฟออเดอร์นี้แล้ว', en: 'This order has already been served.' },
};
