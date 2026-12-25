/*
  ตรวจล็อบบี้เกม (/games) ในเบราว์เซอร์จริง: จอเดียวแบบแอป ปัดเลือกเกม เข้าเกมแล้วกลับมาที่เดิม เต็มจอไม่หลุด

  วิธีใช้: node scripts/check-games-hub-browser.mjs [http://localhost:3000]
  ENGINE=webkit ตรวจบนเครื่องยนต์ตระกูล Safari (ไม่มีข้อเต็มจอ)
  ภาพหน้าจอเก็บที่ output/games-lobby/
*/
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { games } from "../src/features/games/data/catalog.ts";

const { chromium, webkit } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core",
);
const base = process.argv[2] ?? "http://localhost:3000";
const safari = process.env.ENGINE === "webkit";
const out = "output/games-lobby";
await mkdir(out, { recursive: true });
const total = games.filter((game) => game.enabled).length;
const VIEWPORTS = [
  { width: 568, height: 320, touch: true },
  { width: 667, height: 375, touch: true },
  { width: 844, height: 390, touch: true },
  { width: 1024, height: 768, touch: true },
  { width: 1536, height: 770, touch: false },
  { width: 360, height: 780, touch: true },
  { width: 390, height: 844, touch: true },
  { width: 768, height: 1024, touch: true },
];
const failures = [];
const check = (ok, label) => { if (!ok) { failures.push(label); console.log("FAIL " + label); } };
const browser = safari ? await webkit.launch()
  : await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE || "C:/Program Files/Google/Chrome/Application/chrome.exe" });

