import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { interpolate, useI18n, type Lang } from '../lib/i18n';
import {
  equipmentDisplayName,
  equipmentNodeText,
  equipmentOrdered,
  equipmentSearchMatch,
  equipmentSecondaryName,
  equipmentSectionTitle,
  equipmentSummary,
  localizedStatus,
} from '../lib/data';
import { isAsciiAlias } from '../lib/search';
import type { EquipmentDetailNode, EquipmentItem, EquipmentSection } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';
import { Breadcrumbs, EmptyState, PageHeader } from '../components/ui';
import { GearFilterBar } from '../components/Filters';
import { GearArtwork } from '../components/GearArtwork';
import { RichSkillText } from '../components/RichSkillText';
import { IconChevronDown, IconShield } from '../components/Icons';

type CategoryFilter = 'all' | 'unique' | 'common';

const STAR_BADGE_CLASS: Record<3 | 4 | 5, string> = {
  3: 'from-[#F7D98D] via-[#E9B64C] to-[#CE9529]',
  4: 'from-[#F9DF9A] via-[#EDBD54] to-[#D49A2B]',
  5: 'from-[#FCE7A8] via-[#EFC15C] to-[#D79C25]',
};

function isBasicStatsSection(section: EquipmentSection): boolean {
  return /thuộc tính cơ bản|basic stats/i.test(`${section.title} ${section.titleEn}`);
}

function parseStarHeading(
  section: EquipmentSection,
  lang: Lang,
): { star: 3 | 4 | 5; title: string } | null {
  const title = equipmentSectionTitle(section, lang).trim();
  const match = /^([3-5])\s*★\s*(.*)$/.exec(title);
  if (!match) return null;
  const star = Number(match[1]) as 3 | 4 | 5;
  const rawTitle = match[2].trim();
  const cleanTitle =
    star === 3 ? rawTitle.replace(/^(?:Kỹ năng|Skill)\s*:\s*/i, '').trim() : rawTitle;
  return {
    star,
    title: cleanTitle || rawTitle || title,
  };
}

function GearNodeList({
  nodes,
  lang,
  className,
}: {
  nodes: EquipmentDetailNode[];
  lang: Lang;
  className?: string;
}) {
  if (!nodes.length) return null;
  let numberedIndex = 0;
  return (
    <div className={cx('space-y-1.5', className)}>
      {nodes.map((node, index) => {
        const text = equipmentNodeText(node, lang);
        const indent = node.depth > 0 ? { paddingLeft: `${node.depth * 0.9}rem` } : undefined;
        if (node.kind === 'heading') {
          numberedIndex = 0;
          return (
            <h4
              key={`${index}-${text}`}
              style={indent}
              className={cx(
                'pt-1 font-bold first:pt-0',
                node.depth > 0 ? 'text-xs text-inksoft' : 'text-[12.5px] text-ink',
              )}
            >
              <RichSkillText text={text} />
            </h4>
          );
        }
        if (node.kind === 'bullet' || node.kind === 'numbered') {
          if (node.kind === 'numbered') numberedIndex += 1;
          else numberedIndex = 0;
          return (
            <div
              key={`${index}-${text}`}
              style={indent}
              className="flex gap-2 text-[12.5px] leading-relaxed text-inksoft"
            >
              {node.kind === 'numbered' ? (
                <span className="mt-[2px] w-4 shrink-0 text-right text-[11px] font-bold text-teal" aria-hidden="true">
                  {numberedIndex}.
                </span>
              ) : (
                <span
                  className={cx(
                    'mt-[6px] h-1 w-1 shrink-0 rounded-full',
                    node.depth > 0 ? 'bg-teal/70' : 'bg-amber',
                  )}
                  aria-hidden="true"
                />
              )}
              <span className="min-w-0">
                <RichSkillText text={text} />
              </span>
            </div>
          );
        }
        numberedIndex = 0;
        return (
          <p key={`${index}-${text}`} style={indent} className="text-[12.5px] leading-relaxed text-inksoft">
            <RichSkillText text={text} />
          </p>
        );
      })}
    </div>
  );
}

