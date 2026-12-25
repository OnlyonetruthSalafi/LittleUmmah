import Image from 'next/image';
import { LocaleLink } from '@/i18n/LocaleProvider';
import { vip } from './content';
import { Label } from './Labels';

/** Teacher Nuri and friends stand on the beach in front of the island. Heights are a share of the cast box. */
const cast = [
  { name: 'safi', width: 288, height: 217, size: '56%' },
  { name: 'hadi', width: 230, height: 320, size: '92%' },
  { name: 'nuri', width: 315, height: 320, size: '100%' },
  { name: 'sabir', width: 346, height: 320, size: '88%' },
] as const;

/** ใบสุดท้ายของแถวเกมในล็อบบี้ (สไตล์ .gl-vip อยู่ใน games-hub.css) */
export function ZoneCard() {
  const open = process.env.NODE_ENV === 'development';
  return <section id="vip-zone" className="gl-vip" aria-labelledby="vip-title">
    <LocaleLink href="/games/vip" data-game-link prefetch={false} className="gh-card">
      {/* The title and invitation below say everything the picture shows. */}
      <div className="gh-card-art" aria-hidden="true">
        <Image src="/games/vip/card/island.webp" alt="" fill sizes="480px" className="gl-vip-island" />
        <div className="gl-vip-cast">
          {cast.map(({ name, width, height, size }) => <Image key={name} src={`/games/vip/card/${name}.webp`} alt=""
            width={width} height={height} style={{ height: size }} />)}
        </div>
        <span className="gh-age gl-vip-badge"><svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M3 8l4.5 3.5L12 4l4.5 7.5L21 8l-2 11H5Z" fill="#ffd56b" stroke="#a66a12" strokeWidth="1.6" strokeLinejoin="round" />
        </svg><Label text={vip.zone} /></span>
      </div>
      <div className="gh-card-copy">
        <h2 id="vip-title" className="gh-card-title"><Label text={vip.mystery} /></h2>
        <span className="gl-vip-go"><Label text={open ? vip.explore : vip.comingSoon} /></span>
      </div>
    </LocaleLink>
  </section>;
}
