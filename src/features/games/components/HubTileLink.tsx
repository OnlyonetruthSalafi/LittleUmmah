'use client';

import { useLinkStatus } from 'next/link';
import { createPortal } from 'react-dom';
import { LocaleLink as Link, useDict } from '@/i18n/LocaleProvider';
import type { ReactNode } from 'react';
import { useSound } from '@/components/sound/SoundProvider';
import { isScrollHover } from '@/lib/scrollHover';
import type { Text } from '@/i18n/config';
import type { GameSlug } from '../data/catalog';
import { Thumbnail } from './Artwork';
import { useGameDisplay } from './GameViewport';

/** ฉากเปิดเกมเต็มจอ ขึ้นระหว่างรอหน้าเกม — อยู่ใน .gc-host จึงเห็นได้ทั้งตอนเต็มจอและไม่เต็มจอ */
function LaunchScene({ slug, title }: { slug: GameSlug; title: Text }) {
  const { pending } = useLinkStatus();
  const { t, pick, pickSub } = useDict();
  const host = pending ? document.querySelector('.gc-host') : null;
  if (!host) return null;
  return createPortal(<div className="gl-launch" role="status">
    <div className="gl-launch-art"><Thumbnail slug={slug} large /></div>
    <strong>{pick(title)}{pickSub(title) && <small lang="en">{pickSub(title)}</small>}</strong>
    <span className="gl-launch-bar" aria-hidden="true" /><span className="sr-only">{t.games.player.loading}</span>
  </div>, host);
}

// หุ่นยนต์อ่านชื่อเกาะสั้นๆ ตอนชี้เมาส์หรือเลื่อนโฟกัสด้วยคีย์บอร์ด
// จอสัมผัสไม่อ่าน เพราะแตะครั้งเดียวต้องเข้าเกมเลย (AGENTS.md ข้อ 2.1)
export function HubTileLink({ slug, title, ariaLabel, className, children }: {
  slug: GameSlug; title: Text; ariaLabel: string; className: string; children: ReactNode;
}) {
  const { speak } = useSound();
  const { pick } = useDict();
  const { enterOnTouch, lastGameRef } = useGameDisplay();
  const say = () => {
    // กันตลอดทัวร์ รวมช่วงเข้าฉากและ fallback ที่ไม่มีเสียง ไม่ให้ชื่อเกมตัดทัวร์
    if (document.querySelector('[data-guide-active]')) return;
    speak(pick(title), `name-${slug}`);
  };
  return <Link href={`/games/${slug}`} prefetchOnIntent className={className} data-game-link aria-label={ariaLabel}
    // การแตะการ์ดคือจังหวะที่เบราว์เซอร์ยอมให้เต็มจอ เครื่องที่ล็อกแนวนอนได้จึงหมุนให้ก่อนถึงหน้าเกม
    onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      lastGameRef.current = slug;
      enterOnTouch();
    }}
    // เลื่อนจอแล้วเกาะเลื่อนมาอยู่ใต้เมาส์ที่นิ่งอยู่ ก็เกิด pointerenter ได้ — ไม่นับ (ดู lib/scrollHover)
    onPointerEnter={event => { if (event.pointerType === 'mouse' && !isScrollHover()) say(); }}
    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) say(); }}>
    {children}<LaunchScene slug={slug} title={title} />
  </Link>;
}
