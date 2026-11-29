import type { Viewport } from 'next';
import type { Locale } from '@/i18n/config';
import { GameViewport } from '@/features/games/components/GameViewport';
import { RaceGame } from '@/features/games/race/RaceGame';
import { race } from '@/features/games/race/text';
import { IslandAccess } from '@/features/games/vip/IslandAccess';

export const viewport: Viewport = { viewportFit: 'cover' };

export async function generateMetadata({ params }: PageProps<'/[lang]/games/vip/race'>) {
  const { lang } = await params;
  return { title: race.title[lang as Locale] };
}
export default function RacePage() {
  return process.env.NODE_ENV === 'development'
    ? <IslandAccess stop="race"><GameViewport><RaceGame/></GameViewport></IslandAccess> : null;
}