function GearStatsGrid({
  nodes,
  lang,
  testId,
}: {
  nodes: EquipmentDetailNode[];
  lang: Lang;
  testId?: string;
}) {
  if (!nodes.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:gap-2" data-testid={testId}>
      {nodes.map((node, index) => (
        <li
          key={`${index}-${node.text}`}
          className="flex min-w-0 items-start gap-1.5 rounded-lg border border-borderwarm/55 bg-cream/35 px-2 py-1.5 text-[12px] leading-snug"
        >
          <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-amber" aria-hidden="true" />
          <span className="min-w-0 break-words">
            <PlainStatText text={equipmentNodeText(node, lang)} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Basic Stats stay plain and readable: muted label + crisp bold value (no glossary colours). */
function PlainStatText({ text }: { text: string }) {
  const sep = text.indexOf(':');
  if (sep < 0) return <span className="font-semibold text-ink">{text}</span>;
  const label = text.slice(0, sep + 1);
  const value = text.slice(sep + 1).trim();
  return (
    <>
      <span className="font-medium text-muted">{label}</span>{' '}
      <span className="font-bold text-ink">{value}</span>
    </>
  );
}

function EquipmentCard({
  item,
  expanded,
  aliasHint,
  onToggle,
}: {
  item: EquipmentItem;
  expanded: boolean;
  aliasHint?: string;
  onToggle: () => void;
}) {
  const { t, lang } = useI18n();
  const name = equipmentDisplayName(item, lang);
  const secondaryName = equipmentSecondaryName(item, lang);
  const visibleAliasHint =
    aliasHint && aliasHint !== secondaryName && (lang === 'vi' || isAsciiAlias(aliasHint))
      ? aliasHint
      : undefined;
  const summary = equipmentSummary(item, lang);
  const statsSection =
    item.sections.find((section) => /thuộc tính cơ bản|basic stats/i.test(`${section.title} ${section.titleEn}`)) ??
    item.sections[0];
  const previewItems = statsSection ? statsSection.items.slice(0, 5) : [];

  return (
    <article
      id={`item-${item.slug}`}
      data-item={item.slug}
      data-category={item.category}
      className="panel scroll-mt-24 flex flex-col overflow-hidden"
    >
      <GearArtwork
        image={item.image}
        name={name}
        alt={interpolate(t.equipment.altPrefix, { name })}
        category={item.category}
        className="rounded-t-[11px]"
      >
        {item.status && (
          <span className="absolute right-2.5 top-2.5 z-10 rounded-md bg-[#2a1a0e]/85 px-1.5 py-0.5 text-[10.5px] font-bold text-amber backdrop-blur">
            {localizedStatus(item.status, lang)}
          </span>
        )}
      </GearArtwork>

      <div className="flex flex-1 flex-col p-4">
        <h2 className="text-[17px] font-extrabold leading-snug tracking-tight text-ink">{name}</h2>
        {secondaryName && (
          <p
            data-testid="gear-english-name"
            className="mt-0.5 text-[11px] font-medium italic leading-snug text-muted"
          >
            {secondaryName}
          </p>
        )}
        {visibleAliasHint && (
          <p
            data-testid="gear-alias-hint"
            className="mt-0.5 text-[11px] font-medium italic leading-snug text-muted"
          >
            {t.home.searchAliasHint}:{' '}
            <span className="font-semibold text-inksoft">{aliasHint}</span>
          </p>
        )}

        {!expanded && previewItems.length > 0 && (
          <div className="mt-3">
            <GearStatsGrid nodes={previewItems} lang={lang} testId="gear-stats-grid" />
          </div>
        )}

        {expanded && (
          <div className="mt-3 space-y-3 border-t border-borderwarm/60 pt-3" data-testid="gear-detail">
            {summary && (
              <p className="rounded-lg border border-amber/30 bg-amberwash/35 px-3 py-2 text-[12.5px] font-medium leading-relaxed text-inksoft">
                {summary}
              </p>
            )}
            {item.sections.map((section, index) => {
              const star = parseStarHeading(section, lang);
              if (star) {
                return (
                  <article
                    key={`${section.title}-${index}`}
                    data-testid="gear-star-block"
                    data-star={star.star}
                    className="overflow-hidden rounded-xl border border-borderwarm/75 bg-paper/80 shadow-[0_1px_2px_rgba(58,38,22,0.04)]"
                  >
                    <div className="flex items-center gap-2.5 border-b border-borderwarm/55 bg-cream/40 px-3 py-2">
                      <span
                        data-testid="gear-star-icon-frame"
                        data-star={star.star}
                        className={cx(
                          'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#1b1109]',
                          star.star === 3 ? 'h-12 w-12 border-[#D9A441]/80' : 'h-10 w-10 border-[#B77A18]/75',
                        )}
                      >
                        {section.icon ? (
                          <img
                            src={assetUrl(section.icon)}
                            alt=""
                            aria-hidden="true"
                            data-testid="gear-star-icon"
                            data-star={star.star}
                            className="h-full w-full object-cover"
                            loading="eager"
                            decoding="async"
                          />
                        ) : (
                          <span className="text-[10px] font-extrabold leading-none text-amber">
                            {star.star}★
                          </span>
                        )}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                        <span
                          data-testid="gear-star-badge"
                          className={cx(
                            'inline-flex shrink-0 items-center justify-center rounded-md border border-[#B77A18]/65 bg-gradient-to-b px-1.5 py-[3px] text-[11px] font-extrabold leading-none text-[#35210A] shadow-[inset_0_1px_0_rgba(255,247,214,0.75),0_1px_2px_rgba(58,38,22,0.2)]',
                            STAR_BADGE_CLASS[star.star],
                          )}
                        >
                          {star.star}★
                        </span>
                        <h3 className="min-w-0 pt-[1px] text-[13px] font-extrabold leading-snug tracking-tight text-ink">
                          {star.title}
                        </h3>
                      </div>
                    </div>
                    <div className="px-3 py-2.5">
                      <GearNodeList nodes={section.items} lang={lang} />
                    </div>
                  </article>
                );
              }
              const isBasic = section === statsSection || isBasicStatsSection(section);
              return (
                <div key={`${section.title}-${index}`}>
                  {section.title && (
                    <h3
                      className={cx(
                        'mb-1.5 font-bold',
                        isBasic
                          ? 'text-[11.5px] uppercase tracking-[0.06em] text-muted'
                          : 'text-[13px] text-ink',
                      )}
                    >
                      {equipmentSectionTitle(section, lang)}
                    </h3>
                  )}
                  {section.items.length > 0 &&
                    (isBasic ? (
                      <GearStatsGrid nodes={section.items} lang={lang} testId="gear-detail-stats" />
                    ) : (
                      <GearNodeList nodes={section.items} lang={lang} />
                    ))}
                </div>
              );
            })}
            {item.sections.length === 0 && <p className="text-xs text-muted">{t.hero.statsPending}</p>}
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="btn mt-4 w-full justify-between"
        >
          {expanded ? t.common.hideDetails : t.common.viewDetails}
          <IconChevronDown size={15} className={cx('transition-transform', expanded && 'rotate-180')} />
        </button>
      </div>
    </article>
  );
}

export function GearPage() {
  const { t, lang } = useI18n();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const deferredQuery = useDeferredValue(query);
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#item-')) return new Set([hash.slice('#item-'.length)]);
    return new Set<string>();
  });

  useEffect(() => {
    const hash = location.hash;
    if (!hash.startsWith('#item-')) return undefined;
    const slug = hash.slice('#item-'.length);
    setExpanded((prev) => new Set(prev).add(slug));
    const timer = window.setTimeout(() => {
      document.getElementById(`item-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 70);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  const filtered = useMemo(() => {
    const trimmedQuery = deferredQuery.trim();
    return equipmentOrdered
      .map((item) => ({ item, match: equipmentSearchMatch(item, trimmedQuery) }))
      .filter(({ item, match }) => {
        if (category !== 'all' && item.category !== category) return false;
        if (trimmedQuery && !match.matched) return false;
        return true;
      });
  }, [category, deferredQuery]);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
  };

  const toggle = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[{ label: t.heroes.breadcrumbRoot, to: '/' }, { label: t.equipment.breadcrumb }]}
      />

      <PageHeader
        title={t.equipment.title}
        meta={interpolate(t.equipment.count, { count: filtered.length })}
        description={t.equipment.note}
      />

      <div className="space-y-3">
        <GearFilterBar
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
          onReset={resetFilters}
          testId="gear-filter-bar"
        />
        {category === 'unique' && (
          <p className="text-[12px] text-muted">{t.equipment.uniqueNote}</p>
        )}
        {category === 'common' && (
          <p className="text-[12px] text-muted">{t.equipment.commonNote}</p>
        )}

        <details
          data-testid="gear-starup-guide"
          className="group rounded-xl border border-borderwarm/80 bg-paper/75 transition-colors dark:border-[#2A394A] dark:bg-[#17212B]/80"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px] font-bold text-ink select-none [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <span className="text-amber" aria-hidden="true">★</span>
              <span>
                {lang === 'vi'
                  ? 'Chi phí nâng sao Gear (số bản sao cần thiết)'
                  : 'Gear Star-Up Cost (duplicate copies required)'}
              </span>
            </span>
            <IconChevronDown
              size={15}
              className="shrink-0 text-muted transition-transform group-open:rotate-180"
            />
          </summary>

          <div className="grid gap-3 border-t border-borderwarm/60 p-3.5 sm:grid-cols-2 dark:border-[#2A394A]">
            <div className="rounded-lg border border-[#DF6714]/40 bg-[#FFF0E5]/45 p-3 dark:border-[#EE7621]/40 dark:bg-[#3A2010]/35">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[12.5px] font-extrabold text-[#B84E0A] dark:text-[#EE7621]">
                  {lang === 'vi' ? 'Unique Gear (Khởi điểm 3★)' : 'Unique Gear (Starts at 3★)'}
                </h3>
                <span className="rounded-full bg-[#DF6714]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#B84E0A] dark:bg-[#EE7621]/20 dark:text-[#FDBA8C]">
                  {lang === 'vi' ? 'Tổng 11 bản' : '11 copies total'}
                </span>
              </div>
              <ul className="mt-2 space-y-1 text-[12px] text-inksoft">
                <li className="flex items-center justify-between gap-2">
                  <span>3★ → 4★</span>
                  <span className="font-bold text-ink">
                    {lang === 'vi' ? '+4 bản sao' : '+4 copies'}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>4★ → 5★</span>
                  <span className="font-bold text-ink">
                    {lang === 'vi' ? '+6 bản sao' : '+6 copies'}
                  </span>
                </li>
              </ul>
              <p className="mt-2 border-t border-[#DF6714]/20 pt-1.5 text-[11px] text-muted dark:border-[#EE7621]/20">
                {lang === 'vi'
                  ? 'Gồm 1 bản gốc 3★ + 10 bản phôi để lên Max 5★.'
                  : '1 base 3★ copy + 10 fodder copies for Max 5★.'}
              </p>
            </div>

            <div className="rounded-lg border border-[#B6913B]/40 bg-[#FBF3DC]/50 p-3 dark:border-[#CCA954]/40 dark:bg-[#302815]/40">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[12.5px] font-extrabold text-[#7A5B14] dark:text-[#CCA954]">
                  {lang === 'vi' ? 'Common Gear (Khởi điểm 1★)' : 'Common Gear (Starts at 1★)'}
                </h3>
                <span className="rounded-full bg-[#B6913B]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#7A5B14] dark:bg-[#CCA954]/20 dark:text-[#E7CA7E]">
                  {lang === 'vi' ? 'Tổng 14 bản' : '14 copies total'}
                </span>
              </div>
              <ul className="mt-2 space-y-1 text-[12px] text-inksoft">
                <li className="flex items-center justify-between gap-2">
                  <span>1★ → 2★</span>
                  <span className="font-bold text-ink">
                    {lang === 'vi' ? '+1 bản 1★' : '+1 (1★ copy)'}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>2★ → 3★</span>
                  <span className="font-bold text-ink">
                    {lang === 'vi' ? '+2 bản 1★' : '+2 (1★ copies)'}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>3★ → 4★</span>
                  <span className="font-bold text-ink">
                    {lang === 'vi' ? '+4 bản 1★' : '+4 (1★ copies)'}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>4★ → 5★</span>
                  <span className="font-bold text-ink">
                    {lang === 'vi' ? '+6 bản 1★' : '+6 (1★ copies)'}
                  </span>
                </li>
              </ul>
              <p className="mt-2 border-t border-[#B6913B]/20 pt-1.5 text-[11px] text-muted dark:border-[#CCA954]/20">
                {lang === 'vi'
                  ? 'Gồm 1 bản gốc 1★ + 13 bản 1★ phôi để lên Max 5★.'
                  : '1 base 1★ copy + 13 fodder 1★ copies for Max 5★.'}
              </p>
            </div>
          </div>
        </details>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<IconShield size={24} />}
          title={t.equipment.empty}
          hint={t.equipment.emptyHint}
          action={
            <button type="button" onClick={resetFilters} className="btn btn-ink">
              {t.common.reset}
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="gear-grid">
          {filtered.map(({ item, match }) => (
            <EquipmentCard
              key={item.id}
              item={item}
              expanded={expanded.has(item.slug)}
              aliasHint={
                match.viaAlias && match.matchedAlias && isAsciiAlias(match.matchedAlias)
                  ? match.matchedAlias
                  : undefined
              }
              onToggle={() => toggle(item.slug)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
