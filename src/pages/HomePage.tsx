import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { interpolate, useI18n } from '../lib/i18n';
import {
  currentReleases,
  equipmentByCategory,
  equipmentCategoryLabel,
  equipmentDisplayName,
  equipmentSearchMatch,
  equipmentSecondaryName,
  getAttributeMeta,
  giftcodes,
  guides,
  heroesBySlug,
  heroesOrdered,
  heroSearchMatch,
  upcomingReleases,
} from '../lib/data';
import type { EquipmentSearchMatch } from '../lib/data';
import type { EquipmentCategory, EquipmentItem, Hero } from '../lib/types';
import { isAsciiAlias, type HeroSearchMatch } from '../lib/search';
import { assetUrl, cx } from '../lib/utils';
import {
  HERO_PORTRAIT_CROP_CLASS,
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { gearRarityBorderClass, gearRarityDataAttrs } from '../lib/gearRarityBorder';
import { SearchInput } from '../components/ui';
import { GuideCategoryPill } from '../components/GuidePill';
import {
  IconArrowRight,
  IconBook,
  IconCalendar,
  IconClock,
  IconPodium,
  IconSearch,
  IconShield,
  IconSwords,
  IconTicket,
} from '../components/Icons';

const QUICK_SEARCHES: Array<{ vi: string; en: string; id: string }> = [
  { vi: 'Morphling', en: 'Morphling', id: 'morphling' },
  { vi: 'Dome', en: 'Dome', id: 'dome' },
  { vi: 'Trượng Dagon', en: 'Dagon', id: 'dagon' },
  { vi: 'Búa Sét', en: 'Whirlpool', id: 'whirlpool' },
  { vi: 'Zeus', en: 'Zeus', id: 'zeus' },
];

type GearResult = {
  item: EquipmentItem;
  category: EquipmentCategory;
  match: EquipmentSearchMatch;
};

type HeroResult = {
  hero: Hero;
  match: HeroSearchMatch;
};

function SearchResultGroup({
  title,
  count,
  children,
  testId,
}: {
  title: string;
  count: number;
  children: ReactNode;
  testId: string;
}) {
  if (count === 0) return null;
  return (
    <div data-testid={testId} className="border-b border-borderwarm/50 last:border-b-0">
      <div className="flex items-center justify-between bg-cream px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
        <span>{title}</span>
        <span className="tabular-nums">{count}</span>
      </div>
      <ul className="divide-y divide-borderwarm/35">{children}</ul>
    </div>
  );
}

function HeroResultRow({ hero, match }: HeroResult) {
  const { t, lang } = useI18n();
  const alias = match.viaAlias ? match.matchedAlias : undefined;
  // English mode must never render Vietnamese diacritics: only show ASCII aliases.
  const aliasHint = alias && (lang === 'vi' || isAsciiAlias(alias)) ? alias : undefined;
  const attributeMeta = getAttributeMeta(hero.attribute);
  return (
    <li>
      <Link
        to={`/heroes/${hero.slug}`}
        data-result-type="hero"
        className="flex items-center gap-2.5 bg-paper px-3.5 py-2 transition-colors hover:bg-cream"
      >
        <span
          data-testid="home-search-hero-avatar"
          {...heroRarityDataAttrs(hero.initialStars)}
          className={cx(
            'h-11 w-7 shrink-0 overflow-hidden rounded bg-[#2a1a0e]',
            heroRarityBorderClass(hero.initialStars),
          )}
        >
          <img
            src={assetUrl(hero.image)}
            alt={hero.name}
            className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
            loading="lazy"
            decoding="async"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13.5px] font-bold text-ink">{hero.name}</span>
          {aliasHint && (
            <span
              data-testid="home-search-alias-hint"
              className="mt-0.5 block truncate text-[11px] font-medium leading-snug text-muted"
            >
              {t.home.searchAliasHint}:{' '}
              <span className="font-semibold text-inksoft">{aliasHint}</span>
            </span>
          )}
        </span>
        <span
          data-testid="home-search-attribute-badge"
          aria-label={`${attributeMeta.short} · ${attributeMeta.label[lang]}`}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-borderwarm bg-cream px-2 py-0.5 text-[11px] font-semibold text-inksoft"
        >
          <span className="text-[10px] font-extrabold text-goldink">{attributeMeta.short}</span>
          <span className="hidden sm:inline">{attributeMeta.label[lang]}</span>
        </span>
        <IconArrowRight size={14} className="text-muted" />
      </Link>
    </li>
  );
}

