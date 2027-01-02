import { useMemo, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { interpolate, useI18n, type Lang } from '../lib/i18n';
import {
  forecastFeaturedAwakenings,
  forecastFile,
  forecastGear,
  forecastPendingAwakenings,
  forecastUpcomingHeroes,
  heroesBySlug,
  scheduleEntries,
} from '../lib/data';
import type {
  EquipmentCategory,
  ForecastAwakening,
  ForecastGearItem,
  ForecastUpcomingHero,
  ScheduleEntry,
} from '../lib/types';
import { assetUrl, cx, formatDate } from '../lib/utils';
import {
  heroRarityBorderClass,
  heroRarityDataAttrs,
  type HeroRarityBorderInput,
} from '../lib/heroRarityBorder';
import { Breadcrumbs } from '../components/ui';
import { GearArtwork } from '../components/GearArtwork';

type Highlight = 'teal' | 'gold' | 'none';
type PillTone = 'teal' | 'gold';

const GRID_CLASS =
  'grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8';

function formatForecastDate(iso: string, lang: Lang): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  if (lang === 'vi') return formatDate(iso);
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatShortDate(iso: string, lang: Lang): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  if (lang === 'vi') return `${match[3]}/${match[2]}`;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function VisualTile({
  testId,
  slug,
  name,
  image,
  subline,
  href,
  highlight = 'none',
  pill,
  pillTone = 'teal',
  gearCategory,
  baseStars,
  dateAttr,
  categoryAttr,
  featuredAttr,
}: {
  testId: string;
  slug: string;
  name: string;
  image: string;
  subline?: ReactNode;
  href?: string | null;
  highlight?: Highlight;
  pill?: string;
  pillTone?: PillTone;
  gearCategory?: EquipmentCategory;
  /** Base stars when the hero exists in heroes.json / has known base stars. */
  baseStars?: HeroRarityBorderInput;
  dateAttr?: string;
  categoryAttr?: string;
  featuredAttr?: boolean;
}) {
  const { t } = useI18n();
  const toneClass =
    highlight === 'teal'
      ? 'border-2 border-teal bg-tealwash/35 hover:border-tealdeep'
      : highlight === 'gold'
        ? 'border-2 border-amber bg-amberwash/35 hover:border-amberdeep'
        : 'border border-borderwarm/90 bg-paper/80 hover:border-teal/60 hover:bg-paper';
  const className = cx(
    'group flex h-full min-w-0 flex-col rounded-xl p-2.5 text-left transition-colors',
    toneClass,
  );
  const content = (
    <>
      {gearCategory ? (
        <GearArtwork
          image={image}
          name={name}
          alt={interpolate(t.forecast.heroArtAlt, { name })}
          category={gearCategory}
          className="rounded-lg border border-amber/35"
          imageTestId="forecast-tile-image"
          loading="eager"
        />
      ) : (
        <span
          data-testid="forecast-tile-frame"
          {...heroRarityDataAttrs(baseStars)}
          className={cx(
            'relative block aspect-square w-full overflow-hidden rounded-lg bg-[#2a1a0e]',
            heroRarityBorderClass(baseStars),
          )}
        >
          <img
            data-testid="forecast-tile-image"
            src={assetUrl(image)}
            alt={interpolate(t.forecast.heroPortrait, { name })}
            className="h-full w-full scale-[1.08] object-cover object-[50%_30%]"
            loading="eager"
            decoding="async"
          />
          {pill && (
            <span
              data-testid="forecast-tile-pill"
              className={cx(
                'absolute left-1 top-1 inline-flex max-w-[calc(100%-0.5rem)] items-center truncate rounded-md px-1.5 py-0.5 text-[9px] font-extrabold leading-none tracking-[0.02em] shadow-[0_1px_2px_rgba(21,13,7,0.35)]',
                pillTone === 'gold' ? 'bg-amber text-[#2b1a0e]' : 'bg-teal text-ivory',
              )}
            >
              {pill}
            </span>
          )}
        </span>
      )}
      <span className="mt-1.5 flex min-w-0 flex-1 flex-col">
        <span
          data-testid="forecast-tile-name"
          className="min-h-[2.5em] whitespace-normal break-normal text-xs font-semibold leading-tight text-ink sm:text-[13px]"
        >
          {name}
        </span>
        {subline && (
          <span
            data-testid="forecast-tile-sub"
            className="mt-1 flex min-w-0 items-start gap-1 text-[10px] font-semibold leading-tight text-muted"
          >
            <span className="min-w-0 whitespace-normal break-normal">{subline}</span>
          </span>
        )}
      </span>
    </>
  );
  const dataProps = {
    'data-testid': testId,
    'data-slug': slug,
    'data-name': name,
    'data-highlight': highlight,
    'data-date': dateAttr,
    'data-category': categoryAttr,
    'data-featured': featuredAttr === undefined ? undefined : String(featuredAttr),
  };
  if (href) {
    return (
      <Link to={href} {...dataProps} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <div {...dataProps} className={className}>
      {content}
    </div>
  );
}

function SectionHeading({ id, title, count }: { id: string; title: string; count: number }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between gap-3 border-b border-borderwarm/70 pb-1.5">
      <h2 id={id} className="text-[16px] font-extrabold tracking-tight text-ink sm:text-[17px]">
        {title}
      </h2>
      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-muted">
        {interpolate(t.forecast.itemCount, { count })}
      </span>
    </div>
  );
}

export function ForecastPage() {
  const { t, lang } = useI18n();

  const excludedAwakeningSlugs = useMemo(() => {
    const excluded = new Set(forecastFile.awakenings.excludedGlobal ?? []);
    ['little', 'pudge', 'blue-pudge'].forEach((slug) => excluded.add(slug));
    return excluded;
  }, []);

  const upcomingHeroes = useMemo(() => {
    const morphling = heroesBySlug.get('morphling');
    const first = {
      key: 'morphling',
      slug: morphling?.slug ?? 'morphling',
      name: morphling?.name ?? 'Morphling',
      image: morphling?.image ?? 'images/heroes/morphling.jpg',
      date: forecastFile.meta.morphlingGlobalDate,
      href: morphling ? `/heroes/${morphling.slug}` : null,
    };
    const rest = forecastUpcomingHeroes.map((hero: ForecastUpcomingHero) => ({
      key: hero.slug,
      slug: hero.slug,
      name: hero.name,
      image: hero.image,
      date: hero.globalReleaseDate,
      href: heroesBySlug.has(hero.slug) ? `/heroes/${hero.slug}` : null,
    }));
    return [first, ...rest];
  }, []);

  const soulChestEntries = useMemo(() => {
    return scheduleEntries
      .filter((entry: ScheduleEntry) => entry.globalChest3Status === 'upcoming')
      .slice()
      .sort((a, b) => a.globalChest3Date.localeCompare(b.globalChest3Date))
      .map((entry: ScheduleEntry) => {
        const hero = heroesBySlug.get(entry.heroSlug ?? entry.slug);
        return {
          key: entry.id,
          slug: hero?.slug ?? entry.heroSlug ?? entry.slug,
          name: hero?.name ?? entry.name,
          image: hero?.image ?? `images/heroes/${entry.heroSlug ?? entry.slug}.jpg`,
          date: entry.globalChest3Date,
          href: hero ? `/heroes/${hero.slug}` : null,
        };
      });
  }, []);

  const featuredAwakenings = useMemo(
    () => forecastFeaturedAwakenings.filter((item: ForecastAwakening) => !excludedAwakeningSlugs.has(item.slug)),
    [excludedAwakeningSlugs],
  );
  const pendingAwakenings = useMemo(
    () => forecastPendingAwakenings.filter((item: ForecastAwakening) => !excludedAwakeningSlugs.has(item.slug)),
    [excludedAwakeningSlugs],
  );
  const gearItems = forecastGear as ForecastGearItem[];

  const jumpLink = (id: string, label: string) => (
    <a
      key={id}
      href={`#${id}`}
      data-testid={`forecast-jump-${id}`}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        const target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${id}`);
      }}
      className="inline-flex items-center rounded-full border border-borderwarm bg-paper/85 px-2.5 py-1 text-[12px] font-bold leading-none text-inksoft transition-colors hover:border-teal/60 hover:bg-tealwash/60 hover:text-tealdeep sm:px-3 sm:py-1.5"
    >
      {label}
    </a>
  );

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[{ label: t.heroes.breadcrumbRoot, to: '/' }, { label: t.forecast.breadcrumb }]}
      />

      <header className="space-y-2.5 border-b border-borderwarm/70 pb-3">
        <div>
          <h1
            data-testid="forecast-title"
            className="text-[25px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]"
          >
            {t.forecast.title}
          </h1>
          <p data-testid="forecast-note" className="mt-1 text-[12.5px] leading-relaxed text-muted sm:text-[13px]">
            {t.forecast.note}
          </p>
        </div>
        <nav
          aria-label={t.forecast.jumpNavLabel}
          data-testid="forecast-jump-pills"
          className="flex flex-wrap items-center gap-1.5"
        >
          {jumpLink('upcoming-heroes', t.forecast.jumpUpcomingHeroes)}
          {jumpLink('soul-chest', t.forecast.jumpSoulChest)}
          {jumpLink('awakenings', t.forecast.jumpAwakenings)}
          {jumpLink('gear', t.forecast.jumpGear)}
        </nav>
      </header>

      <div className="space-y-6">
        <section
          id="upcoming-heroes"
          aria-labelledby="forecast-upcoming-heading"
          data-testid="forecast-section-upcoming-heroes"
          className="scroll-mt-16 space-y-2.5"
        >
          <SectionHeading
            id="forecast-upcoming-heading"
            title={t.forecast.sectionUpcomingHeroes}
            count={upcomingHeroes.length}
          />
          <div className={GRID_CLASS} data-testid="forecast-upcoming-grid">
            {upcomingHeroes.map((hero, index) => (
              <VisualTile
                key={hero.key}
                testId="forecast-upcoming-tile"
                slug={hero.slug}
                name={hero.name}
                image={hero.image}
                href={hero.href}
                baseStars={heroesBySlug.get(hero.slug)?.initialStars}
                highlight={index === 0 ? 'teal' : 'none'}
                pill={index === 0 ? t.forecast.pillUpcoming : undefined}
                pillTone="teal"
                dateAttr={hero.date}
                subline={formatForecastDate(hero.date, lang)}
              />
            ))}
          </div>
        </section>

        <section
          id="soul-chest"
          aria-labelledby="forecast-soul-chest-heading"
          data-testid="forecast-section-soul-chest"
          className="scroll-mt-16 space-y-2.5"
        >
          <SectionHeading
            id="forecast-soul-chest-heading"
            title={t.forecast.sectionSoulChest}
            count={soulChestEntries.length}
          />
          <div className={GRID_CLASS} data-testid="forecast-soul-chest-grid">
            {soulChestEntries.map((entry, index) => (
              <VisualTile
                key={entry.key}
                testId="forecast-soul-chest-tile"
                slug={entry.slug}
                name={entry.name}
                image={entry.image}
                href={entry.href}
                baseStars={heroesBySlug.get(entry.slug)?.initialStars}
                highlight={index === 0 ? 'gold' : 'none'}
                pill={index === 0 ? t.forecast.pillNext : undefined}
                pillTone="gold"
                dateAttr={entry.date}
                subline={formatForecastDate(entry.date, lang)}
              />
            ))}
          </div>
        </section>

        <section
          id="awakenings"
          aria-labelledby="forecast-awakenings-heading"
          data-testid="forecast-section-awakenings"
          className="scroll-mt-16 space-y-2.5"
        >
          <SectionHeading
            id="forecast-awakenings-heading"
            title={t.forecast.sectionAwakenings}
            count={featuredAwakenings.length + pendingAwakenings.length}
          />
          <Link
            to="/tools"
            data-testid="forecast-tools-link"
            className="inline-flex items-center gap-1 rounded-full border border-borderwarm bg-paper/85 px-2.5 py-1 text-[12px] font-bold leading-none text-inksoft transition-colors hover:border-teal/60 hover:bg-tealwash/60 hover:text-tealdeep sm:px-3 sm:py-1.5"
          >
            {t.forecast.toolsLink}
          </Link>
          <div className={GRID_CLASS} data-testid="forecast-awakening-grid">
            {featuredAwakenings.map((item) => (
              <VisualTile
                key={item.slug}
                testId="forecast-awakening-tile"
                slug={item.slug}
                name={item.name}
                image={item.image}
                href={heroesBySlug.has(item.slug) ? `/heroes/${item.slug}` : null}
                baseStars={heroesBySlug.get(item.slug)?.initialStars}
                highlight="teal"
                pill={t.forecast.pillUpcoming}
                pillTone="teal"
                featuredAttr
                dateAttr={item.releaseDate}
                subline={formatShortDate(item.releaseDate ?? '', lang)}
              />
            ))}
            {pendingAwakenings.map((item) => (
              <VisualTile
                key={item.slug}
                testId="forecast-awakening-tile"
                slug={item.slug}
                name={item.name}
                image={item.image}
                href={heroesBySlug.has(item.slug) ? `/heroes/${item.slug}` : null}
                baseStars={heroesBySlug.get(item.slug)?.initialStars}
                highlight="none"
                featuredAttr={false}
                dateAttr={item.releaseDate}
                subline={item.awakeningName[lang]}
              />
            ))}
          </div>
        </section>

        <section
          id="gear"
          aria-labelledby="forecast-gear-heading"
          data-testid="forecast-section-gear"
          className="scroll-mt-16 space-y-2.5"
        >
          <SectionHeading
            id="forecast-gear-heading"
            title={t.forecast.sectionGear}
            count={gearItems.length}
          />
          <p data-testid="forecast-gear-note" className="text-[12px] leading-relaxed text-muted">
            {t.forecast.gearNote}
          </p>
          <div className={GRID_CLASS} data-testid="forecast-gear-grid">
            {gearItems.map((item: ForecastGearItem) => (
              <VisualTile
                key={item.slug}
                testId="forecast-gear-tile"
                slug={item.slug}
                name={item.name}
                image={item.image}
                highlight="none"
                gearCategory={item.category}
                categoryAttr={item.category}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
