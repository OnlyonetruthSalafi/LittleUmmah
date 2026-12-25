// Play the letterpress and cargo crane through their normal routes and controls.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { arabicLetterSets, boardContent } from '../src/features/games/data/content.ts';
import { startStage1, operateMachine, solveStage1, measureLandscapePage, landscapeProblems } from './game-landscape-stage1.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function runArabicMatchBrowser(base) {
  const out = process.env.BROWSER_CHECK_OUT ?? 'output/toy-machines';
  await mkdir(out, {recursive:true});
  const browser = await chromium.launch({headless:true, executablePath});
  const errors = [];
  async function rounds(slug, level) {
    const size = [{width:568,height:320},{width:844,height:390},{width:1280,height:720}][level-1];
    const context = await browser.newContext({viewport:size, hasTouch:true, reducedMotion:'reduce'});
    await context.addInitScript(() => {
      localStorage.setItem('little-ummah:sound','off');
      localStorage.setItem('lu-settings',JSON.stringify({starsEnabled:false,timeEnabled:false,minutes:90,seeded:true}));
    });
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{ if(r.status()>=400 && r.url().includes('/games/toy-machines/')) errors.push(r.url()); });
    try {
      for(let unit=0;unit<(slug==='sort'?1:arabicLetterSets.length);unit++) {
        const english = unit===6;
        await page.goto(base+(english?'/en':'')+'/games/'+slug,{waitUntil:'networkidle'});
        await page.locator('.harbor-level').nth(level-1).click();
        if(!unit) await page.screenshot({path:out+'/'+slug+'-intro-'+level+'.png'});
        await startStage1(page);
        if(slug==='arabic-match') {
          await page.locator('[data-action="sets"]').click();
          const choices = page.locator('dialog[open] div button');
          assert.equal(await choices.count(),7);
          if(unit>0) assert.equal(await choices.nth(unit-1).getAttribute('aria-pressed'),'true');
          await choices.nth(unit).focus();
          await page.keyboard.press('Enter');
          assert.deepEqual(await page.locator('.press-die text').allTextContents(),boardContent(slug,level,unit).items.map(i=>i.id));
          if(english) assert.doesNotMatch(await page.locator('.ws-board').innerText(),/[\u0e00-\u0e7f]/);
        }
        if(!unit) {
          const row = {slug,...await page.evaluate(measureLandscapePage)};
          assert.deepEqual(landscapeProblems(row),[],slug+' controls on '+size.width+'px screen');
          await page.screenshot({path:out+'/'+slug+'-level-'+level+'.png'});
          await operateMachine(page,slug,level,{wrong:true,touch:true});
          await page.locator('.gc-retry').waitFor();
          assert.equal(await page.locator('progress').getAttribute('value'),'0');
          await page.setViewportSize({width:320,height:568});
          await page.locator('.gc-rotate').waitFor();
          await page.setViewportSize(size);
          await page.locator('.gc-rotate').waitFor({state:'detached'});
        }
        await solveStage1(page,slug,level);
        assert.ok(await page.locator('.gc-result').isVisible());
        console.log('PASS',slug,'level',level,'set',unit+1);
      }
    } finally { await context.close(); }
  }
  async function physicalControls(slug) {
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>sessionStorage.setItem('lu-games-guide-seen','1'));
    try {
      await page.goto(base+'/games',{waitUntil:'networkidle'});
      const tile=page.locator('a[href$="/games/'+slug+'"]').first();
      await tile.scrollIntoViewIfNeeded();
      await tile.locator('.machine-cover svg').waitFor();
      await tile.tap();
      await page.locator('.harbor-level').first().click();
      await startStage1(page);
      if(slug==='sort') {
        const cargo=await page.locator('.quay-game').getAttribute('data-load');
        const stock=boardContent('sort',1);
        const index=stock.targets.findIndex(b=>b.id===stock.items.find(i=>i.id===cargo).target);
        await page.locator('[data-bay]').nth(index).tap();
        await page.locator('.quay-game[data-phase="aligned"]').waitFor();
        await page.locator('[data-action="lower"]').tap();
        await page.waitForFunction(()=>document.querySelector('progress').value===1);
        await page.locator('.quay-game[data-phase="choose"]').waitFor();
      } else {
        const rotate=page.locator('[data-action="rotate"]');
        await rotate.focus();
        for(let i=0;i<2;i++) {
          await page.keyboard.press('Enter');
          await page.locator('.press-game[data-phase="turn"]').waitFor();
          await page.locator('.press-game[data-phase="ready"]').waitFor();
          assert.ok(await rotate.evaluate(b=>b===document.activeElement));
        }
        await page.locator('[data-action="rotate"]').tap();
        await page.locator('.press-game[data-phase="ready"]').waitFor();
        await page.locator('[data-action="stamp"]').tap();
        await page.waitForFunction(()=>document.querySelector('progress').value===1);
        await page.locator('.press-game[data-phase="ready"]').waitFor();
        await page.locator('[data-action="sets"]').tap();
        await page.locator('dialog[open] div button').nth(1).tap();
        await page.waitForFunction(()=>document.querySelector('progress').value===0);
        assert.equal(await page.locator('dialog[open]').count(),0);
      }
      await page.locator('.gc-menu-button').click(); await page.locator('[data-menu=restart]').click();
      await page.locator('.gc-board:not([inert])').waitFor();
      assert.equal(await page.locator('progress').getAttribute('value'),'0');
      console.log('PASS hub, mechanical touch controls, normal motion and restart',slug);
    } finally { await page.close(); }
  }
  try {
    await Promise.all(['sort','arabic-match'].map(physicalControls));
    await Promise.all([1,2,3].map(async level=>{ await rounds('sort',level); await rounds('arabic-match',level); }));
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  await runArabicMatchBrowser(process.argv[2] ?? 'http://localhost:3210');
}
