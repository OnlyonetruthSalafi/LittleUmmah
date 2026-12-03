'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { SoundToggle } from '@/components/sound/SoundToggle';
import { ShopCoin } from '@/components/icons/ShopCoin';
import { LearningNotice, LockScreen, useBlockedReason, usePlayLimit } from '@/features/learning-stars/components';
import { beginRound, finishRound } from '@/features/learning-stars/store';
import { LocaleLink, useLocale } from '@/i18n/LocaleProvider';
import { GameFullscreenButton, useGameDisplay } from '../components/GameViewport';
import { useSfx } from '../audio/useSfx';
import { updateShop, useShop } from '../smoothie/store';
import { Label } from '../vip/Labels';
import { vip } from '../vip/content';
import { Circuit } from './Circuit';
import { courseFor, finishRace, lapChoices, type LapCount } from './course';
import { activateItem, advance, circuits, gridStart, makeTrack, onTrack, placing, timeLabel, type Item, type Track } from './driving';
import { race as t } from './text';
import css from './race.module.css';

type Stage='grid'|'countdown'|'drive'|'paused'|'saving'|'finish'|'retry';
const sounds={boost:{file:'/audio/sfx/correct.mp3',volume:.32}, finish:{file:'/audio/sfx/smoothie-coins.mp3',volume:.65}};
const startStats={distance:0,time:0,speed:0,hits:0,boost:false,pads:0,position:3,shoulder:0,lap:1,item:null as Item|null,activeItem:null as Item|null,bestLap:0};
function Arrow({right=false}:{right?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 40 32" width="38" height="30" style={{transform:right?'scaleX(-1)':undefined}}><path d="M18 4 5 16l13 12M7 16h28" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function MiniMap({track,distance}:{track:Track;distance:number}){
  const path=useMemo(()=>track.samples.filter((_,i)=>i%4===0).map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.z.toFixed(1)).join(' ')+'Z',[track]);
  const p=onTrack(track,distance),start=track.samples[0];
  return <svg className={css.map} viewBox="-84 -70 168 140" aria-hidden="true"><path d={path} fill="none" stroke="#c1dcce" strokeWidth="5" strokeLinejoin="round"/>
    <path d={'M'+start.x+' '+(start.z-7)+'v14'} stroke="#ffcf65" strokeWidth="4"/>
    <circle cx={p.x} cy={p.z} r="7" fill="#ffe082" stroke="#134f55" strokeWidth="3"/></svg>;
}
export function RaceGame(){
  const lang=useLocale(), {shop}=useShop(), display=useGameDisplay(), sound=useSfx(sounds);
  const [stage,setStage]=useState<Stage>('grid'),[round,setRound]=useState(0),[index,setIndex]=useState(0);
  const [choice,setChoice]=useState<number|null>(null),[laps,setLaps]=useState<LapCount>(1);
  const trackIndex=stage==='grid'?(choice??shop.races%circuits.length):index;
  const track=useMemo(()=>makeTrack(trackIndex),[trackIndex]);
  const drive=useRef(gridStart()),keys=useRef(new Set<number>()),pulse=useRef({dir:0,left:0}),count=useRef(0);
  const [light,setLight]=useState(3),[stats,setStats]=useState(startStats),[paid,setPaid]=useState(false);
  const [blocked,setBlocked]=useState<'time'|'stars'>(),busy=useRef(false),resumeTo=useRef<'countdown'|'drive'>('drive');
  const tickAt=useRef(0),[oldBest,setOldBest]=useState(0);
  const control=useRef<HTMLElement>(null),resumeButton=useRef<HTMLButtonElement>(null);
  const racing=stage==='drive'||stage==='countdown'||stage==='paused';
  const limit=usePlayLimit(racing),denied=useBlockedReason(blocked),lock=limit?'time':denied;
  const active=(stage==='drive'||stage==='countdown')&&!lock;
  function neutral(){keys.current.clear();pulse.current={dir:0,left:0};}
  function pause(){
    if(stage!=='countdown' && stage!=='drive')return;
    neutral();resumeTo.current=stage;setStage('paused');
  }
  useEffect(()=>{
    if(stage!=='drive' && stage!=='countdown')return;
    const stop=()=>{neutral();resumeTo.current=stage;setStage('paused');};
    const visibility=()=>{if(document.hidden)stop();};
    window.addEventListener('blur',stop);document.addEventListener('visibilitychange',visibility);
    return ()=>{window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',visibility);};
  },[stage]);
  useEffect(()=>{
    if(stage==='drive')control.current?.focus({preventScroll:true});
    if(stage==='paused'||stage==='finish'||stage==='retry')resumeButton.current?.focus({preventScroll:true});
    if(lock)neutral();
  },[stage,lock]);
  function begin(course:number) {
    if(lock||busy.current||racing)return;
    const reason=beginRound();if(reason){setBlocked(reason);return;}
    display.enterOnTouch();neutral();drive.current=gridStart(laps);count.current=2.4;tickAt.current=0;
    setLight(3);setOldBest(shop.raceBests[course]||0);setStats(startStats);setRound(shop.races);setIndex(course);setPaid(false);setStage('countdown');
  }
  async function settle(){
    if(busy.current || !drive.current.finish)return;
    busy.current=true;setStage('saving');neutral();
    try{
      const credited=await updateShop(current=>finishRace(current,round,{circuit:index,ms:Math.max(1,Math.round(drive.current.bestLap*1000)),laps}));
      if(credited)finishRound();
      setPaid(credited);sound('finish');setStage('finish');
    }catch{setStage('retry');}
    finally{busy.current=false;}
  }
  function tick(dt:number){
    if(!active)return;
    if(stage==='countdown'){
      count.current=Math.max(0,count.current-dt);const n=Math.ceil(count.current/.8);
      if(n!==light)setLight(n);
      if(!n)setStage('drive');
      return;
    }
    const s=drive.current, before=s.hits;
    const held=Number(keys.current.has(1))-Number(keys.current.has(-1));
    const direction=keys.current.size?held:pulse.current.left>0?pulse.current.dir:0;
    pulse.current.left=Math.max(0,pulse.current.left-dt);
    advance(track,s,direction,dt);
    if(s.hits>before)sound('boost');
    if(s.time>=tickAt.current || s.finish || before!==s.hits){
      tickAt.current=s.time+.095;
      setStats({distance:s.distance,time:s.time,speed:s.speed,hits:s.hits,boost:s.boost>0,pads:s.pads,position:placing(s),shoulder:Math.abs(s.side)>4.15?Math.sign(s.side):0,
        lap:s.lap,item:s.item,activeItem:s.activeItem,bestLap:s.bestLap});
    }
    if(s.finish)void settle();
  }
  function down(dir:number){
    if(stage!=='drive'||lock)return;
    keys.current.add(dir);pulse.current={dir,left:.24};
  }
  function fireItem(){
    if(stage!=='drive'||lock||!activateItem(drive.current))return;
    sound('boost');
    tickAt.current=0;
  }
  function pointer(event:PointerEvent<HTMLButtonElement>,dir:number){
    if(event.button!==0)return;
    event.currentTarget.setPointerCapture(event.pointerId);down(dir);
  }
  const result=stage==='finish'||stage==='retry'||stage==='saving';
  const best=shop.raceBests[trackIndex]||0, newBest=paid&&(!oldBest||Math.round(stats.bestLap*1000)<oldBest);
  const meter=Math.floor(stats.distance/(track.length*laps)*100);
  const upcoming=stats.pads<stats.lap*track.pads.length?track.pads[stats.pads%track.pads.length]:undefined;
  const cue=stats.activeItem?t[stats.activeItem]:stats.shoulder?(stats.shoulder<0?t.returnRight:t.returnLeft):stats.boost?t.boost:upcoming?(upcoming.side<0?t.padLeft:upcoming.side>0?t.padRight:t.padMiddle):stats.lap===laps?t.finalStraight:t.nextLap;
  const itemText=stats.item?t[stats.item][lang]:t.collect[lang];
  return <main data-race-stage={stage} className={css.screen} ref={control} tabIndex={-1}
    onKeyDown={e=>{
      if(lock)return;
      if(stage==='paused' && e.key==='Tab'){e.preventDefault();resumeButton.current?.focus();return;}
      if(stage==='paused' && e.key==='Escape'){e.preventDefault();neutral();setStage(resumeTo.current);return;}
      if(e.key==='Escape'&&(stage==='drive'||stage==='countdown')){e.preventDefault();pause();return;}
      if(stage==='drive' && e.code==='Space' && (e.target===e.currentTarget || e.target instanceof Element && e.target.closest('[data-steer], [data-item]'))){
        e.preventDefault();if(!e.repeat)fireItem();return;
      }
      const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
      if(!dir||stage!=='drive')return;e.preventDefault();if(!e.repeat)down(dir);
    }} onKeyUp={e=>{if(e.key==='ArrowLeft')keys.current.delete(-1);if(e.key==='ArrowRight')keys.current.delete(1);}}>
    <Circuit track={track} drive={drive} mode={stage==='grid'?'grid':result?'podium':'chase'} running={active} tick={tick}/>
    <div className={css.shade} aria-hidden="true" data-menu={stage==='grid'||result||undefined}/>
    <header className={css.header} inert={stage==='paused'||!!lock}>
      <LocaleLink className={css.back} aria-label={vip.backMap[lang]} href="/games/vip#race"><Arrow/><span><Label text={vip.backMap}/></span></LocaleLink>
      <div className={css.tools}><SoundToggle/><GameFullscreenButton/>
        {active && <button className={css.pause} aria-label={t.pause[lang]} onClick={pause}><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M7 4v16M17 4v16" stroke="currentColor" strokeWidth="5"/></svg></button>}
      </div>
    </header>
    {stage==='grid' && <section className={css.menu} inert={!!lock}>
      <div className={css.series}><i aria-hidden="true"/><Label text={t.title}/></div>
      <h1><Label text={track.def.name}/></h1>
      <p><Label text={t.intro}/></p>
      <div className={css.choices}>
        <label><span><Label text={t.course}/></span><select aria-label={t.course[lang]} value={trackIndex} onChange={e=>setChoice(Number(e.target.value))}>
          {circuits.map((c,i)=><option key={c.name.en} value={i}>{c.name[lang]}</option>)}</select></label>
        <label><span><Label text={t.laps}/></span><select aria-label={t.laps[lang]} value={laps} onChange={e=>setLaps(Number(e.target.value) as LapCount)}>
          {lapChoices.map(n=><option key={n} value={n}>{n} {lang==='th'?'รอบ':n===1?'lap':'laps'}</option>)}</select></label>
      </div>
      <div className={css.courseInfo}><MiniMap track={track} distance={0}/><div><b>{Math.round(track.length*laps)} {lang==='th'?'ม.':'m'}</b>{best>0&&<span>{t.best[lang]} {timeLabel(best/1000)}</span>}</div></div>
      <button className={css.go} onClick={()=>begin(trackIndex)}><Label text={t.start}/><Arrow right/></button>
    </section>}
    {racing && <>
      <div className={css.telemetry}>
        <div className={css.rank}><small>{t.position[lang]}</small><strong>{stats.position}<em>/3</em></strong></div>
        <div className={css.clock}><small data-lap={stats.lap}>{t.lap[lang]} {stats.lap}/{laps}</small><b>{timeLabel(stats.time)}</b><progress value={meter} max="100" aria-label={t.progress[lang]}/></div>
      </div>
      <div className={css.routeMap}><MiniMap track={track} distance={stats.distance}/></div>
      {stage==='countdown' && <div className={css.lights} role="status"><span>{t.ready[lang]}</span><div>{[3,2,1].map(n=><i key={n} data-lit={light<=n}/>)}</div><b>{light||1}</b></div>}
      {stage==='drive' && <div className={css.steering} inert={!!lock}>
        {[-1,1].map(dir=><button key={dir} className={css.steer} data-steer={dir} aria-label={(dir<0?t.left:t.right)[lang]}
          onPointerDown={e=>pointer(e,dir)} onPointerUp={()=>keys.current.delete(dir)} onPointerCancel={()=>{keys.current.delete(dir);pulse.current.left=0;}}
          onLostPointerCapture={()=>keys.current.delete(dir)} onClick={e=>{if(e.detail===0){down(dir);keys.current.delete(dir);}}}>
          <Arrow right={dir>0}/><span>{(dir<0?t.left:t.right)[lang]}</span></button>)}
        <div className={css.instruments}><div className={css.speed}><b>{Math.round(stats.speed*3.6)}</b><small>km/h</small></div>
          <span className={css.cue} data-boost={stats.boost||undefined} role="status">{cue[lang]}</span>
        </div>
        <button className={css.item} data-item={stats.item??'empty'} disabled={!stats.item||!!stats.activeItem} aria-keyshortcuts="Space" title={stats.item?t[stats.item==='rally'?'rallyHelp':'turboHelp'][lang]:undefined} onClick={fireItem}>
          <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path fill="currentColor" d="M14.8 1 4 14h6.4L9 23l11-14h-6.6z"/></svg>
          <span>{stats.item?t.use[lang]+' '+itemText:itemText}</span>
        </button>
      </div>}
    </>}
    {stage==='paused' && <div className={css.veil}><section className={css.pauseCard} role="dialog" aria-modal="true" aria-label={t.paused[lang]}>
      <h2><Label text={t.paused}/></h2><button ref={resumeButton} className={css.go} disabled={!!lock} onClick={()=>{neutral();setStage(resumeTo.current);}}><Label text={t.resume}/><Arrow right/></button>
    </section></div>}
    {result && <section className={css.menu} inert={!!lock}>
      <div className={css.series}><i aria-hidden="true"/><Label text={t.finish}/></div>
      <h2><Label text={{th:'อันดับที่ '+stats.position,en:['First place','Second place','Third place'][stats.position-1]}}/></h2>
      <div className={css.resultTime}><b>{timeLabel(stats.time)}</b><div><Label text={t.time}/><span className={css.split}>{(newBest?t.newBest:t.best)[lang]} {timeLabel(stats.bestLap)}</span></div></div>
      <p className={css.receipt}><ShopCoin/><span>{paid?'+'+courseFor(index).length*laps:stage==='finish'?t.credited[lang]:'…'}</span><span>·</span><span>{t.pads[lang]} {stats.hits}/{track.pads.length*laps}</span></p>
      {stage==='retry'?<button ref={resumeButton} className={css.go} onClick={()=>void settle()}><Label text={t.retry}/></button>:stage==='finish'&&<>
        <div className={css.finishActions}><button ref={resumeButton} className={css.go} onClick={()=>{drive.current=gridStart(laps);setChoice((index+1)%circuits.length);setStage('grid');}}><Label text={t.next}/><Arrow right/></button>
          <button className={css.secondary} onClick={()=>begin(index)}><Label text={t.again}/></button></div>
        {round===0 && <LocaleLink className={css.harbor} href="/games/vip#harbor"><Label text={t.harbor}/></LocaleLink>}
      </>}
    </section>}
    <LearningNotice/>{lock&&<LockScreen reason={lock} onClose={()=>setBlocked(undefined)}/>}
  </main>;
}
