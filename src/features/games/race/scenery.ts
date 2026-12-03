import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { onTrack, roadHalf, type Track } from './driving';

type Pos=[number,number,number];
const white='#fff3d5', ink='#193642', brass='#efb74d', teal='#147b80', coral='#df573e';
const unitBox=new T.BoxGeometry(1,1,1), rounded=new RoundedBoxGeometry(1,1,1,2,.15);
const pipe=new T.CylinderGeometry(1,1,1,16), cone=new T.ConeGeometry(1,1,12);
const dome=new T.SphereGeometry(1,12,8), rock=new T.IcosahedronGeometry(1,0);
const up=new T.Vector3(0,1,0);

// Hull sections run from tail to nose. Narrowing the top edge leaves a visible shoulder.
function hull(stations: number[][]) {
  const points:number[]=[];
  const ring=([z,w,base,top]:number[])=>[[-w,base,z],[w,base,z],[w*.75,top,z],[-w*.75,top,z]];
  const rings=stations.map(ring);
  const quad=(a:number[],b:number[],c:number[],d:number[])=>points.push(...a,...b,...c,...a,...c,...d);
  rings.slice(1).forEach((r,i)=>{for(let j=0;j<4;j++)quad(rings[i][j],r[j],r[(j+1)%4],rings[i][(j+1)%4]);});
  for(const r of [rings[0],rings[rings.length-1]])quad(r[0],r[1],r[2],r[3]);
  const result=new T.BufferGeometry();result.setAttribute('position',new T.Float32BufferAttribute(points,3));result.computeVertexNormals();return result;
}
const bonnet=hull([[-1.43,.57,.37,.71],[-.65,.74,.35,.86],[.24,.68,.35,.83],[1.1,.53,.36,.68],[1.76,.42,.36,.54]]);
const glass=hull([[-.88,.46,.71,.91],[-.54,.53,.76,1.28],[-.18,.52,.78,1.32],[.56,.47,.76,.85]]);
const boatHull=hull([[-2.65,.65,.02,.55],[-1.45,1.02,-.1,.65],[.75,.94,-.13,.64],[2.9,.04,.21,.79]]);
const sail=new T.BufferGeometry();
sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0, .38,.13,1.35, 0,4.6,0, .38,.13,1.35, 0,.2,2.55, 0,4.6,0],3));
sail.computeVertexNormals();

