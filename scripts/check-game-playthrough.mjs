/*
  เล่นจริงจนจบทุกด่านบนจอมือถือแนวนอน 844×390 แล้วตรวจว่าขึ้นหน้าผลลัพธ์และบันทึกด่าน (ราว 1 นาที)
  เกมลานเครื่องกลกลุ่ม canal-lock / sandcastle / marble-run มี scripts/check-workshops-browser.mjs
  track-builder มีสคริปต์ของตัวเอง

  ตั้ง MOTION=1 เพื่อเล่นแบบมีแอนิเมชันเหมือนเด็กเห็นจริง
  วิธีใช้: node scripts/check-game-playthrough.mjs [http://localhost:3000] [slug ...]
  ภาพกลางด่านและหน้าผลลัพธ์เก็บที่ output/game-shell/
*/
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { solveStage1 } from './game-landscape-stage1.mjs';
import { buildPlans } from '../src/features/games/data/blockBuilders.ts';
import { BEAD_LEVELS } from '../src/features/games/data/beadLacing.ts';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const base = process.argv[2] ?? 'http://localhost:3000';
const wanted = process.argv.slice(3);
const out = 'output/game-shell';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const failures = [];
const stage1 = slug => (page, level) => solveStage1(page, slug, level);
const tap = async (page, selector) => { const target = page.locator(selector).first(); await target.waitFor(); await target.tap(); };

const solvers = {
  async 'coin-box'(page) {
    for (let round = 1; round <= 3; round++) {
      const mill = page.locator(`.mill-game[data-round="${round}"][data-phase="ready"]`);
      await mill.waitFor();
      const target = Number(await mill.getAttribute('data-target'));
      for (let count = 0; count < target;) {
        const batch = Math.min(3, target - count);
        for (let i = 1; i <= batch; i++) { await tap(page, '[data-mill="feed"]:not([aria-disabled="true"])'); await page.locator(`.mill-game[data-staged="${i}"][data-phase="ready"]`).waitFor(); }
        await tap(page, '[data-mill="open"]:not([aria-disabled="true"])'); count += batch;
        if (count < target) await page.locator(`.mill-game[data-count="${count}"][data-phase="ready"]`).waitFor();
      }
    }
  },
  async 'block-builders'(page) {
    for (let round = 1; round <= 3; round++) {
      const scene = page.locator(`.bb-scene[data-round="${round}"][data-phase="ready"]`);
      await scene.waitFor();
      const id = await scene.getAttribute('data-plan');
      const slots = buildPlans.find(p => p.id === id).slots;
      for (let i = 0; i < slots.length; i++) {
        await tap(page, `[data-item-id="${slots[i].shape}"]:enabled`); await tap(page, `[data-drop-id="${slots[i].id}"]`);
        await page.waitForFunction(([r, n]) => { const s = document.querySelector('.bb-scene'); return !s || s.dataset.round !== String(r) || Number(s.dataset.placed) >= n; }, [round, i + 1]);
      }
    }
  },
  async 'balance-scale'(page) {
    for (let round = 1; round <= 3; round++) {
      const scene = page.locator(`.bs-scene[data-round="${round}"]`);
      await scene.waitFor(); await page.locator('.bs-scene [data-item-id]:enabled, .bs-scene [data-answer]:enabled').first().waitFor();
      const [mode, left, right] = [await scene.getAttribute('data-mode'), Number(await scene.getAttribute('data-left')), Number(await scene.getAttribute('data-right'))];
      if (mode === 'compare') await tap(page, `[data-answer="${left === right ? 'equal' : left > right ? 'left' : 'right'}"]:enabled`);
      else {
        const weights = (await page.locator('.bs-tray [data-item-id]').evaluateAll(all => all.map(e => Number(e.dataset.itemId)))).sort((a, b) => b - a);
        for (let rest = left - right; rest > 0;) { const w = weights.find(x => x <= rest); await tap(page, `.bs-tray [data-item-id="${w}"]:enabled`); rest -= w; await page.waitForTimeout(80); }
      }
    }
  },
  async 'bead-lacing'(page, level) {
    for (const [i, round] of BEAD_LEVELS[level - 1].entries()) {
      for (let at = round.prefilled; at < round.pattern.length; at++) {
        await page.locator(`.bl-scene[data-round="${i + 1}"][data-placed="${at}"]`).waitFor();
        await tap(page, `[data-item-id="${round.pattern[at]}"]:enabled`); await tap(page, '[data-drop-id="bead-cord-tip"]:enabled');
      }
    }
  },
  async memory(page) {
    const cards = page.locator('.mem-grid button'); const total = await cards.count(); const seen = new Map();
    const face = async i => { await cards.nth(i).tap(); await page.waitForFunction(n => document.querySelectorAll('.mem-grid button')[n].hasAttribute('data-shown'), i); return cards.nth(i).evaluate(e => [...e.querySelectorAll('img')].map(img => img.src).join()); };
    const settled = () => page.waitForFunction(() => !document.querySelector('.mem-grid button[data-shown]:not([data-matched])'));
    for (let i = 0; i < total; i++) { const key = await face(i); seen.set(key, [...seen.get(key) ?? [], i]); if (i % 2) await settled(); }
    for (const pair of seen.values()) { if (await cards.nth(pair[0]).getAttribute('data-matched') !== null) continue; for (const i of pair) await face(i); await settled(); }
  },
  async puzzle(page) {
    const ids = await page.locator('.pz-tray [data-item-id]').evaluateAll(all => all.map(e => e.dataset.itemId));
    for (const id of ids) {
      await tap(page, `[data-item-id="${id}"]`);
      const cell = page.locator('.pz-cell').nth(Number(id.split('-')[1])); await cell.focus(); await page.keyboard.press('Enter');
      await page.locator(`[data-item-id="${id}"]`).waitFor({ state: 'detached' });
    }
  },
  'color-match': stage1('color-match'), 'arabic-match': stage1('arabic-match'), sort: stage1('sort'),
  'find-object': stage1('find-object'), 'shape-match': stage1('shape-match'), sequence: stage1('sequence'),
};

