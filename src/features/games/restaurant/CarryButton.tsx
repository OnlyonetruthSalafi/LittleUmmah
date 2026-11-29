import { useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import css from './restaurant.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  onUse: () => void;
  dropOn?: 'dish' | 'customer';
};

/** The same object can be carried on a touch screen or activated with Enter/Space. */
export function CarryButton({ children, onUse, dropOn, ...props }: Props) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const moved = useRef(false);
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  function reset() { start.current = null; setOffset(null); }
  return <button {...props} type="button" data-carrying={!!offset || undefined}
    onPointerDown={e => {
      if (!dropOn || !e.isPrimary || e.button !== 0) return;
      moved.current = false;
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => {
      const from = start.current;
      if (!from || from.id !== e.pointerId) return;
      const x = e.clientX - from.x, y = e.clientY - from.y;
      if (!moved.current && Math.hypot(x, y) < 8) return;
      moved.current = true;
      setOffset({ x, y });
    }}
    onPointerUp={e => {
      if (start.current?.id !== e.pointerId) return;
      reset();
      if (moved.current && document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]')?.getAttribute('data-drop') === dropOn) onUse();
    }}
    onPointerCancel={() => { moved.current = true; reset(); }}
    onClick={e => { if (!e.detail || !moved.current) onUse(); moved.current = false; }}>
    <span className={css.carried} style={offset ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : undefined}>{children}</span>
  </button>;
}
