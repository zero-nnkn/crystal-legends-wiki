import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GLOSSARY_CATEGORY_ORDER,
  GLOSSARY_COLOR_GROUPS,
  GLOSSARY_TERMS,
  GLOSSARY_TERMS_BY_ID,
  glossaryCategoryCount,
  glossaryColorHex,
  type GlossaryCategoryId,
  type GlossaryTerm,
} from '../data/glossary';
import { interpolate, useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import { cx, normalizeText } from '../lib/utils';
import { Breadcrumbs, EmptyState, PageHeader, SearchInput } from '../components/ui';
import { IconArrowLeft, IconSearch } from '../components/Icons';

const HIGHLIGHT_DURATION_MS = 2800;

function termSearchHaystack(term: GlossaryTerm): string {
  return normalizeText(
    [
      term.id,
      term.termEn,
      term.termVi,
      ...term.aliasesEn,
      ...term.aliasesVi,
      term.meaningEn,
      term.meaningVi,
    ].join(' '),
  );
}

const SEARCH_INDEX = new Map(GLOSSARY_TERMS.map((term) => [term.id, termSearchHaystack(term)]));
const PHYSICAL_COLOR_GROUPS = Object.keys(GLOSSARY_COLOR_GROUPS).filter(
  (group) => group !== 'mechanic',
).length;

function GlossaryTermCard({
  term,
  lang,
  theme,
  highlighted,
}: {
  term: GlossaryTerm;
  lang: 'vi' | 'en';
  theme: 'light' | 'dark';
  highlighted: boolean;
}) {
  const color = glossaryColorHex(term.colorGroup, theme);
  const primaryName = lang === 'vi' ? term.termVi : term.termEn;
  const secondaryName = lang === 'vi' ? term.termEn : null;
  const primaryMeaning = lang === 'vi' ? term.meaningVi : term.meaningEn;
  const secondaryMeaning = lang === 'vi' ? term.meaningEn : null;

  return (
    <article
      id={term.id}
      data-testid={`glossary-entry-${term.id}`}
      data-glossary-id={term.id}
      data-color-group={term.colorGroup}
      data-highlighted={highlighted ? 'true' : 'false'}
      className={cx('panel scroll-mt-28 p-4 transition-shadow', highlighted && 'glossary-target')}
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h3
          className={cx(
            'text-[16px] font-extrabold leading-snug tracking-tight',
            highlighted && 'glossary-target-title',
          )}
          style={{ color }}
        >
          {primaryName}
        </h3>
        {secondaryName && (
          <span className="text-[12px] font-semibold" style={{ color }}>
            {secondaryName}
          </span>
        )}
      </div>
      <p className="mt-2 text-[13.5px] leading-relaxed text-inksoft">{primaryMeaning}</p>
      {secondaryMeaning && (
        <p lang="en" className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
          {secondaryMeaning}
        </p>
      )}
    </article>
  );
}

export function GlossaryPage() {
  const { t, lang } = useI18n();
  const { effectiveTheme } = useTheme();
  const location = useLocation();

  const [activeCategory, setActiveCategory] = useState<GlossaryCategoryId>('damage_stats');
  const [query, setQuery] = useState('');
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  // /guides/glossary#<term-id>: jump to the right tab and highlight the term.
  useEffect(() => {
    const rawHash = location.hash.replace(/^#/, '');
    if (!rawHash) return undefined;
    let id = rawHash;
    try {
      id = decodeURIComponent(rawHash);
    } catch {
      // Keep the raw hash when it is not valid percent-encoding.
    }
    const term = GLOSSARY_TERMS_BY_ID.get(id);
    if (!term) return undefined;
    setQuery('');
    setActiveCategory(term.category);
    setHighlightId(id);
    if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => {
      highlightTimerRef.current = null;
      setHighlightId((current) => (current === id ? null : current));
    }, HIGHLIGHT_DURATION_MS);
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = null;
      }
    };
  }, [location.hash]);

  // Scroll once the target term card is actually mounted on the active tab.
  useEffect(() => {
    if (!highlightId || query.trim()) return undefined;
    const term = GLOSSARY_TERMS_BY_ID.get(highlightId);
    if (!term || activeCategory !== term.category) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const element = document.getElementById(highlightId);
      if (!element) return;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [highlightId, activeCategory, query]);

  const normalizedQuery = normalizeText(query);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return GLOSSARY_TERMS.filter((term) =>
      (SEARCH_INDEX.get(term.id) ?? '').includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const searchGroups = useMemo(() => {
    if (!normalizedQuery) return [];
    return GLOSSARY_CATEGORY_ORDER.map((category) => ({
      category,
      terms: searchResults.filter((term) => term.category === category),
    })).filter((group) => group.terms.length > 0);
  }, [normalizedQuery, searchResults]);

  const visibleTerms = useMemo(() => {
    if (normalizedQuery) return searchResults;
    return GLOSSARY_TERMS.filter((term) => term.category === activeCategory);
  }, [activeCategory, normalizedQuery, searchResults]);

  const selectCategory = (category: GlossaryCategoryId) => {
    setQuery('');
    setActiveCategory(category);
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[
          { label: t.heroes.breadcrumbRoot, to: '/' },
          { label: t.guides.breadcrumb, to: '/guides' },
          { label: t.glossary.breadcrumb },
        ]}
      />

      <PageHeader
        title={t.glossary.title}
        meta={interpolate(t.glossary.meta, {
          count: GLOSSARY_TERMS.length,
          groups: PHYSICAL_COLOR_GROUPS,
        })}
        description={t.glossary.subtitle}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-teal transition-colors hover:text-tealdeep"
        >
          <IconArrowLeft size={13} />
          {t.glossary.backToGuides}
        </Link>
        <span
          className="text-[12.5px] font-medium text-muted"
          data-testid="glossary-results-count"
          aria-live="polite"
        >
          {interpolate(t.glossary.resultsCount, { count: visibleTerms.length })}
        </span>
      </div>

      <div className="panel space-y-3 p-3 sm:p-4" data-testid="glossary-controls">
        <div
          role="tablist"
          aria-label={t.glossary.tabsLabel}
          className="flex flex-wrap items-center gap-1.5"
        >
          {GLOSSARY_CATEGORY_ORDER.map((category) => {
            const selected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`glossary-panel-${category}`}
                data-testid={`glossary-tab-${category}`}
                onClick={() => selectCategory(category)}
                className={cx('chip', selected && 'chip-active')}
              >
                {t.glossary.tabs[category]}
                <span className="text-[10.5px] tabular-nums opacity-70">
                  {glossaryCategoryCount(category)}
                </span>
              </button>
            );
          })}
        </div>
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder={t.glossary.searchPlaceholder}
          ariaLabel={t.glossary.searchLabel}
          testId="glossary-search"
          className="w-full sm:max-w-md"
        />
        {normalizedQuery && (
          <p className="text-[11.5px] font-medium text-muted">{t.glossary.searchAcross}</p>
        )}
      </div>

      {visibleTerms.length === 0 ? (
        <EmptyState
          icon={<IconSearch size={22} />}
          title={t.glossary.empty}
          hint={t.glossary.emptyHint}
          action={
            <button type="button" onClick={() => setQuery('')} className="btn btn-ink">
              {t.glossary.clearSearch}
            </button>
          }
        />
      ) : normalizedQuery ? (
        <div className="space-y-4" data-testid="glossary-results">
          {searchGroups.map((group) => (
            <section key={group.category} className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-[16px] font-extrabold tracking-tight text-ink">
                  {t.glossary.tabs[group.category]}
                </h2>
                <span className="text-[11.5px] font-semibold text-muted">
                  {group.terms.length}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.terms.map((term) => (
                  <GlossaryTermCard
                    key={term.id}
                    term={term}
                    lang={lang}
                    theme={effectiveTheme}
                    highlighted={highlightId === term.id}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section
          id={`glossary-panel-${activeCategory}`}
          role="tabpanel"
          aria-label={t.glossary.tabs[activeCategory]}
          data-testid={`glossary-panel-${activeCategory}`}
          className="space-y-2"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {visibleTerms.map((term) => (
              <GlossaryTermCard
                key={term.id}
                term={term}
                lang={lang}
                theme={effectiveTheme}
                highlighted={highlightId === term.id}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
