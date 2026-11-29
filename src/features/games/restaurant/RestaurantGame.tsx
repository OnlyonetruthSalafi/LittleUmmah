'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ShopCoin } from '@/components/icons/ShopCoin';
import { SoundToggle } from '@/components/sound/SoundToggle';
import { LocaleLink, useLocale } from '@/i18n/LocaleProvider';
import { LearningNotice, LockScreen, useBlockedReason, usePlayLimit } from '@/features/learning-stars/components';
import { beginRound, finishRound } from '@/features/learning-stars/store';
import { FRIENDS } from '@/lib/friends';
import { useSfx } from '../audio/useSfx';
import { GameFullscreenButton } from '../components/GameViewport';
import { CounterConversation, type Exchange } from '../smoothie/CounterConversation';
import conversation from '../smoothie/conversation.json';
import { updateShop, useShop } from '../smoothie/store';
import { useOrderVoice } from '../smoothie/useOrderVoice';
import { Label } from '../vip/Labels';
import { coinText, earnedText, vip } from '../vip/content';
import styles from '../vip/vip.module.css';
import { CarryButton } from './CarryButton';
import { PrepDish } from './PrepDish';
import { IngredientArt, WorkDish } from './KitchenArt';
import { UtensilArt } from './UtensilArt';
import { addIngredient, emptyKitchen, equip, ingredients, mealFor, prepare, readyToServe, serveMeal, utensils, type Ingredient, type Utensil } from './model';
import orderLines from './lines.json';
import { useLunch } from './store';
import { lunch as text } from './text';
import css from './restaurant.module.css';

const effects = {
  add: { file: '/audio/sfx/tap.mp3', volume: .5 },
  mix: { file: '/audio/sfx/meet-friends/click.mp3', volume: .6 },
  paid: { file: '/audio/sfx/smoothie-coins.mp3', volume: .85 },
};

// Frame the visible upper body of each friend inside its original 480px pose canvas.
const customerFrame = { hadi: '82 24 302 317', safi: '78 218 314 179', sabir: '4 27 472 340' };

