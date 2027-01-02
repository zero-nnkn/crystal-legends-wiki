import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { interpolate, useI18n } from '../lib/i18n';
import { bosses, bossDisplayName, damageTypeLabel, getAttributeMeta, guideBySlug, heroesBySlug } from '../lib/data';
import type { Guide, GuideBlock, GuideSection } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';
import {
  HERO_PORTRAIT_CROP_CLASS,
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { Breadcrumbs, EmptyState } from '../components/ui';
import { GuideCategoryPill } from '../components/GuidePill';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBook,
  IconInfo,
  IconList,
  IconSearch,
  IconSparkles,
  IconSwords,
} from '../components/Icons';

const DAMAGE_TONES: Record<string, string> = {
  physical: 'border-amber/55 bg-amberwash/75 text-goldink',
  magic: 'border-teal/45 bg-tealwash text-tealdeep',
  hybrid: 'border-borderwarm bg-cream/85 text-inksoft',
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? '');

  useEffect(() => {
    const onScroll = () => {
      let current = ids[0] ?? '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 130) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);

  return [active, setActive] as const;
}

function SectionHeading({
  index,
  title,
}: {
  index: string;
  title: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-borderwarm/70 pb-2.5">
      <span className="mt-0.5 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-amber/50 bg-amberwash/60 px-1.5 text-[11px] font-extrabold tabular-nums text-goldink">
        {index}
      </span>
      <h2 className="text-[19px] font-extrabold leading-tight tracking-tight text-ink sm:text-[21px]">
        {title}
      </h2>
    </div>
  );
}

function BossRoster() {
  const { t, lang } = useI18n();
  return (
    <div className="space-y-3" data-testid="boss-roster">
      <p className="flex items-center gap-1.5 text-[12px] font-semibold text-muted" data-testid="boss-roster-meta">
        <IconSparkles size={13} className="text-amber" />
        {interpolate(t.guides.bossRosterMeta, { count: bosses.length })}
      </p>
      <div className="grid gap-3 xl:grid-cols-2">
        {bosses.map((boss) => (
          <article
            key={boss.id}
            data-testid="boss-card"
            data-boss-slug={boss.slug}
            className="panel flex gap-3 p-3"
          >
            <div className="h-[132px] w-[82px] shrink-0 overflow-hidden rounded-lg border border-amber/60 bg-[#2a1a0e] shadow-[0_6px_14px_-10px_rgba(58,38,22,0.7)]">
              <img
                data-testid="boss-image"
                src={assetUrl(boss.image)}
                alt={interpolate(t.guides.bossPortrait, { name: boss.name })}
                className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                loading="eager"
                decoding="async"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-[14.5px] font-extrabold leading-tight tracking-tight text-ink">
                  {bossDisplayName(boss, lang)}
                </h3>
                <span
                  className={cx(
                    'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-bold leading-tight',
                    DAMAGE_TONES[boss.damageType] ?? DAMAGE_TONES.hybrid,
                  )}
                >
                  {damageTypeLabel(boss.damageType, lang)}
                </span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-inksoft">{boss.notes[lang]}</p>
              <div className="mt-2 flex flex-wrap gap-1" data-testid="boss-checkpoints">
                {boss.timelineCheckpoints.map((checkpoint) => (
                  <span
                    key={`${boss.id}-${checkpoint.time}`}
                    className="inline-flex items-center gap-1 rounded-md border border-borderwarm/80 bg-cream/55 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-muted"
                  >
                    <span className="font-extrabold tabular-nums text-goldink">{checkpoint.time}</span>
                    {checkpoint.label[lang]}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function HeroChips({ block }: { block: Extract<GuideBlock, { kind: 'hero-chips' }> }) {
  const { t, lang } = useI18n();
  return (
    <div className="space-y-2" data-testid="guide-hero-chips">
      <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
        <IconSwords size={13} className="text-amber" />
        {block.label?.[lang] ?? t.guides.heroChipsLabel}
      </p>
      <div className="flex flex-wrap gap-2">
        {block.items.map((item) => {
          const hero = heroesBySlug.get(item.slug);
          return (
            <Link
              key={item.slug}
              to={`/heroes/${item.slug}`}
              data-testid="guide-hero-chip"
              data-hero-slug={item.slug}
              className="group inline-flex items-center gap-2 rounded-full border border-borderwarm/85 bg-paper/80 py-1 pl-1 pr-3 text-[12.5px] font-bold text-ink shadow-[0_1px_2px_rgba(58,38,22,0.05)] transition-colors hover:border-teal/55 hover:bg-tealwash/40 hover:text-tealdeep"
            >
              {hero?.image && (
                <span
                  {...heroRarityDataAttrs(hero.initialStars)}
                  className={cx(
                    'h-7 w-5 shrink-0 overflow-hidden rounded-full bg-[#2a1a0e]',
                    heroRarityBorderClass(hero.initialStars),
                  )}
                >
                  <img
                    src={assetUrl(hero.image)}
                    alt=""
                    className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              )}
              <span>{item.name}</span>
              {hero && (
                <span className="text-[10px] font-extrabold uppercase tracking-[0.05em] text-amber">
                  {getAttributeMeta(hero.attribute).short}
                </span>
              )}
              <IconArrowRight
                size={12}
                className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-teal"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function GuideBlockView({ block }: { block: GuideBlock }) {
  const { lang } = useI18n();

  switch (block.kind) {
    case 'paragraph':
      return (
        <p className="max-w-[72ch] text-[14.5px] leading-[1.75] text-inksoft">{block.text[lang]}</p>
      );
    case 'bullets':
      return (
        <ul className="max-w-[72ch] space-y-1.5" data-testid="guide-bullets">
          {block.items.map((item, index) => (
            <li
              key={`${index}-${item[lang].slice(0, 24)}`}
              className="flex gap-2.5 text-[14px] leading-relaxed text-inksoft"
            >
              <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
              <span className="min-w-0">{item[lang]}</span>
            </li>
          ))}
        </ul>
      );
    case 'numbered': {
      const start = block.start ?? 1;
      return (
        <ol
          className="max-w-[72ch] space-y-1.5"
          data-testid="guide-numbered"
          data-start={start}
          start={start}
        >
          {block.items.map((item, index) => (
            <li
              key={`${index}-${item[lang].slice(0, 24)}`}
              data-testid="guide-numbered-item"
              data-point-number={start + index}
              className="flex gap-2.5 text-[14px] leading-relaxed text-inksoft"
            >
              <span className="mt-[1px] w-5 shrink-0 text-right text-[11.5px] font-extrabold tabular-nums text-tealdeep">
                {start + index}.
              </span>
              <span className="min-w-0">{item[lang]}</span>
            </li>
          ))}
        </ol>
      );
    }
    case 'table':
      return (
        <div
          className="max-w-[72ch] overflow-x-auto rounded-xl border border-borderwarm/80 bg-paper/70"
          data-testid="guide-table"
        >
          <table className="table-warm">
            <thead>
              <tr>
                {block.headers.map((header, index) => (
                  <th key={`${index}-${header.en}`} scope="col">
                    {header[lang]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={cx(cellIndex === 0 && 'font-semibold text-ink')}
                    >
                      {cell[lang]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout': {
      const amber = block.tone === 'amber';
      return (
        <aside
          data-testid="guide-callout"
          className={cx(
            'max-w-[72ch] rounded-xl border p-3.5 sm:p-4',
            amber ? 'border-amber/55 bg-amberwash/65' : 'border-teal/45 bg-tealwash/70',
          )}
        >
          <div className="flex items-start gap-2.5">
            <span
              className={cx(
                'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                amber
                  ? 'border-amber/50 bg-paper/70 text-goldink'
                  : 'border-teal/40 bg-paper/70 text-tealdeep',
              )}
              aria-hidden="true"
            >
              {amber ? <IconSparkles size={13} /> : <IconInfo size={13} />}
            </span>
            <div className="min-w-0">
              {block.title && (
                <p className="text-[13px] font-extrabold leading-snug text-ink">{block.title[lang]}</p>
              )}
              <p className="mt-0.5 text-[13.5px] leading-relaxed text-inksoft">{block.text[lang]}</p>
            </div>
          </div>
        </aside>
      );
    }
    case 'cards':
      return (
        <div className="grid max-w-[72ch] gap-2.5 sm:grid-cols-2" data-testid="guide-cards">
          {block.items.map((card, index) => (
            <div
              key={`${index}-${card.title.en}`}
              className="rounded-xl border border-borderwarm/80 bg-paper/70 p-3"
            >
              <p className="text-[13.5px] font-bold leading-snug text-ink">{card.title[lang]}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-inksoft">{card.text[lang]}</p>
            </div>
          ))}
        </div>
      );
    case 'steps':
      return (
        <ol className="max-w-[72ch] space-y-2" data-testid="guide-steps">
          {block.items.map((step, index) => (
            <li
              key={`${index}-${step.title.en}`}
              className="flex gap-3 rounded-xl border border-borderwarm/80 bg-paper/70 p-3"
            >
              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-solid text-[11px] font-extrabold tabular-nums text-onsolid">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold leading-snug text-ink">{step.title[lang]}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-inksoft">{step.text[lang]}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case 'hero-chips':
      return <HeroChips block={block} />;
    case 'boss-roster':
      return <BossRoster />;
  }
}

function GuideArticle({ guide }: { guide: Guide }) {
  const { t, lang } = useI18n();
  const [tocOpen, setTocOpen] = useState(false);
  const [pendingJump, setPendingJump] = useState<string | null>(null);
  const sectionIds = useMemo(() => guide.sections.map((section) => section.id), [guide.sections]);
  const [activeSection, setActiveSection] = useActiveSection(sectionIds);

  // Wait one frame after the mobile TOC collapses so the anchor offset is
  // measured against the final layout, then scroll to the section.
  useEffect(() => {
    if (!pendingJump) return undefined;
    const raf = requestAnimationFrame(() => {
      const target = document.getElementById(pendingJump);
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
      setPendingJump(null);
    });
    return () => cancelAnimationFrame(raf);
  }, [pendingJump]);

  const handleTocClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    window.history.replaceState(null, '', `#${id}`);
    setActiveSection(id);
    setTocOpen(false);
    setPendingJump(id);
  };

  const tocList = (
    <ul className="space-y-1">
      {guide.sections.map((section, index) => {
        const active = activeSection === section.id;
        return (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={(event) => handleTocClick(event, section.id)}
              data-testid={`guide-toc-${section.id}`}
              aria-current={active ? 'location' : undefined}
              className={cx(
                'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] transition-colors',
                active
                  ? 'bg-soft font-bold text-ink shadow-[inset_3px_0_0_#D48622] dark:shadow-[inset_3px_0_0_#E5A93C]'
                  : 'font-medium text-inksoft hover:bg-soft/70 hover:text-ink',
              )}
            >
              <span className="text-[10px] font-extrabold tabular-nums text-amber">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 leading-snug">{section.heading[lang]}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="space-y-4" data-testid="guide-detail" data-guide-slug={guide.slug}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Breadcrumbs
          items={[
            { label: t.heroes.breadcrumbRoot, to: '/' },
            { label: t.guides.breadcrumb, to: '/guides' },
            { label: guide.title[lang] },
          ]}
        />
        <Link
          to="/guides"
          data-testid="guide-back"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-teal transition-colors hover:text-tealdeep"
        >
          <IconArrowLeft size={14} />
          {t.guides.back}
        </Link>
      </div>

      <header className="border-b border-borderwarm/70 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <GuideCategoryPill category={guide.category} />
          <span className="inline-flex items-center gap-1.5 rounded-md border border-borderwarm/80 bg-cream/55 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted">
            <IconBook size={12} className="text-amber" />
            {interpolate(t.guides.sectionCount, { count: guide.sections.length })}
          </span>
        </div>
        <h1
          data-testid="guide-title"
          className="mt-2.5 max-w-[30ch] text-[27px] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-[34px]"
        >
          {guide.title[lang]}
        </h1>
        <p className="mt-2.5 max-w-[68ch] text-[14px] leading-relaxed text-muted">
          {guide.summary[lang]}
        </p>
        {guide.meta && (
          <div data-testid="guide-meta" className="mt-3 flex flex-wrap items-center gap-2">
            <span
              data-testid="guide-meta-credit"
              className="inline-flex items-center gap-1.5 rounded-md border border-amber/50 bg-amberwash/60 px-2 py-1 text-[11px] font-semibold leading-tight text-goldink"
            >
              <IconBook size={12} className="shrink-0" />
              {guide.meta.credit[lang]}
            </span>
            <span
              data-testid="guide-meta-patch"
              className="inline-flex items-center gap-1.5 rounded-md border border-teal/45 bg-tealwash/70 px-2 py-1 text-[11px] font-semibold leading-tight text-tealdeep"
            >
              <IconSparkles size={12} className="shrink-0" />
              {guide.meta.patch[lang]}
            </span>
          </div>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_232px]">
        <article className="min-w-0 space-y-8">
          <details
            className="panel p-3 lg:hidden"
            data-testid="guide-detail-toc-mobile"
            open={tocOpen}
            onToggle={(event) => setTocOpen(event.currentTarget.open)}
          >
            <summary className="flex cursor-pointer items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-muted">
              <IconList size={13} className="text-amber" />
              {t.guides.mobileToc}
            </summary>
            <nav aria-label={t.guides.tocLabel} className="mt-2">
              {tocList}
            </nav>
          </details>

          {guide.sections.map((section: GuideSection, index: number) => (
            <section
              key={section.id}
              id={section.id}
              data-testid="guide-section"
              data-section-id={section.id}
              className="section-anchor scroll-mt-24"
            >
              <div className="max-w-[72ch]">
                <SectionHeading
                  index={String(index + 1).padStart(2, '0')}
                  title={section.heading[lang]}
                />
              </div>
              <div className="mt-3.5 space-y-3.5">
                {section.blocks.map((block, blockIndex) => (
                  <GuideBlockView key={`${section.id}-${block.kind}-${blockIndex}`} block={block} />
                ))}
              </div>
            </section>
          ))}

          <div className="border-t border-borderwarm/70 pt-4">
            <Link to="/guides" className="btn btn-ink">
              <IconArrowLeft size={14} />
              {t.guides.back}
            </Link>
          </div>
        </article>

        <aside className="hidden lg:block">
          <nav
            aria-label={t.guides.tocLabel}
            data-testid="guide-detail-toc"
            className="scroll-slim panel sticky top-[60px] max-h-[calc(100vh-76px)] overflow-y-auto p-3"
          >
            <p className="mb-2 flex items-center gap-1.5 px-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
              <IconList size={12} className="text-amber" />
              {t.guides.tocTitle}
            </p>
            {tocList}
          </nav>
        </aside>
      </div>
    </div>
  );
}

export function GuideDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useI18n();
  const guide = slug ? guideBySlug.get(slug) : undefined;

  if (!guide) {
    return (
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: t.heroes.breadcrumbRoot, to: '/' },
            { label: t.guides.breadcrumb, to: '/guides' },
            { label: t.common.notFoundTag },
          ]}
        />
        <EmptyState
          icon={<IconSearch size={24} />}
          title={t.guides.notFound}
          hint={t.guides.notFoundDesc}
          action={
            <Link to="/guides" className="btn btn-ink">
              <IconArrowLeft size={15} />
              {t.guides.allGuides}
            </Link>
          }
        />
      </div>
    );
  }

  return <GuideArticle key={guide.slug} guide={guide} />;
}
