import * as T from 'three';
import { buildCircuit, buildKart } from './scenery';
import { batteryLanes, onTrack, rivalDistance, type Drive, type Track } from './driving';

export type CameraMode='grid'|'chase'|'podium';
export function openRaceView(canvas:HTMLCanvasElement,track:Track) {
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context});
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio||1));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(53,1,.12,390);
  scene.fog=new T.FogExp2(track.index===2?'#fadabe':'#b8dbdf',.006);
  const skyCanvas=document.createElement('canvas');skyCanvas.width=16;skyCanvas.height=512;
  const sky=skyCanvas.getContext('2d')!,gradient=sky.createLinearGradient(0,0,0,512);
  gradient.addColorStop(0,track.def.sky);gradient.addColorStop(.58,track.index===2?'#ffe8c5':'#d8eff2');gradient.addColorStop(1,'#ecf3d7');
  sky.fillStyle=gradient;sky.fillRect(0,0,16,512);
  const skyTexture=new T.CanvasTexture(skyCanvas);skyTexture.colorSpace=T.SRGBColorSpace;scene.background=skyTexture;
  scene.add(new T.HemisphereLight('#ecf6ff','#96b6ae',1.65));
  const light=new T.DirectionalLight('#fff0ce',2.15);light.position.set(-62,100,-57);scene.add(light);
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-96,right:96,top:85,bottom:-85,near:12,far:260});
  light.shadow.camera.updateProjectionMatrix();light.shadow.mapSize.set(2048,2048);
  light.shadow.normalBias=.08;light.shadow.bias=-.00015;
  const {group,windRotors}=buildCircuit(track);scene.add(group);
  const sea=new T.Mesh(new T.PlaneGeometry(720,720),new T.ShaderMaterial({
    uniforms:{sky:{value:new T.Color(track.index===2?'#e1c6a2':'#bddfe4')}},
    vertexShader:'varying vec3 p; void main(){vec4 wp=modelMatrix*vec4(position,1.);p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader:`uniform vec3 sky;varying vec3 p;void main(){
      float shoal=.5+.5*sin(p.x*.092+sin(p.z*.075)*1.8)*cos(p.z*.11);
      vec3 col=mix(vec3(.025,.41,.43),vec3(.14,.72,.61),shoal*.85);
      float wave=sin(p.x*2.7+p.z*.34+sin(p.z*.78)*2.);
      float fleck=smoothstep(.93,1.,wave)*smoothstep(.35,.91,sin(p.z*1.5+p.x*.63))* .32;
      float dist=distance(cameraPosition,p);col=mix(col+fleck,sky,1.-exp(-dist*.006));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  }));sea.rotation.x=-Math.PI/2;sea.position.y=-3.35;scene.add(sea);
  const cloudGeometry=new T.SphereGeometry(1,12,8);
  const clouds=new T.InstancedMesh(cloudGeometry,new T.MeshLambertMaterial({color:'#fff8ec'}),42);
  const matrix=new T.Matrix4();
  for(let i=0;i<42;i++){
    const a=Math.floor(i/3)*2.39996,offset=i%3-1,rad=140+(i%4)*7;
    matrix.makeScale(10-Math.abs(offset)*2,3.4-Math.abs(offset),6.5).setPosition(Math.sin(a)*rad+offset*7,31+9*Math.cos(a)+Math.cos(offset*2)*1.1,Math.cos(a)*rad);
    clouds.setMatrixAt(i,matrix);
  }
  scene.add(clouds);
  const cars=[buildKart('#138e9b','#ffe19b'),buildKart('#c64c35','#fff0cd'),buildKart('#e1ad31','#263f59')];
  const shadowTex=document.createElement('canvas');shadowTex.width=shadowTex.height=64;
  const sctx=shadowTex.getContext('2d')!,shade=sctx.createRadialGradient(32,32,4,32,32,32);
  shade.addColorStop(0,'rgba(11,25,31,.77)');shade.addColorStop(.62,'rgba(11,25,31,.48)');shade.addColorStop(1,'rgba(11,25,31,0)');sctx.fillStyle=shade;sctx.fillRect(0,0,64,64);
  const shadowMap=new T.CanvasTexture(shadowTex);
  const shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const carGroups=cars.map(car=>{
    const g=new T.Group(),shadow=new T.Mesh(new T.PlaneGeometry(3.4,5.1),shadowMat);
    shadow.rotation.x=-Math.PI/2;shadow.position.set(.14,.043,-.08);car.receiveShadow=true;g.add(shadow,car);scene.add(g);return g;
  });
  const streaks=new T.Group();
  for(const side of [-1,1]){
    const wake=new T.Mesh(new T.ConeGeometry(.16,1.55,8),new T.MeshBasicMaterial({color:'#ffcf66',transparent:true,opacity:.82,depthWrite:false}));
    wake.rotation.x=-Math.PI/2;wake.position.set(side*.53,.42,-2.26);streaks.add(wake);
  }
  carGroups[0].add(streaks);
  const cell=new T.CylinderGeometry(.48,.48,.95,8), cap=new T.CylinderGeometry(.51,.51,.13,8);
  const blue=new T.MeshStandardMaterial({color:'#15b8c4',emissive:'#086772',metalness:.3,roughness:.35});
  const gold=new T.MeshStandardMaterial({color:'#ffda70',emissive:'#895c19'});
  const boltShape=new T.Shape();
  boltShape.moveTo(.02,.4);boltShape.lineTo(-.26,-.04);boltShape.lineTo(-.03,-.04);
  boltShape.lineTo(-.10,-.38);boltShape.lineTo(.27,.09);boltShape.lineTo(.05,.09);boltShape.closePath();
  const bolt=new T.ShapeGeometry(boltShape),paint=new T.MeshBasicMaterial({color:'#fff1a9',side:T.DoubleSide});
  const stations=track.pickups.map(distance=>{
    const station=new T.Group();
    for(const side of batteryLanes){
      const pos=onTrack(track,distance,side),battery=new T.Group();
      battery.add(new T.Mesh(cell,blue));
      for(const h of [-.48,.48]){const lid=new T.Mesh(cap,gold);lid.position.y=h;battery.add(lid);}
      const mark=new T.Mesh(bolt,paint);mark.position.z=-.49;battery.add(mark);
      battery.position.set(pos.x,pos.y+1.05,pos.z);battery.rotation.y=Math.atan2(pos.dx,pos.dz);
      station.add(battery);
    }
    scene.add(station);return station;
  });
  let width=0,height=0;
  const aim=new T.Vector3(),eye=new T.Vector3();
  function draw(s:Drive,mode:CameraMode,steady:boolean) {
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false);}
    camera.aspect=w/h;
    const showcase=track.index===3?track.length*.105+12:track.index===4?track.length*.17+12:0;
    const distances=[mode==='grid'?showcase:s.distance,rivalDistance(s.time,0),rivalDistance(s.time,1)];
    const player=onTrack(track,distances[0],s.side);
    for(const rotor of windRotors)rotor.rotation.z=steady?0:s.time*.56;
    streaks.visible=mode==='chase' && (s.boost>0 || s.itemTime>0);
    streaks.scale.z=s.activeItem==='rally'?1.5:1;
    stations.forEach((station,i)=>{
      station.visible=s.pickups<=(s.lap-1)*stations.length+i;
      station.position.y=steady?0:.13*Math.sin(s.time*3+i);
    });
    carGroups.forEach((g,i)=>{
      g.visible=i===0||mode==='chase';
      const d=distances[i], side=i?s.rivalLanes[i-1]:s.side,p=onTrack(track,d,side),ahead=onTrack(track,d+1.3,side);
      g.position.set(p.x,p.y+.035,p.z);
      g.rotation.order='YXZ';g.rotation.set(-Math.atan2(ahead.y-p.y,1.3),Math.atan2(p.dx,p.dz)-(i?0:s.lateral*.034),0);
    });
    const dir=new T.Vector3(player.dx,0,player.dz),right=new T.Vector3(-player.dz,0,player.dx);
    const pos=carGroups[0].position;
    camera.clearViewOffset();
    if(mode==='grid'||mode==='podium'){
      const portrait=w/h<1;
      eye.copy(pos).addScaledVector(dir,mode==='grid'?5.3:-5.4).addScaledVector(right,4.5);
      eye.y+=portrait?3.6:2.95;
      aim.copy(pos);aim.y+=.72;
      if(mode==='grid' && showcase>0){
        eye.addScaledVector(dir,3.6).addScaledVector(right,2.7);
        aim.y+=1.85;
      }
      camera.fov=portrait?62:48;
      if(!portrait)camera.setViewOffset(w,h,-w*.185,0,w,h);
      else camera.setViewOffset(w,h,0,h*.18,w,h);
    }else{
      const back=onTrack(track,s.distance-(steady?9.2:6.8),s.side*.53), ahead=onTrack(track,s.distance+(steady?5.8:6.9),s.side*.73);
      eye.set(back.x,back.y+(steady?6.15:3.75),back.z);aim.set(ahead.x,ahead.y+.55,ahead.z);
      camera.fov=steady?52:59;
    }
    camera.position.copy(eye);camera.lookAt(aim);camera.updateProjectionMatrix();renderer.render(scene,camera);
  }
  return {draw,dispose(){
    const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
    scene.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());clouds.dispose();light.shadow.dispose();shadowMap.dispose();skyTexture.dispose();renderer.dispose();
    if(!context.isContextLost())renderer.forceContextLoss();
  }};
}
