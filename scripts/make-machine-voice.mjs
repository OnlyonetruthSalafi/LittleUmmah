import { renderRobotLines } from './lib/robot-voice.mjs';
import { machineVoice } from '../src/features/games/data/machineVoice.ts';
await renderRobotLines(machineVoice, 'public/audio/th', process.argv.slice(2));
