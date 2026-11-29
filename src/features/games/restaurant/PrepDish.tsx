import { useRef, useState, type CSSProperties } from 'react';
import { WorkDish } from './KitchenArt';
import type { Kitchen, Meal } from './model';
import css from './restaurant.module.css';

type Props = { meal: Meal; kitchen: Kitchen; label: string; onStep: () => void };

/** Stir along the bowl, press down to mash, or use a click for each movement. */
export function PrepDish({ meal, kitchen, label, onStep }: Props) {
  const drag = useRef<{ id: number; lastX: number; lastY: number; distance: number; stepped: boolean } | null>(null);
  const skipClick = useRef(false);
  const [tilt, setTilt] = useState(0);
  const mash = kitchen.tool === 'masher';
  return <button type="button" className={css.tool} aria-label={label}
    style={{ '--utensil-tilt': tilt + 'deg' } as CSSProperties}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      skipClick.current = false;
      drag.current = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY, distance: 0, stepped: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.lastX, dy = e.clientY - d.lastY;
      d.lastX = e.clientX; d.lastY = e.clientY;
      d.distance += mash ? Math.max(0, dy) : Math.hypot(dx, dy);
      setTilt(old => Math.max(-18, Math.min(18, old + (mash ? dy : dx))));
      if (d.distance >= 34) { d.distance = 0; d.stepped = true; onStep(); }
    }}
    onPointerUp={e => {
      if (drag.current?.id !== e.pointerId) return;
      skipClick.current = drag.current.stepped; drag.current = null; setTilt(0);
    }}
    onPointerCancel={() => { drag.current = null; skipClick.current = true; setTilt(0); }}
    onClick={e => { if (e.detail === 0 || !skipClick.current) onStep(); skipClick.current = false; }}>
    <WorkDish meal={meal} kitchen={kitchen} finished={false}/>
  </button>;
}
