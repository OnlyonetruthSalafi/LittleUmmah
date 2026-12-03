'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { LocaleLink, useDict } from '@/i18n/LocaleProvider';
import { allRequests, emptyGarden, gardenItems, GARDEN_KEY, readGarden } from '../garden/model';
import gardenLines from '../garden/lines.json';
import { meals, RESTAURANT_KEY } from '../restaurant/model';
import { emptyShop, fruitNames, menu, readLedger, SAVE_KEY, upgrades } from '../smoothie/model';
import { circuits } from '../race/driving';
import { draftKey, portCount, voyageFor } from '../harbor/model';
import { gameStorage, gameTestEnabled, isGamePage, switchGameProfile } from '../testMode';
import { Label } from '../vip/Labels';
import { useGameTestMode } from './useGameTestMode';
import { places } from '../vip/route';

function TestRoundPicker() {
  const path = usePathname();
  const { pick } = useDict();
  const place = places.find(p => path.endsWith(p.href))?.stop;
  if (!place) return null;
  const storage = gameStorage();
  const shop = readLedger(storage.getItem(SAVE_KEY));
  const options = place === 'shop' ? menu(shop).map(recipe => recipe.map(f => pick(fruitNames[f])).join(' + '))
    : place === 'garden' ? allRequests.map(r => pick(gardenLines.requests[r.id as keyof typeof gardenLines.requests]))
    : place === 'restaurant' ? meals.map(m => pick(m.name))
    : place === 'harbor' ? Array.from({length:portCount}, (_,i) => pick(voyageFor(i).port))
    : circuits.map(circuit => pick(circuit.name));
  function select(index: number) {
    if (!gameTestEnabled() || !options[index]) return;
    if (place === 'restaurant') {
      storage.setItem(RESTAURANT_KEY, JSON.stringify({ eaten: 0 }));
      storage.setItem(SAVE_KEY, JSON.stringify({ ...readLedger(storage.getItem(SAVE_KEY)), mealsServed: index }));
    }
    else if (place === 'garden') storage.setItem(GARDEN_KEY, JSON.stringify({
      ...readGarden(storage.getItem(GARDEN_KEY)), activeOrder: null, nextOrder: allRequests[index].id,
    }));
    else if (place === 'harbor') {
      storage.setItem(SAVE_KEY, JSON.stringify({ ...readLedger(storage.getItem(SAVE_KEY)), voyages:index }));
      storage.setItem(draftKey, '');
    } else {
      const current = readLedger(storage.getItem(SAVE_KEY));
      storage.setItem(SAVE_KEY, JSON.stringify(place === 'race' ? { ...current, races: index } : { ...current, served: index, menuStart: 0 }));
    }
    window.location.reload();
  }
  return <label className="inline-flex max-w-full flex-wrap items-center gap-2">
    <Label text={{ th: 'รอบทดสอบ', en: 'Test round' }}/>
    <select className="min-h-16 max-w-full rounded-xl border px-2" value="" onChange={e => select(Number(e.target.value))}>
      <option value="" disabled>{pick({ th: 'เลือกเพื่อเริ่มรอบใหม่', en: 'Choose a round' })}</option>
      {options.map((name, i) => <option key={i} value={i}>{name}</option>)}
    </select>
  </label>;
}

export function GameTestControls({ links = false }: { links?: boolean }) {
  const path = usePathname();
  const active = useGameTestMode();
  const { pick } = useDict();
  const [failed, setFailed] = useState(false);
  if (!isGamePage(path)) return null;
  const label = active ? { th: 'โหมดผู้พัฒนา · เปิด', en: 'Developer mode · On' } : { th: 'โหมดผู้พัฒนา · ปิด', en: 'Developer mode · Off' };
  function toggle() {
    try {
      switchGameProfile({
        [SAVE_KEY]: JSON.stringify({ ...emptyShop, coins: 999,
          ...Object.fromEntries(upgrades.map(({ id }) => [id, true])) }),
        [GARDEN_KEY]: JSON.stringify({ ...emptyGarden,
          ...Object.fromEntries(gardenItems.map(({ id }) => [id, true])) }),
        [RESTAURANT_KEY]: JSON.stringify({ eaten: 0 }),
      });
    } catch { setFailed(true); }
  }
  return <div className="flex flex-wrap items-center gap-2 bg-white px-3 py-1 text-ink" data-game-test-controls="">
    <button type="button" className="ui-pill min-h-16" aria-pressed={active} onClick={toggle}>
      <Label text={label}/>
    </button>
    {links && active && <nav className="flex flex-wrap gap-2" aria-label={pick({ th: 'ทางลัดทดสอบเกม VIP', en: 'VIP test shortcuts' })}>
      {places.map(p => <LocaleLink key={p.stop} className="ui-pill min-h-16" href={p.href}><Label text={p.name}/></LocaleLink>)}
    </nav>}
    {links && active && <TestRoundPicker/>}
    {failed && <span role="alert">{pick({ th: 'เบราว์เซอร์บันทึกโหมดทดสอบในแท็บนี้ไม่ได้', en: 'This tab could not save the test profile.' })}</span>}
  </div>;
}
