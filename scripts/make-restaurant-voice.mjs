import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { renderRobotLines } from './lib/robot-voice.mjs';
import { FRIENDS } from '../src/lib/friends.ts';
import { meals } from '../src/features/games/restaurant/model.ts';
import lines from '../src/features/games/restaurant/lines.json' with { type: 'json' };

const folder = 'public/audio/th/restaurant';
mkdirSync(folder, { recursive: true });
const selected = process.argv.slice(2);
for (const meal of meals) {
  const key = 'order-' + meal.id;
  if (selected.length ? !selected.includes(key) : existsSync(join(folder, key + '.mp3'))) continue;
  const { voiceId, pitch } = FRIENDS[meal.customer];
  await renderRobotLines({ [key]: lines[meal.id].th }, folder, [], { voiceId, pitch });
}
