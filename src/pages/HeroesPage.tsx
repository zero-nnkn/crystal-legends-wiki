import { useDeferredValue, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { interpolate, useI18n } from '../lib/i18n';
import { HERO_POSITIONS, heroesOrdered, heroMatchesQuery } from '../lib/data';
import type { AttributeKey, HeroElement, HeroPosition } from '../lib/types';
import { Breadcrumbs, EmptyState, PageHeader } from '../components/ui';
import { HeroFilterBar } from '../components/Filters';
import { HeroCard } from '../components/HeroCard';
import { HERO_ELEMENTS } from '../components/ElementBadge';
import { IconSwords } from '../components/Icons';
import { RECENTLY_UPDATED_HERO_SLUGS } from '../data/recentHeroUpdates';

const VALID_ATTRIBUTES = new Set<string>(['strength', 'agility', 'intelligence']);
const VALID_ELEMENTS = new Set<string>(HERO_ELEMENTS);
const VALID_POSITIONS = new Set<string>(HERO_POSITIONS);
const VALID_STARS = new Set<string>(['1', '2', '3']);

// TEMPORARY — "Recently Updated First" default sort. Delete this block and
// import RECENTLY_UPDATED_HERO_SLUGS (src/data/recentHeroUpdates.ts) once all
// 111 heroes have updated Promotion Gear.
const RECENT_HERO_RANK = new Map(
  RECENTLY_UPDATED_HERO_SLUGS.map((slug, index) => [slug, index]),
);
const heroesDefaultOrder = heroesOrdered
  .map((hero, index) => ({ hero, index }))
  .sort((a, b) => {
    const aRank = RECENT_HERO_RANK.get(a.hero.slug);
    const bRank = RECENT_HERO_RANK.get(b.hero.slug);
    if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
    if (aRank !== undefined) return -1;
    if (bRank !== undefined) return 1;
    return a.index - b.index;
  })
  .map((entry) => entry.hero);

export function HeroesPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const attributeParam = searchParams.get('attribute') ?? '';
  const attributeFilter: AttributeKey | 'all' = VALID_ATTRIBUTES.has(attributeParam)
    ? (attributeParam as AttributeKey)
    : 'all';
  const elementParam = searchParams.get('element') ?? '';
  const elementFilter: HeroElement | 'all' = VALID_ELEMENTS.has(elementParam)
    ? (elementParam as HeroElement)
    : 'all';
  const positionParam = searchParams.get('position') ?? '';
  const positionFilter: HeroPosition | 'all' = VALID_POSITIONS.has(positionParam)
    ? (positionParam as HeroPosition)
    : 'all';
  const starsParam = searchParams.get('stars') ?? '';
  const starsFilter: 1 | 2 | 3 | 'all' = VALID_STARS.has(starsParam)
    ? (Number(starsParam) as 1 | 2 | 3)
    : 'all';
  const deferredQuery = useDeferredValue(query);

  const updateParam = (key: string, value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === 'all') next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  };

  const resetFilters = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('q');
        next.delete('attribute');
        next.delete('element');
        next.delete('position');
        next.delete('stars');
        return next;
      },
      { replace: true },
    );
  };

  const filtered = useMemo(
    () =>
      heroesDefaultOrder.filter((hero) => {
        if (attributeFilter !== 'all' && hero.attribute !== attributeFilter) return false;
        if (elementFilter !== 'all' && hero.element !== elementFilter) return false;
        if (positionFilter !== 'all' && hero.position !== positionFilter) return false;
        if (starsFilter !== 'all' && hero.initialStars !== starsFilter) return false;
        if (deferredQuery.trim() && !heroMatchesQuery(hero, deferredQuery)) return false;
        return true;
      }),
    [attributeFilter, elementFilter, positionFilter, starsFilter, deferredQuery],
  );

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[{ label: t.heroes.breadcrumbRoot, to: '/' }, { label: t.heroes.breadcrumb }]}
      />

      <PageHeader
        title={t.heroes.title}
        meta={interpolate(t.heroes.count, { count: filtered.length })}
      />

      <div className="pb-1">
        <HeroFilterBar
          query={query}
          onQueryChange={(value) => updateParam('q', value)}
          attribute={attributeFilter}
          onAttributeChange={(value) => updateParam('attribute', value)}
          element={elementFilter}
          onElementChange={(value) => updateParam('element', value)}
          position={positionFilter}
          onPositionChange={(value) => updateParam('position', value)}
          stars={starsFilter}
          onStarsChange={(value) => updateParam('stars', value === 'all' ? '' : String(value))}
          onReset={resetFilters}
          searchPlaceholder={t.heroes.searchPlaceholder}
          testId="heroes-filter-bar"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<IconSwords size={24} />}
          title={t.heroes.empty}
          hint={t.heroes.emptyHint}
          action={
            <button type="button" onClick={resetFilters} className="btn btn-ink">
              {t.heroes.reset}
            </button>
          }
        />
      ) : (
        <div className="hero-grid" data-testid="hero-grid">
          {filtered.map((hero, index) => (
            <HeroCard key={hero.id} hero={hero} eager={index < 8} />
          ))}
        </div>
      )}
    </div>
  );
}