function GearResultRow({ item, category, match }: GearResult) {
  const { t, lang } = useI18n();
  const name = equipmentDisplayName(item, lang);
  const secondaryName = equipmentSecondaryName(item, lang);
  const isUnique = category === 'unique';
  const alias = match.viaAlias ? match.matchedAlias : undefined;
  // English mode must never render Vietnamese diacritics: only show ASCII aliases.
  const aliasHint = alias && (lang === 'vi' || isAsciiAlias(alias)) ? alias : undefined;
  const visibleAliasHint =
    aliasHint && aliasHint !== secondaryName ? aliasHint : undefined;
  return (
    <li>
      <Link
        to={`/gear#item-${item.slug}`}
        data-result-type={isUnique ? 'unique-gear' : 'common-gear'}
        className="flex items-center gap-2.5 bg-paper px-3.5 py-2 transition-colors hover:bg-cream"
      >
        <span
          {...gearRarityDataAttrs(item.category)}
          className={cx(
            'h-9 w-[54px] shrink-0 overflow-hidden rounded bg-[#2a1a0e]',
            gearRarityBorderClass(item.category),
          )}
        >
          <img
            src={assetUrl(item.image)}
            alt={name}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13.5px] font-bold text-ink">{name}</span>
          {secondaryName && (
            <span
              data-testid="home-search-gear-english-name"
              className="mt-0.5 block truncate text-[11px] font-medium italic leading-snug text-muted"
            >
              {secondaryName}
            </span>
          )}
          {visibleAliasHint && (
            <span
              data-testid="home-search-gear-alias-hint"
              className="mt-0.5 block truncate text-[11px] font-medium italic leading-snug text-muted"
            >
              {t.home.searchAliasHint}:{' '}
              <span className="font-semibold text-inksoft">{visibleAliasHint}</span>
            </span>
          )}
        </span>
        <span
          className={cx(
            'shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold',
            isUnique
              ? 'border-[#DF6714] bg-[#FFF0E5] text-[#B84E0A] dark:border-[#EE7621] dark:bg-[#3A2010] dark:text-[#FDBA8C]'
              : 'border-[#B6913B] bg-[#FBF3DC] text-[#7A5B14] dark:border-[#CCA954] dark:bg-[#302815] dark:text-[#E7CA7E]',
          )}
        >
          <span className="sm:hidden">
            {isUnique ? t.equipment.categoryUniquePill : t.equipment.categoryCommonPill}
          </span>
          <span className="hidden sm:inline">{equipmentCategoryLabel(category, lang)}</span>
        </span>
        <IconArrowRight size={14} className="text-muted" />
      </Link>
    </li>
  );
}

