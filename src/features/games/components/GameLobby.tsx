'use client';

import Image from 'next/image';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { AgeSwitch } from '@/components/learn/AgeSections';
import { ChevronRightIcon } from '@/components/icons/ChevronRightIcon';
import { GameCategoryIcon } from '@/components/icons/GameCategoryIcon';
import { GamePlayIcon } from '@/components/icons/GamePlayIcon';
import { StarIcon } from '@/components/icons/StarIcon';
import { afterScenePaint } from '@/components/performance/afterScenePaint';
import { SoundToggle } from '@/components/sound/SoundToggle';
import { BackLink } from '@/components/ui/BackLink';
import { fmt } from '@/i18n/dict';
import { useDict } from '@/i18n/LocaleProvider';
import { SHOW_REWARD_STARS } from '@/lib/rewardStars';
import { HubStarsHint, LearningBalance, PlayArea } from '@/features/learning-stars/components';
import { useHeroGuide } from '@/features/moral/useHeroGuide';
import { games, type GameDefinition } from '../data/catalog';
import { comingSoonGames } from '../data/comingSoon';
import { GAME_CATEGORIES, HUB_INTRO, HUB_INTRO_TOUCH } from '../data/hubCategories';
import { ZoneCard } from '../vip/ZoneCard';
import { Thumbnail } from './Artwork';
import { ComingSoonCard } from './ComingSoonCard';
import { GameFullscreenButton, useGameDisplay } from './GameViewport';
import { HubProgress, useHubStars } from './HubProgress';
import { HubTileLink } from './HubTileLink';
import '../games-hub.css';

// เพิ่มหมวดได้จากข้อมูล หมวดว่างไม่ขึ้นทั้งในปุ่มและแถวเกม
const shelves = GAME_CATEGORIES.map(category => ({
  category,
  list: games.filter(game => game.enabled && game.category === category.id)
    .sort((a, b) => category.order.indexOf(a.slug) - category.order.indexOf(b.slug)),
})).filter(shelf => shelf.list.length);

const onCards = (age: string, soon: string) => [
  ...games.filter(g => g.enabled && g.ageGroup === age).map(g => `age-game-${g.slug}`),
  ...comingSoonGames.filter(g => g.ageGroup === age).map(g => `age-soon-${g.id}`), soon,
].filter(Boolean).join(' ');

const noSubscribe = () => () => {};
const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' as const : 'smooth' as const;

