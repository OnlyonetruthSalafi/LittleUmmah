import { boardContent, type Item, type Target } from '../data/content';
import type { ReactNode } from 'react';

const bayPositions = [356, 594, 831];
export function bayPosition(index: number, count: number) {
  return bayPositions[count === 2 && index === 1 ? 2 : index];
}

function Theatre({ room, cover, children }: { room: 'quay' | 'quay-two' | 'press'; cover?: boolean; children: ReactNode }) {
  return <svg className="machine-theatre" viewBox={cover ? (room === 'press' ? '90 0 660 385' : '235 0 660 385') : '0 0 1000 385'} preserveAspectRatio={cover ? 'xMidYMid slice' : 'xMidYMid meet'} aria-hidden="true" focusable="false">
    <image href={'/games/toy-machines/' + room + '.webp'} width="1000" height="500" />
    {children}
  </svg>;
}

function Cargo({ item, x, y, size }: { item: Item; x: number; y: number; size: number }) {
  const side = size * (item.visual.size ?? 1);
  return <image href={item.visual.value} x={x - side / 2} y={y - side} width={side} height={side} />;
}

export function CraneScene({ item, targets, cargo, destination, lowered, released, level, cover, onBay, onLower }: {
  item: Item; targets: Target[]; cargo: Item[]; destination: number | null; lowered: boolean; released: boolean; level: number; cover?: boolean; onBay?: (i: number) => void; onLower?: () => void;
}) {
  const x = destination === null ? 133 : bayPosition(destination, targets.length);
  const loadedHeight = 84 * (item.visual.size ?? 1);
  const bottom = lowered ? 276 : 209;
  return <Theatre cover={cover} room={targets.length === 2 ? 'quay-two' : 'quay'}>
    {targets.map((bay, i) => {
      const center = bayPosition(i, targets.length);
      const signHeight = level === 3 ? 80 : 45;
      const signCenter = 287 + signHeight / 2;
      const sampleSize = (level === 3 ? 84 : 44) * (bay.visual!.size ?? 1);
      const collected = cargo.filter(part => part.target === bay.id);
      return <g key={bay.id}>
        {collected.map((part, n) => <Cargo key={part.id} item={part} x={center - 34 + n * 31} y={276} size={60} />)}
        <rect x={center - 51} y="290" width="102" height={signHeight+1} rx="8" fill="#654b36" />
        <rect x={center - 50} y="287" width="100" height={signHeight} rx="8" fill="#fff1c8" stroke="#9e733f" strokeWidth="3"/>
        <image href={bay.visual!.value} x={center - sampleSize/2} y={signCenter - sampleSize/2} width={sampleSize} height={sampleSize} />
        {level === 1 && <text x={center + 31} y="316" textAnchor="middle" fill="#213f50" fontSize="16">{['●','◆','▬'][i]}</text>}
        {onBay && <rect className="machine-hotspot" x={center-104} y="243" width="208" height="100" onClick={() => onBay(i)}/>}
        {destination === i && <path d={`M ${center-12} ${297+signHeight} l12 -8 12 8 -12 6z`} fill="#f9cc55" stroke="#795a2c" strokeWidth="2"/>}
      </g>;
    })}
    <g className="crane-carriage" style={{ transform: `translateX(${x}px)` }}>
      <ellipse cx="5" cy="280" rx={lowered ? 43 : 26} ry="7" fill="#403728" opacity=".24" />
      <image href="/games/toy-machines/carriage.webp" x="-56" y="17" width="112" height="89"/>
      <g className="crane-lines" style={{ transform: `scaleY(${(bottom - loadedHeight - 17 - 83)/50})` }}>
        <path d="M-7 83v50m14-50v50" stroke="#394c4a" strokeWidth="4"/>
      </g>
      <g className="crane-hook" style={{ transform: `translateY(${bottom - loadedHeight - 17}px)` }}>
        <rect x="-11" y="-4" width="22" height="11" rx="4" fill="#314950"/>
        <path d="M0 4v9q0 8 8 4l3-5" fill="none" stroke="#9b6b2c" strokeWidth="5" strokeLinecap="round"/>
        {!released && <>
          <path d={`M4 15l-${loadedHeight*.32} ${loadedHeight*.48}m${loadedHeight*.32} -${loadedHeight*.48}l${loadedHeight*.28} ${loadedHeight*.48}`} stroke="#77654a" strokeWidth="3" fill="none"/>
          <Cargo x={0} y={loadedHeight + 17} size={84} item={item}/>
          {level === 1 && <g><circle cx="24" cy={loadedHeight+8} r="10" fill="#fff2ce"/><text x="24" y={loadedHeight+13} textAnchor="middle" fontSize="13" fill="#203c42">{{blue:'●',gold:'◆',white:'▬'}[item.target]}</text></g>}
        </>}
      </g>
      {onLower && <rect className="machine-hotspot" x="-48" y="31" width="96" height="182" onClick={onLower}/>}
    </g>
  </Theatre>;
}

