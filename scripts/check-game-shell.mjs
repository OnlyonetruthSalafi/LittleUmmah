/*
  ตรวจเปลือกเกมของทั้ง 17 เกมในรอบเดียว (ราว 1 นาที)
  - แนวตั้งบนมือถือ: ต้องขึ้นหน้าให้หมุนจอ กระดานเล่นไม่ได้
  - แนวนอน 844×390, 667×375, 568×320: หน้าไม่เลื่อน ปุ่ม ≥ 64px อยู่ในจอ ไม่ถูกบัง ข้อความไม่ล้น
  - เมนูพักเกม: เปิด เล่นต่อ เสียง เริ่มใหม่ เลือกด่าน และหมุนจอระหว่างเปิดเมนู

  วิธีใช้: node scripts/check-game-shell.mjs [http://localhost:3000] [slug ...]
  ภาพหน้าจอเก็บที่ output/game-shell/
*/
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { gamePresentation } from '../src/features/games/data/presentation.ts';

const require = createRequire(import.meta.url);
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const base = process.argv[2] ?? 'http://localhost:3000';
const wanted = process.argv.slice(3);
const slugs = Object.keys(gamePresentation).filter(slug => !wanted.length || wanted.includes(slug));
// AGENTS.md ข้อ 2: ข้อยกเว้นขนาดปุ่มบนมือถือที่เจ้าของโปรเจกต์อนุมัติแล้ว
const SMALL_OK = new Set(['shape-match', 'sequence', 'puzzle', 'memory']);
const START = '.gc-adventure-start,.gc-start-3d,.harbor-start,.lmt-skip,.pz-studio-start';
const out = 'output/game-shell';
await mkdir(out, { recursive: true });
// ENGINE=webkit ตรวจบนเครื่องยนต์ตระกูล Safari
const browser = process.env.ENGINE === 'webkit' ? await webkit.launch() : await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const failures = [];

