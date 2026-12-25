'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { useDict, useLocale } from '@/i18n/LocaleProvider';
import { useSound } from '@/components/sound/SoundProvider';
import { fmt } from '@/i18n/dict';
import { playNarration } from '@/lib/speech';
import { DragItem } from '../components/DragItem';
import type { PlayProps } from '../components/GameShell';
import { useGameAudio } from '../audio/useGameAudio';
import { BALANCE_ROUNDS, MAX_BLOCKS, balanceObjects, balanceText as text } from '../data/balanceScale';
import { SCALE_ART } from '../data/balanceScaleArt';
import { acceptsBalance, atRest, balanceAngle, compareWeights, nextBalanceQuestion, swingStep, totalWeight, weightsForLevel, type Comparison, type Swing, type Weight } from '../engine/balanceScale';
import type { Text } from '@/i18n/config';

function Art({ name, className = '' }: { name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? null : <Image className={className} src={`/games/balance-scale/${name}.webp`} alt="" width={600} height={600} unoptimized draggable={false} onError={() => setFailed(true)} />;
}
function Block({ weight }: { weight: number }) {
  return <span className="bs-block-art" data-weight={weight} aria-hidden="true"><Art name="scene-block" /><span className="bs-dots">{Array.from({ length: weight }, (_, i) => <i key={i} />)}</span></span>;
}

/** หมุนคานด้วยสปริงหน่วง เขียนค่าลง CSS ตรงๆ ไม่ render ใหม่ทุกเฟรม แล้วแจ้งครั้งเดียวเมื่อคานนิ่ง */
function useSwing(stage: React.RefObject<HTMLDivElement | null>, target: number, paused: boolean) {
  const swing = useRef<Swing>({ angle: 0, speed: 0 });
  const [restingAt, setRestingAt] = useState<number | null>(null);
  useEffect(() => {
    if (paused) return;
    const show = () => stage.current?.style.setProperty('--bs-angle', `${swing.current.angle}deg`);
    let frame = 0, last = 0;
    const tick = (now: number) => {
      let left = last ? Math.min(now - last, 60) / 1000 : 0;
      last = now;
      for (; left > 0; left -= .008) swing.current = swingStep(swing.current, target, Math.min(left, .008));
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || atRest(swing.current, target)) {
        swing.current = { angle: target, speed: 0 };
        show(); setRestingAt(target);
        return;
      }
      show();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage, target, paused]);
  return restingAt === target;
}

export default function BalanceScaleBoard({ level, paused, onProgress, onComplete, onTap }: PlayProps) {
  const { pick, pickSub, sub } = useDict();
  const locale = useLocale();
  const { enabled } = useSound();
  const { effect } = useGameAudio(paused);
  const [round, setRound] = useState(0);
  const [question, setQuestion] = useState(() => nextBalanceQuestion(level, 0, '', 0));
  const [blocks, setBlocks] = useState<{ key: number; weight: Weight }[]>([]);
  const [phase, setPhase] = useState<'ready' | 'success'>('ready');
  // โหมดเปรียบเทียบ: ตาชั่งล็อกไว้จนกว่าเด็กจะทาย แล้วจึงปล่อยให้เอียงเฉลย
  const [guess, setGuess] = useState<Comparison | null>(null);
  const [notice, setNotice] = useState<'start' | 'full' | null>('start');
  const [voice, setVoice] = useState({ key: '', sequence: 0 });
  const nextKey = useRef(0);
  const initialized = useRef(false);
  const scene = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const focusControl = useCallback(() => requestAnimationFrame(() => scene.current?.querySelector<HTMLButtonElement>('[data-item-id], [data-answer]')?.focus({ preventScroll: true })), []);
  const say = useCallback((key: string) => setVoice(v => ({ key, sequence: v.sequence + 1 })), []);
  const label = (value: Text, n = 0) => fmt(pick(value), { n });
  const secondary = (value: Text, n = 0) => sub && <small lang="en">{fmt(pickSub(value)!, { n })}</small>;
  const compare = question.mode === 'compare';
  const right = compare ? question.right : totalWeight(blocks.map(b => b.weight));
  const comparison = compareWeights(question.left, right);
  const locked = compare && guess === null;
  const settled = useSwing(stage, locked ? 0 : balanceAngle(question.left, right), paused);
  const disabled = paused || phase === 'success';

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let previous = '';
    try { previous = sessionStorage.getItem('balance-scale:last') ?? ''; } catch {}
    const q = nextBalanceQuestion(level, 0, previous);
    try { sessionStorage.setItem('balance-scale:last', q.id); } catch {}
    queueMicrotask(() => setQuestion(q));
  }, [level]);
  useEffect(() => { onProgress(round, BALANCE_ROUNDS); }, [round, onProgress]);
  useEffect(() => {
    if (paused || !enabled || locale !== 'th' || !voice.key) return;
    return playNarration(`/audio/th/${voice.key}.mp3`, { onEnded: () => {}, onStopped: () => {}, onFail: () => {} });
  }, [voice, enabled, locale, paused]);
  useEffect(() => {
    if (paused) return;
    focusControl();
    const timer = window.setTimeout(() => say(compare ? 'balance-compare' : 'game-balance-scale'), round === 0 ? 1900 : 100);
    return () => clearTimeout(timer);
  }, [paused, question.id, compare, round, focusControl, say]);

  // ตาชั่งเป็นคนตัดสิน: คานนิ่งเมื่อไร ค่อยบอกผล
  useEffect(() => {
    if (!settled || paused || phase === 'success' || locked || (!compare && !blocks.length)) return;
    const correct = acceptsBalance(question, blocks.map(b => b.weight), guess ?? undefined);
    const timer = window.setTimeout(() => {
      if (correct) { setPhase('success'); effect('correct'); say(compare ? 'balance-correct' : 'balance-equal'); }
      else if (compare) { effect('incorrect'); say('balance-retry'); }
      else say(`balance-${compareWeights(question.left, totalWeight(blocks.map(b => b.weight)))}`);
    }, correct ? 260 : 60);
    return () => clearTimeout(timer);
  }, [settled, paused, phase, locked, compare, question, blocks, guess, effect, say]);
  useEffect(() => {
    if (phase !== 'success' || paused) return;
    const timer = window.setTimeout(() => {
      if (round + 1 === BALANCE_ROUNDS) { onProgress(BALANCE_ROUNDS, BALANCE_ROUNDS); onComplete(); return; }
      const next = nextBalanceQuestion(level, round + 1, question.id);
      try { sessionStorage.setItem('balance-scale:last', next.id); } catch {}
      setBlocks([]); setGuess(null); setNotice('start'); setPhase('ready');
      setRound(round + 1); setQuestion(next); focusControl();
    }, enabled ? 3000 : 1500);
    return () => clearTimeout(timer);
  }, [phase, paused, round, enabled, level, question.id, onProgress, onComplete, focusControl]);

  const place = (id: string, destination = 'balance-right') => {
    const weight = Number(id) as Weight;
    if (disabled || destination !== 'balance-right' || compare || !weightsForLevel(level).includes(weight)) return;
    if (blocks.length >= MAX_BLOCKS) { setNotice('full'); say('balance-retry'); return; }
    setBlocks([...blocks, { key: nextKey.current++, weight }]); setNotice(null); onTap();
  };
  const remove = (key: number) => {
    if (disabled) return;
    setBlocks(blocks.filter(b => b.key !== key)); setNotice(null); onTap();
    focusControl();
  };
  const answer = (choice: Comparison) => {
    if (disabled || choice === guess) return;
    setGuess(choice); onTap();
  };
  const hint = phase === 'success' ? compare ? text.correct : text.praise
    : compare ? locked ? text.guess : settled ? text.retry : text.compare
    : notice === 'full' ? text.full : notice === 'start' || !blocks.length ? text.drag
    : comparison === 'right' ? text.tooMuch : comparison === 'left' ? text.more : text.equal;
  const reveal = !compare || (guess !== null && settled);
  const pan = (side: 'left' | 'right') => {
    const objects = side === 'left' ? question.leftObjects : question.rightObjects;
    const weight = side === 'left' ? question.left : right;
    return <div className={`bs-pan bs-${side}`}>
      <Art name="scene-pan" className="bs-pan-art" />
      {side === 'left' || compare
        ? <div className="bs-object" data-count={objects.length}>{objects.map(i => <span key={i} data-weight={balanceObjects[i].weight}><Art name={balanceObjects[i].id} /></span>)}</div>
        : <div className="bs-placed" data-count={blocks.length}>{blocks.map(b => <button key={b.key} type="button" className="bs-remove" disabled={disabled} aria-label={label(text.remove, b.weight)} onClick={() => remove(b.key)}><Block weight={b.weight} /></button>)}</div>}
      <Art name="scene-pan-front" className="bs-pan-front" />
      {(side === 'left' || compare || weight > 0) && <p className="bs-tag">{reveal ? <>{label(text.unit, weight)}{secondary(text.unit, weight)}</> : '?'}</p>}
      {compare && <button type="button" className="bs-choose" data-answer={side} aria-pressed={guess === side} disabled={disabled} onClick={() => answer(side)}
        aria-label={`${label(side === 'left' ? text.chooseLeft : text.chooseRight)}: ${objects.map(i => pick(balanceObjects[i].label)).join(' + ')}`} />}
    </div>;
  };
  return <div ref={scene} className="bs-scene" data-round={round + 1} data-question={question.id} data-mode={question.mode} data-left={question.left} data-right={right} data-phase={phase} data-settled={settled}>
    <div className="gc-caption" role="status"><strong>{label(hint)}</strong>{secondary(hint)}</div>
    <div ref={stage} className="bs-stage" style={{ '--bs-arm-span': `${SCALE_ART.armSpan}%`, '--bs-arm-radius': `${SCALE_ART.armSpan / 2}cqw`, '--bs-pivot-y': `${SCALE_ART.pivotY}%`, '--bs-seat': `${SCALE_ART.seat}%` } as CSSProperties}>
      <Art name="scene-island" className="bs-island" />
      <Art name="scene-base" className="bs-base" />
      <svg className="bs-gauge" viewBox="-50 -8 100 66" aria-hidden="true">
        <path d="M-37 27A46 46 0 0 0 37 27" fill="none" stroke="#fff3cf" strokeWidth="9" strokeLinecap="round" />
        <path d="M-37 27A46 46 0 0 0 37 27" fill="none" stroke="#b48325" strokeWidth="2" />
        <circle cy="46" r="6" className="bs-gauge-mark" />
        <g className="bs-needle"><path d="M-5 0L-2.6 34 0 42 2.6 34 5 0Z" fill="#c8402f" /></g>
      </svg>
      <div className="bs-beam"><Art name="scene-beam" /></div>
      {!compare && <div className="bs-dropzone" data-drop-id="balance-right" />}
      {pan('left')}{pan('right')}
    </div>
    {compare ? <button type="button" className="gc-button bs-equal" data-answer="equal" aria-pressed={guess === 'equal'} disabled={disabled} onClick={() => answer('equal')}><b aria-hidden="true">=</b>{label(text.chooseEqual)}{secondary(text.chooseEqual)}</button>
      : <div className="bs-bench" role="group" aria-label={label(text.balance)}>
        <Art name="island" className="bs-bench-art" />
        <div className="bs-tray">{weightsForLevel(level).map(weight => <DragItem key={weight} id={String(weight)} label={label(text.block, weight)} selected={false} disabled={disabled} onSelect={() => place(String(weight))} onDrop={place}><Block weight={weight} /></DragItem>)}</div>
      </div>}
  </div>;
}
