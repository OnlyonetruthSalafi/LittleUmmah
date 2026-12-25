'use client';
import { useDict } from '@/i18n/LocaleProvider';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { PlayProps } from './GameShell';
import type { GameDefinition, GameSlug } from '../data/catalog';
import { GameShell } from './GameShell';
function Loading() { const { t, sub } = useDict(); return <p role="status" className="gc-loading"><span className="gl-launch-bar" aria-hidden="true" /><span>{t.games.player.loading} {sub && <span lang="en">{sub.games.player.loading}</span>}</span></p>; }
const SortBoard = dynamic(() => import('../games/SortBoard'), { loading: Loading });
const MatchingBoard = dynamic(() => import('../games/MatchingBoard'), { loading: Loading });
const CanalLockBoard = dynamic(() => import('../games/CanalLockBoard'), { loading: Loading });
const SandcastleBoard = dynamic(() => import('../games/SandcastleBoard'), { loading: Loading });
const MarbleRunBoard = dynamic(() => import('../games/MarbleRunBoard'), { loading: Loading });
const TrackBuilderBoard = dynamic(() => import('../games/TrackBuilderBoard'), { loading: Loading });
const ColorHarborBoard = dynamic(() => import('../games/ColorHarborBoard'), { loading: Loading });
const MemoryBoard = dynamic(() => import('../games/MemoryBoard'), { loading: Loading });
const ShapeBoard = dynamic(() => import('../games/ShapeBoard'), { loading: Loading });
const FindBoard = dynamic(() => import('../games/FindBoard'), { loading: Loading });
const SequenceBoard = dynamic(() => import('../games/SequenceBoard'), { loading: Loading });
const PuzzleBoard = dynamic(() => import('../games/PuzzleBoard'), { loading: Loading });
const LightMazeBoard = dynamic(() => import('../games/LightMazeBoard'), { loading: Loading });
const CoinBoxBoard = dynamic(() => import('../games/CoinBoxBoard'), { loading: Loading });
const BeadLacingBoard = dynamic(() => import('../games/BeadLacingBoard'), { loading: Loading });
const BalanceScaleBoard = dynamic(() => import('../games/BalanceScaleBoard'), { loading: Loading });
const BlockBuildersBoard = dynamic(() => import('../games/BlockBuildersBoard'), { loading: Loading });
const boards: Record<GameSlug, ComponentType<PlayProps>> = {
  'canal-lock': CanalLockBoard,
  sandcastle: SandcastleBoard,
  'marble-run': MarbleRunBoard,
  'track-builder': TrackBuilderBoard,
  'color-match': ColorHarborBoard,
  'block-builders': BlockBuildersBoard,
  'balance-scale': BalanceScaleBoard,
  'coin-box': CoinBoxBoard,
  'bead-lacing': BeadLacingBoard,
  memory: MemoryBoard,
  sequence: SequenceBoard,
  puzzle: PuzzleBoard,
  'shape-match': ShapeBoard,
  'find-object': FindBoard,
  'light-maze': LightMazeBoard,
  'arabic-match': MatchingBoard,
  sort: SortBoard,
};

export function GamePlayer({ game }: { game: GameDefinition }) {
  return <GameShell key={game.slug} game={game} Board={boards[game.slug]} />;
}
