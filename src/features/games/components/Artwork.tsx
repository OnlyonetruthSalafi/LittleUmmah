import { WorkshopPreview } from './MillGalleryScenes';
import { MachinePostcard } from './ToyMachineScenes';
import marbleRunCover from '../../../../public/games/hub/marble-run.webp';
import { GameImage as Image } from './GameImage';
import { GameIcon } from '@/components/icons/GameIcon';
import { GameShape } from '@/components/icons/GameShape';
import type { GameIconName } from '@/lib/games';
import { gameAssets, type GameSlug } from '../data/catalog';
import { type Visual } from '../data/content';

const objectImages = new Set(['moon', 'sparkle', 'mushaf', 'lantern', 'jug', 'mat', 'letters', 'maze']);

export function ObjectArt({ visual, recessed = false }: { visual: Visual; recessed?: boolean }) {
  if (visual.kind === 'bead') return <span className="gc-object" aria-hidden="true" style={{ width: `calc(${visual.size ?? 1} * var(--gc-art-width, 100%))` }}>
    <Image src={visual.value} alt="" width={192} height={192} sizes="(max-height: 550px) 80px, 140px" draggable={false} />
  </span>;
  if (visual.kind === 'text') return <span className="gc-letter" lang={/[\u0600-\u06ff]/.test(visual.value) ? 'ar' : undefined} dir="auto">{visual.value}</span>;
  if (visual.kind === 'piece') {
    const columns = visual.columns ?? 2, rows = visual.rows ?? 2, index = visual.index ?? 0;
    return <span className="gc-piece" style={{ backgroundImage: `url(${gameAssets.puzzle})`, backgroundSize: `${columns * 100}% ${rows * 100}%`, backgroundPosition: `${(index % columns) * 100 / (columns - 1)}% ${Math.floor(index / columns) * 100 / (rows - 1)}%` }} />;
  }
  return <span className={`gc-object ${visual.kind === 'icon' ? 'gc-object-raster' : ''}`} style={visual.size ? { width: `calc(${visual.size} * var(--gc-art-width, 100%))` } : undefined} aria-hidden="true">{visual.kind === 'shape' ? <GameShape shape={visual.value} color={visual.color} recessed={recessed} /> : objectImages.has(visual.value) ? <><Image src={`/games/common/objects/${visual.value}.webp`} alt="" width={256} height={256} sizes="(max-width: 639px) 90px, 140px" draggable={false} />{visual.value === 'letters' && <span className="gc-object-arabic" lang="ar" dir="rtl">ا</span>}</> : <GameIcon name={visual.value as GameIconName | 'sparkle'} />}</span>;
}

/** large = ภาพหลักของหน้าเลือกด่าน (LCP): โหลดทันทีด้วยลำดับสูง — คู่มือ Next 16 ให้ใช้ loading/fetchPriority แทน preload
 *  sizes: กรอบภาพเกาะของหน้าที่เรียกใช้ (CSS px) — ค่าเริ่มต้นของ large คือฉาก VoiceIntro ที่เกาะกว้างเกือบเต็มจอ */
export function Thumbnail({ slug, large = false, eager = false, sizes }: { slug: GameSlug; large?: boolean; eager?: boolean; sizes?: string }) {
  if (slug === 'coin-box' || slug === 'find-object') return <div className="gc-diorama machine-cover" aria-hidden="true"><WorkshopPreview slug={slug} cover/></div>;
  if (slug === 'sort' || slug === 'arabic-match') return <div className="gc-diorama machine-cover" aria-hidden="true"><MachinePostcard slug={slug} cover/></div>;
  return <div className="gc-diorama" aria-hidden="true">
    <Image src={slug === 'marble-run' ? marbleRunCover.src : `/games/hub/${slug}.webp`} alt="" fill sizes={sizes ?? (large ? '(max-width: 639px) 85vw, 480px' : '(max-width: 639px) 46vw, (max-width: 1000px) 31vw, 290px')}
      {...(large ? { loading: 'eager' as const, fetchPriority: 'high' as const } : eager ? { loading: 'eager' as const } : {})} />
  </div>;
}
