import { useEffect, useEffectEvent } from 'react';
import { useDict } from '@/i18n/LocaleProvider';
import type { Label } from '../data/catalog';

export function MachineLabel({ label }: { label: Label }) {
  const { pick, sub } = useDict();
  return <>{pick(label)}{sub && <small lang="en">{label.en}</small>}</>;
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
