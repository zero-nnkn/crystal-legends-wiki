import { Fragment, useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { interpolate, useI18n, type Copy } from '../lib/i18n';
import {
  currentReleases,
  heroesBySlug,
  releaseText,
  releases,
  upcomingReleases,
} from '../lib/data';
import type { ReleaseEntry, ReleaseStatus } from '../lib/types';
import { assetUrl, cx, normalizeText } from '../lib/utils';
import {
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { Breadcrumbs, PageHeader, SearchInput } from '../components/ui';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconChevronRight,
  IconClock,
} from '../components/Icons';

const PAGE_SIZE = 10;

interface ReleaseListItem {
  key: string;
  id: string;
  slug: string;
  status: ReleaseStatus;
  date: string;
  year: string;
  release: ReleaseEntry;
  searchText: string;
}

function releaseSearchFields(release: ReleaseEntry): string[] {
  const fields: Array<string | undefined> = [
    release.title.vi,
    release.title.en,
    release.slug,
    release.heroBanner?.heroName,
    release.heroBanner?.badge,
    release.heroBanner?.window.vi,
    release.heroBanner?.window.en,
    release.heroBanner?.summary.vi,
    release.heroBanner?.summary.en,
    release.newServer?.title.vi,
    release.newServer?.title.en,
    release.newServer?.note.vi,
    release.newServer?.note.en,
    ...release.awakenings.flatMap((awakening) => [
      awakening.heroName,
      awakening.awakeningName?.vi,
      awakening.awakeningName?.en,
      awakening.note?.vi,
      awakening.note?.en,
    ]),
    ...release.balanceChanges.flatMap((change) => [
      change.heroName,
      ...change.changes.flatMap((line) => [line.vi, line.en]),
    ]),
    ...release.updates.flatMap((update) => [
      update.title.vi,
      update.title.en,
      update.description.vi,
      update.description.en,
    ]),
    ...release.events.flatMap((event) => [
      event.title.vi,
      event.title.en,
      event.description.vi,
      event.description.en,
      event.rewards?.vi,
      event.rewards?.en,
    ]),
    ...release.bugFixes.flatMap((fix) => [
      fix.target,
      fix.description.vi,
      fix.description.en,
    ]),
  ];
  return fields.filter((field): field is string => Boolean(field));
}

/**
 * Curated releases from releases.json, newest first: Morphling (upcoming) ->
 * Dome (live). Pre-Dome archive entries are not rendered as releases; the
 * search and PAGE_SIZE pagination stay ready for future entries.
 */
const ALL_RELEASES: ReleaseListItem[] = releases
  .map((release) => ({
    key: `release-${release.id}`,
    id: release.id,
    slug: release.slug,
    status: release.status,
    date: release.releaseDate,
    year: release.releaseDate.slice(0, 4),
    release,
    searchText: normalizeText(releaseSearchFields(release).join(' ')),
  }))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

function statusLabel(status: ReleaseStatus, t: Copy): string {
  if (status === 'live') return t.releases.statusLive;
  if (status === 'upcoming') return t.releases.statusUpcoming;
  return t.releases.statusPast;
}

function releaseHighlights(release: ReleaseEntry, t: Copy): string {
  const parts: string[] = [];
  if (release.heroBanner?.heroName) parts.push(release.heroBanner.heroName);
  if (release.awakenings.length > 0) {
    parts.push(
      `${t.releases.stageAwakeningTeaser}: ${release.awakenings
        .map((awakening) => awakening.heroName)
        .join(', ')}`,
    );
  }
  if (release.balanceChanges.length > 0) {
    parts.push(
      interpolate(t.releases.balanceCount, { count: release.balanceChanges.length }),
    );
  }
  if (release.updates.length > 0) {
    parts.push(interpolate(t.releases.updatesCount, { count: release.updates.length }));
  }
  if (release.events.length > 0) {
    parts.push(interpolate(t.releases.eventsCount, { count: release.events.length }));
  }
  if (release.bugFixes.length > 0) {
    parts.push(interpolate(t.releases.fixesCount, { count: release.bugFixes.length }));
  }
  if (!release.stages.patchNotes) parts.push(t.releases.patchNotesPendingBadge);
  return parts.join(' · ');
}

function StageProgress({ release, t }: { release: ReleaseEntry; t: Copy }) {
  const hasAwakening = release.awakenings.length > 0;
  const stages = [
    {
      key: 'heroTeaser',
      step: 1,
      done: release.stages.heroTeaser,
      label: t.releases.stageHeroTeaser,
    },
    ...(hasAwakening
      ? [
          {
            key: 'awakeningTeaser',
            step: 2,
            done: release.stages.awakeningTeaser,
            label: t.releases.stageAwakeningTeaser,
          },
        ]
      : []),
    {
      key: 'patchNotes',
      step: 3,
      done: release.stages.patchNotes,
      label: t.releases.stagePatchNotes,
    },
  ];

  return (
    <ol
      data-testid="release-stage-progress"
      className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1"
    >
      {stages.map((stage) => (
        <li
          key={stage.key}
          data-stage={stage.key}
          data-stage-active={stage.done ? 'true' : 'false'}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold leading-none"
        >
          <span
            className={cx(
              'inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[9.5px] font-extrabold',
              stage.done
                ? 'bg-amber text-[#2b1a0e]'
                : 'border border-borderwarm bg-cream/50 text-muted',
            )}
            aria-hidden="true"
          >
            {stage.done ? <IconCheck size={10} /> : stage.step}
          </span>
          <span className={stage.done ? 'text-ink' : 'text-muted'}>{stage.label}</span>
          <span className="sr-only">
            {stage.done ? t.releases.stageDone : t.releases.stagePending}
          </span>
        </li>
      ))}
    </ol>
  );
}

function ReleaseRow({ item }: { item: ReleaseListItem }) {
  const { t, lang } = useI18n();
  const { release } = item;
  const title = releaseText(release.title, lang);
  const image = release.heroBanner?.image ?? '';
  const imageAlt = release.heroBanner?.heroName ?? title;
  const bannerStars = release.heroBanner?.heroSlug
    ? heroesBySlug.get(release.heroBanner.heroSlug)?.initialStars
    : null;
  const highlights = releaseHighlights(release, t);
  const metaText = releaseText(release.maintenanceWindow, lang);

  return (
    <Link
      to={`/releases/${item.slug}`}
      data-testid="release-card"
      data-release-id={item.id}
      data-release-slug={item.slug}
      data-release-status={item.status}
      {...heroRarityDataAttrs(bannerStars)}
      aria-label={`${title} — ${t.common.viewDetails}`}
      className={cx(
        'group panel flex flex-col overflow-hidden transition duration-150 hover:-translate-y-0.5 hover:bg-paper hover:shadow-[0_14px_32px_-22px_rgba(58,38,22,0.55)]',
        heroRarityBorderClass(bannerStars),
      )}
    >
      <div
        data-testid="release-card-banner"
        className="relative aspect-video w-full overflow-hidden border-b border-borderwarm/70 bg-[#20140b]"
      >
        {image ? (
          <img
            data-testid="release-card-image"
            src={assetUrl(image)}
            alt={imageAlt}
            width={1672}
            height={941}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center text-[28px] font-extrabold text-ivory"
            aria-hidden="true"
          >
            {title.charAt(0)}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            data-testid="release-status-badge"
            data-status={release.status}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10.5px] font-extrabold tracking-[0.06em] shadow-[0_2px_8px_rgba(58,38,22,0.14)]',
              release.status === 'live' ? 'bg-amber text-[#2b1a0e]' : 'bg-teal text-ivory',
            )}
          >
            <span
              className={cx(
                'h-1.5 w-1.5 rounded-full',
                release.status === 'live' ? 'bg-[#2b1a0e]' : 'bg-ivory',
              )}
              aria-hidden="true"
            />
            {statusLabel(release.status, t)}
          </span>
        </div>

        <h2 className="break-words text-[18px] font-extrabold leading-snug tracking-tight text-ink transition-colors group-hover:text-tealdeep sm:text-[21px]">
          {title}
        </h2>

        <p className="flex items-start gap-1.5 text-[12.5px] leading-snug text-inksoft">
          <IconClock size={13} className="mt-0.5 shrink-0 text-teal" />
          <span>{metaText}</span>
        </p>

        <StageProgress release={release} t={t} />

        <p
          data-testid="release-card-highlights"
          className="text-[12.5px] font-semibold leading-relaxed text-inksoft"
        >
          {highlights}
        </p>

        <span
          data-testid="release-card-cta"
          className="inline-flex items-center gap-1 self-end pt-1 text-[12.5px] font-bold text-teal transition-colors group-hover:text-tealdeep"
        >
          {t.common.viewDetails}
          <IconChevronRight size={17} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function ReleasesPage() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const tokens = normalizeText(deferredQuery).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return ALL_RELEASES;
    return ALL_RELEASES.filter((item) =>
      tokens.every((token) => item.searchText.includes(token)),
    );
  }, [deferredQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE);
  const showYearDividers = useMemo(
    () => new Set(filtered.map((item) => item.year)).size > 1,
    [filtered],
  );

  const pageGroups: Array<{ year: string; items: ReleaseListItem[] }> = [];
  for (const item of pageItems) {
    const lastGroup = pageGroups[pageGroups.length - 1];
    if (lastGroup && lastGroup.year === item.year) lastGroup.items.push(item);
    else pageGroups.push({ year: item.year, items: [item] });
  }

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const goToPage = (next: number) => {
    setPage(Math.max(1, Math.min(totalPages, next)));
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <Breadcrumbs
        items={[{ label: t.heroes.breadcrumbRoot, to: '/' }, { label: t.releases.breadcrumb }]}
      />

      <PageHeader
        title={t.releases.title}
        meta={`${t.releases.statusUpcoming}: ${upcomingReleases.length} · ${t.releases.statusLive}: ${currentReleases.length}`}
        description={t.releases.subtitle}
      />

      <section aria-label={t.releases.title} className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={query}
            onChange={handleQueryChange}
            placeholder={t.releases.searchPlaceholder}
            ariaLabel={t.releases.searchAriaLabel}
            className="w-full sm:max-w-md"
            testId="releases-search"
          />
          {query.trim() !== '' && (
            <p
              data-testid="releases-result-count"
              aria-live="polite"
              className="text-[12px] font-semibold text-muted"
            >
              {interpolate(t.releases.searchResults, { count: filtered.length })}
            </p>
          )}
        </div>

        {filtered.length === 0 ? (
          <div
            data-testid="releases-empty"
            className="panel px-4 py-10 text-center text-[13px] text-muted"
          >
            {query.trim() ? t.releases.searchEmpty : t.releases.empty}
          </div>
        ) : (
          <ol data-testid="releases-list" className="flex flex-col gap-2.5">
            {pageGroups.map((group) => (
              <Fragment key={group.year}>
                {showYearDividers && (
                  <li
                    data-testid="release-year-divider"
                    className="flex items-center gap-2 pt-1.5 first:pt-0"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                      {group.year}
                    </span>
                    <span className="h-px flex-1 bg-borderwarm/60" aria-hidden="true" />
                  </li>
                )}
                {group.items.map((item) => (
                  <li key={item.key}>
                    <ReleaseRow item={item} />
                  </li>
                ))}
              </Fragment>
            ))}
          </ol>
        )}

        {filtered.length > PAGE_SIZE && (
          <nav
            aria-label={t.releases.paginationLabel}
            data-testid="releases-pagination"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-borderwarm/60 pt-3"
          >
            <p
              data-testid="releases-page-summary"
              className="text-[12px] font-semibold text-muted"
            >
              {interpolate(t.releases.paginationShowing, {
                from: pageStart + 1,
                to: Math.min(pageStart + PAGE_SIZE, filtered.length),
                total: filtered.length,
              })}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="pagination-prev"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
                className="btn px-2.5 py-1.5 text-[12px]"
              >
                <IconArrowLeft size={13} />
                {t.releases.paginationPrev}
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => {
                const active = pageNumber === currentPage;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    data-testid={`pagination-page-${pageNumber}`}
                    aria-current={active ? 'page' : undefined}
                    aria-label={interpolate(t.releases.paginationPage, { page: pageNumber })}
                    onClick={() => goToPage(pageNumber)}
                    className={cx(
                      'min-w-8 rounded-lg border px-2.5 py-1.5 text-[12px] font-bold tabular-nums transition-colors',
                      active
                        ? 'border-teal bg-teal text-ivory shadow-[0_2px_8px_rgba(26,150,170,0.22)]'
                        : 'border-borderwarm bg-paper text-inksoft hover:border-teal/55 hover:text-tealdeep',
                    )}
                  >
                    {pageNumber}
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="pagination-next"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
                className="btn px-2.5 py-1.5 text-[12px]"
              >
                {t.releases.paginationNext}
                <IconArrowRight size={13} />
              </button>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
