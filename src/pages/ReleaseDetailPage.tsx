import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { interpolate, useI18n, type Copy, type Lang } from '../lib/i18n';
import { heroesBySlug, releaseText, releases } from '../lib/data';
import type { HeroPosition, ReleaseEntry } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';
import {
  HERO_PORTRAIT_CROP_CLASS,
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { AttributeBadge } from '../components/AttributeBadge';
import { Breadcrumbs, Pill } from '../components/ui';
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconGem,
  IconInfo,
  IconSparkles,
  IconStar,
} from '../components/Icons';
import { NotFoundPage } from './NotFoundPage';

type DetailSectionKey =
  | 'new-server'
  | 'new-hero'
  | 'awakening'
  | 'balance'
  | 'updates'
  | 'events'
  | 'fixes'
  | 'patch-notes';

interface DetailSection {
  key: DetailSectionKey;
  id: string;
  index: string;
  label: string;
}

function sectionLabel(key: DetailSectionKey, t: Copy): string {
  switch (key) {
    case 'new-server':
      return t.releases.newServerSection;
    case 'new-hero':
      return t.releases.tocNewHero;
    case 'awakening':
      return t.releases.awakeningSection;
    case 'balance':
      return t.releases.tocBalance;
    case 'updates':
      return t.releases.tocUpdates;
    case 'events':
      return t.releases.tocEvents;
    case 'fixes':
      return t.releases.tocFixes;
    case 'patch-notes':
      return t.releases.tocPatchNotes;
  }
}

function hasPendingPatchNotes(release: ReleaseEntry): boolean {
  return !release.stages.patchNotes;
}

/**
 * Only the sections that actually carry content for this release are planned,
 * rendered and linked from the table of contents.
 */
function releaseSectionPlan(release: ReleaseEntry, t: Copy): DetailSection[] {
  const pendingPatchNotes = hasPendingPatchNotes(release);
  const keys: DetailSectionKey[] = [];
  if (release.newServer?.active) keys.push('new-server');
  if (release.heroBanner) keys.push('new-hero');
  if (release.awakenings.length > 0) keys.push('awakening');
  if (release.balanceChanges.length > 0) keys.push('balance');
  if (release.updates.length > 0) keys.push('updates');
  if (release.events.length > 0) keys.push('events');
  if (pendingPatchNotes) keys.push('patch-notes');
  else if (release.bugFixes.length > 0) keys.push('fixes');
  return keys.map((key, order) => ({
    key,
    id: key,
    index: String(order + 1).padStart(2, '0'),
    label: sectionLabel(key, t),
  }));
}

function positionLabel(position: HeroPosition | undefined, t: Copy): string {
  if (position === 'front') return t.hero.positionFront;
  if (position === 'mid') return t.hero.positionMid;
  if (position === 'back') return t.hero.positionBack;
  return '—';
}

function formatReleaseDate(iso: string, lang: Lang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  if (lang === 'vi') return `${match[3]}/${match[2]}/${match[1]}`;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Drive the TOC jump with rAF so it scrolls smoothly when the main thread is
 * free, but is guaranteed to land on the section even if frames are delayed.
 */
function animateScrollTo(target: HTMLElement, offset: number): () => void {
  const startY = window.scrollY;
  const targetY = Math.max(0, target.getBoundingClientRect().top + startY - offset);
  const distance = targetY - startY;
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  let finished = false;
  let raf = 0;
  let timer = 0;

  const cleanup = () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(timer);
    root.style.scrollBehavior = previousBehavior;
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    cleanup();
    window.scrollTo({ top: targetY, behavior: 'instant' });
  };
  const cancel = () => {
    if (finished) return;
    finished = true;
    cleanup();
  };

  if (Math.abs(distance) < 1) {
    finish();
    return cancel;
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    finish();
    return cancel;
  }

  root.style.scrollBehavior = 'auto';
  const duration = Math.min(520, Math.max(260, Math.abs(distance) * 0.3));
  const startedAt = performance.now();
  const step = (now: number) => {
    if (finished) return;
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    window.scrollTo({ top: startY + distance * eased, behavior: 'instant' });
    if (progress < 1) raf = requestAnimationFrame(step);
    else finish();
  };
  raf = requestAnimationFrame(step);
  timer = window.setTimeout(finish, duration + 80);
  return cancel;
}

