'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useSound } from '@/components/sound/SoundProvider';
import { SpeakerIcon } from '@/components/icons/SpeakerIcon';
import { playNarration } from '@/lib/speech';
import type { PlayProps } from '../components/GameShell';
import { MachineLabel, useMachineStep } from '../components/MachineControls';
import { MillScene, type MillPhase } from '../components/MillGalleryScenes';
import { useGameAudio } from '../audio/useGameAudio';
import { COIN_ROUNDS, coinNumbers, coinText, nextCoinTarget } from '../data/coinBox';

function rememberTarget(level: number, previous: number) {
  const next = nextCoinTarget(level, previous);
  try { sessionStorage.setItem('coin-box:last', String(next)); } catch { /* Optional between visits. */ }
  return next;
}

export default function CoinBoxBoard({level, paused, onProgress, onComplete, onTap}: PlayProps) {
  const { enabled } = useSound();
  const locale = useLocale();
  const { effect } = useGameAudio(paused);
  const [target,setTarget] = useState(0);
  const [round,setRound] = useState(0);
  const [count,setCount] = useState(0);
  const [staged,setStaged] = useState(0);
  const [turns,setTurns] = useState(0);
  const [phase,setPhase] = useState<MillPhase>('prompt');
  const [excess,setExcess] = useState(false);
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let last = 0;
    try { last = Number(sessionStorage.getItem('coin-box:last')); } catch { /* Continue without storage. */ }
    setTarget(rememberTarget(level,last));
  }, [level]);
  useEffect(() => { onProgress(round,COIN_ROUNDS); }, [round,onProgress]);

  useMachineStep(phase,paused,phase === 'load' ? 465 : phase === 'roll' ? 775 : 0,() => {
    if (phase === 'load') { setPhase('ready'); return; }
    setStaged(n=>n-1); setCount(n=>n+1); setPhase('count');
  });
  useEffect(() => {
    if (paused || !target || !['prompt','count','praise','retry'].includes(phase)) return;
    let active=true, timer=0, guard=0;
    let stop=()=>{};
    function finish() {
      if (!active) return;
      active=false;
      window.clearTimeout(timer); window.clearTimeout(guard);
      if (phase==='count' && count===target) { effect('correct'); setPhase('praise'); return; }
      if (phase==='count' && staged>0) { setPhase('roll'); return; }
      if (phase==='praise') {
        if (round+1===COIN_ROUNDS) { onProgress(COIN_ROUNDS,COIN_ROUNDS); onComplete(); return; }
        setRound(n=>n+1); setCount(0); setTarget(rememberTarget(level,target)); setPhase('prompt'); return;
      }
      setPhase('ready');
    }
    const clip = phase==='prompt' ? 'coin-target-'+target : phase==='count' ? 'coin-count-'+count : 'coin-'+phase;
    const fallback = () => { if (active) { window.clearTimeout(timer); timer=window.setTimeout(finish,phase==='praise'?700:380); } };
    timer=window.setTimeout(()=>{
      if (enabled && locale==='th') stop=playNarration('/audio/th/'+clip+'.mp3',{onEnded:finish,onFail:fallback,onStopped:fallback});
      else fallback();
    },enabled && phase==='prompt' && !round && !turns ? 1900 : 0);
    guard=window.setTimeout(finish,16000);
    return ()=>{active=false;window.clearTimeout(timer);window.clearTimeout(guard);stop();};
  },[paused,target,phase,count,staged,level,round,turns,enabled,locale,effect,onComplete,onProgress]);

  const ready = !paused && phase==='ready';
  function feed() {
    if (!ready || staged===3) return;
    onTap(); setExcess(false); setStaged(n=>n+1); setTurns(n=>n+1); setPhase('load');
  }
  function release() {
    if (!ready || !staged) return;
    if (count+staged>target) { effect('incorrect'); setExcess(true); setPhase('retry'); return; }
    onTap(); setExcess(false); setPhase('roll');
  }
  function undo() {
    if (!ready || !(staged || count)) return;
    onTap(); setExcess(false);
    if (staged) setStaged(n=>n-1); else setCount(n=>n-1);
  }
  function reset() {
    if (!ready) return;
    onTap(); setCount(0); setStaged(0); setExcess(false); setPhase('retry');
  }
  const hint = excess ? {th:'เหรียญเกิน ลองเอาออกจากราง',en:'Too many. Take a coin off the rail'}
    : phase==='praise' ? coinText.praise : phase==='count' ? coinNumbers[count-1]
    : staged ? {th:'บนราง '+staged+' · ในกล่อง '+count,en:staged+' on rail · '+count+' in box'}
    : {th:'หมุนล้อป้อนเหรียญ · ในกล่อง '+count,en:'Turn to load · '+count+' in box'};
  const goal = <MachineLabel label={{th:'เป้าหมาย '+(target||'…')+' เหรียญ',en:'Goal · '+(target||'…')+' coins'}}/>;
  return <div className="toy-machine mill-game" data-round={round+1} data-phase={phase} data-count={count} data-target={target} data-staged={staged}>
    <div className="machine-status mill-status">
      {enabled && locale === 'th' ? <button type="button" data-mill="listen" aria-disabled={!ready} onClick={()=>{if(ready) setPhase('prompt');}}>
        <SpeakerIcon/><span>{goal}</span>
      </button> : <strong className="mill-goal">{goal}</strong>}
      <span role="status"><MachineLabel label={hint}/></span>
    </div>
    <MillScene {...{target,count,staged,turns,phase}} load={ready && staged<3?feed:undefined} open={ready && staged>0?release:undefined}/>
    <div className="machine-console mill-controls">
      <button type="button" data-mill="feed" aria-disabled={!ready || staged===3} onClick={feed}><MachineLabel label={{th:'หมุนเติม',en:'Load one'}}/></button>
      <button type="button" data-mill="open" className="machine-actuate" aria-disabled={!ready || !staged} onClick={release}><MachineLabel label={{th:'เปิดราง',en:'Release'}}/></button>
      <button type="button" data-mill="undo" aria-disabled={!ready || !(count || staged)} onClick={undo}><MachineLabel label={{th:'เอาออก 1',en:'Take one out'}}/></button>
      <button type="button" data-mill="reset" aria-disabled={!ready} onClick={reset}><MachineLabel label={coinText.reset}/></button>
    </div>
  </div>;
}
