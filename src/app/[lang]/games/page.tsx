import { pageMetadata } from "@/lib/seo";
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { dict } from '@/i18n/dict';
import { OtherIslands } from '@/components/islands/OtherIslands';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { GameLobby } from '@/features/games/components/GameLobby';
export async function generateMetadata({ params }: PageProps<'/[lang]/games'>): Promise<Metadata> {
  const { lang } = await params;
  const { t } = dict(lang as Locale);
  return pageMetadata(lang as Locale, "/games", t.games.hub.metadataTitle, t.seo.gamesDescription, "play");
}
export default async function GamesPage({ params }: PageProps<'/[lang]/games'>) {
  await params;
  return <>
    <main className="gl-lobby"><GameLobby /></main>
    <div className="gl-below"><div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-8"><OtherIslands current="games" /></div><SiteFooter /></div>
  </>;
}
