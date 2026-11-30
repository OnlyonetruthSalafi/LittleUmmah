import { useId, type CSSProperties } from 'react';
import { symbols } from '../data/content';

const art = '/games/toy-machines/';
const coin = '/games/coin-box/coin.webp';
export type Exhibit = typeof symbols[number];
export type MillPhase = 'prompt' | 'ready' | 'load' | 'roll' | 'count' | 'praise' | 'retry';

function Coin({ x, y, size = 55 }: { x: number; y: number; size?: number }) {
  return <image href={coin} x={x-size/2} y={y-size/2} width={size} height={size}/>;
}

export function MillScene({ target, count, staged, turns, phase, cover, load, open }: {
  target: number; count: number; staged: number; turns: number; phase: MillPhase; cover?: boolean; load?: () => void; open?: () => void;
}) {
  const rolling = phase === 'roll';
  const positions = Array.from({length:staged}, (_, i) => ({x:512-i*47, y:144-i*12.4}));
  return <svg className="machine-theatre mill-view" viewBox={cover?'70 27 880 330':'0 0 1000 385'} preserveAspectRatio={cover?'xMidYMid slice':'xMidYMid meet'} aria-hidden="true">
    <image href={art+'counting-mill.webp'} width="1000" height="385"/>
    <text className="mill-digits" x="841" y="126" textAnchor="middle" fill="#fff1cc" fontSize="46" fontWeight="800">{count} / {target || '…'}</text>
    <g className="mill-wheel" style={{transform:'rotate('+turns*90+'deg)'}}>
      <image href={art+'mill-wheel.webp'} x="64" y="123" width="172" height="172"/>
    </g>
    <g transform="translate(538 187)">
      <g className="mill-gate" style={{transform:'rotate('+(rolling?78:0)+'deg)'}}>
        <path d="M-7 0v-57q7-10 14 0V0" fill="#d6b578" stroke="#795432" strokeWidth="4"/>
        <circle cy="-54" r="13" fill="#b65138" stroke="#7e4637" strokeWidth="3"/>
      </g><circle r="10" fill="#e9b957" stroke="#31565c" strokeWidth="4"/>
    </g>
    {positions.map(({x,y},i) => rolling && i===0 ? null : <g key={i} transform={'translate('+x+' '+y+')'}>
      <g className={phase==='load' && i===staged-1?'mill-charging':undefined} style={{'--feed-x':(244-x)+'px','--feed-y':(67-y)+'px'} as CSSProperties}><Coin x={0} y={0}/></g>
    </g>)}
    {rolling && <g className="mill-rolling"><Coin x={0} y={0}/></g>}
    <g transform="translate(646 232)">
      {Array.from({length:target},(_,i) => {
        const x=24+(i%5)*46, y=19+Math.floor(i/5)*40;
        return <g key={i}><ellipse cx={x} cy={y+2} rx="20" ry="17" fill="#24494e" stroke="#8db3a0" strokeWidth="2"/>
          {i<count && <Coin x={x} y={y} size={42}/>}</g>;
      })}
    </g>
    {load && <circle className="machine-hotspot" cx="150" cy="204" r="87" onClick={load}/>}
    {open && <rect className="machine-hotspot" x="495" y="88" width="126" height="133" onClick={open}/>}
  </svg>;
}

function ObjectInCase({ id, x, y, size }: {id: Exhibit['id']; x: number; y: number; size: number}) {
  return <g transform={'translate('+x+' '+y+')'}>
    <image href={'/games/common/objects/'+id+'.webp'} x={-size/2} y={-size/2} width={size} height={size}/>
    {id==='letters' && <text className="machine-glyph" x={size*.01} y={size*.18} fontSize={size*.47} fill="#254e84" textAnchor="middle" lang="ar">ا</text>}
  </g>;
}

export function GalleryScene({ exhibits, index, photos, phase, cover, move, shoot }: {
  exhibits: readonly Exhibit[]; index: number; photos: readonly Exhibit[]; phase: string; cover?: boolean;
  move?: (delta: number) => void; shoot?: () => void;
}) {
  const clip=useId(), display=useId();
  const spacing=1000/3;
  return <svg className="machine-theatre gallery-view" viewBox={cover?'160 12 680 350':'0 0 1000 385'} preserveAspectRatio={cover?'xMidYMid slice':'xMidYMid meet'} aria-hidden="true">
    <defs>
      <clipPath id={clip}><circle cx="500" cy="185" r="112"/></clipPath>
      <g id={display}>
        <g className="gallery-track" style={{ transform:'translateX('+(-index*spacing)+'px)' }}>
          {Array.from({length:Math.ceil(exhibits.length/3)+2},(_,j)=><image key={j} href={art+'discovery-gallery.webp'} x={(j-1)*1000+spacing} width="1001" height="385"/>)}
          {exhibits.map((object,i)=><g key={object.id}>
            <ellipse cx={500+i*spacing} cy="237" rx="65" ry="11" fill="#453b32" opacity=".26"/>
            <ObjectInCase id={object.id} x={500+i*spacing} y={178} size={144}/>
          </g>)}
        </g>
      </g>
    </defs>
    <use href={'#'+display}/>
    <g clipPath={'url(#'+clip+')'}><g transform="translate(500 185) scale(1.31) translate(-500 -185)"><use href={'#'+display}/></g></g>
    <image href={art+'gallery-camera.webp'} x="258.33" width="483.34" height="385"/>
    <path d="M412 140q12-27 32-37" stroke="#fff8da" opacity=".7" strokeWidth="6" strokeLinecap="round" fill="none"/>
    {[0,90,180,270].map(a=><path key={a} d="M494 80h12l-6 9z" fill="#fff1be" transform={'rotate('+a+' 500 185)'}/>)}
    {phase==='shutter' && <circle className="gallery-shutter" cx="500" cy="185" r="108" fill="#273f47"/>}
    <g transform="translate(308 302)"><rect width="384" height="74" rx="14" fill="#254852" stroke="#ad885b" strokeWidth="5"/>
      {Array.from({length:5},(_,i)=><g key={i} transform={'translate('+(18+72*i)+' 8)'}>
        <g className={phase==='print' && i===photos.length-1?'gallery-print':undefined} style={{'--print-x':(147-72*i)+'px'} as CSSProperties}>
        <rect width="59" height="56" rx="5" fill={photos[i]?'#fff6d8':'#3d6065'} stroke="#87998c" strokeWidth="2"/>
        {photos[i] && <ObjectInCase id={photos[i].id} x={29} y={27} size={47}/>}
        </g>
      </g>)}
    </g>
    {move && index>0 && <rect className="machine-hotspot" x="15" y="75" width="325" height="220" onClick={()=>move(-1)}/>}
    {move && index<exhibits.length-1 && <rect className="machine-hotspot" x="660" y="75" width="325" height="220" onClick={()=>move(1)}/>}
    {shoot && <><circle className="machine-hotspot" cx="500" cy="185" r="109" onClick={shoot}/>
      <rect className="machine-hotspot" x="575" y="34" width="81" height="77" onClick={shoot}/></>}
  </svg>;
}

export function WorkshopPreview({slug,level=1,cover=false}:{slug:'coin-box'|'find-object';level?:number;cover?:boolean}) {
  if(slug==='coin-box') return <MillScene target={[3,5,10][level-1]} count={2} staged={1} turns={0} phase="ready" cover={cover}/>;
  return <GalleryScene exhibits={symbols} index={[3,4,6][level-1]} photos={[]} phase="ready" cover={cover}/>;
}