function SectionHeading({
  index,
  title,
  sub,
}: {
  index: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-borderwarm/70 pb-2.5">
      <span className="mt-0.5 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-amber/50 bg-amberwash/60 px-1.5 text-[11px] font-extrabold tabular-nums text-goldink">
        {index}
      </span>
      <div className="min-w-0">
        <h2 className="text-[18px] font-extrabold leading-tight tracking-tight text-ink sm:text-xl">
          {title}
        </h2>
        {sub && <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{sub}</p>}
      </div>
    </div>
  );
}

function UpdateIcon({ icon }: { icon?: string }) {
  if (icon === 'auto') return <IconSparkles size={14} />;
  if (icon === 'soul') return <IconGem size={14} />;
  if (icon === 'astrolabe') return <IconStar size={13} />;
  return <IconInfo size={14} />;
}

function ReleaseDetail({ release }: { release: ReleaseEntry }) {
  const { t, lang } = useI18n();
  const live = release.status === 'live';
  const upcoming = release.status === 'upcoming';
  const title = releaseText(release.title, lang);
  const maintenance = releaseText(release.maintenanceWindow, lang);
  const banner = release.heroBanner;
  const bannerHeroSlug = banner?.heroSlug;
  const heroExists = Boolean(bannerHeroSlug && heroesBySlug.has(bannerHeroSlug));
  const bannerHero = bannerHeroSlug ? heroesBySlug.get(bannerHeroSlug) : undefined;
  const heroLinkLabel = banner
    ? interpolate(bannerHero?.upcoming ? t.releases.viewHeroSkills : t.releases.viewHero, {
        name: banner.heroName,
      })
    : '';
  const hasAwakening = release.awakenings.length > 0;
  const pendingPatchNotes = hasPendingPatchNotes(release);

  const plan = useMemo(() => releaseSectionPlan(release, t), [release, t]);
  const sectionIds = useMemo(() => plan.map((section) => section.id), [plan]);
  const sectionKey = sectionIds.join('|');
  const indexFor = (key: DetailSectionKey) =>
    plan.find((section) => section.key === key)?.index ?? '';

  const [activeSection, setActiveSection] = useState<string>(() => sectionIds[0] ?? '');
  const cancelScrollRef = useRef<() => void>(() => {});

  useEffect(() => {
    const observedIds = sectionIds.length > 0 ? sectionIds : [];
    const updateActiveSection = () => {
      let current = observedIds[0] ?? '';
      for (const id of observedIds) {
        const section = document.getElementById(id);
        if (!section) continue;
        if (section.getBoundingClientRect().top <= 164) current = id;
      }
      setActiveSection((previous) => (previous === current ? previous : current));
    };
    setActiveSection(observedIds[0] ?? '');
    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
    // sectionKey tracks the ordered section ids without re-subscribing on label changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionKey]);

  useEffect(() => () => cancelScrollRef.current(), []);

  const handleTocClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    window.history.pushState(null, '', `#${id}`);
    cancelScrollRef.current();
    cancelScrollRef.current = animateScrollTo(target, 112);
    setActiveSection(id);
  };

  const stageDefs = [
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Breadcrumbs
          items={[
            { label: t.heroes.breadcrumbRoot, to: '/' },
            { label: t.releases.breadcrumb, to: '/releases' },
            { label: title },
          ]}
        />
        <Link
          to="/releases"
          data-testid="release-back-link"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-teal transition-colors hover:text-tealdeep"
        >
          <span aria-hidden="true">←</span>
          {t.releases.backToList}
        </Link>
      </div>

      <article
        data-testid="release-detail"
        data-release-id={release.id}
        data-release-slug={release.slug}
        data-release-status={release.status}
        className="space-y-4"
      >
        <header className="panel overflow-hidden">
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="release-detail-status"
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-[0.08em] shadow-[0_2px_8px_rgba(58,38,22,0.12)]',
                  live ? 'bg-amber text-[#2b1a0e]' : 'bg-teal text-ivory',
                )}
              >
                <span
                  className={cx('h-1.5 w-1.5 rounded-full', live ? 'bg-[#2b1a0e]' : 'bg-ivory')}
                  aria-hidden="true"
                />
                {live ? t.releases.live : t.releases.upcoming}
              </span>
              <Pill className="border-borderwarm bg-cream/60">
                <IconCalendar size={12} className="text-amber" />
                {formatReleaseDate(release.releaseDate, lang)}
              </Pill>
            </div>

            <h1 className="mt-2.5 text-[24px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]">
              {title}
            </h1>
            <p className="mt-2 flex items-start gap-2 text-[12.5px] leading-relaxed text-inksoft">
              <IconClock size={14} className="mt-0.5 shrink-0 text-teal" />
              <span>
                <span className="font-bold text-ink">{t.releases.maintenanceLabel}: </span>
                {maintenance}
              </span>
            </p>
          </div>

          <div className="border-t border-borderwarm/70 bg-cream/45 p-4 sm:p-5">
            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
              <IconSparkles size={12} className="text-amber" />
              {t.releases.stagesTitle}
            </p>
            <ol className="grid gap-2 sm:grid-cols-3" data-testid="release-stage-progress">
              {stageDefs.map((stage) => (
                <li
                  key={stage.key}
                  data-stage={stage.key}
                  data-stage-active={stage.done ? 'true' : 'false'}
                  className={cx(
                    'flex items-center gap-2.5 rounded-xl border px-3 py-2.5',
                    stage.done
                      ? 'border-amber/50 bg-paper/85 shadow-[0_1px_2px_rgba(58,38,22,0.05)]'
                      : 'border-borderwarm/60 bg-soft/45',
                  )}
                >
                  <span
                    className={cx(
                      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold',
                      stage.done
                        ? 'bg-amber text-[#2b1a0e]'
                        : 'border border-borderwarm bg-cream/70 text-muted',
                    )}
                  >
                    {stage.done ? <IconCheck size={14} /> : stage.step}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cx(
                        'block text-[12.5px] font-bold leading-snug',
                        stage.done ? 'text-ink' : 'text-muted',
                      )}
                    >
                      {stage.label}
                    </span>
                    <span
                      className={cx(
                        'mt-0.5 block text-[10.5px] font-semibold',
                        stage.done ? 'text-goldink' : 'text-muted',
                      )}
                    >
                      {stage.done ? t.releases.stageDone : t.releases.stagePending}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </header>

        <div className="lg:hidden">
          <nav
            aria-label={t.releases.tocTitle}
            data-testid="release-detail-toc-mobile"
            className="scroll-slim flex gap-2 overflow-x-auto pb-1"
          >
            {plan.map((section) => {
              const active = activeSection === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(event) => handleTocClick(event, section.id)}
                  aria-current={active ? 'location' : undefined}
                  className={cx('chip font-bold', active && 'chip-active')}
                >
                  <span className="text-[10px] font-extrabold tabular-nums text-amber">
                    {section.index}
                  </span>
                  {section.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_230px]">
          <div className="min-w-0 space-y-4">
            {/* 1. New Server Alert (only when the release opens a new server) */}
            {release.newServer?.active && (
              <section
                id="new-server"
                data-testid="new-server-alert"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading
                  index={indexFor('new-server')}
                  title={t.releases.newServerSection}
                />
                <aside className="mt-4 rounded-xl border border-amber/60 bg-amberwash/70 p-3.5 shadow-[0_1px_2px_rgba(58,38,22,0.05)] sm:p-4">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-extrabold text-ink">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber px-2 py-0.5 text-[10.5px] font-extrabold tracking-[0.08em] text-[#2b1a0e]">
                      <IconSparkles size={12} />
                      {t.releases.newServerBadge}
                    </span>
                    {releaseText(release.newServer.title, lang)}
                  </p>
                  {release.newServer.openTime && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-goldink">
                      <IconClock size={13} />
                      {t.releases.newServerOpen}: {release.newServer.openTime}
                    </p>
                  )}
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-inksoft">
                    {releaseText(release.newServer.note, lang)}
                  </p>
                </aside>
              </section>
            )}

            {/* 2. New Hero */}
            {banner && (
              <section
                id="new-hero"
                data-testid="release-new-hero"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading index={indexFor('new-hero')} title={t.releases.newHeroSection} />

                <div className="mt-4 space-y-4">
                  <div
                    data-testid="release-banner-frame"
                    {...heroRarityDataAttrs(bannerHero?.initialStars)}
                    className={cx(
                      'relative aspect-video overflow-hidden rounded-xl bg-[#20140b]',
                      heroRarityBorderClass(bannerHero?.initialStars),
                    )}
                  >
                    {heroExists && bannerHeroSlug ? (
                      <Link
                        to={`/heroes/${bannerHeroSlug}`}
                        aria-label={heroLinkLabel}
                        className="block h-full w-full"
                      >
                        <img
                          data-testid="release-hero-banner"
                          src={assetUrl(banner.image)}
                          alt={banner.heroName}
                          width={1672}
                          height={941}
                          className="h-full w-full object-cover"
                          loading="eager"
                          decoding="async"
                        />
                      </Link>
                    ) : (
                      <img
                        data-testid="release-hero-banner"
                        src={assetUrl(banner.image)}
                        alt={banner.heroName}
                        width={1672}
                        height={941}
                        className="h-full w-full object-cover"
                        loading="eager"
                        decoding="async"
                      />
                    )}
                    <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
                      <span
                        className={cx(
                          'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-[0.08em] shadow-[0_2px_8px_rgba(0,0,0,0.25)]',
                          live ? 'bg-amber text-[#2b1a0e]' : 'bg-teal text-ivory',
                        )}
                      >
                        <span
                          className={cx(
                            'h-1.5 w-1.5 rounded-full',
                            live ? 'bg-[#2b1a0e]' : 'bg-ivory',
                          )}
                          aria-hidden="true"
                        />
                        {banner.badge || (live ? t.releases.statusLive : t.releases.statusUpcoming)}
                      </span>
                      <span className="rounded-md border border-ivory/25 bg-[#1d1209]/70 px-2.5 py-1 text-[11px] font-semibold text-ivory backdrop-blur-sm">
                        {t.releases.limitedSummon}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-goldink">
                        {t.releases.summonWindow}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-semibold text-inksoft">
                        <IconClock size={14} className="shrink-0 text-amber" />
                        {releaseText(banner.window, lang)}
                      </p>
                    </div>
                    <h3 className="text-[24px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]">
                      {banner.heroName}
                    </h3>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-inksoft">
                    {releaseText(banner.summary, lang)}
                  </p>

                  {upcoming && (
                    <p
                      data-testid="release-upcoming-note"
                      className="flex items-start gap-1.5 text-[12px] leading-relaxed text-muted"
                    >
                      <IconInfo size={14} className="mt-0.5 shrink-0 text-teal" />
                      {t.releases.upcomingNote}
                    </p>
                  )}

                  {heroExists && bannerHeroSlug && !banner.preview && (
                    <Link
                      to={`/heroes/${bannerHeroSlug}`}
                      data-testid="release-hero-link"
                      className="btn btn-amber w-fit"
                    >
                      {heroLinkLabel}
                      <IconArrowRight size={14} />
                    </Link>
                  )}

                  {Boolean(banner.rules?.length || banner.preview) && (
                    <div
                      className={cx(
                        'grid gap-4',
                        Boolean(banner.rules?.length && banner.preview) &&
                          'lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]',
                      )}
                    >
                      {banner.rules && banner.rules.length > 0 && (
                        <div className="rounded-xl border border-borderwarm/75 bg-cream/40 p-3.5">
                          <h3 className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                            <IconSparkles size={13} className="text-amber" />
                            {t.releases.keyRules}
                          </h3>
                          <ul className="mt-2.5 space-y-2">
                            {banner.rules.map((rule) => (
                              <li
                                key={rule.id}
                                className="flex items-start gap-2 text-[12.5px] leading-relaxed text-inksoft"
                              >
                                <span
                                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
                                  aria-hidden="true"
                                />
                                <span>{releaseText(rule, lang)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {banner.preview && (
                        <aside
                          data-testid="hero-tactical-preview"
                          className="rounded-xl border border-teal/35 bg-tealwash/35 p-3.5"
                        >
                          <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-tealdeep">
                            <IconSparkles size={13} />
                            {t.releases.quickPreview}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2.5">
                            <span
                              {...heroRarityDataAttrs(bannerHero?.initialStars)}
                              className={cx(
                                'h-[54px] w-[34px] shrink-0 overflow-hidden rounded-md bg-[#2a1a0e]',
                                heroRarityBorderClass(bannerHero?.initialStars),
                              )}
                            >
                              <img
                                src={assetUrl(bannerHero?.image ?? banner.image)}
                                alt={banner.heroName}
                                className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                                loading="lazy"
                                decoding="async"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[16px] font-extrabold leading-tight text-ink">
                                {banner.heroName}
                              </p>
                              <p className="mt-0.5 text-[11px] font-semibold text-muted">
                                {t.common.heroBadge}
                              </p>
                            </div>
                          </div>

                          <dl className="mt-3 space-y-2">
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-borderwarm/60 bg-paper/80 px-2.5 py-2">
                              <dt className="text-[11px] font-semibold text-muted">
                                {t.releases.previewAttribute}
                              </dt>
                              <dd>
                                <AttributeBadge attribute={banner.preview.attribute} showLabel />
                              </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-borderwarm/60 bg-paper/80 px-2.5 py-2">
                              <dt className="text-[11px] font-semibold text-muted">
                                {t.releases.previewPosition}
                              </dt>
                              <dd className="text-[12px] font-bold text-ink">
                                {positionLabel(banner.preview.position, t)}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-borderwarm/60 bg-paper/80 px-2.5 py-2">
                              <dt className="text-[11px] font-semibold text-muted">
                                {t.releases.previewStars}
                              </dt>
                              <dd className="inline-flex items-center gap-1 text-[12px] font-bold text-ink">
                                {banner.preview.stars}★
                              </dd>
                            </div>
                            <div className="rounded-lg border border-borderwarm/60 bg-paper/80 px-2.5 py-2">
                              <dt className="text-[11px] font-semibold text-muted">
                                {t.releases.previewRole}
                              </dt>
                              <dd className="mt-0.5 text-[12.5px] font-bold leading-snug text-ink">
                                {releaseText(banner.preview.role, lang)}
                              </dd>
                            </div>
                          </dl>

                          {heroExists && bannerHeroSlug && (
                            <Link
                              to={`/heroes/${bannerHeroSlug}`}
                              data-testid="release-hero-link"
                              className="btn btn-amber mt-3 w-full"
                            >
                              {heroLinkLabel}
                              <IconArrowRight size={14} />
                            </Link>
                          )}
                        </aside>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 3. Awakening / Astrolabe (hidden automatically when empty) */}
            {hasAwakening && (
              <section
                id="awakening"
                data-testid="release-awakenings"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading index={indexFor('awakening')} title={t.releases.awakeningSection} />
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {release.awakenings.map((awakening) => {
                    const heroSlug = awakening.heroSlug;
                    const linkedHero = heroSlug ? heroesBySlug.get(heroSlug) : undefined;
                    const linkedHeroExists = Boolean(linkedHero);
                    return (
                      <div
                        key={awakening.id}
                        data-testid="awakening-card"
                        data-hero-slug={awakening.id}
                        className="rounded-xl border border-borderwarm/75 bg-paper/70 p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          {awakening.image && (
                            <span
                              {...heroRarityDataAttrs(linkedHero?.initialStars)}
                              className={cx(
                                'h-[78px] w-[49px] shrink-0 overflow-hidden rounded-md bg-[#2a1a0e]',
                                heroRarityBorderClass(linkedHero?.initialStars),
                              )}
                            >
                              {linkedHeroExists && heroSlug ? (
                                <Link
                                  to={`/heroes/${heroSlug}`}
                                  aria-label={interpolate(t.releases.viewHero, {
                                    name: awakening.heroName,
                                  })}
                                  className="block h-full w-full"
                                >
                                  <img
                                    data-testid="awakening-portrait"
                                    src={assetUrl(awakening.image)}
                                    alt={awakening.heroName}
                                    className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                                    loading="lazy"
                                    decoding="async"
                                  />
                                </Link>
                              ) : (
                                <img
                                  data-testid="awakening-portrait"
                                  src={assetUrl(awakening.image)}
                                  alt={awakening.heroName}
                                  className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                                  loading="lazy"
                                  decoding="async"
                                />
                              )}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <h4 className="text-[14px] font-extrabold text-ink">
                                {awakening.heroName}
                              </h4>
                              {awakening.level !== undefined && (
                                <span className="inline-flex items-center rounded-md border border-amber/55 bg-amberwash/75 px-1.5 py-0.5 text-[10px] font-extrabold text-goldink">
                                  Lv.{awakening.level}
                                </span>
                              )}
                            </div>
                            {awakening.awakeningName && (
                              <p className="mt-1 text-[13px] font-extrabold leading-snug text-goldink">
                                {releaseText(awakening.awakeningName, lang)}
                              </p>
                            )}
                            {awakening.note && (
                              <p className="mt-1 text-[12px] leading-relaxed text-inksoft">
                                {releaseText(awakening.note, lang)}
                              </p>
                            )}
                          </div>
                        </div>
                        {linkedHeroExists && heroSlug && (
                          <Link
                            to={`/heroes/${heroSlug}`}
                            data-testid="awakening-hero-link"
                            className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-teal hover:text-tealdeep"
                          >
                            {t.releases.openHero}
                            <IconArrowRight size={12} />
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 4. Hero Balance */}
            {release.balanceChanges.length > 0 && (
              <section
                id="balance"
                data-testid="release-balance"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading
                  index={indexFor('balance')}
                  title={t.releases.balanceSection}
                  sub={interpolate(t.releases.balanceSub, {
                    count: release.balanceChanges.length,
                  })}
                />
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {release.balanceChanges.map((change) => {
                    const hero = heroesBySlug.get(change.heroSlug);
                    const changeHeroExists = Boolean(hero);
                    const portrait = change.image || hero?.image;
                    return (
                      <div
                        key={change.heroSlug}
                        data-testid="balance-card"
                        data-hero-slug={change.heroSlug}
                        className="rounded-xl border border-borderwarm/75 bg-paper/70 p-3.5"
                      >
                        <div className="flex items-center gap-2.5">
                          {portrait && (
                            <span
                              {...heroRarityDataAttrs(hero?.initialStars)}
                              className={cx(
                                'h-[54px] w-[34px] shrink-0 overflow-hidden rounded-md bg-[#2a1a0e]',
                                heroRarityBorderClass(hero?.initialStars),
                              )}
                            >
                              <img
                                src={assetUrl(portrait)}
                                alt={change.heroName}
                                className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                                loading="lazy"
                                decoding="async"
                              />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <h4 className="text-[14px] font-extrabold leading-tight text-ink">
                              {changeHeroExists ? (
                                <Link
                                  to={`/heroes/${change.heroSlug}`}
                                  className="transition-colors hover:text-teal"
                                >
                                  {change.heroName}
                                </Link>
                              ) : (
                                change.heroName
                              )}
                            </h4>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              {change.attribute && (
                                <AttributeBadge attribute={change.attribute} showLabel />
                              )}
                            </div>
                          </div>
                          {changeHeroExists && (
                            <Link
                              to={`/heroes/${change.heroSlug}`}
                              title={t.releases.openHero}
                              aria-label={`${t.releases.openHero}: ${change.heroName}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-teal/45 bg-tealwash/40 px-2 py-1 text-[11px] font-bold text-tealdeep transition-colors hover:border-teal hover:bg-tealwash"
                            >
                              {t.releases.openHero}
                              <IconArrowRight size={12} />
                            </Link>
                          )}
                        </div>

                        <p className="mt-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
                          <IconSparkles size={12} className="text-amber" />
                          {t.releases.balanceChanges}
                        </p>
                        <ul className="mt-1.5 space-y-1.5">
                          {change.changes.map((line, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-[12.5px] leading-relaxed text-inksoft"
                            >
                              <span
                                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal"
                                aria-hidden="true"
                              />
                              <span>{releaseText(line, lang)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 5. System Updates & QoL */}
            {release.updates.length > 0 && (
              <section
                id="updates"
                data-testid="release-updates"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading
                  index={indexFor('updates')}
                  title={t.releases.updatesSection}
                  sub={t.releases.updatesSub}
                />
                <ul className="mt-4 space-y-2.5">
                  {release.updates.map((update) => (
                    <li
                      key={update.id}
                      data-testid="release-update"
                      className="flex items-start gap-3 rounded-xl border border-borderwarm/70 bg-paper/70 p-3"
                    >
                      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber/45 bg-amberwash/55 text-goldink">
                        <UpdateIcon icon={update.icon} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[13px] font-extrabold leading-snug text-ink">
                          {releaseText(update.title, lang)}
                        </h4>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-inksoft">
                          {releaseText(update.description, lang)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 6. Events & Schedule */}
            {release.events.length > 0 && (
              <section
                id="events"
                data-testid="release-events"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading
                  index={indexFor('events')}
                  title={t.releases.eventsSection}
                  sub={t.releases.eventsSub}
                />
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {release.events.map((event) => (
                    <article
                      key={event.id}
                      data-testid="release-event"
                      data-event-id={event.id}
                      className="flex flex-col rounded-xl border border-borderwarm/75 bg-paper/70 p-3.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber/50 bg-amberwash/55 text-goldink">
                          <IconCalendar size={14} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[13.5px] font-extrabold leading-snug text-ink">
                            {releaseText(event.title, lang)}
                          </h4>
                          <p className="mt-1 flex items-start gap-1 text-[11.5px] font-semibold leading-snug text-tealdeep">
                            <IconClock size={12} className="mt-0.5 shrink-0" />
                            <span>{releaseText(event.window, lang)}</span>
                          </p>
                        </div>
                      </div>
                      <p className="mt-2.5 flex-1 text-[12.5px] leading-relaxed text-inksoft">
                        {releaseText(event.description, lang)}
                      </p>
                      {event.rewards && (
                        <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-teal/35 bg-tealwash/35 px-2.5 py-2 text-[11.5px] leading-relaxed text-inksoft">
                          <IconSparkles size={13} className="mt-0.5 shrink-0 text-tealdeep" />
                          <span>
                            <span className="font-bold text-ink">
                              {t.releases.eventRewards}:{' '}
                            </span>
                            {releaseText(event.rewards, lang)}
                          </span>
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* 7a. Pending Patch Notes callout when stages.patchNotes is false */}
            {pendingPatchNotes && (
              <section
                id="patch-notes"
                data-testid="release-patch-notes"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading index={indexFor('patch-notes')} title={t.releases.tocPatchNotes} />
                <div
                  data-testid="pending-patch-notes"
                  className="mt-4 flex items-start gap-3 rounded-xl border border-borderwarm/75 bg-cream/35 p-3.5 sm:p-4"
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-borderwarm bg-paper/80 text-muted">
                    <IconClock size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-[13px] font-extrabold leading-snug text-ink">
                      {t.releases.patchNotesPendingTitle}
                      <span className="rounded border border-borderwarm bg-paper/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-muted">
                        {t.releases.patchNotesPendingBadge}
                      </span>
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-inksoft">
                      {t.releases.patchNotesPendingBody}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* 7b. Bug Fixes */}
            {!pendingPatchNotes && release.bugFixes.length > 0 && (
              <section
                id="fixes"
                data-testid="release-fixes"
                className="section-anchor panel p-4 sm:p-5"
              >
                <SectionHeading
                  index={indexFor('fixes')}
                  title={t.releases.fixesSection}
                  sub={interpolate(t.releases.fixesCount, { count: release.bugFixes.length })}
                />
                <details
                  data-testid="release-fixes-details"
                  className="group mt-4 rounded-xl border border-borderwarm/75 bg-paper/70"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 text-[13px] font-extrabold text-ink transition-colors hover:bg-cream/40 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-teal/40 bg-tealwash/40 text-tealdeep">
                        <IconInfo size={14} />
                      </span>
                      {t.releases.fixesDetails}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted">
                      {interpolate(t.releases.fixesCount, { count: release.bugFixes.length })}
                      <IconChevronDown
                        size={15}
                        className="transition-transform group-open:rotate-180"
                      />
                    </span>
                  </summary>
                  <ul className="space-y-2 border-t border-borderwarm/60 px-3.5 py-3">
                    {release.bugFixes.map((fix) => (
                      <li
                        key={fix.id}
                        data-testid="release-bug-fix"
                        className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-inksoft"
                      >
                        <span
                          className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal"
                          aria-hidden="true"
                        />
                        <span>
                          <span className="font-bold text-ink">{fix.target}: </span>
                          {releaseText(fix.description, lang)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              </section>
            )}
          </div>

          {/* Sticky right-hand table of contents (present sections only) */}
          <aside className="hidden lg:block">
            <nav
              aria-label={t.releases.tocTitle}
              data-testid="release-detail-toc"
              className="scroll-slim panel sticky top-[60px] max-h-[calc(100vh-76px)] overflow-y-auto p-3"
            >
              <p className="mb-2 flex items-center gap-1.5 px-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                <IconSparkles size={12} className="text-amber" />
                {t.releases.tocTitle}
              </p>
              <ul className="space-y-1">
                {plan.map((section) => {
                  const active = activeSection === section.id;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        onClick={(event) => handleTocClick(event, section.id)}
                        data-testid={`toc-${section.key}`}
                        aria-current={active ? 'location' : undefined}
                        className={cx(
                          'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] transition-colors',
                          active
                            ? 'bg-soft font-bold text-ink shadow-[inset_3px_0_0_#D48622] dark:shadow-[inset_3px_0_0_#E5A93C]'
                            : 'font-medium text-inksoft hover:bg-soft/70 hover:text-ink',
                        )}
                      >
                        <span className="text-[10px] font-extrabold tabular-nums text-amber">
                          {section.index}
                        </span>
                        <span className="min-w-0 flex-1 leading-snug">{section.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      </article>
    </div>
  );
}

export function ReleaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const release = releases.find((entry) => entry.slug === slug);
  if (!release) return <NotFoundPage />;
  return <ReleaseDetail key={release.slug} release={release} />;
}
