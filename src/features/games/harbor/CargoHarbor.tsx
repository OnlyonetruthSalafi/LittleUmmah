'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ShopCoin } from '@/components/icons/ShopCoin';
import { SoundToggle } from '@/components/sound/SoundToggle';
import { LearningNotice, LockScreen, useBlockedReason, usePlayLimit } from '@/features/learning-stars/components';
import { beginRound, finishRound } from '@/features/learning-stars/store';
import { LocaleLink, useLocale } from '@/i18n/LocaleProvider';
import { useSfx } from '../audio/useSfx';
import { GameFullscreenButton, useGameDisplay } from '../components/GameViewport';
import { updateShop, useShop } from '../smoothie/store';
import { gameStorage } from '../testMode';
import { Label } from '../vip/Labels';
import { vip } from '../vip/content';
import { cellsFor, deliver, draftKey, fits, orientation, portCount, readCargoDraft, routeHint, voyageFor, type Berth } from './model';
import { goods, t } from './text';
import css from './harbor.module.css';

const sounds = {
  place:{file:'/audio/sfx/meet-friends/click.mp3',volume:.55},
  finish:{file:'/audio/sfx/smoothie-coins.mp3',volume:.65},
};
function Mark({ kind }: { kind:'anchor'|'rotate'|'hint'|'arrow'|'snow' }) {
  const paths = {
    anchor:'M12 4a2 2 0 1 0 0 .1ZM12 7v14M7 10h10M3 14q1 6 9 7 8-1 9-7m-18 0 4 1m14-1-4 1',
    rotate:'M19 10a8 8 0 1 0-1 8m1-15v7h-7',
    hint:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Zm1 4h4',
    arrow:'M4 12h16m-7-7 7 7-7 7',
    snow:'M12 2v20m-3-18 3 3 3-3m-6 16 3-3 3 3M3 7l18 10m-17-7 3-1-1-4m14 9-3 1 1 4M3 17 21 7m-15 12 1-4-3-1m14-9-1 4 3 1',
  };
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={paths[kind]} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>;
}
function crateStyle(piece:number): CSSProperties {
  const item=goods[piece];
  const icon=item.icon==='orange' ? '/games/balance-scale/orange.webp' : '/games/vip/garden/'+item.icon+'.webp';
  return {'--tint':item.tint,'--produce':'url('+icon+')'} as CSSProperties;
}
function MiniLoad({ points, piece }: { points:[number,number][]; piece:number }) {
  const xs=points.map(p=>p[0]), min=Math.min(...xs), width=Math.max(...xs)-min+1, height=Math.max(...points.map(p=>p[1]))+1;
  return <span aria-hidden="true" className={css.mini} style={{...crateStyle(piece),width:width+'em',height:height+'em'}}>
    {points.map(([x,y],i)=><i key={i} className={css.crate} data-anchor={i===0 || undefined} style={{left:x-min+'em',top:y+'em'}}/>)}
  </span>;
}

