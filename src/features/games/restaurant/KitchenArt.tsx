import Image from 'next/image';
import { type Ingredient, type Kitchen, type Meal } from './model';
import css from './restaurant.module.css';
import { UtensilArt } from './UtensilArt';

/** Cut pieces also appear on the counter so children can see what they have added. */
export function IngredientArt({ item }: { item: Ingredient }) {
  return <svg aria-hidden="true" viewBox="0 0 100 80" className={css.food}>
    {item === 'corn' && <g transform="rotate(-23 50 40)">
      <rect x="10" y="23" width="79" height="34" rx="17" fill="#efaa2b" stroke="#b47a24" strokeWidth="2"/>
      {[20,30,40,50,60,70,80].map((x,i) => <g key={x} fill={i % 2 ? '#ffdb5b' : '#ffe68a'}>
        <ellipse cx={x} cy="33" rx="4" ry="5"/><ellipse cx={x} cy="44" rx="4" ry="5"/></g>)}
      <path d="M12 38Q22 57 51 54 25 68 9 50Z" fill="#6fae57"/>
    </g>}
    {item === 'butter' && <g stroke="#c8933d" strokeWidth="2" strokeLinejoin="round">
      <path d="m19 35 30-15 33 13-33 17Z" fill="#ffeaa0"/><path d="m19 35 30 15v16L19 51Z" fill="#ffd369"/><path d="m49 50 33-17v17L49 66Z" fill="#edb955"/>
    </g>}
    {item === 'egg' && <><path d="M12 49q1-17 18-18 5-15 23-11 25-8 29 12 17 11 1 24-10 13-32 8-34 8-39-15Z" fill="#fffae6" stroke="#cbb693" strokeWidth="2.5"/>
      <ellipse cx="52" cy="42" rx="17" ry="13" fill="#ffb528"/><path d="M42 38q4-7 12-5" fill="none" stroke="#ffe187" strokeWidth="3" strokeLinecap="round"/></>}
    {item === 'rice' && <><path d="M9 55Q18 26 35 29q15-22 33-6 15 1 21 28-31 19-80 4Z" fill="#fff5df" stroke="#cdbb9c" strokeWidth="2"/>
      {[[25,46],[37,36],[48,43],[54,28],[66,38],[75,48],[58,53],[39,54]].map(([x,y])=><path key={x} d={`M${x} ${y}l5-3`} stroke="#decdb0" strokeWidth="3" strokeLinecap="round"/>)}</>}
    {item === 'bread' && <g strokeLinejoin="round">
      <path d="M16 37Q2 25 18 15q13-11 35-7 18-3 30 7 14 12 1 22l-4 28q-26 11-59 0Z" fill="#bf793d" stroke="#87522c" strokeWidth="3"/>
      <path d="M20 33Q9 24 22 17q14-9 32-5 17-3 26 6 10 8-1 15l-4 26q-24 9-50 1Z" fill="#ffe3a4" stroke="#e8af64" strokeWidth="3"/>
      <g fill="#edc481"><ellipse cx="35" cy="26" rx="3" ry="2"/><circle cx="61" cy="44" r="3"/><circle cx="41" cy="50" r="2"/></g></g>}
    {item === 'lettuce' && <g stroke="#408343" strokeWidth="2.5" fill="#9ada67">
      <path d="M49 67Q24 68 21 55 5 53 13 39q-5-13 9-16 0-12 14-10 9-13 20-1 13-6 18 7 17-4 15 12 12 8 0 19-5 12-21 10Z"/>
      <path d="M49 65 32 25m16 36 10-36m-9 39 28-24" fill="none" stroke="#68a84f" strokeLinecap="round"/></g>}
    {item === 'tomato' && <g stroke="#b33825" strokeWidth="3">
      {[[-11,-8],[10,8]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}>
        <ellipse cx="50" cy="40" rx="30" ry="18" fill="#f05c37"/><ellipse cx="50" cy="37" rx="30" ry="17" fill="#ff8260"/>
        <g fill="#ffd085" stroke="none">{[[-14,-3],[-8,5],[10,-5],[14,3]].map(([a,b])=><ellipse key={a} cx={50+a} cy={37+b} rx="3" ry="2"/>)}</g>
      </g>)}</g>}
    {item === 'pumpkin' && <g stroke="#c97d24" strokeWidth="2" strokeLinejoin="round">
      {[[17,24],[49,18],[34,41]].map(([x,y])=><g key={x} transform={`translate(${x} ${y})`}>
        <path d="m0 5 15-7 15 6-14 9Z" fill="#ffd478"/><path d="m0 5 16 8v15L2 21Z" fill="#f6a748"/><path d="m16 13 14-9-1 16-13 8Z" fill="#e89536"/></g>)}</g>}
    {item === 'water' && <g stroke="#518388" strokeWidth="3" strokeLinejoin="round">
      <path d="M63 24q28-6 22 15-3 12-19 12" fill="none" strokeWidth="7"/>
      <path d="m19 16 11 14 4 33q14 8 34-1l3-46Z" fill="#d9f3ed"/>
      <path d="M32 37q12 4 36-1l-3 23q-14 6-28 1Z" fill="#efbd62" stroke="none"/><path d="M37 25v8" stroke="#fff" strokeLinecap="round"/></g>}
  </svg>;
}

