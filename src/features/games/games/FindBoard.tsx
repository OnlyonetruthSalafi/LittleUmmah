'use client';

import { useEffect, useState } from 'react';
import { useDict } from '@/i18n/LocaleProvider';
import { GalleryScene } from '../components/MillGalleryScenes';
import { MachineLabel, SceneButton, useMachineStep } from '../components/MachineControls';
import { WorkshopStage } from '../components/WorkshopStage';
import { ObjectArt } from '../components/Artwork';
import type { PlayProps } from '../components/GameShell';
import { findScenes, symbols } from '../data/content';
import { discoveryClues } from '../data/discovery';
import { shuffle } from '../engine/rules';

type Phase = 'search' | 'travel' | 'shutter' | 'print' | 'retry';
const durations: Record<Phase,number> = {search:0,travel:570,shutter:320,print:880,retry:700};

export default function FindBoard({ paused, level, onProgress, onFeedback, onComplete, onTap }: PlayProps) {
  const { pick } = useDict();
  const [gallery] = useState(()=>{
    const exhibits=shuffle(findScenes[level-1].map(i=>symbols[i]));
    const deck=shuffle(exhibits);
    return {exhibits,targets:[...deck,deck[0]].slice(0,5)};
  });
  const [index,setIndex]=useState(()=>gallery.exhibits[0].id===gallery.targets[0].id?1:0);
  const [done,setDone]=useState(0);
  const [phase,setPhase]=useState<Phase>('search');
  const [peek,setPeek]=useState(false);
  const exhibit=gallery.exhibits[index];
  const target=gallery.targets[phase==='print'?done-1:done];
  const ready=!paused && phase==='search';
  useEffect(()=>{onProgress(done,gallery.targets.length);},[done,onProgress,gallery.targets.length]);
  useMachineStep(phase,paused,durations[phase],()=>{
    if(phase==='shutter') {
      const correct=exhibit.id===target.id;
      onFeedback(correct);
      if(correct) {setDone(n=>n+1);setPhase('print');} else setPhase('retry');
      return;
    }
    if(phase==='print') {
      if(done===gallery.targets.length) {onComplete();return;}
      setPeek(false);
    }
    setPhase('search');
  });
  function move(delta:number) {
    const next=index+delta;
    if(!ready || next<0 || next>=gallery.exhibits.length) return;
    onTap();setIndex(next);setPhase('travel');
  }
  function shoot() {
    if(ready) {onTap();setPhase('shutter');}
  }
  const show=level===1 || peek || phase==='print';
  const clue=phase==='retry'?{th:'ยังไม่ตรง ลองเลื่อนกล้องดูตู้อื่น',en:'Try another display case'}
    : phase==='print'?{th:'เจอแล้ว! '+target.th,en:'Photographed · '+target.en}
    : show?{th:'ตามหา'+target.th,en:'Find the '+target.en.toLowerCase()}
    : level===2?{th:'ตามหาของที่มีเงาแบบนี้',en:'Find this silhouette'}:discoveryClues[target.id];
  const last=gallery.exhibits.length-1;
  return <div className="gallery-game toy-scene" data-phase={phase} data-clue={target.id} data-exhibit={exhibit.id}
    data-exhibits={gallery.exhibits.map(o=>o.id).join(',')} data-index={index}>
    <WorkshopStage slug="find-object" art="/games/toy-machines/discovery-gallery.webp" message={clue}
      caption={(show || level===2) && <span className="gallery-sample" data-shadow={!show}><ObjectArt visual={{kind:'icon',value:target.id}}/></span>}>
      <GalleryScene exhibits={gallery.exhibits} photos={gallery.targets.slice(0,done)} index={index} phase={phase}/>
      {index>0 && <SceneButton data-gallery="prev" x={180} y={220} w={290} h={230} ready={ready} onPress={()=>move(-1)} tag={{th:'‹ เลื่อนซ้าย',en:'Move left'}}/>}
      <SceneButton data-gallery="shoot" x={500} y={240} w={250} h={250} ready={ready} onPress={shoot} aria-label={pick({th:'ถ่ายภาพ',en:'Take photo'})}/>
      <SceneButton data-gallery="shutter" className="scene-button gallery-shutter-key" x={757} y={416} w={104} h={104} tabIndex={-1} aria-hidden="true" ready={ready} onPress={shoot}>
        <svg viewBox="0 0 32 25" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M3 5h5l2-4h11l2 4h6a2 2 0 012 2v15a2 2 0 01-2 2H3a2 2 0 01-2-2V7a2 2 0 012-2zm13 2a7 7 0 100 14 7 7 0 000-14zm0 3a4 4 0 110 8 4 4 0 010-8z"/></svg>
        <span><MachineLabel label={{th:'ถ่ายภาพ',en:'Photo'}}/></span>
      </SceneButton>
      {index<last && <SceneButton data-gallery="next" x={820} y={220} w={290} h={230} ready={ready} onPress={()=>move(1)} tag={{th:'เลื่อนขวา ›',en:'Move right'}}/>}
      {level>1 && <SceneButton data-gallery="peek" className="scene-button gallery-hint" x={232} y={416} w={126} h={104} aria-pressed={peek} ready={ready} onPress={()=>{onTap();setPeek(!peek);}}><span><MachineLabel label={peek?{th:'ดูคำใบ้',en:'Clue'}:{th:'ดูภาพใบ้',en:'Picture'}}/></span></SceneButton>}
    </WorkshopStage>
    <p className="sr-only" aria-live="polite">{pick({th:'ในช่องมองภาพ',en:'In the viewfinder'})} · {pick(exhibit)} · {index+1}/{gallery.exhibits.length}. {level===2 && !show && pick(discoveryClues[target.id])}</p>
  </div>;
}
