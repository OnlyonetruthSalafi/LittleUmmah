import { lanes, type Lane } from './course';
import css from './race.module.css';

const laneX = { left: 182, middle: 300, right: 418 };
const gateX = { left: 220, middle: 300, right: 380 };

export function Circuit({ lane, open, moving, finished }: { lane: Lane; open: Lane; moving: boolean; finished: boolean }) {
  return <svg className={css.circuit} viewBox="0 0 600 355" aria-hidden="true">
    <defs>
      <linearGradient id="kart-sky" x2="0" y2="1"><stop stopColor="#79d7ec"/><stop offset="1" stopColor="#e4f9ec"/></linearGradient>
      <linearGradient id="kart-road" x2="0" y2="1"><stop stopColor="#698da3"/><stop offset="1" stopColor="#374f67"/></linearGradient>
      <linearGradient id="kart-body" x2=".3" y2="1"><stop stopColor="#aaffed"/><stop offset=".5" stopColor="#36ceca"/><stop offset="1" stopColor="#087991"/></linearGradient>
      <pattern id="kart-checks" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="#fff9df"/><path d="M0 0h10v10H0zM10 10h10v10H10z" fill="#344b63"/>
      </pattern>
      <g id="kart-tree"><ellipse cy="3" rx="17" ry="4" fill="#559569"/><path d="M0 1v-19" stroke="#976c41" strokeWidth="6"/>
        <path d="M0-53-16-24h7l-11 13h40L9-24h7Z" fill="#37836f"/><path d="M0-53v42h-20l11-13h-7Z" fill="#65ad78"/></g>
      <g id="kart-flag"><path d="M0 0v-44" stroke="#493f36" strokeWidth="4" strokeLinecap="round"/>
        <path d="M2-44q10-6 21 0l-4 6 4 6q-11-5-21 0Z" fill="#ffce50" stroke="#985d12" strokeWidth="2"/></g>
      <g id="kart-cone"><ellipse cy="1" rx="22" ry="6" fill="#283d4c" opacity=".35"/>
        <path d="m-20-4 6-7h28l6 7-3 4h-34Z" fill="#b94a24"/><path d="m-12-7 9-29q3-4 6 0l9 29q-10 5-24 0Z" fill="#ff854b" stroke="#9e4428" strokeWidth="2"/>
        <path d="m-7-23 14 0 2 7q-9 2-18 0Z" fill="#fff7d9"/></g>
    </defs>
    <rect width="600" height="355" fill="#9ed47e"/><path d="M0 0h600v114H0z" fill="url(#kart-sky)"/>
    <circle cx="487" cy="49" r="24" fill="#ffdf8b"/>
    <path d="M0 98q62-97 136-28l46-33 74 46q55-60 107 1l68-46 59 45q72-52 110 3v34H0Z" fill="#75b7aa"/>
    <path d="M0 95q69-37 131 2 74-42 152 1 71-36 133-2 83-46 184 1v38H0Z" fill="#70b987"/>
    <g fill="#f7fff6"><path d="M36 35q2-12 15-10 8-16 24-5 13-1 19 15Z"/><path d="M346 32q5-11 15-9 5-13 17-9 11 1 13 9 11 0 14 9Z"/></g>
    <g fill="none" stroke="#fff4c9" strokeWidth="4"><path d="M0 166l226-55m148 0 226 55"/><path d="M0 175l226-61m148 0 226 61"/></g>
    {[[55,145,.8],[140,128,.5],[480,135,.55],[556,148,.85],[20,246,1.45],[550,209,1.12]].map(([x,y,s]) =>
      <use key={x} href="#kart-tree" transform={`translate(${x} ${y}) scale(${s})`}/>)}
    <path d="M237 103h126l204 252H33Z" fill="#e85e42"/>
    <path d="M237 103 33 355m330-252 204 252" stroke="#fff3cf" strokeWidth="9" strokeDasharray="18 14"/>
    <path d="M240 103h120l194 252H46Z" fill="url(#kart-road)"/>
    <path d="M280 103 215 355m105-252 65 252" fill="none" stroke="#dfe8de" strokeWidth="3" strokeDasharray="14 11"/>
    <g fill="#284960"><rect x="223" y="65" width="9" height="46" rx="2"/><rect x="368" y="65" width="9" height="46" rx="2"/>
      <rect x="218" y="52" width="164" height="20" rx="4"/><rect x="222" y="55" width="156" height="13" fill="url(#kart-checks)"/></g>
    {finished ? <path d="M110 266h380l18 24H92Z" fill="url(#kart-checks)"/> :
      <g className={moving ? css.passing : undefined}>
        {lanes.map(l => <g key={l} transform={`translate(${gateX[l]} 191)`}>
          {l === open ? <><ellipse cy="0" rx="32" ry="6" fill="#efc65b" opacity=".7"/><use href="#kart-flag" x="-28"/>
            <use href="#kart-flag" transform="translate(28) scale(-1 1)"/></> : <use href="#kart-cone"/>}
        </g>)}
      </g>}
    <g className={css.kart} style={{ transform: `translate(${laneX[lane]}px, 282px)` }}>
      <ellipse cy="26" rx="53" ry="10" fill="#203c51" opacity=".45"/>
      {[-42,28].map(x => <g key={x} fill="#263d4e"><rect x={x} y="-14" width="14" height="26" rx="5"/>
        <rect x={x-3} y="8" width="20" height="23" rx="6"/><path d={`M${x} 14h13m-13 7h13`} stroke="#496071" strokeWidth="2"/></g>)}
      <path d="m-40 15 6-25 14-8 7-18h26l8 18 14 8 6 25-9 10h-63Z" fill="url(#kart-body)" stroke="#13556b" strokeWidth="3"/>
      <path d="m-17-14 7-15h20l7 15Z" fill="#27495f" stroke="#baf6e7" strokeWidth="2"/>
      <path d="m-10-25 5-1-5 10h-5Z" fill="#90c5da"/><path d="M-8-10H8l3 17h-22Z" fill="#ffdb65"/>
      <path d="M-37 5q12 5 21 5l-2 6-18-3Zm74 0q-12 5-21 5l2 6 18-3Z" fill="#ff9363" stroke="#963f32" strokeWidth="1.5"/>
      <rect x="-38" y="17" width="76" height="8" rx="4" fill="#22475b"/><rect x="-15" y="19" width="30" height="3" rx="1.5" fill="#9ce4dc"/>
    </g>
  </svg>;
}