function Counter({ ticket, oldEaten, hold, next, sound }: {
  ticket: number; oldEaten: number; hold: () => void; next: () => void; sound: (effect: keyof typeof effects) => void;
}) {
  const lang = useLocale();
  const meal = mealFor(ticket);
  const friend = FRIENDS[meal.customer];
  const [started, setStarted] = useState(false);
  const [exchange, setExchange] = useState<Exchange>('greeting');
  const [deferred, setDeferred] = useState(false);
  const [kitchen, setKitchen] = useState(emptyKitchen);
  const [wrong, setWrong] = useState(false);
  const [paid, setPaid] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const selling = useRef(false);
  const [blocked, setBlocked] = useState<'time' | 'stars'>();
  const timedOut = usePlayLimit(started && paid === null);
  const denial = useBlockedReason(blocked);
  const lock = timedOut ? 'time' : denial;
  const step = meal.steps[kitchen.step];
  const stage = !started ? 'order' : paid !== null ? 'paid' : readyToServe(meal, kitchen) ? 'serve'
    : kitchen.added < meal.recipe.length ? 'ingredients' : kitchen.tool ? 'prepare' : 'equipment';
  const talking = stage === 'order' && !deferred && !lock;
  const greeting = exchange !== 'ordering';
  const answering = exchange === 'reply' || exchange === 'replyLong';
  const line = greeting ? conversation.greeting : orderLines[meal.id];
  const clip = greeting ? `/audio/th/smoothie/${meal.customer}-shop-salam.mp3` : `/audio/th/restaurant/order-${meal.id}.mp3`;
  const voice = useOrderVoice(clip, line[lang], lang, talking && !answering, greeting);
  useEffect(() => {
    if (!talking || !answering) return;
    const timer = window.setTimeout(() => setExchange('ordering'), voice.enabled ? 1800 : 900);
    return () => window.clearTimeout(timer);
  }, [talking, answering, voice.enabled]);

  function accept() {
    if (started || lock || exchange !== 'ordering') return;
    const reason = beginRound();
    if (reason) { setBlocked(reason); return; }
    hold();
    setStarted(true);
  }
  function pick(item: Ingredient) {
    if (stage !== 'ingredients' || lock) return;
    if (meal.recipe[kitchen.added] !== item) { setWrong(true); return; }
    setWrong(false);
    setKitchen(k => addIngredient(meal, k, item));
    sound('add');
  }
  function chooseTool(tool: Utensil) {
    if (stage !== 'equipment' || lock) return;
    setWrong(tool !== step.tool);
    setKitchen(k => equip(meal, k, tool));
    sound('add');
  }
  function cook() {
    if (stage !== 'prepare' || lock) return;
    setKitchen(k => prepare(meal, k));
    sound('mix');
  }
  async function serve() {
    if (stage !== 'serve' || selling.current || lock) return;
    selling.current = true;
    setSaving(true);
    setFailed(false);
    try {
      const credited = await updateShop(shop => serveMeal(shop, oldEaten, ticket, kitchen));
      if (credited) { finishRound(); sound('paid'); }
      setPaid(credited);
    } catch { setFailed(true); }
    finally { setSaving(false); selling.current = false; }
  }
  const item = meal.recipe[kitchen.added];
  const cue = stage === 'order' ? text.talk : stage === 'ingredients' ? (wrong ? text.retry : text.add)(ingredients[item])
    : stage === 'equipment' ? {
      th: (wrong ? 'ลองอีกครั้ง เลือก' : 'เลือก') + utensils[step.tool].th + 'เพื่อ' + step.action.th,
      en: (wrong ? 'Try again. ' : '') + step.action.en + ' · ' + utensils[step.tool].en,
    } : stage === 'prepare' ? step.action : stage === 'serve' ? failed ? text.error : saving ? text.pending : text.handover
    : paid ? earnedText(meal.coins) : text.other;
  const dish = <Image src={`/games/vip/restaurant/${meal.id}.webp`} width={92} height={80} alt="" draggable={false}/>;
  return <>
    <section data-lunch-stage={stage} className={css.counter} inert={!!lock} aria-label={text.title[lang]}>
      <div className={css.ticket}>{dish}<div><strong><Label text={meal.name}/></strong>
        <span className={css.price}><ShopCoin/><Label text={coinText(meal.coins)}/></span></div>
        <ol aria-label={text.ticket[lang]}>{meal.recipe.map((key,i) => <li key={key} data-added={kitchen.added > i || undefined}>
          <IngredientArt item={key}/><span className="sr-only">{ingredients[key][lang]}</span>{kitchen.added > i && <b aria-label={lang === 'th' ? 'ใส่แล้ว' : 'Added'}>✓</b>}</li>)}</ol>
      </div>
      <div className={css.scene}>
        <button type="button" className={css.customer} data-drop="customer" disabled={(started && stage !== 'serve') || saving}
          onClick={() => { if (started) void serve(); else setDeferred(false); }} aria-label={(started ? text.serve : text.talk)[lang] + ' · ' + friend.name[lang]}>
          <svg className={css.portrait} viewBox={customerFrame[meal.customer]} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <image href={`/Character/friends/${meal.customer}${paid !== null ? '-cheer' : started ? '-wait' : ''}.webp`} width="480" height="480"/>
          </svg>
          {stage === 'serve' && <span className={css.badge}><Label text={text.serve}/></span>}
        </button>
        {stage === 'paid' && <span className={css.atTable}>{dish}</span>}
        <div className={css.dishZone} data-drop="dish">
          {stage === 'prepare' ? <PrepDish meal={meal} kitchen={kitchen} label={step.action[lang]} onStep={cook}/>
            : stage === 'serve' ? <CarryButton className={css.tool} dropOn="customer" onUse={serve} disabled={saving} aria-label={text.serve[lang]}>
              <WorkDish meal={meal} kitchen={kitchen} finished/>
            </CarryButton> : stage !== 'paid' && <WorkDish meal={meal} kitchen={kitchen} finished={false}/>}
        </div>
      </div>
      <div className={css.cue} role="status" aria-live="polite"><Label text={cue}/>
        {stage === 'prepare' && <strong>{kitchen.turns}/{step.turns}</strong>}
      </div>
      {meal.steps.length > 1 && (stage === 'prepare' || stage === 'equipment') && <ol className={css.method} aria-label={lang === 'th' ? 'ขั้นตอนการปรุง' : 'Cooking steps'}>
        {meal.steps.map((s,i) => <li key={s.tool} aria-current={i === kitchen.step ? 'step' : undefined}>
          <span aria-hidden="true">{i < kitchen.step ? '✓' : i + 1}</span><Label text={s.action}/>
        </li>)}
      </ol>}
      {stage === 'equipment' && <div className={css.pantry} role="group" aria-label={lang === 'th' ? 'ราวอุปกรณ์ครัว' : 'Utensil rack'}>
        {meal.rack.map(tool => <button type="button" key={tool} data-utensil={tool} className={css.bin} onClick={() => chooseTool(tool)}>
          <UtensilArt tool={tool}/><Label text={utensils[tool]}/>
        </button>)}
      </div>}
      {stage === 'ingredients' && <div className={css.pantry} role="group" aria-label={text.pantry[lang]}>
        {meal.pantry.map(key => <CarryButton key={key} data-ingredient={key} className={css.bin} dropOn="dish" onUse={() => pick(key)}>
          <IngredientArt item={key}/><Label text={ingredients[key]}/>
        </CarryButton>)}
        <p><Label text={text.choose}/></p>
      </div>}
      {stage === 'paid' && <button type="button" className={styles.primary} onClick={next}><Label text={text.again}/></button>}
    </section>
    {talking && <CounterConversation key={greeting ? 'hello' : 'order'} phase={exchange}
      speaker={answering ? vip.seller : friend.name} line={answering ? conversation[exchange] : line}
      enabled={voice.enabled} greeted={voice.greeted} needsTap={voice.needsTap} onHear={voice.hearGreeting} onListen={voice.listen}
      ticketTitle={text.ticket} ticket={<div className={css.orderSlip}>{dish}<Label text={meal.name}/><ShopCoin/><Label text={coinText(meal.coins)}/></div>}
      onReply={setExchange} onAccept={accept} onDefer={() => { if (answering) setExchange('ordering'); setDeferred(true); }}/>}
    <LearningNotice/>{lock && <LockScreen reason={lock} onClose={() => setBlocked(undefined)}/>}
  </>;
}

export function RestaurantGame() {
  const { eaten, oldEaten } = useLunch();
  const { shop } = useShop();
  const [held, setHeld] = useState<number | null>(null);
  const sound = useSfx(effects);
  const ticket = held ?? eaten;
  return <main className={styles.page}><div className={css.frame}>
    <header className={`${styles.shopTop} ${css.head}`}>
      <LocaleLink className={styles.back} href="/games/vip#restaurant"><Label text={vip.backMap}/></LocaleLink>
      <h1><Label text={text.title}/></h1>
      <div className={styles.shopTools}><SoundToggle/><GameFullscreenButton/><div className={styles.wallet}><ShopCoin/><strong>{shop.coins}</strong><Label text={vip.till}/></div></div>
    </header>
    <Counter key={ticket} ticket={ticket} oldEaten={oldEaten} hold={() => setHeld(ticket)} next={() => setHeld(null)} sound={sound}/>
  </div></main>;
}
