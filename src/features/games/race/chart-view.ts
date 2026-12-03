import { batteryLanes, onTrack, rivalDistance, type Drive, type Track } from './driving';
const routes=new WeakMap<Track,Path2D>();

/** An overhead chart uses the same road, opponents and contact points on devices without WebGL. */
export function drawChart(canvas:HTMLCanvasElement,track:Track,s:Drive,preview:boolean) {
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#84cdc9';ctx.fillRect(0,0,w,h);
  const p=onTrack(track,s.distance),angle=Math.atan2(p.dx,p.dz);
  const scale=Math.min(w/30,h/37);
  ctx.translate(w*(preview&&w>h?.73:.5),h*(preview&&w<h?.31:.72));ctx.scale(scale,scale);ctx.rotate(angle);ctx.scale(-1,-1);ctx.translate(-p.x,-p.z);
  let route=routes.get(track);
  if(!route){
    const outline=new Path2D();
    track.samples.forEach((q,i)=>i?outline.lineTo(q.x,q.z):outline.moveTo(q.x,q.z));outline.closePath();
    routes.set(track,outline);route=outline;
  }
  ctx.lineJoin='round';ctx.fillStyle=track.def.turf;ctx.fill(route);
  for(const [width,color] of [[19,'#ecd19a'],[16,track.def.turf],[10.6,track.def.accent],[9.3,'#455e69']] as const){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(route);
  }
  ctx.setLineDash([2,4]);ctx.strokeStyle='#d7e0d4';ctx.lineWidth=.13;ctx.stroke(route);ctx.setLineDash([]);
  const object=(d:number,lane:number,draw:()=>void)=>{
    const q=onTrack(track,d,lane);ctx.save();ctx.translate(q.x,q.z);ctx.rotate(-Math.atan2(q.dx,q.dz));draw();ctx.restore();
  }
  for(const pad of track.pads)object(pad.distance,pad.side,()=>{
    ctx.fillStyle='#1d7777';ctx.fillRect(-1.4,-2,2.8,4);
    for(const z of [-1.3,.1,1.4]){ctx.strokeStyle='#ffdc70';ctx.lineWidth=.32;ctx.beginPath();ctx.moveTo(-1,z-.4);ctx.lineTo(0,z+.2);ctx.lineTo(1,z-.4);ctx.stroke();}
  });
  object(0,0,()=>{for(let i=0;i<14;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i+j)%2?'#17343b':'#fff6d7';ctx.fillRect((i-7)*.65,j*.65,.65,.65);}});
  track.pickups.forEach((d,i)=>{
    if(s.pickups>(s.lap-1)*track.pickups.length+i)return;
    for(const lane of batteryLanes)object(d,lane,()=>{
      ctx.fillStyle='#138895';ctx.fillRect(-.62,-.75,1.24,1.5);
      ctx.fillStyle='#ffe38a';ctx.fillRect(-.62,.52,1.24,.22);
      ctx.beginPath();ctx.moveTo(.22,.45);ctx.lineTo(-.34,-.03);ctx.lineTo(-.06,-.04);ctx.lineTo(-.22,-.48);ctx.lineTo(.32,.05);ctx.lineTo(.09,.06);ctx.fill();
    });
  });
  for(const i of [2,1,0])object(i?rivalDistance(s.time,i-1):s.distance,i?s.rivalLanes[i-1]:s.side,()=>{
    ctx.fillStyle='#29363a';for(const x of [-1.03,.66])for(const z of [-1.17,.64])ctx.fillRect(x,z,.41,.74);
    ctx.fillStyle=['#168d98','#ce5743','#e2ae32'][i];ctx.beginPath();ctx.roundRect(-.76,-1.65,1.52,3.25,.27);ctx.fill();
    ctx.fillStyle='#ffdf94';ctx.fillRect(-.13,.36,.26,1.16);ctx.fillStyle='#243f4f';ctx.fillRect(-.56,-.55,1.12,.89);ctx.fillRect(-.95,-1.6,1.9,.28);
  });
}
