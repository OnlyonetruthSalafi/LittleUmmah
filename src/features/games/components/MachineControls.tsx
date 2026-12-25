import { useEffect, useEffectEvent, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { useDict } from '@/i18n/LocaleProvider';
import type { Label } from '../data/catalog';

export function MachineLabel({ label }: { label: Label }) {
  const { pick, sub } = useDict();
  return <>{pick(label)}{sub && <small lang="en">{label.en}</small>}</>;
}

/** ปุ่มที่เป็นของในฉาก: x,y คือจุดกลาง w,h คือขนาด หน่วยเดียวกับฉาก 1000 × 500
 *  tag = ป้ายสั้นติดของชิ้นนั้น · cue = ขอบทองบอกว่าใช้ได้ตอนนี้ */
export function SceneButton({ x, y, w, h, tag, cue, ready, onPress, children, ...rest }: {
  x: number; y: number; w: number; h: number; tag?: Label; cue?: boolean; ready: boolean; onPress: () => void; children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>) {
  return <button type="button" className="scene-button" aria-disabled={!ready} data-cue={cue || undefined} {...rest}
    style={{ left: x/10+'%', top: y/5+'%', width: w/10+'%', height: h/5+'%' } as CSSProperties} onClick={() => { if (ready) onPress(); }}>
    {children}{tag && <span className="scene-tag"><MachineLabel label={tag}/></span>}
  </button>;
}

// Each physical stroke must settle before the next control can operate.
export function useMachineStep(phase: string, paused: boolean, duration: number, settle: () => void) {
  const onSettle = useEffectEvent(settle);
  useEffect(() => {
    if (paused || !duration) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(onSettle, reduced ? 80 : duration);
    return () => window.clearTimeout(timer);
  }, [phase, paused, duration]);
}
