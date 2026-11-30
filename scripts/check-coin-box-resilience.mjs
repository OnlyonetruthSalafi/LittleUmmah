import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {startStage1} from './game-landscape-stage1.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const base=process.argv[2] || 'http://127.0.0.1:3295';
await mkdir('output/counting-gallery',{recursive:true});
async function check(scenario) {
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  page.setDefaultTimeout(20000);
  await page.addInitScript(s=>{
    localStorage.setItem('little-ummah:sound',s==='voice'?'on':'off');
    Math.random=()=>.4;
  },scenario);
  const clips=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/audio/th/coin-')) clips.push(r.url().split('/').at(-1));});
  if(scenario!=='voice') await page.route(/\/games\/(toy-machines|coin-box)\/.+\.webp/,async route=>{
    if(scenario==='missing-assets') await route.abort();
    else {await new Promise(r=>setTimeout(r,1200));await route.continue();}
  });
  try {
    await page.goto(base+'/games/coin-box');await startStage1(page);
    const board=page.locator('.mill-game[data-phase="ready"]');
    const action=async name=>{await board.waitFor();await page.locator('[data-mill="'+name+'"]').click();};
    assert.equal(await board.getAttribute('data-target'),'2');
    // A second press while the crank is moving must not load another coin.
    await page.locator('[data-mill="feed"]').dblclick();
    await board.waitFor();assert.equal(await board.getAttribute('data-staged'),'1');
    await action('open');await board.waitFor();assert.equal(await board.getAttribute('data-count'),'1');
    await action('undo');assert.equal(await board.getAttribute('data-count'),'0');
    for(let i=0;i<3;i++) await action('feed');
    await action('open');
    await board.waitFor();assert.equal(await board.getAttribute('data-count'),'0');
    assert.equal(await board.getAttribute('data-staged'),'3');
    await action('undo');await action('open');
    if(scenario==='slow-images') {
      await page.setViewportSize({width:390,height:844});
      await page.locator('.gc-rotate').waitFor();
      const locked=await page.locator('.mill-game').getAttribute('data-count');
      await page.waitForTimeout(1100);
      assert.equal(await page.locator('.mill-game').getAttribute('data-count'),locked);
      await page.setViewportSize({width:844,height:390});
    }
    await page.locator('.mill-game[data-round="2"][data-phase="ready"]').waitFor();
    if(scenario==='voice') for(const name of ['coin-target-2','coin-count-1','coin-count-2','coin-retry','coin-praise']) assert.ok(clips.includes(name+'.mp3'),name);
    assert.deepEqual(errors,[]);
    console.log('PASS',scenario,'overfill, undo, exact batch, one round advanced');
  } finally {await page.close();}
}
try {await Promise.all(['slow-images','missing-assets','voice'].map(check));} finally {await browser.close();}
