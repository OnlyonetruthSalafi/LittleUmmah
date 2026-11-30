'use client';

import { useEffect, useState } from 'react';
import { useDict } from '@/i18n/LocaleProvider';
import { CraneScene } from '../components/ToyMachineScenes';
import { MachineLabel, useMachineStep } from '../components/MachineControls';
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
  return <div className="toy-machine quay-game" data-phase={phase} data-load={item.id}>
    <div className="machine-status" role="status"><span className="machine-light" aria-hidden="true"/><span><MachineLabel label={instruction}/></span></div>
    <CraneScene item={item} targets={stock.targets} cargo={stock.items.slice(0, delivered)} destination={destination}
      lowered={phase === 'lower' || phase === 'release' || phase === 'pickup'} released={previousLoad} level={level} onBay={changeBay && !paused ? drive : undefined} onLower={phase === 'aligned' && !paused ? release : undefined}/>
    <div className="machine-console crane-console">
      <div className="machine-bays" role="group" aria-label={pick(choose[level - 1])}>
        {stock.targets.map((target, i) => <button type="button" key={target.id} data-bay={target.id} aria-pressed={destination === i} disabled={paused} aria-disabled={!changeBay || paused} onClick={() => drive(i)}>
          <svg aria-hidden="true" viewBox="0 0 50 50"><image href={target.visual!.value} x={(1-(target.visual!.size ?? 1))*25} y={(1-(target.visual!.size ?? 1))*25} width={(target.visual!.size ?? 1)*50} height={(target.visual!.size ?? 1)*50}/></svg>
          <span><MachineLabel label={target.label}/></span>
        </button>)}
      </div>
      <button type="button" className="machine-actuate" data-action="lower" disabled={paused} aria-disabled={paused || phase !== 'aligned'} onClick={release}>
        <span aria-hidden="true">↓</span><span><MachineLabel label={lower}/></span>
      </button>
    </div>
    <p className="sr-only" aria-live="polite">{pick(item.label)} · {delivered} / {stock.items.length}</p>
  </div>;
}