export function PressScene({ letters, turns, specimen, down, impression, sheet, cover, onTurn, onPull }: {
  letters: string[]; turns: number; specimen: string; down: boolean; impression: string | null; sheet: string[]; cover?: boolean; onTurn?: () => void; onPull?: () => void;
}) {
  const angle = 360 / letters.length;
  return <Theatre room="press" cover={cover}>
    <text className="machine-glyph" x="191" y="213" fontSize="110" textAnchor="middle" fill="#244c56" lang="ar">{specimen}</text>
    <path d="M130 254h122" stroke="#b69e76" strokeWidth="2" strokeDasharray="4 5"/>
    <g transform="translate(516 151)">
      <path className="press-link" d="M5-71L116 5" stroke="#365763" strokeWidth="12" strokeLinecap="round" style={{transform: `skewY(${down ? -13 : 0}deg)`}}/>
      <circle cx="5" cy="-71" r="6" fill="#eac67e"/>
      <g className="press-ram" style={{ transform: `translateY(${down ? 31 : 0}px)` }}>
        <path d="M-15-67v-25h30v25" fill="#9db9ad" stroke="#345964" strokeWidth="4"/>
        <path d="M-20 38h40v47h-40z" fill="#899e94" stroke="#405759" strokeWidth="4"/>
        <rect x="-38" y="76" width="76" height="13" rx="3" fill="#2a4652"/>
        <circle cy="-3" r="60" fill="#264555" stroke="#153e4c" strokeWidth="5"/>
        <g className="press-wheel" style={{ transform: `rotate(${turns * angle}deg)` }}>
          <image href="/games/toy-machines/flywheel.webp" x="-73" y="-73" width="146" height="146"/>
          {letters.map((letter,i) => <g key={letter} transform={`rotate(${-i*angle}) translate(0 39)`}>
            <g className="press-die" style={{ transform: `rotate(${(i-turns)*angle}deg)` }}>
              <image href="/games/toy-machines/die.webp" x="-34" y="-36" width="68" height="72"/>
              <text className="machine-glyph" textAnchor="middle" y="10" fontSize="46" lang="ar" fill="#233f4a">{letter}</text>
            </g>
          </g>)}
          <circle r="12" fill="#ebbd62" stroke="#334f57" strokeWidth="3"/><circle r="4" fill="#785c37"/>
        </g>
      </g>
      <g className="press-handle" style={{ transform: `rotate(${down ? 63 : 0}deg)` }}>
        <image href="/games/toy-machines/lever.webp" x="87" y="-81" width="91" height="112"/>
      </g>
    </g>
    <g className="press-paper"><path d="M451 256l113 0 15 23-146 0z" fill="#fff8dc" stroke="#bfaa83" strokeWidth="2"/>{impression && <text className="machine-glyph" textAnchor="middle" x="508" y="276" fontSize="35" lang="ar" fill="#225677">{impression}</text>}</g>
    {onTurn && <rect className="machine-hotspot" x="424" y="79" width="164" height="150" onClick={onTurn}/>}
    {onPull && <rect className="machine-hotspot" x="591" y="58" width="142" height="163" onClick={onPull}/>}
    {sheet.map((letter,i) => <g key={letter} className="press-proof" transform={`translate(${878-i%2*53} ${i<2 ? 295 : 313})`}>
      <text className="machine-glyph" textAnchor="middle" fontSize="27" lang="ar" fill="#225677">{letter}</text>
    </g>)}
  </Theatre>;
}

export function MachinePostcard({ slug, level = 1, cover = false }: { slug: 'sort' | 'arabic-match'; level?: number; cover?: boolean }) {
  const { items, targets } = boardContent(slug, level);
  if (slug === 'sort') return <CraneScene cover={cover} item={items[1]} targets={targets} cargo={[items[0]]} destination={targets.findIndex(bay => bay.id === items[1].target)} lowered={false} released={false} level={level}/>;
  return <PressScene cover={cover} letters={items.map(item => item.id)} turns={1} specimen={items[1].id} down={false} impression={items[1].id} sheet={[items[0].id]}/>;
}
