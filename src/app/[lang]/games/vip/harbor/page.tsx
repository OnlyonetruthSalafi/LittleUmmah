import type { Viewport } from 'next';
import type { Locale } from '@/i18n/config';
import { GameViewport } from '@/features/games/components/GameViewport';
import { IslandAccess } from '@/features/games/vip/IslandAccess';
import { CargoHarbor } from '@/features/games/harbor/CargoHarbor';
import { t } from '@/features/games/harbor/text';

export const viewport: Viewport = { viewportFit:'cover' };
export async function generateMetadata({ params }: PageProps<'/[lang]/games/vip/harbor'>) {
  const { lang } = await params;
  return { title:t.title[lang as Locale] };
}
export default function HarborPage() {
  return process.env.NODE_ENV === 'development'
    ? <IslandAccess stop="harbor"><GameViewport><CargoHarbor /></GameViewport></IslandAccess> : null;
}
