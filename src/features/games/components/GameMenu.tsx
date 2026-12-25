'use client';

import { useEffect, useRef } from 'react';
import { FullscreenIcon } from '@/components/icons/FullscreenIcon';
import { PauseIcon } from '@/components/icons/PauseIcon';
import { SpeakerIcon } from '@/components/icons/SpeakerIcon';
import { useDict } from '@/i18n/LocaleProvider';
import { useGameDisplay } from './GameViewport';

/*
  ปุ่มพักเกมปุ่มเดียว แทนปุ่มกลมที่เคยเรียงสองข้างจอ (เสียง เต็มจอ เลือกด่าน เริ่มใหม่)
  ฉากเกมจึงใช้พื้นที่ได้เกือบทั้งจอ — ระหว่างเปิดเมนู กระดานหยุดเดิน (GameShell ส่ง paused)
*/
export function GameMenu({ open, onOpenChange, sound, onSound, onRestart, onChoose }: {
  open: boolean; onOpenChange: (open: boolean) => void;
  sound: boolean; onSound: () => void; onRestart: () => void; onChoose?: () => void;
}) {
  const { t, sub } = useDict();
  const { expanded, toggle } = useGameDisplay();
  const dialog = useRef<HTMLDialogElement>(null);
  const text = t.games.menu, second = sub?.games.menu;
  const shell = t.games.shell, shellSecond = sub?.games.shell;
  useEffect(() => {
    const element = dialog.current;
    if (open && !element?.open) element?.showModal();
    if (!open && element?.open) element.close();
  }, [open]);
  // Leave the top layer before the page changes, so nothing stays above the next screen.
  const leave = (then: () => void) => () => { dialog.current?.close(); onOpenChange(false); then(); };
  return <>
    <button type="button" className="ui-round gc-menu-button" aria-haspopup="dialog" aria-label={text.open} title={text.open} onClick={() => onOpenChange(true)}><PauseIcon /></button>
    <dialog ref={dialog} className="gc-menu" aria-label={text.title} onClose={() => onOpenChange(false)}>
      <h2>{text.title}{second && <small lang="en">{second.title}</small>}</h2>
      <button type="button" className="gc-button gc-primary" data-menu="resume" onClick={() => dialog.current?.close()}>{text.resume}{second && <small lang="en">{second.resume}</small>}</button>
      <div className="gc-menu-grid">
        <button type="button" className="gc-button" data-menu="restart" onClick={leave(onRestart)}>{shell.restart}{shellSecond && <small lang="en">{shellSecond.restart}</small>}</button>
        {onChoose && <button type="button" className="gc-button" data-menu="choose" onClick={leave(onChoose)}>{shell.choose}{shellSecond && <small lang="en">{shellSecond.choose}</small>}</button>}
        <button type="button" className="gc-button" data-menu="sound" aria-pressed={sound} aria-label={shell.sound} onClick={onSound}><span className="gc-menu-icon"><SpeakerIcon on={sound} /></span><span>{sound ? shell.soundOn : shell.soundOff}{shellSecond && <small lang="en">{sound ? shellSecond.soundOn : shellSecond.soundOff}</small>}</span></button>
        <button type="button" className="gc-button" data-menu="fullscreen" onClick={leave(toggle)}><span className="gc-menu-icon"><FullscreenIcon active={expanded} /></span><span>{expanded ? t.games.rotate.exitFullscreen : t.games.rotate.fullscreen}{sub && <small lang="en">{expanded ? sub.games.rotate.exitFullscreen : sub.games.rotate.fullscreen}</small>}</span></button>
      </div>
    </dialog>
  </>;
}