/** Bake paint into vertices so an entire grandstand or car uses one draw call. */
class Model {
  private parts:T.BufferGeometry[]=[];
  private frame=new T.Matrix4();
  at(x:number,y:number,z:number,yaw=0) {
    this.frame.makeRotationY(yaw).setPosition(x,y,z);
  }
  part(shape:T.BufferGeometry,color:string,p:Pos,scale:Pos,rotation:Pos=[0,0,0]) {
    const geometry=shape.index?shape.toNonIndexed():shape.clone();
    for(const key of Object.keys(geometry.attributes)) if(key!=='position' && key!=='normal')geometry.deleteAttribute(key);
    const local=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...rotation)),new T.Vector3(...scale));
    geometry.applyMatrix4(local.premultiply(this.frame));
    const tint=new T.Color(color), colors=new Float32Array(geometry.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));this.parts.push(geometry);
  }
  box(color:string,p:Pos,size:Pos,rot:Pos=[0,0,0]) {this.part(unitBox,color,p,size,rot);}
  soft(color:string,p:Pos,size:Pos,rot:Pos=[0,0,0]) {this.part(rounded,color,p,size,rot);}
  cyl(color:string,p:Pos,r:number,h:number,rot:Pos=[0,0,0]) {this.part(pipe,color,p,[r,h,r],rot);}
  beam(color:string,a:Pos,b:Pos,width:number) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b),axis=end.clone().sub(start);
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.clone().normalize()));
    const mid=start.add(end).multiplyScalar(.5);
    this.box(color,[mid.x,mid.y,mid.z],[width,axis.length(),width],[e.x,e.y,e.z]);
  }
  bake(shiny=false) {
    const merged=mergeGeometries(this.parts)!;
    this.parts.forEach(g=>g.dispose());this.parts=[];
    return new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:shiny?.38:.83,metalness:shiny?.18:.025,side:T.DoubleSide}));
  }
}
/** Open-wheel electric island racer with a closed canopy and a rear radio aerial. */
export function buildKart(body:string, trim:string) {
  const m=new Model();
  m.soft('#223439',[0,.32,0],[1.62,.24,3.35]);
  for(const x of [-1,1]) for(const z of [-.98,1.03]){
    const rear=z<0, r=rear?.42:.36;
    m.cyl('#222a32',[x*.89,r,z],r,rear?.42:.34,[0,0,Math.PI/2]);
    m.cyl('#414957',[x*1.07,r,z],r*.82,.048,[0,0,Math.PI/2]);
    m.cyl(trim,[x*1.095,r,z],r*.58,.05,[0,0,Math.PI/2]);
    m.cyl('#21313a',[x*1.125,r,z],r*.32,.022,[0,0,Math.PI/2]);
    for(let j=0;j<5;j++){
      const a=j*Math.PI*2/5;
      m.beam('#c7d6cd',[x*1.14,r+.06*Math.cos(a),z+.06*Math.sin(a)],[x*1.14,r+r*.52*Math.cos(a),z+r*.52*Math.sin(a)],.034);
    }
    m.beam('#859498',[x*.61,.38,z-.17],[x*.9,.4,z+.08],.08);
  }
  m.part(bonnet,body,[0,0,0],[1,1,1]);
  m.box(trim,[0,.68,1.07],[.19,.022,1.36],[.19,0,0]);
  m.soft('#253e49',[0,.26,1.62],[1.98,.115,.38],[-.08,0,0]);
  for(const x of [-1,1]){
    m.soft(body,[x*.72,.52,-.02],[.33,.4,1.38]);
    m.box(trim,[x*.884,.61,-.04],[.018,.105,.98]);
    m.soft('#222e36',[x*.69,.51,-.98],[.28,.31,.66]);
    m.soft('#fff3bb',[x*.34,.50,1.76],[.21,.068,.038]);
    m.box(body,[x*.97,.33,1.62],[.065,.20,.49]);
    m.box(trim,[x*.43,.32,1.64],[.69,.025,.10]);
    m.soft('#ff6650',[x*.51,.72,-1.47],[.36,.1,.07]);
    m.beam('#313d46',[x*.46,.65,-1.08],[x*.46,1.10,-1.47],.10);
    m.box(trim,[x*.92,1.14,-1.42],[.065,.27,.5],[.12,0,0]);
  }
  m.part(glass,'#27546a',[0,0,0],[1,1,1]);
  m.box('#57849a',[0,1.094,.18],[.67,.028,.83],[.56,0,0]);
  m.soft(body,[0,1.31,-.36],[.82,.10,.47]);
  m.box(trim,[0,1.369,-.36],[.17,.017,.40]);
  m.soft('#263e48',[0,1.11,-1.44],[1.87,.12,.5],[.09,0,0]);
  m.box(trim,[0,1.175,-1.56],[1.72,.024,.12]);
  m.soft('#2e4249',[0,.42,-1.57],[1.52,.24,.25]);
  for(const x of [-.48,-.24,0,.24,.48])m.box('#6e7c80',[x,.29,-1.62],[.045,.18,.3]);
  m.beam('#39484a',[.48,.84,-.79],[.55,1.57,-.94],.025);
  m.part(dome,trim,[.55,1.57,-.94],[.055,.055,.055]);
  return m.bake(true);
}

