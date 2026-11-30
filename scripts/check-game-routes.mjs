import assert from 'node:assert/strict';
import { games } from '../src/features/games/data/catalog.ts';
import { gamePresentation } from '../src/features/games/data/presentation.ts';
import { GAME_TUTORIALS } from '../src/features/games/data/gameTutorials.ts';
const base = process.argv[2] ?? process.env.BASE_URL ?? process.env.GAME_TEST_URL ?? 'http://localhost:3001';
const routes = ['/', '/kids', '/juniors', '/learn/games/memory/easy', '/learn/games/memory/hard', '/games', ...games.map(game => `/games/${game.slug}`)];
for (const route of routes) {
  const response = await fetch(`${base}${route}`);
  assert.equal(response.status, 200, route);
  const html = await response.text();
  assert.ok(html.includes('<main'), `${route} has a main landmark`);
  if (route === '/games') for (const game of games) assert.ok(html.includes(`href="/games/${game.slug}"`), `${game.slug} is linked`);
  const game = games.find(game => route === `/games/${game.slug}`);
  if (game) {
    const theme = gamePresentation[game.slug];
    assert.ok(html.includes(game.title.th), `${route} Thai title rendered`);
    const tutorial = GAME_TUTORIALS[game.slug];
    if (tutorial) {
      assert.ok(html.includes('class="lmt"'), `${route} tutorial rendered`);
      assert.ok(html.includes('lmt-skip'), `${route} tutorial skip button rendered`);
      assert.ok(html.includes(tutorial[0].text.th), `${route} first tutorial instruction rendered`);
      assert.ok(!html.includes('gc-adventure-intro'), `${route} old introduction replaced by tutorial`);
    } else if (theme.voiceIntro) {
      // เกมที่หุ่นยนต์สอนด้วยเสียง: หน้าแนะนำเหลือคำสั่งบรรทัดเดียวกับปุ่มเริ่มเล่น
      // ข้อความชุดเดิม (ชื่อโลก คำโปรย ชื่อด่าน) ต้องหายไปจริง ไม่ใช่แค่ซ่อนด้วย CSS
      assert.ok(html.includes('gc-voice-intro'), `${route} voice introduction rendered`);
      assert.ok(html.includes('gc-start-3d'), `${route} start button rendered`);
      assert.ok(html.includes(game.instruction.th), `${route} instruction still readable as text`);
      assert.ok(!html.includes(theme.world.th), `${route} world name removed`);
      assert.ok(!html.includes('gc-adventure-intro'), `${route} old wordy introduction removed`);
    } else {
      assert.ok(html.includes(theme.world.th), `${route} world name rendered`);
      assert.ok(html.includes(game.slug === 'puzzle' ? 'pz-studio' : theme.scenicIntro ? 'harbor-intro' : 'gc-adventure-intro'), `${route} illustrated introduction rendered`);
      const visibleLevels = theme.journey ? theme.levels.slice(0,1) : theme.levels;
      if (theme.journey) assert.ok(!html.includes('class="harbor-level"'), 'Journey resumes at the next level');
      for (const label of visibleLevels) assert.ok(html.includes(label.th), `${route} level description rendered`);
    }
  }
  console.log(`PASS ${route}`);
}
const island = await fetch(`${base}/learn/games`, { redirect: 'manual' });
for (const prefix of ['', '/en']) {
  for (const [retired, current] of [['buttons-zips','canal-lock'],['sand-trails','sandcastle']]) {
    const oldGame = await fetch(`${base}${prefix}/games/${retired}`, { redirect: 'manual' });
    assert.equal(oldGame.status, 308);
    assert.equal(new URL(oldGame.headers.get('location'), base).pathname, prefix + '/games/' + current);
  }
}
assert.equal(island.status, 307);
assert.equal(island.headers.get('location'), '/games');
const missing = await fetch(`${base}/games/not-a-game`);
assert.equal(missing.status, 404);
const image = await fetch(`${base}/games/puzzle/courtyard.webp`);
assert.equal(image.status, 200);
assert.ok(image.headers.get('content-type').includes('image/webp'));
console.log('PASS island redirect, unknown game 404 and puzzle asset');
for (const name of ['game-hub-bg', ...games.map(game => game.slug)]) {
  const asset = await fetch(`${base}/games/hub/${name}.webp`);
  assert.equal(asset.status, 200, name);
  assert.ok(asset.headers.get('content-type').includes('image/webp'), name);
  assert.ok((await asset.arrayBuffer()).byteLength < 200_000, `${name} image budget`);
}
console.log(`PASS ${games.length} game assets, hub background and per-image 200KB budget`);
for (const object of ['moon', 'sparkle', 'mushaf', 'lantern', 'jug', 'mat', 'letters', 'maze']) {
  const asset = await fetch(`${base}/games/common/objects/${object}.webp`);
  assert.equal(asset.status, 200, object);
  assert.ok(asset.headers.get('content-type').includes('image/webp'));
  assert.ok((await asset.arrayBuffer()).byteLength < 50_000, `${object} object image budget`);
}
const garden = await fetch(`${base}/games/common/backgrounds/garden.webp`);
assert.equal(garden.status, 200);
assert.ok(garden.headers.get('content-type').includes('image/webp'));
assert.ok((await garden.arrayBuffer()).byteLength < 200_000);
console.log(`PASS eight object images, garden scene and ${games.length} game introductions`);