export function CargoHarbor() {
  const lang=useLocale(), {shop}=useShop(), sound=useSfx(sounds), display=useGameDisplay();
  const [stage,setStage]=useState<'dock'|'loading'|'delivered'>('dock');
  const [round,setRound]=useState(0);
  const number=stage==='dock'?shop.voyages:round;
  const voyage=useMemo(()=>voyageFor(number),[number]);
  const [placed,setPlaced]=useState<Berth[]>([]);
  const [selected,setSelected]=useState(0), [turn,setTurn]=useState(0);
  const [cue,setCue]=useState<keyof typeof t>('place');
  const [hover,setHover]=useState<{x:number;y:number}|null>(null);
  const [held,setHeld]=useState<{piece:number;turn:number;left:number;top:number}|null>(null);
  const [guide,setGuide]=useState<Berth|null>(null);
  const [paid,setPaid]=useState(false), [saving,setSaving]=useState(false);
  const paying=useRef(false);
  const [blocked,setBlocked]=useState<'time'|'stars'>();
  const denied=useBlockedReason(blocked), timeUp=usePlayLimit(stage==='loading');
  const lock=timeUp?'time':denied;
  const deck=useRef<HTMLDivElement>(null);
  const manifest=useRef<HTMLElement>(null);
  useEffect(()=>{
    if (stage==='dock') return;
    const target=stage==='delivered'?'[data-start]':'[data-piece][aria-pressed="true"],[data-sail]';
    manifest.current?.querySelector<HTMLButtonElement>(target)?.focus({preventScroll:true});
  },[stage]);
  const drag=useRef<{x:number;y:number;piece:number;turn:number;dx:number;dy:number;aboard:boolean;moved:boolean}|null>(null);
  const skipClick=useRef(false);
  const full=placed.length===voyage.pieces.length;
  const preview=guide ?? (hover?{piece:held?.piece??selected,turn:held?.turn??turn,...hover}:null);
  const shown=stage==='loading' && (!full||held) && preview ? cellsFor(voyage,preview):[];
  const legal=preview && fits(voyage,held?placed.filter(p=>p.piece!==held.piece):placed,preview);
  const active=stage==='loading' && !lock && !saving;
  const occupied=new Map(placed.flatMap(p=>cellsFor(voyage,p).map(([x,y])=>[y*voyage.cols+x,p] as const)));

  function start() {
    if (stage==='loading' || lock || paying.current) return;
    const n=shop.voyages, v=voyageFor(n);
    let cargo:Berth[]=[];
    try { cargo=readCargoDraft(gameStorage().getItem(draftKey),n,v); } catch { /* Storage is optional. */ }
    const reason=beginRound(cargo.length>0);
    if (reason) { setBlocked(reason);return; }
    display.enterOnTouch();
    setRound(n);setPlaced(cargo);setSelected(Math.max(0,v.pieces.findIndex((_,i)=>!cargo.some(p=>p.piece===i))));
    const firstDrop=n===0 && cargo.length===0 ? routeHint(v,[],0) : undefined;
    setTurn(firstDrop?.turn??0);setGuide(firstDrop??null);setHover(null);
    setCue(firstDrop?'ghost':v.chilled && !cargo.some(p=>p.piece===1)?'cold':'place');setStage('loading');
  }
  function storeCargo(next:Berth[]) {
    setPlaced(next);setHover(null);setGuide(null);
    try { gameStorage().setItem(draftKey,JSON.stringify({number,placed:next})); } catch { /* Continue in memory. */ }
  }
  function choose(piece:number) {
    if (!active) return;
    const loaded=placed.find(p=>p.piece===piece);
    if (loaded) storeCargo(placed.filter(p=>p!==loaded));
    setSelected(piece); setTurn(loaded?.turn ?? (piece===selected?turn:0));
    setHover(null);setGuide(null);setCue(voyage.chilled && piece===1?'cold':loaded?'lift':'place');
  }
  function land(berth:Berth, aboard=false) {
    if (!active || (full && !aboard)) return;
    const remaining=aboard?placed.filter(p=>p.piece!==berth.piece):placed;
    if (!fits(voyage,remaining,berth)) {
      const chill=voyage.chilled;
      const covers=chill && cellsFor(voyage,berth).some(([x,y])=>x===chill[0] && y===chill[1]);
      setGuide(null);setCue(chill && (berth.piece===1)!==covers?'cold':'wrong');return;
    }
    const next=[...remaining,berth];
    storeCargo(next);sound('place');
    const nextPiece=voyage.pieces.findIndex((_,i)=>!next.some(p=>p.piece===i));
    if (nextPiece>=0) {setSelected(nextPiece);setTurn(0);}
    setCue(voyage.chilled && nextPiece===1?'cold':'place');
  }
  function hint() {
    if (!active || full) return;
    const target=routeHint(voyage,placed,selected);
    setHover(null);setGuide(target??null);
    if (target) setTurn(target.turn);
    setCue(target?'ghost':'stuck');
  }
  function rotate() {
    if (!active || full) return;
    setGuide(null);setTurn((turn+1)%4);setCue('place');
  }
  function cellAt(event:PointerEvent) {
    const box=deck.current?.getBoundingClientRect();
    if (!box) return null;
    const x=Math.floor((event.clientX-box.left)*voyage.cols/box.width), y=Math.floor((event.clientY-box.top)*voyage.rows/box.height);
    return x>=0 && x<voyage.cols && y>=0 && y<voyage.rows ? {x,y}:null;
  }
  function grab(event:PointerEvent<HTMLButtonElement>,piece:number,source?:Berth,dx=0,dy=0) {
    if (!active || !event.isPrimary || event.button!==0) return;
    skipClick.current=false;
    if (!source && placed.some(p=>p.piece===piece)) return;
    drag.current={x:event.clientX,y:event.clientY,piece,turn:source?.turn??(piece===selected?turn:0),dx,dy,aboard:!!source,moved:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;
    if (!d || !active || !event.isPrimary) return;
    if (!d.moved && Math.hypot(event.clientX-d.x,event.clientY-d.y)<6) return;
    if (!d.moved) { d.moved=true;setGuide(null);if(!d.aboard)choose(d.piece); }
    setHeld({piece:d.piece,turn:d.turn,left:event.clientX,top:event.clientY});
    const p=cellAt(event);
    setHover(p?{x:p.x-d.dx,y:p.y-d.dy}:null);
  }
  function release(event:PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return;
    const d=drag.current;drag.current=null;
    if (!d?.moved) return;
    skipClick.current=true;
    const target=cellAt(event);
    if (target) land({piece:d.piece,turn:d.turn,x:target.x-d.dx,y:target.y-d.dy},d.aboard);
    setHover(null);setHeld(null);
  }
  function cancelDrag(event:PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return;
    drag.current=null;setHover(null);setHeld(null);
  }
  function afterDrag(detail:number) {
    if (!detail || !skipClick.current) return false;
    skipClick.current=false;
    return true;
  }
  async function sail() {
    if (!active || !full || paying.current) return;
    paying.current=true;setSaving(true);
    try {
      const credited=await updateShop(current=>deliver(current,round,placed));
      if (credited) finishRound();
      setPaid(credited);sound('finish');setStage('delivered');
    } catch {setCue('retry');}
    finally {paying.current=false;setSaving(false);}
  }
  const portText={th:'เที่ยวที่ '+(number+1)+' · ท่า '+(number%portCount+1)+'/'+portCount,en:'Voyage '+(number+1)+' · Port '+(number%portCount+1)+'/'+portCount};
  return <main className={css.harbor} data-harbor-stage={stage}>
    <header className={css.header}>
      <LocaleLink className={css.back} href="/games/vip#harbor" aria-label={vip.backMap[lang]}><span aria-hidden="true">‹</span><Label text={vip.backMap}/></LocaleLink>
      <h1><Mark kind="anchor"/><Label text={t.title}/></h1>
      <div className={css.tools}><span className={css.wallet} aria-label={vip.till[lang]+' '+shop.coins}><ShopCoin/>{shop.coins}</span><SoundToggle/><GameFullscreenButton/></div>
    </header>
    <div className={css.game} inert={!!lock}>
      <div className={css.water}>
        <div className={css.port}><span>{portText[lang]}</span><strong><Label text={voyage.port}/></strong></div>
        <div className={css.ship} key={number} data-sailed={stage==='delivered'||undefined} style={{'--rows':voyage.rows,'--cols':voyage.cols} as CSSProperties}>
          <div className={css.deck} ref={deck} role="group" aria-label={t.title[lang]} onPointerLeave={()=>{if(!drag.current?.moved)setHover(null);}}>
            {[...voyage.chart.join('')].map((letter,cell)=>{
              const x=cell%voyage.cols, y=Math.floor(cell/voyage.cols);
              const cargo=occupied.get(cell), fixed=letter==='.';
              const ghost=shown.some(([px,py])=>x===px && y===py);
              const anchor=ghost && preview?.x===x && preview.y===y;
              const cold=voyage.chilled?.[0]===x && voyage.chilled[1]===y;
              const name=(lang==='th'?'แถว '+(y+1)+' ช่อง '+(x+1):'Row '+(y+1)+' column '+(x+1))+(cargo?' · '+goods[cargo.piece].name[lang]:'')+(cold?(lang==='th'?' · ช่องเย็น':' · Cold storage'):'');
              return <button key={cell} type="button" data-cell={cell} disabled={fixed||!active} className={css.cell}
                data-fixed={fixed||undefined} data-ghost={ghost?(legal?'ok':'no'):undefined} aria-label={name}
                onPointerEnter={e=>{if(e.pointerType==='mouse' && !guide && !cargo)setHover({x,y});}}
                onFocus={()=>{if(!guide && !cargo)setHover({x,y});}} onBlur={()=>setHover(null)}
                onPointerDown={e=>{skipClick.current=false;if(cargo)grab(e,cargo.piece,cargo,x-cargo.x,y-cargo.y);}}
                onPointerMove={move} onPointerUp={release} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
                onClick={e=>{if(afterDrag(e.detail))return;if(cargo)choose(cargo.piece);else land({piece:selected,turn,x,y});}}
                onKeyDown={e=>{
                  const offset=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]} as Record<string,number[]>)[e.key];
                  if (!offset) return;
                  e.preventDefault();
                  let nx=x+offset[0],ny=y+offset[1];
                  while (voyage.chart[ny]?.[nx]==='.') {nx+=offset[0];ny+=offset[1];}
                  if (voyage.chart[ny]?.[nx]) deck.current?.querySelector<HTMLButtonElement>('[data-cell="'+(ny*voyage.cols+nx)+'"]')?.focus();
                }}>
                {cargo && <span className={css.crate} data-lifting={held?.piece===cargo.piece||undefined} style={crateStyle(cargo.piece)}/>}
                {fixed && <i className={css.bollard}/>}
                {cold && !cargo && !anchor && <span className={css.snow}><Mark kind="snow"/></span>}
                {anchor && <span className={css.anchor} data-landing><Mark kind="anchor"/></span>}
              </button>;
            })}
          </div>
        </div>
      </div>
      <aside className={css.manifest} ref={manifest}>
        {stage==='loading'?<>
          <div className={css.ticketHead}><h2><Label text={t.cargo}/></h2><b>{placed.length}/{voyage.pieces.length}</b></div>
          <div className={css.bins}>
            {voyage.pieces.map((shape,i)=>{
              const loaded=placed.find(p=>p.piece===i), isSelected=!loaded && selected===i;
              return <button key={i} type="button" data-piece={i} aria-pressed={isSelected} data-loaded={!!loaded||undefined}
                aria-label={goods[i].name[lang]+(loaded?(lang==='th'?' · ยกกลับ':' · Lift off'):'')}
                onClick={e=>{if(!afterDrag(e.detail))choose(i);}}
                onPointerDown={e=>grab(e,i)} onPointerMove={move} onPointerUp={release} onLostPointerCapture={cancelDrag} onPointerCancel={cancelDrag}>
                <MiniLoad points={orientation(shape,loaded?.turn??(isSelected?turn:0))} piece={i}/>
                {voyage.chilled && i===1 && <span className={css.coldTag}><Mark kind="snow"/></span>}
                <span className={css.goodName}>{loaded?'✓ ':''}{goods[i].name[lang]}{lang==='th' && <small lang="en">{goods[i].name.en}</small>}</span>
              </button>;
            })}
          </div>
          <p className={css.cue} role="status"><Label text={t[cue==='retry'?'retry':full?'ready':cue]}/></p>
          {full?<button className={css.primary} data-sail disabled={saving} onClick={()=>void sail()}><Mark kind="anchor"/><Label text={t.sail}/></button>
            :<div className={css.actions}><button data-rotate onClick={rotate}><Mark kind="rotate"/><Label text={t.turn}/></button><button data-hint onClick={hint}><Mark kind="hint"/><Label text={t.help}/></button></div>}
        </>:<div className={css.dispatch}>
          <div className={css.seal}><Mark kind="anchor"/></div>
          <p><Label text={stage==='dock'?t.intro:t.delivered}/></p>
          <h2><Label text={voyage.port}/></h2>
          <div className={css.reward}><ShopCoin/><Label text={stage==='delivered'&&!paid?t.credited:{th:(stage==='delivered'?'+':'ค่าขนส่ง ')+voyage.reward+' เหรียญ',en: voyage.reward+' coins'}}/></div>
          <button className={css.primary} data-start onClick={start}><Label text={stage==='dock'?t.start:t.next}/><Mark kind="arrow"/></button>
        </div>}
      </aside>
      {held && active && <div className={css.lifted} aria-hidden="true" style={{left:held.left,top:held.top}}>
        <MiniLoad piece={held.piece} points={orientation(voyage.pieces[held.piece],held.turn)}/>
      </div>}
    </div>
    <LearningNotice/>{lock && <LockScreen reason={lock} onClose={()=>setBlocked(undefined)}/>}
  </main>;
}