async function audit({ width, height, touch }) {
  const tag = `${safari ? "webkit-" : ""}${width}x${height}`, wide = width > height;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  // ไม่ให้ทัวร์เล่นเอง จะได้วัดตำแหน่งพัก
  await context.addInitScript(() => {
    sessionStorage.setItem("lu-games-guide-seen", "1");
    localStorage.setItem("little-ummah:sound", "off");
    addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "nextjs-portal{display:none!important}"; document.head.append(s); });
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}/games`, { waitUntil: "load" });
  await page.waitForFunction((n) => document.querySelectorAll(".gh-grid .gc-diorama").length === n, total);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${tag}.png` });
  const m = await page.evaluate(([innerWidth, innerHeight]) => {
    const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const seen = (r) => r.x >= -1 && r.y >= -1 && r.r <= innerWidth + 1 && r.b <= innerHeight + 1;
    const cards = [...document.querySelectorAll(".gh-grid .gh-card")];
    const hud = [...document.querySelectorAll(".gl-hud :is(a, button)")].map((el) => ({ name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 14), ...box(el) }));
    return {
      sideScroll: document.documentElement.scrollWidth - innerWidth,
      hrefs: cards.map((c) => c.getAttribute("href")),
      visible: cards.filter((c) => seen(box(c))).length,
      small: [...cards.map((c) => ({ name: c.getAttribute("href"), ...box(c) })), ...hud, { name: "guide", ...box(document.querySelector(".gh-guide")) }].filter((t) => Math.min(t.w, t.h) < 63.5).map((t) => `${t.name} ${Math.round(t.w)}x${Math.round(t.h)}`),
      hudOut: hud.filter((t) => !seen(t)).map((t) => t.name),
      hudHit: hud.filter((a, i) => hud.some((b, j) => j > i && a.x < b.r - 1 && b.x < a.r - 1 && a.y < b.b - 1 && b.y < a.b - 1)).map((t) => t.name),
      cut: [...document.querySelectorAll(".gh-card-title, .gh-card-en, .gh-category-button span")].filter((el) => el.scrollWidth > el.clientWidth + 1 && el.clientWidth || el.getBoundingClientRect().bottom > el.closest(".gh-card, a").getBoundingClientRect().bottom + 1).map((el) => el.textContent),
      art: Math.min(...[...document.querySelectorAll(".gh-grid .gh-card-art")].map((el) => box(el).h)),
      mains: document.querySelectorAll("main").length, h1: document.querySelectorAll("h1").length,
    };
  }, [width, height]);
  check(m.sideScroll <= 0, `${tag} หน้าเลื่อนแนวนอน ${m.sideScroll}`);
  check(m.hrefs.length === total && new Set(m.hrefs).size === total, `${tag} เกมไม่ครบ ${m.hrefs.length}/${total}`);
  check(m.visible >= 2, `${tag} จอแรกเห็นการ์ดเต็มใบแค่ ${m.visible}`);
  check(!m.small.length, `${tag} ปุ่มเล็กกว่า 64px: ${m.small.join(", ")}`);
  check(!m.hudOut.length, `${tag} ปุ่มบนตกขอบจอ: ${m.hudOut.join(", ")}`);
  check(!m.hudHit.length, `${tag} ปุ่มบนทับกัน: ${m.hudHit.join(", ")}`);
  check(!m.cut.length, `${tag} ข้อความล้น: ${m.cut.join(", ")}`);
  check(m.mains === 1 && m.h1 === 1, `${tag} main ${m.mains} h1 ${m.h1}`);

  // ปุ่มหมวดพาไปหมวดนั้น และการ์ดปลายทางมีภาพแล้ว
  await page.locator('a[href="#thinking"]').click();
  await page.waitForFunction(() => document.querySelector('a[href="#thinking"]').hasAttribute("aria-current"));
  await page.waitForTimeout(700);
  check(await page.evaluate(() => [...document.querySelectorAll("#thinking .gh-card img")].slice(0, 3).every((i) => i.complete && i.naturalWidth)), `${tag} ภาพในหมวดไหวพริบยังไม่มา`);
  await page.screenshot({ path: `${out}/${tag}-thinking.png` });

  if (touch && wide && !safari) {
    // ปัดนิ้วจริงแล้วแถวเลื่อน หน้าไม่เลื่อน
    const cdp = await context.newCDPSession(page);
    const before = await page.locator(".gl-strip").evaluate((e) => e.scrollLeft);
    const touchAt = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: height * 0.6 }] });
    await touchAt("touchStart", width * 0.75);
    for (let i = 1; i <= 12; i++) { await touchAt("touchMove", width * (0.75 - 0.04 * i)); await page.waitForTimeout(16); }
    await touchAt("touchEnd");
    await page.waitForTimeout(500);
    const after = await page.locator(".gl-strip").evaluate((e) => e.scrollLeft);
    check(after > before + 60, `${tag} ปัดแล้วแถวไม่เลื่อน ${before}→${after}`);
  }

  // เข้าเกมแล้วกลับ: การ์ดเดิมยังอยู่กลางจอ และเต็มจอไม่หลุด
  const slug = "memory", card = page.locator(`#age-game-${slug} a`);
  const full = () => page.evaluate(() => !!document.fullscreenElement);
  if (touch) await card.tap(); else await card.click();
  await page.locator(`main[data-game="${slug}"]`).waitFor();
  await page.waitForTimeout(700);
  if (touch && !safari) check(await full(), `${tag} แตะการ์ดแล้วไม่เต็มจอ`);
  await page.screenshot({ path: `${out}/${tag}-game.png` });
  const back = page.locator(".gc-rotate a, .gc-game-header > a").last();
  await back.click();
  await card.waitFor();
  await page.waitForTimeout(700);
  if (touch && !safari) {
    check(await full(), `${tag} กลับล็อบบี้แล้วหลุดเต็มจอ`);
  }
  const place = await card.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, r: r.right, y: r.y, b: r.bottom, w: 0, h: 0 }; });
  Object.assign(place, { w: width, h: height });
  check(place.x >= -1 && place.r <= place.w + 1 && place.y >= -1 && place.b <= place.h + 1, `${tag} กลับมาไม่เจอการ์ดเดิม ${JSON.stringify(place)}`);
  await page.screenshot({ path: `${out}/${tag}-return.png` });
  check(!errors.length, `${tag} JS error ${errors.join(" | ")}`);
  await context.close();
  console.log(`done ${tag} เห็น ${m.visible} ใบ ภาพสูง ${Math.round(m.art)}px`);
}
const queue = [...VIEWPORTS];
await Promise.all([1, 2, 3, 4].map(async () => {
  while (queue.length) { const view = queue.shift(); try { await audit(view); } catch (error) { check(false, `${view.width}x${view.height} ${error.message.slice(0, 300)}`); } }
}));
await browser.close();
console.log(failures.length ? `FAIL ${failures.length}` : "PASS lobby");
process.exitCode = failures.length ? 1 : 0;
