/*
  ตาชั่งสมดุล: เล่นครบสามด่านด้วยคีย์บอร์ดล้วน (Tab + Enter) บนจอแนวนอน พร้อมคำตอบผิด
  จานเต็ม การหยิบออก และกรณีภาพหรือเสียงโหลดไม่ได้
  วิธีใช้: node scripts/check-balance-scale-browser.mjs http://localhost:3101   (BALANCE_WIDTH=844 เลือกจอเดียว)
*/
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const base = process.argv[2] || 'http://localhost:3101', shots = 'output/vis-2';
await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const MAX_BLOCKS = 4;

async function press(page, selector) {
  await page.waitForFunction(s => { const e = document.querySelector(s); return e && !e.disabled; }, selector);
  for (let i = 0; i < 40; i++) {
    if (await page.locator(selector).first().evaluate(el => el === document.activeElement)) { await page.keyboard.press('Enter'); return page.waitForTimeout(60); }
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab cannot reach ${selector}`);
}
// รอให้คานนิ่งแล้วค่อยวัด (คานแกว่งก่อนหยุด) ไม่ถึงภาพที่ถูกใน 4 วินาทีถือว่าผิด
async function tilt(page, tag) {
  await page.waitForTimeout(150);
  await page.waitForFunction(() => {
    const s = document.querySelector('.bs-scene[data-settled="true"]'); if (!s) return false;
    const [a, b] = [...s.querySelectorAll('.bs-pan')].map(e => e.getBoundingClientRect().bottom), left = +s.dataset.left, right = +s.dataset.right;
    return left === right ? Math.abs(a - b) < 1.5 : (left > right ? a - b : b - a) > 2;
  }, null, { timeout: 4000 }).catch(() => assert.fail(`${tag}: pans do not match the weights`));
}
async function layout(page, tag) {
  const bad = await page.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight) out.push('page scrolls');
    for (const e of document.querySelectorAll('main button, main a')) {
      const r = e.getBoundingClientRect();
      if (r.width && (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) out.push(`off screen: ${e.getAttribute('aria-label') || e.textContent}`);
    }
    return out;
  });
  assert.deepEqual(bad, [], tag);
}
async function play(page, tag) {
  await page.goto(`${base}/games/balance-scale`);
  await page.locator('.gc-start-3d').waitFor(); await layout(page, `${tag} intro`);
  await press(page, '.gc-start-3d');
  for (let level = 1; level <= 3; level++) {
    for (let round = 1; round <= 3; round++) {
      const scene = page.locator(`.bs-scene[data-round="${round}"][data-phase="ready"]`); await scene.waitFor();
      await page.locator('.gc-countdown').waitFor({ state: 'detached' });
      const { mode, left, right } = await scene.evaluate(e => ({ mode: e.dataset.mode, left: +e.dataset.left, right: +e.dataset.right }));
      if (mode === 'compare') {
        const answer = left === right ? 'equal' : left > right ? 'left' : 'right';
        await press(page, `[data-answer="${answer === 'left' ? 'right' : 'left'}"]`);
        await tilt(page, `${tag} L${level}R${round}`); await page.waitForTimeout(300);
        assert.equal(await page.locator('.bs-scene').getAttribute('data-phase'), 'ready', `${tag}: wrong answer must not pass`);
        await press(page, `[data-answer="${answer}"]`);
      } else {
        const heaviest = Math.max(...await page.locator('.bs-tray [data-item-id]').evaluateAll(es => es.map(e => +e.dataset.itemId)));
        if (round === 1 && left !== MAX_BLOCKS * heaviest) {
          // วางจนเต็มจาน ก้อนที่เกินต้องไม่ถูกวาง แล้วหยิบออกจนหมด (ข้ามเมื่อระหว่างทางเท่ากันพอดี เพราะจะผ่านก่อน)
          let placed = 0;
          while (placed < MAX_BLOCKS && (placed + 1) * heaviest !== left) { await press(page, `[data-item-id="${heaviest}"]`); placed++; }
          if (placed === MAX_BLOCKS) { await press(page, `[data-item-id="${heaviest}"]`); assert.equal(await page.locator('.bs-remove').count(), MAX_BLOCKS, `${tag}: full pan accepts no more`); }
          if (placed) await tilt(page, `${tag} L${level}R${round} filled`);
          await layout(page, `${tag} L${level}R${round}`);
          while (await page.locator('.bs-remove').count()) await press(page, '.bs-remove');
          assert.equal(await page.locator('.bs-scene').getAttribute('data-right'), '0');
        }
        for (let rest = left; rest > 0;) { const w = Math.min(rest, heaviest); await press(page, `[data-item-id="${w}"]`); rest -= w; }
        await tilt(page, `${tag} L${level}R${round} balanced`);
      }
      await page.waitForFunction(() => document.querySelector('.bs-scene')?.dataset.phase !== 'ready');
    }
    await page.locator('.gc-result').waitFor(); await layout(page, `${tag} result ${level}`);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('little-ummah:games:v1:balance-scale')).completedLevels);
    assert.ok(saved.includes(level), `${tag}: level ${level} saved`);
    if (level < 3) await press(page, '.gc-result-actions .gc-primary');
  }
}
const sizes = [[568, 320], [844, 390], [1024, 768], [1280, 720]].filter(([w]) => !process.env.BALANCE_WIDTH || w === +process.env.BALANCE_WIDTH);
const runs = [...sizes.map(size => [...size, 'normal']), [844, 390, 'no-media']];
const failures = [];
await Promise.all(runs.map(async ([width, height, kind]) => {
  const tag = `${width}x${height} ${kind}`, errors = [];
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: kind === 'normal' ? 'reduce' : 'no-preference' });
  await context.addInitScript(on => { localStorage.setItem('little-ummah:sound', on ? 'on' : 'off'); localStorage.setItem('lu-settings', JSON.stringify({ starsEnabled: false, timeEnabled: false, minutes: 30, seeded: true })); }, kind === 'no-media');
  if (kind === 'no-media') await context.route(/\.(webp|png|mp3)|_next\/image/, route => route.abort());
  const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
  try { await play(page, tag); assert.deepEqual(errors, []); console.log(`PASS ${tag}`); }
  catch (error) { failures.push(`${tag}: ${error.message.slice(0, 400)}`); await page.screenshot({ path: `${shots}/failed-${width}-${kind}.png` }).catch(() => {}); }
  await context.close();
}));
await browser.close();
for (const f of failures) console.error('FAIL', f);
process.exitCode = failures.length ? 1 : 0;
