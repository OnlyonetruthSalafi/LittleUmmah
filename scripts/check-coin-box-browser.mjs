// Exercise both kinetic workshops via the normal hub, including the coin journey and saved stars.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {measureLandscapePage,landscapeProblems,startStage1,solveStage1,photograph} from './game-landscape-stage1.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const base=process.argv[2] || 'http://127.0.0.1:3294';
const shots='output/counting-gallery';
await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const errors=[];
async function run(slug,width,height,prefix='') {
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  await page.addInitScript(()=>{
    localStorage.setItem('little-ummah:sound','off');
    localStorage.setItem('lu-settings',JSON.stringify({starsEnabled:false,timeEnabled:false,minutes:90,seeded:true}));
    sessionStorage.setItem('lu-games-guide-seen','1');
  });
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{if(r.status()>=400 && /\/games\/(toy-machines|common\/objects|coin-box)\//.test(r.url())) errors.push(r.url());});
  const audit=async()=>{const row={slug,...await page.evaluate(measureLandscapePage)};assert.deepEqual(landscapeProblems(row),[],slug+' '+width+' '+row.status);};
  const shot=async name=>page.screenshot({path:shots+'/'+slug+'-'+width+'-'+name+'.png'});
  const ready=()=>page.locator('.mill-game[data-phase="ready"]').waitFor();
  const press=async action=>{await ready();await page.locator('[data-mill="'+action+'"]').tap();};
  try {
    await page.goto(base+prefix+'/games',{waitUntil:'networkidle'});
    const tile=page.locator('a[href$="/games/'+slug+'"]').first();
    await tile.scrollIntoViewIfNeeded();await tile.locator('.machine-cover svg').waitFor();await tile.tap();
    await page.locator('.harbor-start').waitFor();await page.evaluate(()=>document.fonts.ready);
    for(let level=1;level<=3;level++) {
      if(slug==='find-object') await page.locator('.harbor-level').nth(level-1).click();
      if(level===1 || slug==='find-object') {
        await audit();await shot('intro-'+level);await startStage1(page);
      }
      if(slug==='coin-box') {
        let previous=0;
        for(let round=1;round<=3;round++) {
          const mill=page.locator('.mill-game[data-round="'+round+'"][data-phase="ready"]');
          const target=Number(await mill.getAttribute('data-target'));
          assert.ok(target>=1&&target<=[3,5,10][level-1]&&target!==previous);previous=target;
          if(round===1) {
            await audit();
            await page.locator('.mill-view .machine-hotspot').first().tap();
            await ready();assert.equal(await mill.getAttribute('data-staged'),'1');
            await press('undo');assert.equal(await mill.getAttribute('data-staged'),'0');
            await press('feed');await press('reset');await ready();
            assert.equal(await mill.getAttribute('data-count'),'0');assert.equal(await mill.getAttribute('data-staged'),'0');
            await page.locator('[data-mill="feed"]').focus();await page.keyboard.press('Enter');
            await ready();await shot('play-'+level);
            await press('undo');
          }
          for(let count=0;count<target;) {
            const quantity=Math.min(3,target-count);
            for(let i=0;i<quantity;i++) await press('feed');
            await press('open');count+=quantity;
            if(count<target) { await ready();assert.equal(await mill.getAttribute('data-count'),String(count)); }
          }
        }
      } else {
        const camera=page.locator('.gallery-game[data-phase="search"]');
        await camera.waitFor();await audit();await shot('play-'+level);
        if(level>1) {
          await page.locator('[data-gallery="peek"]').click();assert.equal(await page.locator('.gallery-sample').getAttribute('data-shadow'),'false');
          await page.locator('[data-gallery="peek"]').click();
        }
        if(level===1) {
          assert.notEqual(await camera.getAttribute('data-exhibit'),await camera.getAttribute('data-clue'));
          await page.emulateMedia({reducedMotion:'no-preference'});
          await page.locator('.gallery-view rect.machine-hotspot').last().tap();
          await page.locator('.gc-retry').waitFor();await camera.waitFor();
          assert.equal(await page.locator('progress').getAttribute('value'),'0');
          await page.setViewportSize({width:320,height:568});
          await page.locator('.gc-rotate').waitFor();await page.setViewportSize({width,height});
          await page.locator('.gc-board:not([inert])').waitFor();
          await photograph(page,true);await page.waitForFunction(()=>document.querySelector('progress').value===1);
          await camera.waitFor();await shot('first-photo');await page.emulateMedia({reducedMotion:'reduce'});
        }
        await solveStage1(page,slug,level);
      }
      await page.locator('.gc-result').waitFor();await audit();
      const saved=await page.evaluate(s=>JSON.parse(localStorage.getItem('little-ummah:games:v1:'+s)),slug);
      assert.ok(saved.completedLevels.includes(level));
      if(slug==='coin-box') assert.equal(saved.stars,level);
      console.log('PASS',slug,width,height,'level',level);
      if(level<3) await page.locator('.gc-result-actions .gc-primary').click();
    }
  } finally {await page.close();}
}
try {
  await Promise.all([[568,320,''],[844,390,''],[1280,720,'/en']].flatMap(([w,h,prefix])=>['coin-box','find-object'].map(s=>run(s,w,h,prefix))));
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
