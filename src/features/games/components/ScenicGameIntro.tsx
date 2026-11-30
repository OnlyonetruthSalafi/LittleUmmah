import dynamic from 'next/dynamic';
import type { GameSlug } from '../data/catalog';
import { SpeakerIcon } from '@/components/icons/SpeakerIcon';
import { useDict } from '@/i18n/LocaleProvider';
import { gamePresentation } from '../data/presentation';
import { GameImage } from './GameImage';
import railway from '../data/railway.json';
import { MachinePostcard } from './ToyMachineScenes';
import { WorkshopPreview } from './MillGalleryScenes';
import { Thumbnail } from './Artwork';

const MarblePractice = dynamic(() => import('./MarblePractice'));

export function ScenicGameIntro({ slug, level, onLevel, onStart, onListen, soundOn, paused }: {
  paused: boolean;
  slug: GameSlug; level: number; onLevel: (level: number) => void; onStart: () => void; onListen: () => void; soundOn: boolean;
}) {
  const { t, sub, pick } = useDict();
  const { world, description, levels, journey } = gamePresentation[slug];
  const scene = slug === 'track-builder' ? '/games/track-builder/' + railway.routes[level - 1].scene + '.webp'
    : slug === 'canal-lock' || slug === 'sandcastle' ? '/games/' + slug + '/level-' + level + '.webp' : undefined;
  return <section className="harbor-intro" aria-labelledby="gc-adventure-title">
    <div className="harbor-preview">{slug === 'coin-box' || slug === 'find-object' ? <WorkshopPreview slug={slug} level={level}/> : slug === 'sort' || slug === 'arabic-match' ? <MachinePostcard slug={slug} level={level}/> : slug === 'marble-run' ? <MarblePractice paused={paused}/> :
      scene ? <GameImage className="harbor-postcard" src={scene} width={1120} height={560} alt="" loading="eager" sizes="(max-height: 550px) 35vw, 46vw" /> :
      <Thumbnail slug={slug} large sizes="(max-height: 520px) 28vw, 42vw"/>}</div>
    <div className="harbor-brief">
      <div className="harbor-copy"><h2 id="gc-adventure-title">{pick(world)}{sub && <small lang="en">{world.en}</small>}</h2>
      <p>{pick(description)}{sub && <small lang="en">{description.en}</small>}</p></div>
      {journey ? <p className="mill-itinerary">{pick(levels[level-1])}{sub && <small lang="en">{levels[level-1].en}</small>}</p> : <fieldset className="harbor-levels">
        <legend className="sr-only">{t.games.intro.choose}</legend>
        {levels.map((label, i) => <button type="button" key={i} aria-pressed={level === i + 1}
          className="harbor-level" onClick={() => onLevel(i + 1)}>
          <span className="harbor-level-index" aria-hidden="true">{level === i + 1 ? '✓' : i + 1}</span>
          {pick(label)}{sub && <small lang="en">{label.en}</small>}
        </button>)}
      </fieldset>}
      <div className="harbor-actions">
        <button type="button" className="gc-button gc-primary harbor-start" onClick={() => onStart()}>
          {t.games.intro.play}{sub && <small lang="en">{sub.games.intro.play}</small>}
        </button>
        {soundOn && <button type="button" className="ui-round" aria-label={t.games.intro.listen} onClick={onListen}><SpeakerIcon /></button>}
      </div>
    </div>
  </section>;
}
