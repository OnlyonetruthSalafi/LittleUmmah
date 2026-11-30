'use client';

import { useEffect, useRef, useState } from 'react';
import { useDict } from '@/i18n/LocaleProvider';
import { MachineLabel, useMachineStep } from '../components/MachineControls';
import { PressScene } from '../components/ToyMachineScenes';
import type { PlayProps } from '../components/GameShell';
import { arabicLetterSets, arabicSetPrompt, boardContent } from '../data/content';
import { shuffle } from '../engine/rules';

const rotate = { th: 'หมุนแม่พิมพ์', en: 'Turn dial' };
const stamp = { th: 'โยกคันพิมพ์', en: 'Pull lever' };
const match = { th: 'หมุนให้อักษรล่างสุดตรงกับต้นแบบ แล้วโยกคันพิมพ์', en: 'Match the bottom die to the sample, then pull the lever' };
const retry = { th: 'รอยพิมพ์ต่างจากต้นแบบ ลองหมุนอีกครั้ง', en: 'Compare the print with the sample and turn again' };
const success = { th: 'ตรงกับต้นแบบ! ส่งแผ่นพิมพ์ไปเก็บ', en: 'A match! Feed the print onto the stack' };
const close = { th: 'กลับไปพิมพ์', en: 'Back to press' };
const storageKey = 'lu-arabic-match-set';

export default function MatchingBoard(props: PlayProps) {
  const { pick } = useDict();
  const dialog = useRef<HTMLDialogElement>(null);
  const [choosing, setChoosing] = useState(false);
  const [unit, setUnit] = useState(() => {
    try {
      const saved = Number(sessionStorage.getItem(storageKey));
      return Number.isInteger(saved) && arabicLetterSets[saved] ? saved : 0;
    } catch { return 0; }
  });
  function select(index: number) {
    if (index !== unit) {
      props.onResetFeedback?.();
      setUnit(index);
      try { sessionStorage.setItem(storageKey, String(index)); } catch { /* Optional preference. */ }
    }
    dialog.current?.close();
  }
  useEffect(() => { if (props.paused) dialog.current?.close(); }, [props.paused]);
  return <>
    <PressRound key={unit} {...props} paused={props.paused || choosing} unit={unit} openSets={() => { setChoosing(true); dialog.current?.showModal(); }}/>
    <dialog ref={dialog} className="press-sets" aria-label={pick(arabicSetPrompt)} onClose={() => {
      setChoosing(false);
      requestAnimationFrame(() => dialog.current?.parentElement?.querySelector<HTMLButtonElement>('[data-action="sets"]:enabled')?.focus({ preventScroll: true }));
    }}>
      <h3><MachineLabel label={arabicSetPrompt}/></h3>
      <div>{arabicLetterSets.map((set,i) => <button key={set.id} type="button" aria-pressed={i === unit} onClick={() => select(i)}>
        <span lang="ar" dir="rtl">{set.letters.join(' ')}</span><MachineLabel label={set.title}/>
      </button>)}</div>
      <button type="button" onClick={() => dialog.current?.close()}><MachineLabel label={close}/></button>
    </dialog>
  </>;
}

type Phase = 'ready' | 'turn' | 'strike' | 'inspect' | 'feed';
const delay: Record<Phase, number> = { ready: 0, turn: 430, strike: 420, inspect: 700, feed: 690 };
function PressRound({ unit, level, paused, openSets, onProgress, onFeedback, onComplete, onTap }: PlayProps & {unit: number; openSets: () => void}) {
  const [round] = useState(() => {
    const letters = boardContent('arabic-match', level, unit).items.map(item => item.id);
    return { letters, order: shuffle(letters) };
  });
  const [done, setDone] = useState(0);
  const [turns, setTurns] = useState(() => (round.letters.indexOf(round.order[0]) + 1) % round.letters.length);
  const [phase, setPhase] = useState<Phase>('ready');
  const [miss, setMiss] = useState(false);
  const die = round.letters[turns % round.letters.length];
  const specimen = round.order[phase === 'feed' ? done - 1 : done];
  const enabled = phase === 'ready' && !paused;
  useEffect(() => { onProgress(done, round.letters.length); }, [done, onProgress, round.letters.length]);
  useMachineStep(phase, paused, delay[phase], () => {
    switch (phase) {
      case 'turn': setPhase('ready'); break;
      case 'strike':
        onFeedback(die === specimen);
        setMiss(die !== specimen); setPhase('inspect'); break;
      case 'inspect':
        if (miss) { setPhase('ready'); break; }
        setDone(done + 1); setPhase('feed'); break;
      case 'feed':
        if (done === round.order.length) onComplete(); else setPhase('ready');
        break;
    }
  });
  function turn() {
    if (enabled) { onTap(); setTurns(turns + 1); setMiss(false); setPhase('turn'); }
  }
  function pull() {
    if (enabled) { onTap(); setPhase('strike'); }
  }
  const sheet = round.order.slice(0, phase === 'feed' ? done - 1 : done);
  return <div className="toy-machine press-game" data-phase={phase} data-specimen={specimen} data-die={die}>
    <div className="machine-status" role="status"><span className="machine-light" aria-hidden="true"/><span><MachineLabel label={miss ? retry : phase === 'feed' ? success : match}/></span></div>
    <PressScene letters={round.letters} turns={turns} specimen={specimen} down={phase === 'strike'}
      impression={phase === 'inspect' || phase === 'feed' || miss ? die : null} sheet={sheet} onTurn={enabled ? turn : undefined} onPull={enabled ? pull : undefined}/>
    <div className="machine-console press-console">
      <button type="button" data-action="sets" onClick={() => { if (enabled) openSets(); }} disabled={paused} aria-disabled={!enabled}>
        <span aria-hidden="true">▦</span><span><MachineLabel label={arabicLetterSets[unit].title}/></span>
      </button>
      <button type="button" data-action="rotate" disabled={paused} aria-disabled={!enabled} onClick={turn}><span className="press-readout" lang="ar" aria-hidden="true">{die}</span><span><MachineLabel label={rotate}/></span></button>
      <button type="button" data-action="stamp" className="machine-actuate" disabled={paused} aria-disabled={!enabled} onClick={pull}><span aria-hidden="true">↓</span><span><MachineLabel label={stamp}/></span></button>
    </div>
    <p className="sr-only" aria-live="polite"><MachineLabel label={{th:'ต้นแบบ',en:'Sample'}}/> <span lang="ar">{specimen}</span> · <MachineLabel label={{th:'แม่พิมพ์',en:'Die'}}/> <span lang="ar">{die}</span></p>
  </div>;
}
