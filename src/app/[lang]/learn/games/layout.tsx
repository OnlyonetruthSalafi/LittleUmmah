import type { ReactNode } from 'react';
import { GameTestControls } from '@/features/games/components/GameTestControls';

export default function LearningGamesLayout({ children }: { children: ReactNode }) {
  return <>{process.env.NODE_ENV === 'development' && <GameTestControls links/>}{children}</>;
}
