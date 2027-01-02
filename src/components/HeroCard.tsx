import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { getAttributeMeta } from '../lib/data';
import type { Hero } from '../lib/types';
import { assetUrl } from '../lib/utils';
import {
  HERO_PORTRAIT_CROP_CLASS,
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { ElementBadge } from './ElementBadge';

export function HeroCard({ hero, eager = false }: { hero: Hero; eager?: boolean }) {
  const { t } = useI18n();
  const meta = getAttributeMeta(hero.attribute);

  return (
    <Link
      to={`/heroes/${hero.slug}`}
      data-hero={hero.slug}
      data-element={hero.element ?? undefined}
      data-badge-kind="o2"
      data-upcoming={hero.upcoming ? 'true' : undefined}
      {...heroRarityDataAttrs(hero.initialStars)}
      className={`portrait-card aspect-[328/526] ${heroRarityBorderClass(hero.initialStars)}`}
      aria-label={`${hero.name} — ${t.card.o2}`}
    >
      <img
        src={assetUrl(hero.image)}
        alt={hero.name}
        width={328}
        height={526}
        className={HERO_PORTRAIT_CROP_CLASS}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <span className="portrait-vignette" aria-hidden="true" />
      <span className="portrait-meta">
        <span className="portrait-attr">{t.attributes.short[meta.key]}</span>
        <ElementBadge element={hero.element} size="sm" />
      </span>
      {hero.upcoming ? (
        <span className="portrait-badge-stack">
          <span className="portrait-badge portrait-badge--portal" data-testid="hero-upcoming-badge">
            {t.card.upcoming}
          </span>
          <span className="portrait-badge portrait-badge--o2">{t.card.o2}</span>
        </span>
      ) : (
        <span className="portrait-badge portrait-badge--o2">{t.card.o2}</span>
      )}
      <span className="portrait-name">{hero.name}</span>
    </Link>
  );
}
