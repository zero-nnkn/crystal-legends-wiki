import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { interpolate, useI18n } from '../lib/i18n';
import { guides, visibleGuideCategories } from '../lib/data';
import { GLOSSARY_TERMS } from '../data/glossary';
import type { Guide, GuideBlock, GuideCategoryId } from '../lib/types';
import { cx, normalizeText } from '../lib/utils';
import { Breadcrumbs, EmptyState, PageHeader, SearchInput } from '../components/ui';
import { GuideCategoryPill } from '../components/GuidePill';
import { IconArrowRight, IconBook, IconSearch } from '../components/Icons';

function localizedPair(vi: string, en: string): string {
  return `${vi} ${en}`;
}

function blockSearchText(block: GuideBlock): string {
  switch (block.kind) {
    case 'paragraph':
      return localizedPair(block.text.vi, block.text.en);
    case 'bullets':
    case 'numbered':
      return block.items.map((item) => localizedPair(item.vi, item.en)).join(' ');
    case 'table':
      return [
        ...block.headers.map((cell) => localizedPair(cell.vi, cell.en)),
        ...block.rows.flatMap((row) => row.map((cell) => localizedPair(cell.vi, cell.en))),
      ].join(' ');
    case 'callout':
      return [
        block.title ? localizedPair(block.title.vi, block.title.en) : '',
        localizedPair(block.text.vi, block.text.en),
      ].join(' ');
    case 'cards':
    case 'steps':
      return block.items
        .map((item) => `${localizedPair(item.title.vi, item.title.en)} ${localizedPair(item.text.vi, item.text.en)}`)
        .join(' ');
    case 'hero-chips':
      return [
        block.label ? localizedPair(block.label.vi, block.label.en) : '',
        block.items.map((item) => `${item.name} ${item.slug}`).join(' '),
      ].join(' ');
    case 'boss-roster':
      return 'eternal dream boss roster';
  }
}

function guideSearchText(guide: Guide): string {
  const fields = [
    guide.slug,
    guide.category,
    guide.title.vi,
    guide.title.en,
    guide.summary.vi,
    guide.summary.en,
    ...guide.sections.flatMap((section) => [
      section.heading.vi,
      section.heading.en,
      ...section.blocks.map(blockSearchText),
    ]),
  ];
  return normalizeText(fields.join(' '));
}

