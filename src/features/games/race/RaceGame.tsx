'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ShopCoin } from '@/components/icons/ShopCoin';
import { SoundToggle } from '@/components/sound/SoundToggle';
import { LearningNotice, LockScreen, useBlockedReason, usePlayLimit } from '@/features/learning-stars/components';
import { beginRound, finishRound } from '@/features/learning-stars/store';
import { LocaleLink, useLocale } from '@/i18n/LocaleProvider';
import { useSfx } from '../audio/useSfx';
import { GameFullscreenButton } from '../components/GameViewport';
import { updateShop, useShop } from '../smoothie/store';
import { Label } from '../vip/Labels';
import { vip } from '../vip/content';
import styles from '../vip/vip.module.css';
import { Circuit } from './Circuit';
import { courseFor, finishRace, lanes, type Lane } from './course';
import { race as t } from './text';
import css from './race.module.css';

const sounds = {
  pass: { file: '/audio/sfx/correct.mp3', volume: .45 },
  cone: { file: '/audio/sfx/meet-friends/click.mp3', volume: .5 },
  finish: { file: '/audio/sfx/smoothie-coins.mp3', volume: .8 },
};
const arrows = { left: '↖', middle: '↑', right: '↗' } as const;
type Stage = 'start' | 'drive' | 'passing' | 'finish';

export function RaceGame() {
  const lang = useLocale();
  const { shop } = useShop();
  const sound = useSfx(sounds);
  const [stage, setStage] = useState<Stage>('start');
  const [round, setRound] = useState(0);
  const [gate, setGate] = useState(0);
  const [lane, setLane] = useState<Lane>('middle');
  const [wrong, setWrong] = useState<Lane | null>(null);
  const [paid, setPaid] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const busy = useRef(false);
  const firstLane = useRef<HTMLButtonElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const [blocked, setBlocked] = useState<'stars' | 'time'>();
  const driving = stage === 'drive' || stage === 'passing';
  const timeLimit = usePlayLimit(driving);
  const denied = useBlockedReason(blocked);
  const lock = timeLimit ? 'time' : denied;
  const raceNumber = stage === 'start' ? shop.races : round;
  const course = courseFor(raceNumber);
  const open = course[gate];

  useEffect(() => {
    if (driving) firstLane.current?.focus({ preventScroll: true });
  }, [driving]);
  useEffect(() => {
    if (stage === 'finish') replay.current?.focus({ preventScroll: true });
    if (stage !== 'passing' || lock) return;
    const timer = window.setTimeout(() => {
      setGate(g => g + 1);
      setStage('drive');
      busy.current = false;
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 650);
    return () => window.clearTimeout(timer);
  }, [stage, lock]);

  function start() {
    if (lock || driving) return;
    const reason = beginRound();
    if (reason) { setBlocked(reason); return; }
    busy.current = false;
    setRound(shop.races);
    setGate(0);
    setLane('middle');
    setWrong(null);
    setSaveError(false);
    setStage('drive');
  }

  async function steer(target: Lane) {
    if (stage !== 'drive' || busy.current || lock) return;
    setSaveError(false);
    if (target !== open) { setWrong(target); sound('cone'); return; }
    busy.current = true;
    setLane(target);
    setWrong(null);
    if (gate + 1 < course.length) {
      sound('pass');
      setStage('passing');
      return;
    }
    try {
      const credited = await updateShop(current => finishRace(current, round));
      setPaid(credited);
      finishRound();
      sound('finish');
      setStage('finish');
    } catch {
      setSaveError(true);
      busy.current = false;
    }
  }

  const cue = stage === 'start' ? t.intro : stage === 'finish' ? t.finish : saveError
    ? { th: 'บันทึกไม่สำเร็จ เลือกช่องธงอีกครั้งนะ', en: 'Couldn’t save. Choose the golden gate again.' }
    : wrong ? t.blocked : stage === 'passing' ? t.passed : t.steer;
  return <main className={styles.page}><div className={css.frame}>
    <header className={`${styles.shopTop} ${css.head}`}>
      <LocaleLink className={styles.back} href="/games/vip#race"><Label text={vip.backMap}/></LocaleLink>
      <h1><Label text={t.title}/></h1>
      <div className={styles.shopTools}><SoundToggle/><GameFullscreenButton/>
        <div className={styles.wallet}><ShopCoin/><strong>{shop.coins}</strong><Label text={vip.till}/></div>
      </div>
    </header>
    <section className={css.dashboard} data-race-stage={stage} inert={!!lock} aria-label={t.title[lang]}>
      <div className={css.scene}>
        <Circuit lane={lane} open={open} moving={stage === 'passing'} finished={stage === 'finish'}/>
        <div className={css.lap}><Label text={t.lap(raceNumber + 1)}/></div>
      </div>
      <div className={css.console}>
        <Image src={stage === 'finish' ? '/Character/welcome.webp' : '/Character/play.webp'} alt="" width={78} height={78} className={css.nuri}/>
        <div role="status" aria-live="polite" aria-atomic="true" className={css.cue}>
          {driving && <span className={css.count}><Label text={t.gates(gate + 1, course.length)}/></span>}
          <strong><Label text={cue}/></strong>
          {stage === 'finish' && <span className={css.prize}><ShopCoin/><Label text={paid ? t.reward(course.length) : t.credited}/></span>}
        </div>
        {driving && <div className={css.gates} aria-hidden="true">
          {course.map((_, i) => <i key={i} data-passed={i < gate || (i === gate && stage === 'passing') || undefined}/>)}
        </div>}
      </div>
      {driving ? <div className={css.lanes} role="group" aria-label={t.steer[lang]}>
        {lanes.map((l,i) => <button type="button" key={l} ref={i === 0 ? firstLane : undefined}
          data-lane={l} data-wrong={wrong === l || undefined} aria-disabled={stage === 'passing'}
          aria-label={t.lane[l][lang] + ' · ' + (l === open ? t.flag : t.cone)[lang]}
          onClick={() => void steer(l)} onKeyDown={e => {
            const direction = { ArrowLeft: 'left', ArrowUp: 'middle', ArrowRight: 'right' }[e.key] as Lane | undefined;
            if (!direction) return;
            e.preventDefault();
            if (!e.repeat) void steer(direction);
          }}>
          <span aria-hidden="true">{arrows[l]}</span><Label text={t.lane[l]}/>
        </button>)}
      </div> : <button ref={replay} type="button" className={css.start} onClick={start}>
        <span aria-hidden="true">➜</span><Label text={stage === 'start' ? t.start : t.again}/>
      </button>}
    </section>
    <LearningNotice/>{lock && <LockScreen reason={lock} onClose={() => setBlocked(undefined)}/>}
  </div></main>;
}
