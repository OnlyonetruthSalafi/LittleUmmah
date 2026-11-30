import { useDict } from '@/i18n/LocaleProvider';
import { ObjectArt } from './Artwork';
import type { Visual } from '../data/content';
import type { GameSlug } from '../data/catalog';
import { gamePresentation } from '../data/presentation';

function LevelMarker({ slug, index }: { slug: GameSlug; index: number }) {
  let sample: Visual | undefined;
  if (slug === 'find-object') sample = index === 2 ? { kind: 'text', value: '?' } : { kind: 'icon', value: 'lantern' };
  return <span className="gc-level-number" aria-hidden="true" data-shadow={slug === 'find-object' && index === 1}>
    {sample ? <ObjectArt visual={sample} /> : index + 1}
  </span>;
}

export function LevelChoices({ slug, level, onLevel }: { slug: GameSlug; level: number; onLevel: (level: number) => void }) {
  const { t, sub, pick } = useDict();
  const theme = gamePresentation[slug];
  const levels = theme.levels.slice(0, theme.levelCount ?? 3);
  if (levels.length < 2 || theme.journey) return null;
  return <fieldset className="gc-level-path">
        <legend className="sr-only">{t.games.intro.choose} {sub && <span lang="en">{sub.games.intro.choose}</span>}</legend>
        <div className="gc-level-stones">{levels.map((label, i) => <button type="button" key={i} className="gc-level-stone" aria-pressed={level === i + 1} onClick={() => onLevel(i + 1)}>
          <LevelMarker slug={slug} index={i} />
          <span className="sr-only">{t.games.intro.level} {i + 1}: </span><strong>{pick(label)}</strong>{sub && <small lang="en">{label.en}</small>}
          {level === i + 1 && <span className="gc-level-selected" aria-hidden="true">✓</span>}
        </button>)}</div>
      </fieldset>;
}
