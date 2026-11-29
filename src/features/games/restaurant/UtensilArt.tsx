import type { Utensil } from './model';
import css from './restaurant.module.css';

/** Tool head faces down-left, matching the angle of a utensil held over the counter. */
export function UtensilArt({ tool }: { tool: Utensil }) {
  return <svg className={css.utensil} aria-hidden="true" viewBox="0 0 100 80">
    <g transform="rotate(43 50 40)" strokeLinejoin="round" strokeLinecap="round">
      {tool === 'tongs' ? <g fill="none" stroke="#566f79" strokeWidth="5">
        <path d="M39 65 47 9q3-7 6 0l9 56"/><path d="M38 55v11m23-11 1 11" stroke="#318279" strokeWidth="9"/>
      </g> : <>
        <path d="M50 20v35" stroke="#536973" strokeWidth="6"/>
        <rect x="45" y="2" width="10" height="33" rx="5" fill="#b87340" stroke="#75482c" strokeWidth="2"/>
        <path d="M48 7v16" stroke="#e7ad75" strokeWidth="2"/>
        {tool === 'spoon' && <ellipse cx="50" cy="57" rx="12" ry="17" fill="#d8a16a" stroke="#83512d" strokeWidth="3"/>}
        {tool === 'ladle' && <><path d="M32 52q0 27 21 23 13-3 13-19Z" fill="#68868e" stroke="#3b5660" strokeWidth="3"/><ellipse cx="49" cy="53" rx="17" ry="7" fill="#bedbdb" stroke="#506d75" strokeWidth="3"/></>}
        {tool === 'masher' && <g stroke="#4b6671" fill="none" strokeWidth="4"><path d="m49 45-14 8v12m16-20 15 8v12"/><rect x="31" y="63" width="39" height="9" rx="4" fill="#a9c9c9"/><path d="M40 66h20" strokeWidth="2"/></g>}
        {tool === 'brush' && <><path d="M37 43h26l3 26H34Z" fill="#f8b451" stroke="#ad722f" strokeWidth="2"/><path d="M40 53v14m6-14v14m7-14v14m6-14v14" stroke="#be873d" strokeWidth="2"/><rect x="36" y="41" width="28" height="12" rx="3" fill="#87b3bb"/></>}
        {tool === 'spatula' && <><path d="m41 44 18-1 8 22q2 5-3 6l-28 1q-6-1-5-5Z" fill="#92adb0" stroke="#506970" strokeWidth="3"/><path d="m44 51-4 13m11-13-2 13m8-13 1 13" stroke="#eef2e9" strokeWidth="3"/></>}
        {tool === 'whisk' && <g fill="none" stroke="#536d78" strokeWidth="2.8"><path d="M50 39q-29 33-5 35 30 5 5-35Z"/><path d="M50 39q-12 32-4 35m4-35q9 34-1 35"/></g>}
      </>}
    </g>
  </svg>;
}