/*
  ล็อบบี้เกม: จอเดียวแบบแอป แถบปุ่มบน + แถวเกมปัดซ้ายขวา (แนวนอน) หรือตารางเลื่อนลง (มือถือแนวตั้ง)
  แถวเดียวเรียงต่อกัน: ครูนูรี → เสริมทักษะ → ไหวพริบ → เกาะลึกลับ ปุ่มหมวดแค่พาเลื่อนไป ไม่ซ่อนเกมไว้หลังแท็บ
*/
export function GameLobby() {
  const { t, sub, pick, pickSub } = useDict();
  const { lastGameRef } = useGameDisplay();
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>(shelves[0].category.id);
  const [ends, setEnds] = useState({ start: true, end: false });
  // ภาพนอกจอเริ่มโหลดหลังฉากแรกวาดเสร็จ ปัดไปถึงแล้วจึงไม่เจอการ์ดว่าง
  const [warm, setWarm] = useState(false);
  useEffect(() => afterScenePaint(() => setWarm(true)), []);

  // อ่านหลัง mount เท่านั้น HTML แรกบน server กับ client จึงตรงกัน ชวนหมุนจอเฉพาะตอนถือแนวตั้ง
  const upright = useSyncExternalStore(noSubscribe, () => window.matchMedia('(pointer: coarse) and (orientation: portrait)').matches, () => false);
  const steps = useMemo(() => [upright ? HUB_INTRO_TOUCH : HUB_INTRO, ...shelves.map(({ category }) => category.guide)], [upright]);
  const guide = useHeroGuide({ steps, seenKey: 'lu-games-guide-seen', stopSelector: '[data-game-link]' });
  const showsPhone = upright && guide.phase === 'tour' && guide.step === 0;
  const replay = () => {
    if (guide.touring) return guide.finish();
    setWarm(true);
    requestAnimationFrame(() => guide.start());
  };

  // กลับจากเกม: อยู่ที่การ์ดเดิมตั้งแต่เฟรมแรก — microtask ทำงานหลัง Next เลื่อนหน้าใหม่ขึ้นบนสุด แต่ก่อนวาดจอ
  useLayoutEffect(() => {
    const card = lastGameRef.current && document.getElementById(`age-game-${lastGameRef.current}`);
    if (card) queueMicrotask(() => card.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'center' }));
  }, [lastGameRef]);

  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const middle = row.getBoundingClientRect().left + row.clientWidth * .5;
      const upper = window.innerHeight * .5;
      const sideways = row.scrollWidth > row.clientWidth + 4;
      const passed = shelves.filter(({ category }) => {
        const box = document.getElementById(category.id)?.getBoundingClientRect();
        return box && (sideways ? box.left <= middle : box.top <= upper);
      });
      setActive((passed.at(-1) ?? shelves[0]).category.id);
      const start = row.scrollLeft < 8, end = row.scrollLeft + row.clientWidth > row.scrollWidth - 8;
      setEnds(old => old.start === start && old.end === end ? old : { start, end });
    };
    const queue = () => { frame ||= requestAnimationFrame(measure); };
    queue();
    // capture: ตอนเต็มจอ ตัวเลื่อนคือ .gc-host ไม่ใช่หน้าต่าง
    window.addEventListener('scroll', queue, { capture: true, passive: true });
    window.addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue, { capture: true }); window.removeEventListener('resize', queue); };
  }, []);

  const jump = (event: MouseEvent, id: string) => {
    const shelf = document.getElementById(id);
    if (!shelf) return;
    event.preventDefault();
    const sideways = strip.current && strip.current.scrollWidth > strip.current.clientWidth + 4;
    shelf.scrollIntoView({ behavior: motion(), inline: 'start', block: sideways ? 'nearest' : 'start' });
  };
  const page = (direction: number) => strip.current?.scrollBy({ left: direction * strip.current.clientWidth * .8, behavior: motion() });
  const bubble = guide.phase === 'tour' ? guide.current : null;

  return <PlayArea><div className="gl-stage" id="age-games" tabIndex={-1} data-guide-active={guide.touring || undefined}>
    <div className="gl-hud">
      <BackLink className="gl-home" />
      <nav className="gl-tabs" aria-label={t.games.hub.chooseCategory}>
        {shelves.map(({ category }) => <a key={category.id} href={`#${category.id}`} className={`gh-category-button gh-${category.theme}`}
          aria-current={active === category.id || undefined} data-guided={guide.focus === category.id || undefined} onClick={event => jump(event, category.id)}>
          <GameCategoryIcon name={category.icon} /><span>{pick(category.label)}{sub && <small lang="en">{pickSub(category.label)}</small>}</span>
        </a>)}
      </nav>
      <div className="gl-tools"><LearningBalance />{SHOW_REWARD_STARS && <HubProgress />}<SoundToggle /><GameFullscreenButton /></div>
    </div>

    <div className="gl-strip" ref={strip}>
      <header className="gl-welcome">
        <h1 className="font-display">{t.games.hub.title}{sub && <span lang="en">{sub.games.hub.title}</span>}</h1>
        <HubStarsHint />
        <button type="button" className="gh-guide" data-phase={guide.phase} data-pose={guide.pose} data-phone={showsPhone || undefined}
          onClick={replay} aria-label={guide.touring ? t.moral.hero.skipGuide : t.moral.hero.hearGuide}
          title={guide.touring ? t.moral.hero.skip : t.moral.hero.hearAgain}>
          {(warm ? ['stand', 'wave-1', 'wave-2', 'point'] as const : ['stand'] as const).map(frame => <Image key={frame} src={`/moral/guide/${frame}.webp`}
            alt="" width={512} height={512} loading="eager" sizes="200px" className={`gh-guide-frame gh-guide-${frame}`} />)}
          {upright && warm && (['phone-portrait', 'phone-landscape'] as const).map(frame => <Image key={frame} src={`/Character/greet/${frame}.webp`}
            alt="" width={640} height={640} loading="eager" sizes="200px" className={`gh-guide-frame gh-${frame}`} />)}
        </button>
      </header>

      {shelves.map(({ category, list }, shelf) => <section key={category.id} id={category.id} className={`gh-section gh-${category.theme}`} aria-label={pick(category.label)}>
        <h2 className="gl-shelf-name"><GameCategoryIcon name={category.icon} /><span>{pick(category.label)}{sub && <small lang="en">{pickSub(category.label)}</small>}</span></h2>
        <ul className="gh-grid">
          {list.map((game, index) => <GameCard key={game.slug} game={game} art={warm || (shelf === 0 && index < 5)} />)}
          {comingSoonGames.filter(game => game.category === category.id).map(game => <ComingSoonCard key={game.id} game={game} />)}
        </ul>
      </section>)}
      <ZoneCard />
      <div className="gl-more" onClick={() => strip.current?.scrollTo({ left: 0, behavior: 'instant' })}>
        <AgeSwitch focusId="age-games" controls={{ kids: onCards('3–6', ''), juniors: onCards('7+', '') }} />
      </div>
    </div>

    <div className="gh-bubble" role="status" data-show={!!bubble || undefined}>
      {bubble && <><p>{pick(bubble)}</p>{sub && <p lang="en">{pickSub(bubble)}</p>}</>}
    </div>
    {/* เมาส์ปัดไม่ได้ จึงมีลูกศรให้ จอสัมผัสและคีย์บอร์ดไม่ต้องใช้ */}
    <button type="button" className="ui-round gl-arrow gl-arrow-back" tabIndex={-1} aria-hidden="true" hidden={ends.start} onClick={() => page(-1)}><ChevronRightIcon /></button>
    <button type="button" className="ui-round gl-arrow gl-arrow-next" tabIndex={-1} aria-hidden="true" hidden={ends.end} onClick={() => page(1)}><ChevronRightIcon /></button>
  </div></PlayArea>;
}

