import type { ReactNode } from 'react';
import { GameFullscreenHost } from '@/features/games/components/GameViewport';
import { GameTestControls } from '@/features/games/components/GameTestControls';
import '@/features/games/games.css';
import '@/features/games/interiors.css';
import '@/features/games/memory.css';
import '@/features/games/shape.css';
import '@/features/games/sequence.css';
import '@/features/games/bead-lacing.css';
import '@/features/games/puzzle.css';
import '@/features/games/light-maze.css';
import '@/features/games/countdown.css';
import '@/features/games/game-tutorial.css';
import '@/features/games/coin-box.css';
import '@/features/games/balance-scale.css';
import '@/features/games/block-builders.css';
import '@/features/games/color-harbor.css';
import '@/features/games/landscape-play.css';
import '@/features/games/toy-stations.css';
import '@/features/games/games/toy-machines.css';
import '@/features/games/scenic-intro.css';
import '@/features/games/immersive.css';
import '@/features/games/game-app.css';
export default function GamesLayout({ children }: { children: ReactNode }) {
  return <>{process.env.NODE_ENV === 'development' && <GameTestControls links/>}<GameFullscreenHost>{children}</GameFullscreenHost></>;
}
