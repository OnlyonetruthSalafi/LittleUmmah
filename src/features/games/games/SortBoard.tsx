'use client';

import { useEffect, useState } from 'react';
import { useDict } from '@/i18n/LocaleProvider';
import { bayPosition, CraneScene } from '../components/ToyMachineScenes';
import { SceneButton, useMachineStep } from '../components/MachineControls';
import { WorkshopStage } from '../components/WorkshopStage';
import type { PlayProps } from '../components/GameShell';
import { boardContent } from '../data/content';
import { shuffle } from '../engine/rules';

const choose = [
  { th: 'ขับเครนไปที่รถสีเดียวกัน', en: 'Choose the wagon with the same color' },
  { th: 'ขับเครนไปที่รถรูปเดียวกัน', en: 'Choose the wagon with the same shape' },
  { th: 'ขับเครนไปที่รถขนาดเดียวกัน', en: 'Choose the wagon with the same size' },
];
const lower = { th: 'หย่อนของ', en: 'Lower cargo' };
const retry = { th: 'ดูป้ายอีกครั้ง แล้วลองรถคันอื่น', en: 'Check the signs and try another wagon' };
const ready = { th: 'ตรงช่องแล้วใช่ไหม? หย่อนของได้เลย', en: 'Over the right wagon? Lower the cargo' };
type Phase = 'choose' | 'travel' | 'aligned' | 'lower' | 'reject' | 'release' | 'return' | 'pickup';
const delay: Record<Phase, number> = { choose: 0, travel: 560, aligned: 0, lower: 490, reject: 670, release: 560, return: 580, pickup: 520 };

export default function SortBoard({ level, paused, onTap, onProgress, onFeedback, onComplete }: PlayProps) {
  const { pick } = useDict();
  const [stock] = useState(() => {
    const data = boardContent('sort', level);
    return { items: shuffle(data.items), targets: data.targets };
  });
  const [delivered, setDelivered] = useState(0);
  const [destination, setDestination] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('choose');
  const [miss, setMiss] = useState(false);
  const previousLoad = phase === 'release' || phase === 'return';
  const item = stock.items[previousLoad ? delivered - 1 : delivered];
  const changeBay = phase === 'choose' || phase === 'aligned';
  useEffect(() => { onProgress(delivered, stock.items.length); }, [delivered, onProgress, stock.items.length]);
  useMachineStep(phase, paused, delay[phase], () => {
    switch (phase) {
      case 'travel': setPhase('aligned'); break;
      case 'lower': {
        const correct = destination !== null && item.target === stock.targets[destination].id;
        onFeedback(correct);
        if (correct) { setDelivered(delivered + 1); setPhase('release'); }
        else { setMiss(true); setPhase('reject'); }
        break;
      }
      case 'reject': setPhase('aligned'); break;
      case 'release':
        if (delivered === stock.items.length) { onComplete(); break; }
        setDestination(null); setPhase('return'); break;
      case 'return': setPhase('pickup'); break;
      case 'pickup': setPhase('choose'); break;
    }
  });
  function drive(i: number) {
    if (paused || !changeBay || destination === i) return;
    onTap(); setMiss(false); setDestination(i); setPhase('travel');
  }
  function release() {
    if (!paused && phase === 'aligned') { onTap(); setPhase('lower'); }
  }
  const instruction = miss ? retry : phase === 'aligned' ? ready : choose[level - 1];
  const lowered = phase === 'lower' || phase === 'release' || phase === 'pickup';
  const crane = destination === null ? 133 : bayPosition(destination, stock.targets.length);
  return <div className="quay-game toy-scene" data-phase={phase} data-load={item.id}>
    <WorkshopStage slug="sort" art={'/games/toy-machines/' + (stock.targets.length === 2 ? 'quay-two' : 'quay') + '.webp'} message={instruction}>
      <CraneScene item={item} targets={stock.targets} cargo={stock.items.slice(0, delivered)} destination={destination} lowered={lowered} released={previousLoad} level={level}/>
      {stock.targets.map((target, i) => <SceneButton key={target.id} data-bay={target.id} x={bayPosition(i, stock.targets.length)} y={338} w={stock.targets.length === 2 ? 230 : 214} h={210} aria-pressed={destination === i} disabled={paused}
        ready={changeBay && !paused} onPress={() => destination === i ? release() : drive(i)} tag={target.label}/>)}
      <SceneButton data-action="lower" x={crane} y={158} w={150} h={206} disabled={paused} ready={!paused && phase === 'aligned'} cue={phase === 'aligned'} onPress={release} tag={phase === 'aligned' ? lower : undefined} aria-label={pick(lower)}/>
    </WorkshopStage>
    <p className="sr-only" aria-live="polite">{pick(item.label)} · {delivered} / {stock.items.length}</p>
  </div>;
}