function GameCard({ game, art }: { game: GameDefinition; art: boolean }) {
  const { t, sub, pick, pickSub } = useDict();
  const stars = useHubStars([game]);
  const label = SHOW_REWARD_STARS ? fmt(t.games.hub.playLabel, { name: pick(game.title), stars }) : pick(game.title);
  return <li id={`age-game-${game.slug}`} data-age-game={game.ageGroup === '7+' ? 'juniors' : game.ageGroup === '3–6' ? 'kids' : 'both'}>
    <HubTileLink slug={game.slug} title={game.title} className="gh-card"
      ariaLabel={sub ? `${label} / ${SHOW_REWARD_STARS ? fmt(sub.games.hub.playLabel, { name: pickSub(game.title)!, stars }) : pickSub(game.title)}` : label}>
      <div className="gh-card-art">
        {art ? <Thumbnail slug={game.slug} sizes="(max-width: 600px) 46vw, 290px" eager /> : <noscript><Thumbnail slug={game.slug} /></noscript>}
        <span className="gh-age">{game.ageGroup} {t.games.hub.ageUnit}{sub && <span lang="en"> / {sub.games.hub.ageUnit}</span>}</span>
      </div>
      <div className="gh-card-copy">
        <div><h3 className="gh-card-title">{pick(game.title)}</h3>{sub && <span className="gh-card-en" lang="en">{pickSub(game.title)}</span>}
          {SHOW_REWARD_STARS && <span className="gh-card-stars"><StarIcon />{stars} <span className="sr-only">{t.games.hubProgress.stars}</span></span>}</div>
        <GamePlayIcon className="gh-card-play" />
      </div>
    </HubTileLink>
  </li>;
}
