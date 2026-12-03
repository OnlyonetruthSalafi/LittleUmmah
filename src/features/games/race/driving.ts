import type { Text } from '@/i18n/config';
import { courseFor, type LapCount } from './course.ts';

type Knot = readonly [x:number, height:number, z:number];
export const circuits: {name:Text; knots:Knot[]; sky:string; turf:string; accent:string}[] = [
  { name:{th:'โค้งประภาคาร',en:'Lighthouse Circuit'}, sky:'#82c9ee', turf:'#8abf77', accent:'#ec6548',
    knots:[[0,3,-48],[38,3,-48],[66,4,-28],[73,5,7],[46,6,37],[16,5,32],[-7,3,49],[-43,3,49],[-68,4,21],[-55,4,-10],[-39,3,-39]] },
  { name:{th:'สะพานฟ้าคราม',en:'Azure Viaduct'}, sky:'#9bc6f0', turf:'#67ae8a', accent:'#167f9a',
    knots:[[0,5,-54],[45,6,-50],[66,8,-26],[40,9,-2],[61,10,28],[39,8,54],[3,5,46],[-26,4,58],[-58,4,40],[-66,5,3],[-42,7,-19],[-34,5,-46]] },
  { name:{th:'เนินหินสีทอง',en:'Amber Ridge'}, sky:'#f5c694', turf:'#b4ad6e', accent:'#cc6543',
    knots:[[0,4,-53],[36,6,-52],[58,9,-32],[38,12,-10],[66,9,18],[57,6,46],[21,5,55],[-8,4,37],[-39,6,54],[-65,7,30],[-47,9,4],[-68,7,-21],[-41,5,-45]] },
  { name:{th:'อ่าวกังหันลม',en:'Windmill Bay'}, sky:'#80d4df', turf:'#86bb79', accent:'#157f8a',
    knots:[[0,3,-48],[42,3,-43],[69,5,-16],[51,7,6],[29,7,15],[49,4,39],[20,3,52],[-19,3,44],[-57,4,49],[-69,5,17],[-40,4,-6],[-54,3,-32]] },
  { name:{th:'ช่องเขาดูดาว',en:'Observatory Pass'}, sky:'#b4aaeb', turf:'#97a396', accent:'#78589c',
    knots:[[0,5,-49],[31,8,-43],[53,13,-23],[39,15,-2],[68,11,26],[45,8,45],[8,5,50],[-12,7,27],[-32,10,47],[-60,13,30],[-51,11,3],[-67,8,-18],[-39,5,-40]] },
];
export type PathPoint = { x:number; y:number; z:number; dx:number; dz:number };
export type Track = ReturnType<typeof makeTrack>;
export const roadHalf=4.6;
const clamp=(n:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,n));
function cubic(a:number,b:number,c:number,d:number,t:number) {
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)));
}
export function makeTrack(round:number) {
  const index=round%circuits.length, def=circuits[index], knots=def.knots;
  const samples:{x:number;y:number;z:number;distance:number}[]=[];
  let length=0;
  for (let step=0;step<=knots.length*32;step++) {
    const i=Math.floor(step/32), t=step%32/32;
    const knot=(offset:number)=>knots[(i+offset+knots.length)%knots.length];
    const coord=(axis:0|1|2)=>cubic(knot(-1)[axis],knot(0)[axis],knot(1)[axis],knot(2)[axis],t);
    const x=coord(0),y=coord(1),z=coord(2),previous=samples.at(-1);
    if(previous) length+=Math.hypot(x-previous.x,y-previous.y,z-previous.z);
    samples.push({x,y,z,distance:length});
  }
  const pads=courseFor(round).map((lane,i,gates)=>({distance:length*(i+.68)/(gates.length+.08), side:({left:-2.65,middle:0,right:2.65})[lane]}));
  const pickups=[.08,.55,.82].map(fraction=>fraction*length);
  return {index,def,samples,length,pads,pickups};
}
export function onTrack(track:Track,distance:number,side=0):PathPoint {
  const d=((distance%track.length)+track.length)%track.length, points=track.samples;
  let lo=0,hi=points.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(points[mid].distance<=d)lo=mid;else hi=mid;}
  const a=points[lo],b=points[hi],f=(d-a.distance)/(b.distance-a.distance);
  const before=points[(lo-1+points.length-1)%(points.length-1)], after=points[(hi+1)%(points.length-1)];
  const tx=(b.x-before.x)*(1-f)+(after.x-a.x)*f, tz=(b.z-before.z)*(1-f)+(after.z-a.z)*f;
  const across=Math.hypot(tx,tz),dx=tx/across,dz=tz/across;
  return {x:a.x+(b.x-a.x)*f-dz*side,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f+dx*side,dx,dz};
}
export type Item = 'turbo'|'rally';
export const batteryLanes=[-2.9,0,2.9];
export function gridStart(laps:LapCount=1) {
  return {distance:0,side:0,lateral:0,speed:0,time:0,boost:0,pads:0,hits:0,finish:false,rivalLanes:[rivalSide(0,0),rivalSide(0,1)],
    laps,lap:1,lapStart:0,bestLap:0,pickups:0,item:null as Item|null,activeItem:null as Item|null,itemTime:0};
}
export type Drive=ReturnType<typeof gridStart>;
export function activateItem(s:Drive){
  if(!s.item || s.itemTime>0 || s.finish)return false;
  s.activeItem=s.item;
  s.itemTime=s.item==='rally'?4.5:2.8;
  s.item=null;
  return true;
}
export function rivalDistance(time:number,index:number) {
  const top=index===0?12.75:11.7;
  return (index===0?9:4.5)+top*(time-.95*(1-Math.exp(-time/.95)))+.7*Math.sin(time*.46+index);
}
export function rivalSide(time:number,index:number) {return (index===0?-1.8:1.8)+.65*Math.sin(time*.38+index);}
export function placing(s:Drive) {return 1+Number(rivalDistance(s.time,0)>s.distance)+Number(rivalDistance(s.time,1)>s.distance);}
/** Fixed substeps make steering and checkpoint crossing independent of display refresh rate. */
export function advance(track:Track,s:Drive,input:number,seconds:number) {
  for(let left=Math.min(seconds,.24);left>1e-7 && !s.finish;){
    const dt=Math.min(left,1/60);left-=dt;
    const next=onTrack(track,s.distance+3), here=onTrack(track,s.distance);
    const bend=(next.dx*here.dz-next.dz*here.dx)/3;
    s.lateral+=(input*7.2-s.lateral)*Math.min(1,dt*10);
    s.side=clamp(s.side+(s.lateral+bend*s.speed*.75)*dt,-5.15,5.15);
    // Rivals leave room as a child draws alongside, then ease back onto their racing line.
    for(let i=0;i<2;i++){
      const gap=Math.abs(rivalDistance(s.time,i)-s.distance);
      const line=rivalSide(s.time,i);
      const passing=gap<9 && Math.abs(line-s.side)<2.35;
      const side=s.rivalLanes[i]>=s.side?1:-1;
      let target=passing?clamp(s.side+side*2.65,-3.7,3.7):line;
      if(passing && Math.abs(target-s.side)<2.2)target=clamp(s.side-side*2.65,-3.7,3.7);
      s.rivalLanes[i]+=clamp(target-s.rivalLanes[i],-5.8*dt,5.8*dt);
    }
    if(s.activeItem==='rally' && !input)s.side*=Math.exp(-dt*1.5);
    const top=s.activeItem==='rally'?23:Math.abs(s.side)>4.15?7:s.activeItem==='turbo'?20:s.boost>0?18:12.55;
    s.speed+=(top-s.speed)*Math.min(1,dt*(top>s.speed?1.05:2.8));
    const step=s.speed*dt;
    const end=track.length*s.laps,previous=s.distance,previousTime=s.time;
    s.distance=Math.min(end,s.distance+step);
    s.time+=(s.distance-previous)/s.speed;
    s.boost=Math.max(0,s.boost-dt);
    s.itemTime=Math.max(0,s.itemTime-dt);
    if(s.itemTime===0)s.activeItem=null;
    const offset=(s.lap-1)*track.length;
    const pad=track.pads[s.pads%track.pads.length];
    if(s.pads<s.lap*track.pads.length && s.distance>=offset+pad.distance){
      s.pads++;
      if(Math.abs(s.side-pad.side)<1.5){s.hits++;s.boost=2.7;}
    }
    const station=track.pickups[s.pickups%track.pickups.length];
    if(s.pickups<s.lap*track.pickups.length && s.distance>=offset+station){
      s.pickups++;
      if(!s.item && batteryLanes.some(side=>Math.abs(side-s.side)<1.65)){
        const gap=rivalDistance(s.time,0)-s.distance;
        s.item=placing(s)===3 || gap>8?'rally':'turbo';
      }
    }
    if(s.distance>=s.lap*track.length){
      const crossing=previousTime+(s.lap*track.length-previous)/s.speed;
      const split=crossing-s.lapStart;
      s.bestLap=s.bestLap?Math.min(s.bestLap,split):split;
      s.lapStart=crossing;
      if(s.lap===s.laps)s.finish=true;
      else s.lap++;
    }
  }
}
export function timeLabel(seconds:number) {
  const tenths=Math.floor(seconds*10);
  return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+(tenths%10);
}
