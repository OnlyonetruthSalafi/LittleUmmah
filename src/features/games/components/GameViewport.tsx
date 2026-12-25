'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { FullscreenIcon } from '@/components/icons/FullscreenIcon';
import { useMediaFullscreen } from '@/components/useMediaFullscreen';
import { useDict } from '@/i18n/LocaleProvider';

const GameDisplay = createContext<{
  expanded: boolean;
  toggle: () => void;
  enterOnTouch: () => void;
  /** เกมล่าสุดที่เปิดจากล็อบบี้ กลับมาแล้วแถวเกมอยู่ที่การ์ดเดิม */
  lastGameRef: RefObject<string | null>;
} | null>(null);

/*
  ตัวคุมเต็มจอตัวเดียวของทั้งเกาะเกม อยู่ใน games/layout ซึ่งไม่ถูกถอดตอนสลับหน้า
  เข้าเกม → กลับล็อบบี้ → เข้าเกมใหม่ จึงเต็มจอต่อเนื่องแบบแอป ออกจากเกาะเกมแล้วเลิกเต็มจอเอง
  เด็กออกจากเต็มจอเอง = ไม่ดึงกลับเข้าไปอีกจนกว่าจะออกจากเกาะเกม
*/
export function GameFullscreenHost({ children }: { children: ReactNode }) {
  const { playerRef, mode, expanded, enter, exit } = useMediaFullscreen();
  const autoEntered = useRef(false);
  const lastGameRef = useRef<string | null>(null);
  useEffect(() => {
    if (mode !== 'viewport') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) void exit();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mode, exit]);

  function toggle() {
    autoEntered.current = true;
    if (expanded) void exit();
    else void enter();
  }
  function enterOnTouch() {
    if (autoEntered.current || !window.matchMedia('(pointer: coarse)').matches) return;
    autoEntered.current = true;
    void enter();
  }
  return <GameDisplay.Provider value={{ expanded, toggle, enterOnTouch, lastGameRef }}>
    <div ref={playerRef} className="gc-host" data-expanded={expanded || undefined}>{children}</div>
  </GameDisplay.Provider>;
}

/** กรอบของหนึ่งเกม: พื้นที่ปลอดกล้อง/ขอบจอ และความสูงที่เกมใช้ได้ */
export function GameViewport({ children }: { children: ReactNode }) {
  const { expanded } = useGameDisplay();
  return <div className="gc-viewport" data-expanded={expanded || undefined}>{children}</div>;
}

export function useGameDisplay() {
  const display = useContext(GameDisplay);
  if (!display) throw new Error('Game controls require GameFullscreenHost');
  return display;
}

export function GameFullscreenButton() {
  const { expanded, toggle } = useGameDisplay();
  const { t } = useDict();
  const label = expanded ? t.games.rotate.exitFullscreen : t.games.rotate.fullscreen;
  return <button type="button" className="ui-round gc-fullscreen" onClick={toggle} aria-label={label} title={label}>
    <FullscreenIcon active={expanded} width={28} height={28} />
  </button>;
}