export function WorkDish({ meal, kitchen, finished }: { meal: Meal; kitchen: Kitchen; finished: boolean }) {
  if (finished) return <Image src={`/games/vip/restaurant/${meal.id}.webp`} width={184} height={150} alt="" draggable={false} className={css.finalDish}/>;
  const vessel = meal.id === 'pumpkin-egg' && kitchen.step === 0 ? 'bowl' : meal.vessel;
  const sandwich = vessel === 'board';
  const hot = vessel === 'grill' || vessel === 'pan';
  return <span className={css.workDish} data-kind={vessel}>
    <svg viewBox="0 0 180 110" aria-hidden="true" className={css.bowl}>
      {sandwich ? <><rect x="8" y="41" width="164" height="55" rx="15" fill="#ad713b"/><rect x="8" y="35" width="164" height="54" rx="15" fill="#edc189" stroke="#9f6436" strokeWidth="3"/></>
        : hot ? <><ellipse cx="86" cy="90" rx="66" ry="7" fill="#59423240"/>
            <rect x="15" y="47" width="139" height="44" rx="13" fill="#294951" stroke="#25434c" strokeWidth="3"/>
            <path d="M24 78h118" stroke="#a5c2c1" strokeWidth="2"/><circle cx="133" cy="84" r="3" fill="#ffd179"/>
            {vessel === 'grill' ? <><rect x="17" y="28" width="136" height="45" rx="9" fill="#62534c" stroke="#37474a" strokeWidth="4"/>
              {[28,45,62,79,96,113,130,147].map(x=><path key={x} d={`M${x} 34v33`} stroke="#a6a3a0" strokeWidth="4"/>)}</>
              : <><path d="m126 53 47-15" stroke="#654936" strokeWidth="10" strokeLinecap="round"/><ellipse cx="82" cy="54" rx="67" ry="25" fill="#49616a" stroke="#8fa7a9" strokeWidth="5"/><ellipse cx="82" cy="54" rx="53" ry="17" fill="#394b50"/></>}</>
        : <><ellipse cx="90" cy="92" rx="55" ry="7" fill="#654d3340"/>
          {vessel === 'pot' && <path d="M27 54H8q-9 0-2-9l20 2m129 7h16q10-1 3-10l-18 2" fill="none" stroke="#395c63" strokeWidth="6"/>}
          <path d="M12 43q7 50 77 52 67-2 79-52Z" fill={vessel === 'pot' ? '#667f85' : '#59b2ac'} stroke="#357a79" strokeWidth="3"/>
          <ellipse cx="90" cy="43" rx="78" ry="27" fill="#eaf5e1" stroke="#438c89" strokeWidth="4"/>
          <ellipse cx="90" cy="44" rx="65" ry="18" fill={meal.id === 'pumpkin-soup' && kitchen.added === 2 ? '#efbd65' : '#cfdfc6'}/></>}
    </svg>
    {kitchen.step > 0 ? <svg className={css.cooked} aria-hidden="true" viewBox="0 0 120 65">
      {meal.id === 'grilled-corn' ? <g transform={`rotate(${kitchen.turns % 2 ? 12 : -12} 60 34)`}>
        <rect x="11" y="17" width="98" height="33" rx="16" fill="#ffc94e" stroke="#c58732" strokeWidth="2"/>
        {[25,39,53,67,81,95].map(x => <path key={x} d={`M${x} 22q5 10 0 23`} stroke={kitchen.turns ? '#a76a29' : '#f1a731'} fill="none" strokeWidth="3"/>)}
      </g> : <><ellipse cx="58" cy="36" rx="51" ry="19" fill={meal.id === 'fried-rice' ? '#efc58b' : '#f5b342'}/>
        {meal.id === 'pumpkin-soup' ? <path d="M28 36q16-13 49-5 18 5-3 9-18 4-24-1" stroke="#ffdb83" strokeWidth="3" fill="none"/>
          : [[20,34],[37,26],[53,41],[67,22],[83,33],[73,44],[40,37],[93,40],[52,29],[32,43]].map(([x,y],i) =>
            <rect key={x} x={x} y={y} width={i % 3 ? 7 : 10} height={meal.id === 'pumpkin-egg' ? 7 : 4} rx="2" fill={i % 3 ? '#ffdf75' : meal.id === 'fried-rice' ? '#df7144' : '#ea852e'}/>)}
      </>}
    </svg> : meal.recipe.slice(0, kitchen.added).map((item,i) => <span key={item} className={css.layer} style={{
      left: sandwich ? '27%' : (meal.recipe.length === 3 ? 8 + i * 21 : 15 + i * 28) + '%', bottom: (sandwich ? 12 + i * 9 : 27) + '%',
      transform: `rotate(${sandwich ? i * 3 : (i ? 1 : -1) * (8 + kitchen.turns * 14)}deg) scaleY(${item === 'pumpkin' ? 1 - kitchen.turns * .18 : 1})`,
    }}>{item !== 'water' && <IngredientArt item={item}/>}</span>)}
    {kitchen.tool && sandwich && <span className={css.topSlice}><IngredientArt item="bread"/></span>}
    {kitchen.tool && <span key={kitchen.turns} className={css.inUse}><UtensilArt tool={kitchen.tool}/></span>}
  </span>;
}
