// Exercise the real order, tool rack, preparation and service controls on three screen sizes.
import assert from 'node:assert/strict';
import { chromium, chromePath } from './film-kit/lib/playwright.mjs';
const base = process.argv[2] ?? 'http://localhost:3430';
const out = process.argv[3];
const browser = await chromium.launch({ executablePath: chromePath, headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('little-ummah:sound', 'off');
    localStorage.setItem('lu-settings', JSON.stringify({ starsEnabled: false, timeEnabled: false, minutes: 30, seeded: true }));
    localStorage.setItem('lu-settings', JSON.stringify({ starsEnabled: false, timeEnabled: false, minutes: 30, seeded: true }));
    const shop = 'little-ummah:games:smoothie:v1';
    if (!localStorage.getItem(shop)) localStorage.setItem(shop, JSON.stringify({ served: 3, coins: 0 }));
    localStorage.setItem('little-ummah:games:garden:v1', JSON.stringify({ delivered: 3 }));
  });
  await page.goto(base + '/games/vip/restaurant');
  const tickets = [
    { items: ['lettuce','tomato'], steps: [['spoon',3]], coins: 4 },
    { items: ['bread','lettuce','tomato'], steps: [['tongs',1]], coins: 9 },
    { items: ['pumpkin','water'], steps: [['masher',3],['ladle',1]], coins: 13 },
    { items: ['corn','butter'], steps: [['brush',2],['tongs',2]], coins: 19 },
    { items: ['egg','rice','tomato'], steps: [['spatula',3],['spoon',2]], coins: 26 },
    { items: ['egg','pumpkin'], steps: [['whisk',2],['spatula',3]], coins: 33 },
  ];
  const state = s => page.locator('[data-lunch-stage="' + s + '"]');
  const dialog = page.getByRole('dialog');
  for (const [i, ticket] of tickets.entries()) {
    if (i === 1) await page.setViewportSize({width:320,height:690});
    if (i === 2) await page.setViewportSize({width:1100,height:760});
    await dialog.getByRole('button', {name:/^วะอะลัยกุมุสสะลาม/}).first().tap();
    await dialog.getByRole('button', {name:/รับออเดอร์/}).tap();
    await state('ingredients').waitFor();
    const bin = id => page.locator('[data-ingredient="' + id + '"]');
    await bin(ticket.items[1]).tap();
    assert.match(await page.locator('[data-lunch-stage] [role=status]').innerText(), /ลองอีกครั้ง/);
    assert.equal(await page.locator('[data-added]').count(), 0);
    for (const [j, item] of ticket.items.entries()) {
      if (j === 0 && i === 0) await bin(item).dragTo(page.locator('[data-drop="dish"]'));
      else await bin(item).tap();
    }
    const tool = page.locator('[data-drop="dish"] button');
    for (const [utensil, turns] of ticket.steps) {
      await state('equipment').waitFor();
      await page.locator('[data-utensil]:not([data-utensil="' + utensil + '"])').first().tap();
      assert.match(await state('equipment').getByRole('status').innerText(), /ลองอีกครั้ง/);
      await page.locator('[data-utensil="' + utensil + '"]').tap();
      await state('prepare').waitFor();
      if (out) await page.screenshot({path:out + '/kitchen-prep-' + i + '-' + utensil + '.png'});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (let n = 0; n < turns; n++) {
        if (n === 0 && (utensil === 'masher' || (i === 0 && utensil === 'spoon'))) {
          const box = await tool.boundingBox();
          const x = box.x + box.width / 2, y = box.y + box.height / 2;
          const dx = i === 0 ? 20 : 0, dy = i === 2 ? 20 : 0;
          await page.mouse.move(x - dx, y - dy);
          await page.mouse.down();
          await page.mouse.move(x + dx, y + dy, {steps: 8});
          await page.mouse.up();
          assert.match(await state('prepare').getByRole('status').innerText(), /1\/3/);
        } else {
          await tool.focus();
          await page.keyboard.press('Enter');
        }
      }
    }
    await state('serve').waitFor();
    if (i === 0) await tool.dragTo(page.locator('[data-drop="customer"]'));
    if (i === 1) await page.locator('[data-drop="customer"]').tap();
    if (i >= 2) await tool.tap();
    await state('paid').waitFor();
    if (out) await state('paid').screenshot({path:out + '/kitchen-served-' + i + '.png'});
    const wallet = await page.evaluate(() => JSON.parse(localStorage.getItem('little-ummah:games:smoothie:v1')));
    assert.equal(wallet.coins, ticket.coins);
    assert.equal(wallet.mealsServed, i+1);
    if (i === 0) {
      await page.getByRole('link', {name:/กลับแผนที่/}).click();
      await page.locator('[data-stop="race"]:not([data-locked])').waitFor();
      await page.goto(base + '/games/vip/restaurant');
    } else if (i < tickets.length - 1) await page.getByRole('button',{name:/รับลูกค้าคนถัดไป/}).tap();
  }
  assert.deepEqual(errors, []);
  console.log('Passed six tickets, tool selection and changes, touch/drag/keyboard, saved payouts and race unlock.');
} finally { await browser.close(); }
