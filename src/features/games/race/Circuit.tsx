'use client';
import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';
import type { Drive, Track } from './driving';
import type { CameraMode, openRaceView } from './race-view';
import { drawChart } from './chart-view';
import css from './race.module.css';

type View = ReturnType<typeof openRaceView>;
export function Circuit({track, drive, mode, running, tick}:{
  track:Track; drive:RefObject<Drive>; mode:CameraMode; running:boolean; tick:(dt:number)=>void;
}) {
  const host=useRef<HTMLDivElement>(null);
  const frame=useEffectEvent((view:View|null,chart:HTMLCanvasElement,dt:number,dirty:boolean,steady:boolean)=>{
    if(running)tick(dt);
    if(!running && !dirty)return;
    if(view)view.draw(drive.current,mode,steady);
    else drawChart(chart,track,drive.current,mode!=='chase');
  });
  const dirty=useRef(true);
  useEffect(()=>{dirty.current=true;},[mode,running]);
  useEffect(()=>{
    const container=host.current!;
    const chart=document.createElement('canvas'), canvas=document.createElement('canvas');
    container.append(chart,canvas);canvas.hidden=true;container.dataset.renderer='chart';
    let alive=true,view:View|null=null,id=0,last=0;
    dirty.current=true;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const invalidate=()=>{dirty.current=true;};
    function fallback(){
      canvas.hidden=true;chart.hidden=false;container.dataset.renderer='chart';dirty.current=true;
      view?.dispose();view=null;
    }
    const lost=(event:Event)=>{event.preventDefault();fallback();};
    canvas.addEventListener('webglcontextlost',lost);
    void import('./race-view').then(({openRaceView})=>{
      if(!alive)return;
      try{view=openRaceView(canvas,track);canvas.hidden=false;chart.hidden=true;container.dataset.renderer='3d';dirty.current=true;}
      catch{fallback();}
    }).catch(fallback);
    function paint(now:number) {
      if(!document.hidden){
        frame(view,chart,last?Math.min((now-last)/1000,.24):0,dirty.current,motion.matches);
        dirty.current=false;last=now;
      }else last=0;
      id=requestAnimationFrame(paint);
    }
    const resize=new ResizeObserver(invalidate);resize.observe(container);motion.addEventListener('change',invalidate);
    id=requestAnimationFrame(paint);
    return ()=>{alive=false;cancelAnimationFrame(id);resize.disconnect();motion.removeEventListener('change',invalidate);
      canvas.removeEventListener('webglcontextlost',lost);view?.dispose();canvas.remove();chart.remove();};
  },[track]);
  return <div className={css.scene} ref={host} aria-hidden="true"/>;
}