function lighthouse(m:Model) {
  m.part(rock,'#b29070',[0,-3.7,0],[6.6,5.5,6.7]);
  m.cyl('#a88d70',[0,.6,0],4.9,1.2);
  m.cyl(white,[0,2,0],2.8,3);
  for(let i=0;i<6;i++)m.cyl(i%2?white:coral,[0,4.7+i*2.8,0],2.48-i*.09,2.82);
  m.cyl(ink,[0,20.5,0],2.85,.55);m.cyl('#e9ad50',[0,22,0],1.85,2.7);
  for(let i=0;i<8;i++){
    const x=Math.sin(i*Math.PI/4),z=Math.cos(i*Math.PI/4);
    m.cyl(ink,[x*1.88,22,z*1.88],.105,2.9);
    m.cyl(ink,[x*2.64,21.02,z*2.64],.06,1.0);
    m.beam(ink,[x*2.64,21.5,z*2.64],[Math.sin((i+1)*Math.PI/4)*2.64,21.5,Math.cos((i+1)*Math.PI/4)*2.64],.12);
  }
  m.part(cone,coral,[0,24.25,0],[2.8,2.2,2.8]);m.cyl(brass,[0,25.7,0],.1,1.1);
  m.soft(ink,[0,2.1,2.75],[1.1,2.9,.22]);
}
function palm(m:Model,height:number) {
  for(let j=0;j<5;j++){
    const f=j/5,n=(j+1)/5,x=.75*f*f;
    m.beam('#99754b',[x,height*f,0],[.75*n*n,height*n,0],.46-j*.035);
    m.cyl('#b69563',[x,height*f+.09,0],.27-j*.019,.15);
  }
  for(let i=0;i<9;i++){
    const a=i*2.39996,len=height*(.44+(i%3)*.07),dx=Math.sin(a),dz=Math.cos(a);
    const color=['#257b65','#389567','#69a65e'][i%3];
    m.part(rock,color,[.75+dx*len*.30,height+.36,dz*len*.30],[.63,.21,len*.46],[-.25,a,0]);
    m.part(rock,color,[.75+dx*len*.83,height+.13,dz*len*.83],[.59,.16,len*.46],[.38,a,0]);
    m.part(rock,color,[.75+dx*len*1.13,height-.42,dz*len*1.13],[.34,.13,len*.32],[.64,a,0]);
  }
}
function marquee(m:Model,color:string) {
  for(const x of [-3,3])for(const z of [-1.7,1.7])m.box('#977653',[x,-2.2,z],[.65,5,.65]);
  m.box('#d6b884',[0,.32,0],[8,.64,5]);
  for(const x of [-3.6,3.6])for(const z of [-2.1,2.1])m.cyl(white,[x,2.8,z],.13,5);
  for(let i=0;i<8;i++){
    const x=i-3.5;
    for(const side of [-1,1])m.box(i%2?white:color,[x,5.1,side*1.35],[1.01,.18,3.0],[side*.35,0,0]);
  }
  m.box(color,[0,4.45,2.72],[8.2,.45,.17]);
  for(let j=0;j<3;j++){
    m.box('#b58458',[0,.75+j*.34,1.25-j*1.2],[7.1,.22,.65]);
    for(const x of [-2.3,2.3])m.box(ink,[x,.5+j*.16,1.25-j*1.2],[.2,.58+j*.32,.45]);
  }
}
function dinghy(m:Model,color:string){
  m.part(boatHull,color,[0,0,0],[1,1,1]);m.soft('#f4dab2',[0,.57,-.13],[1.4,.12,3.7]);
  m.cyl(ink,[0,2.98,.1],.061,4.8);m.part(sail,white,[0,.97,.06],[1,1,-1]);
  m.part(sail,color,[0,1.05,.18],[.72,.69,.80]);m.beam(brass,[0,1.04,.1],[0,1.14,-2.46],.09);
}
export function buildCircuit(track:Track) {
  const m=new Model(), terrain=new Model();
  const windRotors:T.Mesh[]=[];
  const path=(d:number,s:number)=>onTrack(track,d,s);
  function local(d:number,s=0,dy=0) {
    const p=path(d,s);m.at(p.x,p.y+dy,p.z,Math.atan2(p.dx,p.dz));
  }
  const panels=256;
  const positions:number[]=[], colors:number[]=[];
  function strip(a:Pos,b:Pos,c:Pos,d:Pos,color:string) {
    const tint=new T.Color(color);
    for(const p of [a,b,c,c,b,d]){positions.push(...p);colors.push(tint.r,tint.g,tint.b);}
  }
  function vertex(i:number,side:number,h:number):Pos {
    const p=path(track.length*i/panels,side);return [p.x,p.y+h,p.z];
  }
  for(let i=0;i<panels;i++){
    const bridge=i>=91 && i<122;
    const band=(lo:number,hi:number,h:number,c:string)=>strip(vertex(i,lo,h),vertex(i,hi,h),vertex(i+1,lo,h),vertex(i+1,hi,h),c);
    band(-roadHalf,roadHalf,0,i%32<2?'#536169':'#54646c');
    for(const s of [-1,1]){
      const wheel=s*1.03+.38*Math.sin(i*Math.PI/32);
      band(wheel-.16,wheel+.16,.008,'#506068');
    }
    for(const s of [-1,1]){
      band(s*4.43,s*4.57,.028,white);band(s*4.62,s*5.16,.04,i%4<2?white:track.def.accent);
      band(s*5.16,s*(bridge?5.95:8.0),-.025,bridge?'#b19e81':'#c8ad7a');
      if(!bridge){
        const edge=(j:number)=>s*(13+3*Math.sin(j*2*Math.PI/panels*7)+2*Math.cos(j*2*Math.PI/panels*11));
        strip(vertex(i,s*8,-.04),vertex(i,edge(i),-.38),vertex(i+1,s*8,-.04),vertex(i+1,edge(i+1),-.38),track.def.turf);
        strip(vertex(i,edge(i),-.38),vertex(i,edge(i)+s*.8,-2),vertex(i+1,edge(i+1),-.38),vertex(i+1,edge(i+1)+s*.8,-2),'#e0ba84');
        strip(vertex(i,edge(i)+s*.8,-2),vertex(i,edge(i)+s*1.7,-11),vertex(i+1,edge(i+1)+s*.8,-2),vertex(i+1,edge(i+1)+s*1.7,-11),i%9<4?'#ab8062':'#ba9270');
      }
    }
    if(i%8<3)band(-.075,.075,.035,'#dedac3');
    if(bridge && i%3===0){
      for(const s of [-1,1]){
        local(track.length*i/panels,s*5.66);m.cyl('#305865',[0,.62,0],.12,1.36);
        const a=path(track.length*i/panels,s*5.66),b=path(track.length*(i+3)/panels,s*5.66);m.at(0,0,0);
        m.beam(white,[a.x,a.y+1.14,a.z],[b.x,b.y+1.14,b.z],.16);
        if(i%9===0){local(track.length*i/panels,s*5.45);m.box('#dfbf8e',[0,-5,0],[1.2,10,1.8]);}
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const roadMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95});
  // World-anchored aggregate, filtered out past the point where an individual grain fits a pixel.
  roadMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 groundCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundCoord=position.xz;');
    shader.fragmentShader='varying vec2 groundCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 grainCell=groundCoord*17.;
      float grain=fract(52.9829189*fract(dot(floor(grainCell),vec2(.06711056,.00583715))))-.5;
      float detail=1.-smoothstep(.5,1.8,max(fwidth(grainCell).x,fwidth(grainCell).y));
      diffuseColor.rgb*=1.+grain*.12*detail;`);
  };
  const surface=new T.Mesh(geo,roadMaterial);
  // The gridded starting gantry, light housings and alternating grid boxes.
  local(1);
  for(const side of [-1,1]){
    for(const z of [-.45,.45])m.box(ink,[side*5.58,2.9,z],[.22,5.8,.22]);
    for(let j=0;j<5;j++)m.beam(brass,[side*5.58,j+.4,-.45],[side*5.58,j+1.4,.45],.12);
  }
  m.soft(ink,[0,5.75,0],[11.8,1.05,1.28]);
  for(let i=0;i<22;i++)for(let j=0;j<2;j++)m.box((i+j)%2?ink:white,[(i-10.5)*.49,5.53+j*.4,-.65],[.49,.4,.03]);
  for(let i=0;i<3;i++)m.cyl('#83e5a1',[(i-1)*.73,4.91,-.47],.19,.13,[Math.PI/2,0,0]);
  for(let i=0;i<16;i++)for(let j=0;j<2;j++)m.box((i+j)%2?'#2c3d47':white,[(i-7.5)*.54,.055,j*.54],[.54,.04,.55]);
  for(const [i,p] of track.pads.entries()){
    local(p.distance,p.side,.06);m.box('#115d65',[0,0,0],[2.65,.075,4.4]);
    for(const x of [-1.23,1.23])m.box(brass,[x,.052,0],[.12,.04,4.25]);
    for(const z of [-1.45,-.12,1.15])for(const s of [-1,1])
      m.box('#ffe47e',[s*.48,.084,z],[1.16,.035,.24],[0,s*.52,0]);
    local(p.distance,6.8);m.cyl(ink,[0,1.16,0],.09,2.35);
    m.box(track.def.accent,[0,2.22,0],[.94,.7,.15]);
    for(let j=0;j<=i%3;j++)m.box(white,[(j-i%3/2)*.2,2.22,-.084],[.1,.42,.025]);
  }
  if(track.index===0){
    local(track.length*.135,-11,-.45);lighthouse(m);
  }else if(track.index===1){
    // An elevated signal station marks the climb to the viaduct.
    local(track.length*.16,-10,-.35);
    for(const x of [-2.4,2.4])for(const z of [-2.4,2.4]){
      m.box('#316d83',[x,4.6,z],[.68,16,.68]);
      m.beam(white,[x,1.2,z],[x,7.6,-z],.25);
    }
    m.box(white,[0,8.45,0],[6.6,.7,6.6]);
    m.soft('#356c83',[0,10.2,0],[5.7,3.15,5.7]);
    for(const s of [-1,1])for(const x of [-1.75,0,1.75]){
      m.box('#b2e9e9',[x,10.5,s*2.87],[1.48,1.4,.05]);
      m.box('#8dc9cc',[s*2.87,10.5,x],[.05,1.4,1.48]);
    }
    m.soft(teal,[0,11.98,0],[6.6,.42,6.6]);m.cyl(ink,[0,14.4,0],.12,4.9);
    m.box(brass,[.81,16.25,0],[1.62,.65,.08]);
  }else if(track.index===2){
    // A sandstone arch frames the racing line through the high pass.
    local(track.length*.19);
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const inset=j>2?(j-2)*.82:0;
      m.part(rock,j%2?'#c08b64':'#d8a575',[s*(7.6-inset),j*1.8-.8,0],[2.7+j*.12,2.58,3.1],[.06,s*j*.27,0]);
    }
    for(const s of [-1,1])m.part(rock,'#dba976',[s*2.65,8.3,.12],[3.95,1.68,2.65],[0,s*.25,s*.13]);
  }else if(track.index===3){
    for(const [i,f] of [.105,.21,.64].entries()){
      local(track.length*f,-10,-.4);
      m.cyl('#ccbb91',[0,.3,0],2.9,1);
      m.cyl(white,[0,4.4,0],1.85,8.0);
      m.part(cone,teal,[0,9.1,0],[2.27,2.2,2.27]);
      m.box(ink,[0,1.3,1.82],[.83,2.3,.12]);
      const blades=new Model();
      for(let blade=0;blade<4;blade++){
        const a=blade*Math.PI/2+.38+i*.45;
        const dx=Math.sin(a),dy=Math.cos(a);
        blades.beam(brass,[0,0,0],[dx*4.25,dy*4.25,0],.12);
        blades.box(white,[dx*2.8,dy*2.8,.02],[.77,2.6,.11],[0,0,-a]);
      }
      m.part(dome,coral,[0,7.9,2.22],[.4,.4,.33]);
      const rotor=blades.bake(), base=path(track.length*f,-10);
      rotor.position.set(base.x+base.dx*2.05,base.y+7.5,base.z+base.dz*2.05);
      rotor.rotation.order='YXZ';rotor.rotation.y=Math.atan2(base.dx,base.dz);
      windRotors.push(rotor);
    }
  }else{
    local(track.length*.17,-10,-.4);
    m.cyl('#998d93',[0,.6,0],5.1,1.8);m.cyl(white,[0,3.5,0],4.3,5.2);
    m.part(dome,'#6979a4',[0,6,0],[4.55,3.9,4.55]);
    m.cyl(brass,[0,6.05,0],4.62,.4);
    m.beam(ink,[0,7.5,0],[1.4,11.5,3.6],1.4);
    m.beam('#8ccace',[1.4,11.5,3.6],[1.50,11.8,3.87],1.55);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      m.box(teal,[4.25*Math.sin(a),3.9,4.25*Math.cos(a)],[1.08,1.5,.12],[0,a,0]);
    }
  }
  for(let i=0;i<42;i++){
    const f=(i+.43)/42;if(f>.34 && f<.5 || f<.075 || f>.94)continue;
    const side=i%2?-1:1;local(f*track.length,side*(8.4+(i%3)*.8),-.32);
    if(track.index===2 && i%3!==0)m.part(rock,i%2?'#bf8a61':'#dfad79',[0,1.2,0],[2+i%3,2+i%4,2.2],[0,i,0]);
    else palm(m,4.8+i%4);
  }
  for(let i=0;i<3;i++){local(track.length*(.968+i*.021),-10.1,-.3);marquee(m,i%2?coral:teal);}
  // The service garages sit behind the grid. Shutters, fascia and lamps read from the cockpit.
  for(let i=0;i<3;i++){
    local(track.length*(.934+i*.019),9.6,-.2);
    m.box('#d4bc93',[0,-2.1,0],[5.4,4.5,5.9]);m.box('#e8ddbf',[0,1.66,0],[4.7,3.3,5.35]);
    m.box(i%2?teal:track.def.accent,[0,3.5,0],[5.25,.36,5.72]);
    m.box('#345662',[2.38,1.45,0],[.07,2.5,3.95]);
    for(let row=0;row<6;row++)m.box('#64818a',[2.43,.51+row*.36,0],[.06,.055,3.86]);
    for(const z of [-1.9,1.9])m.box('#ffe2a0',[2.45,2.96,z],[.15,.19,.66]);
  }
  for(const d of [track.length*.22,track.length*.68]){
    local(d,-8.6,-.3);m.cyl(ink,[0,3.8,0],.1,7.6);
    for(let i=0;i<3;i++)m.box(i%2?white:track.def.accent,[1.18,7.2-i*.38,0],[2.36,.38,.06]);
  }
  // Twin bridge pylons and fan cables trace the crossing from a distance.
  for(const f of [.38,.446]){
    local(f*track.length);
    for(const s of [-1,1]){
      m.box(white,[s*5.8,5.5,0],[.7,11,.86]);
      m.box(teal,[s*5.8,10.4,0],[.76,.9,.91]);
      for(const dz of [-6.8,-3.8,3.8,6.8])m.beam('#e1cf96',[s*5.8,9.8,0],[s*5.8,1,dz],.09);
    }
    m.beam(white,[-5.8,10.6,0],[5.8,10.6,0],.5);
  }
  // Separate offshore stacks, wooded peaks, surf shelves and sailing buoys.
  for(const [i,f] of [.10,.31,.54,.79].entries()){
    const p=path(track.length*f,-23-i*2);
    terrain.at(p.x,-3.17,p.z,i*.9+.6);dinghy(terrain,i%2?teal:coral);
  }
  for(let i=0;i<38;i++){
    const a=i*2.39996,near=i<8,rad=near?25+i%3*3:111+i%6*12;
    const x=Math.cos(a)*rad,z=Math.sin(a)*rad,s=near?4+i%4:9+i%9;
    terrain.at(x,-2.7,z,i*.8);
    terrain.part(rock,'#82d9c8',[0,-.85,0],[s*1.45,1.0,s*1.21]);
    terrain.part(rock,i%2?'#d5b189':'#b18d76',[0,-.2,0],[s*1.23,s*.86,s]);
    terrain.part(rock,i%3?'#78a383':'#649796',[0,s*.41,0],[s*1.02,s*.78,s*.83]);
    if(!near){
      terrain.part(rock,'#749f87',[s*.55,s*.32,-s*.08],[s*.79,s*(.53+i%5*.11),s*.74],[0,.31,.13]);
      terrain.part(rock,'#91b28c',[-s*.51,s*.38,s*.08],[s*.57,s*.47,s*.62],[.07,.61,0]);
    }
    if(i%4===0){terrain.at(x,-2,z+s*1.9);terrain.cyl(coral,[0,.6,0],.45,1.3);terrain.cyl(white,[0,.72,0],.47,.28);}
  }
  const group=new T.Group();
  const buildings=m.bake(), islands=terrain.bake();
  buildings.castShadow=true;islands.castShadow=true;
  for(const mesh of [surface,buildings,islands]){mesh.receiveShadow=true;group.add(mesh);}
  for(const rotor of windRotors)group.add(rotor);
  return {group,windRotors};
}