async function run(slug) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('little-ummah:sound', 'off');
    localStorage.setItem('lu-settings', JSON.stringify({ starsEnabled: false, timeEnabled: false, minutes: 90, seeded: true }));
    addEventListener('DOMContentLoaded', () => { const style = document.createElement('style'); style.textContent = '[data-game-test-controls],nextjs-portal{display:none!important}'; document.head.append(style); });
  });
  const page = await context.newPage(); page.setDefaultTimeout(9000);
  page.on('pageerror', error => failures.push(slug + ': page error ' + error.message.slice(0, 160)));
  let level = 1;
  try {
    await page.goto(base + '/games/' + slug, { waitUntil: 'load', timeout: 60000 });
    const levels = slug === 'shape-match' ? 1 : 3;
    for (; level <= levels; level++) {
      // บางเกมกลับไปหน้าเริ่มเพื่อเลือกด่านถัดไป บางเกมเข้าเล่นต่อเลย
      await page.locator('main:is([data-status="idle"], [data-status="playing"])').waitFor();
      if (await page.locator('main[data-status="idle"]').count()) await page.locator('.gc-adventure-start,.gc-start-3d,.harbor-start,.pz-studio-start').first().click();
      await page.locator('main[data-status="playing"]').waitFor();
      await page.locator('.gc-countdown').waitFor({ state: 'detached' });
      await page.waitForFunction(() => !document.querySelector('.gc-board')?.hasAttribute('inert')); await page.waitForTimeout(250);
      await solvers[slug](page, level);
      await page.locator('main[data-status="complete"]').waitFor();
      await page.waitForTimeout(500); await page.screenshot({ path: `${out}/${slug}-done-${level}.png` });
      const saved = await page.evaluate(s => JSON.parse(localStorage.getItem('little-ummah:games:v1:' + s))?.completedLevels ?? [], slug);
      if (!saved.includes(level)) failures.push(`${slug}: level ${level} not saved (${saved})`);
      const next = page.locator('.gc-result-actions .gc-primary');
      if (level < levels) await next.click();
    }
  } catch (error) { failures.push(`${slug}: level ${level} ${error.message.split('\n').slice(0, 3).join(' ')}`); await page.screenshot({ path: `${out}/${slug}-stuck.png` }).catch(() => {}); }
  await context.close(); console.log('done', slug, 'level', Math.min(level, 3));
}
const queue = Object.keys(solvers).filter(slug => !wanted.length || wanted.includes(slug));
const count = queue.length;
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await run(queue.shift()); }));
await browser.close();
console.log(failures.length ? failures.join('\n') + `\nFAIL ${failures.length}` : `PASS ${count} games, every level`);
process.exitCode = failures.length ? 1 : 0;