async function run(slug) {
  const fail = text => failures.push(slug + ': ' + text);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await context.addInitScript(() => { localStorage.setItem('little-ummah:sound', 'off'); if (location.search === '?hard') { localStorage.setItem('little-ummah:games:v1:' + location.pathname.split('/').pop(), JSON.stringify({ stars: 2, completedLevels: [1, 2], levelStars: { 1: 3, 2: 3 } })); localStorage.setItem('lu-settings', JSON.stringify({ starsEnabled: false, timeEnabled: false, minutes: 90, seeded: true })); } addEventListener('DOMContentLoaded', () => { const style = document.createElement('style'); style.textContent = '[data-game-test-controls],nextjs-portal{display:none!important}'; document.head.append(style); }); });
  const page = await context.newPage(); page.setDefaultTimeout(8000);
  page.on('pageerror', error => fail('page error ' + error.message.slice(0, 160)));
  const size = (width, height) => page.setViewportSize({ width, height }).then(() => page.waitForTimeout(350));
  const gate = () => page.locator('.gc-rotate').isVisible();
  const status = () => page.locator('main[data-status]').getAttribute('data-status');
  const start = async () => { await page.locator(START).first().click(); await page.locator('main[data-status=playing]').waitFor(); await page.locator('.gc-countdown').waitFor({ state: 'detached' }); await page.waitForTimeout(500); };
  const audit = async label => {
    const found = await page.evaluate(() => ({ page: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight + 1, buttons: [...document.querySelectorAll('main button, main a')].filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && getComputedStyle(e).pointerEvents !== 'none').map(e => {
      const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2), why = [];
      if (r.width < 63.5 || r.height < 63.5) why.push('small');
      if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) why.push('off screen');
      if (!e.contains(hit) && !hit?.contains(e)) why.push('covered');
      if (e.scrollWidth > e.clientWidth + 2) why.push('text overflow');
      return { name: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 28), size: Math.round(r.width) + '×' + Math.round(r.height), why };
    }).filter(b => b.why.length) }));
    if (found.page) fail(label + ' page scrolls');
    for (const b of found.buttons) if (!(SMALL_OK.has(slug) && b.why.every(w => w === 'small' || w === 'text overflow'))) fail(`${label} "${b.name}" ${b.size} ${b.why.join(', ')}`);
  };
  try {
    await page.goto(base + '/games/' + slug, { waitUntil: 'load', timeout: 60000 });
    await page.locator('main[data-status]').waitFor(); await page.waitForTimeout(600);
    if (!await gate()) fail('no rotate gate in portrait (start page)');
    await size(844, 390);
    if (await gate()) fail('rotate gate stays in landscape');
    await audit('start 844'); await size(568, 320); await audit('start 568'); await size(844, 390);
    await start();
    for (const [w, h] of [[667, 375], [568, 320], [844, 390]]) { await size(w, h); await audit('play ' + w); if (w === 844) await page.screenshot({ path: `${out}/${slug}.png` }); }
    await size(390, 844); if (!await gate()) fail('no rotate gate in portrait (playing)');
    await size(844, 390); if (await status() !== 'playing') fail('rotating lost the game');
    if (slug !== 'light-maze') { // ใช้ปุ่มบนฉากของตัวเอง ไม่มีเมนูพักเกม
    const open = async () => { await page.locator('.gc-menu-button').click(); await page.locator('dialog.gc-menu[open]').waitFor(); };
    await open(); await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/${slug}-menu.png` });
    for (const b of await page.locator('dialog.gc-menu button').all()) { const r = await b.boundingBox(); if (r.height < 63.5 || r.y < 0 || r.y + r.height > 390) fail('menu button ' + await b.getAttribute('data-menu')); }
    await page.locator('[data-menu=sound]').click();
    if (await page.locator('[data-menu=sound]').getAttribute('aria-pressed') !== 'true') fail('menu sound toggle');
    await page.locator('[data-menu=sound]').click();
    await size(390, 844); if (!await gate()) fail('no rotate gate while the menu is open');
    if (await page.evaluate(() => { const g = document.querySelector('.gc-rotate')?.getBoundingClientRect(); return g && !!document.elementFromPoint(195, 420)?.closest('dialog.gc-menu'); })) fail('menu covers the rotate gate');
    await size(844, 390);
    if (!await page.locator('dialog.gc-menu[open]').count()) await open();
    await page.locator('[data-menu=resume]').click();
    if (await page.locator('dialog.gc-menu[open]').count() || await status() !== 'playing') fail('resume');
    await open(); await page.locator('[data-menu=restart]').click(); await page.waitForTimeout(400);
    if (await status() !== 'playing') fail('restart → ' + await status());
    await page.locator('.gc-countdown').waitFor({ state: 'detached' });
    await open(); const choose = page.locator('[data-menu=choose]');
    if (await choose.count()) { await choose.click(); await page.waitForTimeout(400); if (await status() !== 'idle') fail('choose level → ' + await status()); }
    }
    // ด่านยากสุด: ของบนฉากเยอะที่สุด จึงเสี่ยงโดนปุ่มทับที่สุด
    await page.goto(base + '/games/' + slug + '?hard', { waitUntil: 'load' });
    await page.locator('main[data-status]').waitFor(); await page.waitForTimeout(500);
    const stones = page.locator('.gc-level-stone,.harbor-level,.pz-difficulty button'); if (await stones.count() > 2) await stones.nth(2).click();
    await start();
    for (const [w, h] of [[568, 320], [1024, 768], [844, 390]]) { await size(w, h); await audit('hard ' + w); }
    await page.screenshot({ path: `${out}/${slug}-hard.png` });
  } catch (error) { fail('stopped: ' + error.message.split('\n').slice(0, 3).join(' ')); await page.screenshot({ path: `${out}/${slug}-error.png` }).catch(() => {}); }
  await context.close(); console.log('done', slug);
}
const queue = [...slugs];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await run(queue.shift()); }));
await browser.close();
console.log(failures.length ? failures.sort().join('\n') + `\nFAIL ${failures.length}` : `PASS ${slugs.length} games`);
process.exitCode = failures.length ? 1 : 0;