export function GuidesPage() {
  const { t, lang } = useI18n();
  const [category, setCategory] = useState<GuideCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  const visibleGuides = guides;
  const showFilters = visibleGuides.length > 1;

  const searchIndex = useMemo(
    () => new Map(visibleGuides.map((guide) => [guide.slug, guideSearchText(guide)])),
    [visibleGuides],
  );

  const normalizedQuery = normalizeText(query);

  const filtered = useMemo(() => {
    if (!showFilters) return visibleGuides;
    return visibleGuides.filter((guide) => {
        if (category !== 'all' && guide.category !== category) return false;
        if (normalizedQuery && !searchIndex.get(guide.slug)?.includes(normalizedQuery)) return false;
        return true;
    });
  }, [category, normalizedQuery, searchIndex, showFilters, visibleGuides]);

  const shortLabels: Record<GuideCategoryId, string> = {
    newbie: t.guides.tabNewbie,
    modes: t.guides.tabModes,
    achievements: t.guides.tabAchievements,
    progression: t.guides.tabProgression,
  };
  const filterTabs: Array<{ id: GuideCategoryId | 'all'; label: string }> = [
    { id: 'all', label: t.guides.all },
    ...visibleGuideCategories.map((item) => ({ id: item.id, label: shortLabels[item.id] })),
  ];

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[{ label: t.heroes.breadcrumbRoot, to: '/' }, { label: t.guides.breadcrumb }]}
      />

      <PageHeader
        title={t.guides.title}
        meta={
          showFilters
            ? interpolate(t.guides.meta, {
                count: filtered.length,
                categories: visibleGuideCategories.length,
              })
            : interpolate(t.guides.metaSingle, { count: filtered.length })
        }
        description={t.guides.subtitle}
      />

      <Link
        to="/guides/glossary"
        data-testid="guides-glossary-link"
        className="panel group flex flex-col gap-3 border-amber/60 p-4 transition-colors hover:border-amber sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <span className="flex min-w-0 items-start gap-3">
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber/55 bg-amberwash text-goldink"
            aria-hidden="true"
          >
            <IconBook size={18} />
          </span>
          <span className="min-w-0">
            <span className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-goldink">
              {t.glossary.guideCardEyebrow}
            </span>
            <span className="mt-0.5 block text-[18px] font-extrabold leading-snug tracking-tight text-ink group-hover:text-tealdeep sm:text-[20px]">
              {t.glossary.guideCardTitle}
            </span>
            <span className="mt-1 block max-w-[62ch] text-[13px] leading-relaxed text-muted">
              {interpolate(t.glossary.guideCardDesc, { count: GLOSSARY_TERMS.length })}
            </span>
            <span className="mt-1.5 inline-flex items-center rounded-md border border-borderwarm/80 bg-cream/60 px-2 py-0.5 text-[11px] font-semibold text-inksoft">
              {interpolate(t.glossary.guideCardMeta, { count: GLOSSARY_TERMS.length })}
            </span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-teal/45 bg-tealwash/70 px-3 py-1.5 text-[12.5px] font-bold text-tealdeep transition-colors group-hover:bg-teal group-hover:text-ivory sm:self-center">
          {t.glossary.guideCardCta}
          <IconArrowRight size={13} />
        </span>
      </Link>

      {showFilters && (
        <div className="flex flex-col gap-3 pb-1 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label={t.guides.filterLabel}
            className="flex flex-wrap items-center gap-1.5"
          >
            {filterTabs.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  aria-pressed={active}
                  data-testid={`guide-filter-${tab.id}`}
                  className={cx('chip', active && 'chip-active')}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder={t.guides.searchPlaceholder}
            ariaLabel={t.guides.searchLabel}
            testId="guides-search"
            className="w-full lg:w-72"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<IconSearch size={22} />}
          title={t.guides.empty}
          hint={t.guides.emptyHint}
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="btn btn-ink"
            >
              {t.guides.all}
            </button>
          }
        />
      ) : (
        <div
          className={cx('grid gap-3', showFilters && 'sm:grid-cols-2')}
          data-testid="guides-grid"
          data-guide-count={filtered.length}
        >
          {filtered.map((guide) => {
            const editorial = !showFilters;
            return (
              <Link
                key={guide.slug}
                to={`/guides/${guide.slug}`}
                data-testid="guide-card"
                data-guide-slug={guide.slug}
                data-guide-category={guide.category}
                className={cx(
                  'panel group flex min-w-0 flex-col gap-2.5 transition-colors hover:border-teal/55 hover:bg-paper',
                  editorial ? 'p-5 sm:p-6' : 'p-4',
                )}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <GuideCategoryPill category={guide.category} />
                  <span className="shrink-0 rounded-md border border-borderwarm/80 bg-cream/55 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-muted">
                    {interpolate(t.guides.sectionCount, { count: guide.sections.length })}
                  </span>
                </span>
                <span
                  className={cx(
                    'font-extrabold leading-snug tracking-tight text-ink group-hover:text-tealdeep',
                    editorial ? 'text-[20px] sm:text-[24px]' : 'text-[16.5px]',
                  )}
                >
                  {guide.title[lang]}
                </span>
                <span
                  className={cx(
                    'leading-relaxed text-muted',
                    editorial ? 'max-w-[72ch] text-[14px]' : 'line-clamp-2 text-[13px]',
                  )}
                >
                  {guide.summary[lang]}
                </span>
                {guide.meta && (
                  <span
                    className="flex flex-wrap items-center gap-1.5 pt-0.5"
                    data-testid="guide-card-meta"
                  >
                    <span
                      data-testid="guide-card-credit"
                      className="inline-flex items-center rounded-md border border-amber/50 bg-amberwash/60 px-2 py-0.5 text-[11px] font-semibold leading-tight text-goldink"
                    >
                      {guide.meta.credit[lang]}
                    </span>
                    <span
                      data-testid="guide-card-patch"
                      className="inline-flex items-center rounded-md border border-teal/45 bg-tealwash/70 px-2 py-0.5 text-[11px] font-semibold leading-tight text-tealdeep"
                    >
                      {guide.meta.patch[lang]}
                    </span>
                  </span>
                )}
                <span
                  className={cx(
                    'mt-auto inline-flex items-center gap-1.5 pt-1 font-bold text-teal',
                    editorial ? 'text-[13px]' : 'text-[12px]',
                  )}
                >
                  {t.guides.openGuide}
                  <IconArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      )}

    </div>
  );
}