export function HomePage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const latestRelease = currentReleases[0];
  const upcomingRelease = upcomingReleases[0];
  const latestReleaseStars = latestRelease?.heroBanner?.heroSlug
    ? heroesBySlug.get(latestRelease.heroBanner.heroSlug)?.initialStars
    : null;
  const upcomingReleaseStars = upcomingRelease?.heroBanner?.heroSlug
    ? heroesBySlug.get(upcomingRelease.heroBanner.heroSlug)?.initialStars
    : null;

  const trimmedQuery = query.trim();

  const search = useMemo(() => {
    if (!trimmedQuery) {
      return {
        heroes: [] as HeroResult[],
        unique: [] as GearResult[],
        common: [] as GearResult[],
        heroTotal: 0,
        uniqueTotal: 0,
        commonTotal: 0,
        total: 0,
      };
    }
    const heroMatches = heroesOrdered
      .map((hero, index) => ({ hero, index, match: heroSearchMatch(hero, trimmedQuery) }))
      .filter((entry) => entry.match.matched)
      .sort((a, b) => b.match.score - a.match.score || a.index - b.index)
      .map(({ hero, match }) => ({ hero, match }));
    const uniqueMatches = equipmentByCategory.unique
      .map((item) => ({ item, match: equipmentSearchMatch(item, trimmedQuery) }))
      .filter(({ match }) => match.matched)
      .map(({ item, match }) => ({ item, category: 'unique' as const, match }));
    const commonMatches = equipmentByCategory.common
      .map((item) => ({ item, match: equipmentSearchMatch(item, trimmedQuery) }))
      .filter(({ match }) => match.matched)
      .map(({ item, match }) => ({ item, category: 'common' as const, match }));
    return {
      heroes: heroMatches.slice(0, 5),
      unique: uniqueMatches.slice(0, 4),
      common: commonMatches.slice(0, 4),
      heroTotal: heroMatches.length,
      uniqueTotal: uniqueMatches.length,
      commonTotal: commonMatches.length,
      total: heroMatches.length + uniqueMatches.length + commonMatches.length,
    };
  }, [trimmedQuery]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (trimmedQuery) navigate(`/heroes?q=${encodeURIComponent(trimmedQuery)}`);
  };

  const featuredGuide =
    guides.find((guide) => guide.slug === 'f2p-lv1-80-roadmap') ?? guides[0];

  const shortcuts = [
    { to: '/heroes', icon: <IconSwords size={17} />, title: t.home.browseHeroesTitle, desc: t.home.browseHeroesDesc },
    { to: '/gear', icon: <IconShield size={17} />, title: t.home.browseGearTitle, desc: t.home.browseGearDesc },
    { to: '/releases', icon: <IconCalendar size={17} />, title: t.home.browseReleasesTitle, desc: t.home.browseReleasesDesc },
    { to: '/forecast', icon: <IconClock size={17} />, title: t.home.browseForecastTitle, desc: t.home.browseForecastDesc },
    { to: '/tier-list/heroes', icon: <IconPodium size={17} />, title: t.home.browseTierTitle, desc: t.home.browseTierDesc },
    {
      to: '/codes',
      icon: <IconTicket size={17} />,
      title: t.home.browseCodesTitle,
      desc: interpolate(t.home.browseCodesDesc, { count: giftcodes.length }),
    },
  ];

  const morphlingAwakenings =
    upcomingRelease?.awakenings.map((awakening) => awakening.heroName).join(' & ') ||
    'Doomsday Envoy & Zeus';
  const morphlingMeta = interpolate(t.home.releaseMorphlingMeta, {
    date: t.home.morphlingBannerDate,
    awakenings: morphlingAwakenings,
  });
  const domeMeta = interpolate(t.home.releaseDomeMeta, {
    date: t.home.domeBannerDate,
  });

  return (
    <div className="space-y-6">
      {/* Compact full-width hero header */}
      <header
        data-testid="home-hero"
        className="grid gap-4 border-b border-borderwarm/70 pb-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-end lg:gap-8"
      >
        <div className="min-w-0">
          <h1 className="text-[28px] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[32px]">
            {t.home.title}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="relative z-40 min-w-0" role="search" data-testid="home-search-form">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder={t.home.searchPlaceholder}
            ariaLabel={t.home.searchPlaceholder}
            size="lg"
            testId="home-search-input"
          />
          <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-muted">
            <span className="font-medium">{t.home.searchHint}:</span>
            {QUICK_SEARCHES.map((chip) => {
              const name = lang === 'vi' ? chip.vi : chip.en;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setQuery(name)}
                  data-testid={`home-quick-chip-${chip.id}`}
                  className="rounded-md border border-borderwarm/70 bg-paper/65 px-2 py-0.5 font-semibold text-inksoft transition-colors hover:border-teal/55 hover:bg-tealwash hover:text-tealdeep"
                >
                  {name}
                </button>
              );
            })}
          </div>

          {trimmedQuery && (
            <div
              className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(68vh,520px)] overflow-y-auto rounded-xl border border-borderwarm bg-paper shadow-xl dark:shadow-[0_24px_55px_-20px_rgba(0,0,0,0.85)]"
              data-testid="home-search-results"
            >
              <div className="flex items-center justify-between border-b border-borderwarm/60 px-3.5 py-2 text-[11.5px] font-semibold text-muted">
                <span>{t.common.search}</span>
                <span data-testid="home-search-total">{search.total}</span>
              </div>
              {search.total === 0 ? (
                <p className="px-3.5 py-3 text-[13px] text-muted">{t.home.searchEmpty}</p>
              ) : (
                <>
                  <SearchResultGroup
                    title={t.home.searchHeroes}
                    count={search.heroTotal}
                    testId="home-search-heroes"
                  >
                    {search.heroes.map(({ hero, match }) => (
                      <HeroResultRow key={hero.id} hero={hero} match={match} />
                    ))}
                  </SearchResultGroup>
                  <SearchResultGroup
                    title={t.home.searchUniqueGear}
                    count={search.uniqueTotal}
                    testId="home-search-unique-gear"
                  >
                    {search.unique.map((result) => (
                      <GearResultRow key={result.item.id} {...result} />
                    ))}
                  </SearchResultGroup>
                  <SearchResultGroup
                    title={t.home.searchCommonGear}
                    count={search.commonTotal}
                    testId="home-search-common-gear"
                  >
                    {search.common.map((result) => (
                      <GearResultRow key={result.item.id} {...result} />
                    ))}
                  </SearchResultGroup>
                </>
              )}
              <Link
                to={`/heroes?q=${encodeURIComponent(trimmedQuery)}`}
                className="flex items-center justify-between border-t border-borderwarm/60 bg-paper px-3.5 py-2 text-[12px] font-bold text-teal transition-colors hover:bg-tealwash"
              >
                {t.home.searchGo}
                <IconSearch size={13} />
              </Link>
            </div>
          )}
        </form>
      </header>

      {/* Latest releases */}
      <section aria-labelledby="home-releases" data-testid="home-releases" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-borderwarm/70 pb-2">
          <h2 id="home-releases" className="text-[19px] font-extrabold tracking-tight text-ink sm:text-[21px]">
            {t.home.latestTitle}
          </h2>
          <Link
            to="/releases"
            className="inline-flex items-center gap-1 text-[12.5px] font-bold text-teal transition-colors hover:text-tealdeep"
          >
            {t.home.latestCta} →
          </Link>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2" data-testid="home-releases-grid">
          {upcomingRelease && (
            <Link
              to={`/releases/${upcomingRelease.slug}`}
              {...heroRarityDataAttrs(upcomingReleaseStars)}
              className={cx(
                'panel group flex h-full flex-col overflow-hidden transition-colors hover:bg-paper',
                heroRarityBorderClass(upcomingReleaseStars),
              )}
              data-testid="home-upcoming-release"
              data-release-id={upcomingRelease.id}
              data-release-status={upcomingRelease.status}
            >
              {upcomingRelease.heroBanner && (
                <div
                  data-testid="home-upcoming-banner"
                  className="aspect-video w-full shrink-0 overflow-hidden border-b border-borderwarm/70 bg-[#20140b]"
                >
                  <img
                    data-testid="home-upcoming-image"
                    src={assetUrl(upcomingRelease.heroBanner.image)}
                    alt={upcomingRelease.heroBanner.heroName}
                    width={1672}
                    height={941}
                    className="h-full w-full object-cover"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col p-4">
                <span className="inline-flex w-fit items-center rounded-md bg-teal px-2 py-0.5 text-[10px] font-extrabold tracking-[0.08em] text-ivory">
                  • {t.home.badgeUpcoming}
                </span>
                <h3 className="mt-2 text-[19px] font-extrabold leading-tight tracking-tight text-ink sm:text-[20px]">
                  {upcomingRelease.heroBanner?.heroName ?? 'Morphling'}
                </h3>
                <p className="mb-3 mt-1 text-[12px] font-medium leading-relaxed text-inksoft">
                  {morphlingMeta}
                </p>
                <span className="btn btn-teal mt-auto w-full justify-center text-[12.5px] sm:w-fit">
                  {t.common.viewDetails} →
                </span>
              </div>
            </Link>
          )}

          {latestRelease && (
            <Link
              to={`/releases/${latestRelease.slug}`}
              {...heroRarityDataAttrs(latestReleaseStars)}
              className={cx(
                'panel group flex h-full flex-col overflow-hidden transition-colors hover:bg-paper',
                heroRarityBorderClass(latestReleaseStars),
              )}
              data-testid="home-latest-release"
              data-release-id={latestRelease.id}
              data-release-status={latestRelease.status}
            >
              {latestRelease.heroBanner && (
                <div
                  data-testid="home-latest-banner"
                  className="aspect-video w-full shrink-0 overflow-hidden border-b border-borderwarm/70 bg-[#20140b]"
                >
                  <img
                    data-testid="home-latest-image"
                    src={assetUrl(latestRelease.heroBanner.image)}
                    alt={latestRelease.heroBanner.heroName}
                    width={1670}
                    height={942}
                    className="h-full w-full object-cover"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col p-4">
                <span className="inline-flex w-fit items-center rounded-md bg-amber px-2 py-0.5 text-[10px] font-extrabold tracking-[0.08em] text-[#2b1a0e]">
                  • {t.home.badgeLive}
                </span>
                <h3 className="mt-2 text-[19px] font-extrabold leading-tight tracking-tight text-ink sm:text-[20px]">
                  {latestRelease.heroBanner?.heroName ?? 'Dome'}
                </h3>
                <p className="mb-3 mt-1 text-[12px] font-medium leading-relaxed text-inksoft">
                  {domeMeta}
                </p>
                <span className="btn btn-outline-amber mt-auto w-full justify-center text-[12.5px] sm:w-fit">
                  {t.common.viewDetails} →
                </span>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Featured Guide */}
      {featuredGuide && (
        <section
          aria-labelledby="home-featured-guide"
          data-testid="home-featured-guide"
          className="space-y-3"
        >
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-borderwarm/70 pb-2">
            <h2
              id="home-featured-guide"
              className="text-[19px] font-extrabold tracking-tight text-ink sm:text-[21px]"
            >
              {t.home.featuredGuideTitle}
            </h2>
            <Link
              to="/guides"
              data-testid="home-featured-guide-all"
              className="inline-flex items-center gap-1 text-[12.5px] font-bold text-teal transition-colors hover:text-tealdeep"
            >
              {t.home.featuredGuideAll} →
            </Link>
          </div>
          <Link
            to={`/guides/${featuredGuide.slug}`}
            data-testid="home-featured-guide-card"
            data-guide-slug={featuredGuide.slug}
            className="group relative flex w-full flex-col gap-4 overflow-hidden rounded-2xl border border-[#DFB97A]/80 bg-gradient-to-br from-[#FFFDF9] to-[#FBF3E4] p-5 pl-6 shadow-[0_1px_2px_rgba(58,38,22,0.05)] transition hover:border-[#C98A2E] hover:shadow-md dark:border-[#E5A93C]/50 dark:from-[#17212B] dark:to-[#141C24] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)] dark:hover:border-[#E5A93C] dark:hover:shadow-[0_12px_28px_-18px_rgba(0,0,0,0.8)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6 sm:pl-7"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#E7B65F] via-[#D48622] to-[#C98A2E] dark:from-[#F0C574] dark:via-[#E5A93C] dark:to-[#C98A2E]"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  data-testid="home-featured-guide-badge"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-amberwash/80 px-2.5 py-0.5 text-[11px] font-extrabold leading-snug text-goldink"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber" />
                  {t.home.featuredGuideBadge}
                </span>
                <GuideCategoryPill category={featuredGuide.category} />
                {featuredGuide.meta && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-teal/45 bg-tealwash/70 px-2 py-0.5 text-[10.5px] font-semibold leading-tight text-tealdeep">
                    {featuredGuide.meta.patch[lang]}
                  </span>
                )}
              </div>
              <p
                data-testid="home-featured-guide-title"
                className="text-[19px] font-extrabold leading-snug tracking-tight text-ink transition-colors group-hover:text-goldink sm:text-[22px]"
              >
                {featuredGuide.title[lang]}
              </p>
              <p
                data-testid="home-featured-guide-summary"
                className="max-w-[78ch] text-[13px] leading-relaxed text-inksoft sm:text-[13.5px]"
              >
                {featuredGuide.summary[lang]}
              </p>
              {featuredGuide.meta && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-inksoft">
                  <span
                    data-testid="home-featured-guide-credit"
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber/40 bg-paper/80 px-2 py-1"
                  >
                    <IconBook size={13} className="shrink-0 text-amber" />
                    {featuredGuide.meta.credit[lang]}
                  </span>
                </div>
              )}
            </div>
            <span
              data-testid="home-featured-guide-cta"
              className="btn btn-amber w-full shrink-0 justify-center text-[13px] sm:w-fit"
            >
              {t.home.featuredGuideRead} →
            </span>
          </Link>
        </section>
      )}

      {/* Shortcuts */}
      <section aria-labelledby="home-shortcuts" data-testid="home-shortcuts">
        <div className="mb-3 border-b border-borderwarm/70 pb-2">
          <h2 id="home-shortcuts" className="text-[19px] font-extrabold tracking-tight text-ink sm:text-[21px]">
            {t.home.browseTitle}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3" data-testid="home-shortcuts-grid">
          {shortcuts.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              data-testid="home-shortcut-card"
              data-shortcut={item.to}
              className="panel group flex h-full min-w-0 items-start gap-2.5 p-3.5 transition-colors hover:border-teal/55 hover:bg-paper sm:gap-3 sm:p-4"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-borderwarm bg-cream/70 text-inksoft transition-colors group-hover:border-teal/50 group-hover:bg-tealwash group-hover:text-tealdeep">
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span className="text-[14.5px] font-extrabold leading-snug text-ink">{item.title}</span>
                  <IconArrowRight
                    size={14}
                    className="mt-0.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-teal"
                  />
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-muted">{item.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
