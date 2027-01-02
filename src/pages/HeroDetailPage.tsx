import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import { interpolate, useI18n } from '../lib/i18n';
import {
  getAttributeMeta,
  heroesBySlug,
  heroesOrdered,
  skillDescription,
  skillName,
  skillUpgrades,
  tagLabel,
} from '../lib/data';
import type { AwakeningStatKey } from '../lib/types';
import { assetUrl, cx, formatDate, formatNumber } from '../lib/utils';
import {
  HERO_PORTRAIT_CROP_CLASS,
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { Breadcrumbs, EmptyState } from '../components/ui';
import { ElementBadge } from '../components/ElementBadge';
import { PromotionGear } from '../components/PromotionGear';
import { RichSkillText } from '../components/RichSkillText';
import { hasPromotionGear } from '../data/promotionGear';
import {
  IconArrowLeft,
  IconArrowRight,
  IconSparkles,
  IconSearch,
  IconSwords,
  IconX,
} from '../components/Icons';
import type { Copy } from '../lib/i18n';

type TabId = 'skills' | 'awakening' | 'promotion';

const ATTRIBUTE_BADGE_CLASS: Record<string, string> = {
  strength:
    'border-[#DDA28E] bg-[#FBECE4] text-[#A33A2B] dark:border-[#7A4A3C] dark:bg-[#3A2420] dark:text-[#F2B8A0]',
  agility:
    'border-[#B7C99A] bg-[#EFF4E4] text-[#4F7A2E] dark:border-[#4E6B3F] dark:bg-[#23301E] dark:text-[#B6D79A]',
  intelligence:
    'border-[#9DBBE8] bg-[#E8F0FB] text-[#2B5C9E] dark:border-[#3E5F87] dark:bg-[#1B2A3A] dark:text-[#9CC4F0]',
  unknown: 'border-borderwarm bg-cream text-inksoft',
};

const AWAKENING_STAT_ORDER: AwakeningStatKey[] = [
  'strength',
  'agility',
  'intelligence',
  'hp',
  'physicalAttack',
  'magicPower',
];

function awakeningStatLabel(key: AwakeningStatKey, t: Copy): string {
  switch (key) {
    case 'strength':
      return t.attributes.strength;
    case 'agility':
      return t.attributes.agility;
    case 'intelligence':
      return t.attributes.intelligence;
    case 'hp':
      return t.hero.stat.hp;
    case 'physicalAttack':
      return t.hero.stat.physicalAttack;
    case 'magicPower':
      return t.hero.stat.magicAttack;
  }
}

function formatAwakeningDate(iso: string, lang: 'vi' | 'en'): string {
  if (!iso) return '';
  if (lang === 'vi') return formatDate(iso);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function skillTagLabel(tag: string, t: Copy): string {
  const norm = tag.trim().toLowerCase();
  if (!norm) return '';
  if (norm === 'ultimate') return t.hero.ultimate;
  if (norm === 'bị động' || norm === 'passive') return t.hero.passive;
  if (norm === 'aura' || norm === 'hào quang') return t.hero.aura;
  return tag;
}

function HeroNotFound({ t }: { t: Copy }) {
  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[
          { label: t.heroes.breadcrumbRoot, to: '/' },
          { label: t.hero.breadcrumb, to: '/heroes' },
          { label: t.common.notFoundTag },
        ]}
      />
      <EmptyState
        icon={<IconSwords size={24} />}
        title={t.hero.notFound}
        hint={t.hero.notFoundDesc}
        action={
          <Link to="/heroes" className="btn btn-ink">
            <IconArrowLeft size={15} />
            {t.hero.back}
          </Link>
        }
      />
    </div>
  );
}

export function HeroDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useI18n();
  const hero = slug ? heroesBySlug.get(slug) : undefined;

  const [activeTab, setActiveTab] = useState<TabId>('skills');
  const [artOpen, setArtOpen] = useState(false);

  useEffect(() => {
    setActiveTab('skills');
    setArtOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!artOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setArtOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [artOpen]);

  useEffect(() => {
    if (!hero) return undefined;
    const ids: TabId[] = [
      'skills',
      ...(hero.awakening ? (['awakening'] as TabId[]) : []),
      ...(hasPromotionGear(hero.slug) ? (['promotion'] as TabId[]) : []),
    ];
    if (ids.length < 2) {
      setActiveTab('skills');
      return undefined;
    }
    if (typeof window === 'undefined') return undefined;
    let frame = 0;
    const updateActiveTab = () => {
      frame = 0;
      const doc = document.documentElement;
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
      if (atBottom) {
        setActiveTab(ids[ids.length - 1]);
        return;
      }
      const threshold = 128;
      let current: TabId = ids[0];
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= threshold) current = id;
      }
      setActiveTab(current);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateActiveTab);
    };
    updateActiveTab();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [hero]);

  if (!hero) return <HeroNotFound t={t} />;

  const awakening = hero.awakening;
  const awakeningDateText = awakening?.releaseDate
    ? formatAwakeningDate(awakening.releaseDate, lang)
    : '';
  const heroIndex = heroesOrdered.findIndex((item) => item.id === hero.id);
  const prevHero = heroIndex > 0 ? heroesOrdered[heroIndex - 1] : heroesOrdered[heroesOrdered.length - 1];
  const nextHero = heroIndex < heroesOrdered.length - 1 ? heroesOrdered[heroIndex + 1] : heroesOrdered[0];
  const meta = getAttributeMeta(hero.attribute);
  const hasPromotion = hasPromotionGear(hero.slug);
  const tabItems: Array<[TabId, string]> = [
    ['skills', t.hero.tabs.skills],
    ...(awakening ? ([['awakening', t.hero.tabs.awakening]] as Array<[TabId, string]>) : []),
    ...(hasPromotion ? ([['promotion', t.hero.tabs.promotion]] as Array<[TabId, string]>) : []),
  ];
  const positionText =
    hero.position === 'front'
      ? t.hero.positionFront
      : hero.position === 'mid'
        ? t.hero.positionMid
        : hero.position === 'back'
          ? t.hero.positionBack
          : '';
  const starsCount =
    hero.initialStars === 1 || hero.initialStars === 2 || hero.initialStars === 3
      ? hero.initialStars
      : 0;
  const starsLabel =
    starsCount > 0
      ? `${t.hero.initialStarsLabel}: ${interpolate(t.hero.initialStarsValue, { n: starsCount })}`
      : '';
  const intro = (lang === 'vi' ? hero.introVi : hero.introEn)?.trim() || '';
  const quote = (lang === 'vi' ? hero.quoteVi : hero.quoteEn)?.trim() || '';
  const hasIntroQuote = Boolean(intro || quote);

  const scrollToSection = (id: TabId) => {
    setActiveTab(id);
    const element = document.getElementById(id);
    if (!element) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[
          { label: t.heroes.breadcrumbRoot, to: '/' },
          { label: t.hero.breadcrumb, to: '/heroes' },
          { label: hero.name },
        ]}
      />

      <header className="panel relative overflow-hidden p-4 sm:p-6">
        <span className="absolute inset-x-0 top-0 h-[3px] bg-amber" aria-hidden="true" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex w-[164px] shrink-0 flex-col items-center sm:w-[200px]">
            <div
              data-testid="hero-detail-portrait-frame"
              {...heroRarityDataAttrs(hero.initialStars)}
              className={cx(
                'relative w-full overflow-hidden rounded-xl bg-[#2a1a0e]',
                heroRarityBorderClass(hero.initialStars),
              )}
              style={{ aspectRatio: '328 / 526' }}
            >
              <img
                src={assetUrl(hero.image)}
                alt={interpolate(t.common.heroPortrait, { name: hero.name })}
                width={328}
                height={526}
                className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
                decoding="async"
                data-testid="hero-detail-portrait"
              />
              <span className="portrait-badge portrait-badge--o2 left-2 right-auto top-2">{t.card.o2}</span>
              {hero.cardArt && (
                <>
                  <button
                    type="button"
                    data-testid="hero-detail-portrait-open"
                    aria-label={interpolate(t.hero.cardArt.openAria, { name: hero.name })}
                    onClick={() => setArtOpen(true)}
                    className="absolute inset-0 z-[1] cursor-zoom-in bg-transparent"
                  />
                  <button
                    type="button"
                    data-testid="hero-card-art-trigger"
                    aria-label={interpolate(t.hero.cardArt.openAria, { name: hero.name })}
                    onClick={() => setArtOpen(true)}
                    className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/25 bg-[#17212B]/88 px-2.5 py-1 text-[11px] font-bold leading-none text-[#FAF6EE] shadow-[0_2px_8px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-colors hover:bg-[#17212B] hover:text-[#F5C56B]"
                  >
                    <IconSearch size={12} />
                    {t.hero.cardArt.open}
                  </button>
                </>
              )}
            </div>
            {starsCount > 0 && (
              <div
                data-testid="hero-stars-rating"
                data-stars={starsCount}
                role="img"
                aria-label={starsLabel}
                title={starsLabel}
                className="mt-2 flex select-none items-center justify-center gap-0.5 text-[17px] leading-none text-amber drop-shadow-[0_1px_1px_rgba(58,38,22,0.18)]"
              >
                {Array.from({ length: starsCount }).map((_, index) => (
                  <span key={index} aria-hidden="true">
                    ★
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[36px]">
                {hero.name}
              </h1>
              <span
                data-testid="hero-attribute-badge"
                data-attribute={hero.attribute}
                title={meta.label[lang]}
                className={cx(
                  'inline-flex h-6 shrink-0 items-center rounded-md border px-2 text-[11.5px] font-extrabold tracking-[0.06em] shadow-[0_1px_2px_rgba(58,38,22,0.08)]',
                  ATTRIBUTE_BADGE_CLASS[meta.key] ?? ATTRIBUTE_BADGE_CLASS.unknown,
                )}
              >
                {meta.short}
              </span>
              {hero.upcoming && (
                <span
                  data-testid="hero-upcoming-badge"
                  className="inline-flex items-center gap-1.5 rounded-md bg-teal px-2 py-0.5 text-[11.5px] font-bold text-ivory shadow-[0_1px_2px_rgba(58,38,22,0.14)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-ivory" aria-hidden="true" />
                  {t.card.upcoming}
                </span>
              )}
            </div>

            <div
              data-testid="hero-meta-line"
              className="mt-2 flex flex-wrap items-center gap-2"
            >
              {positionText && (
                <span
                  data-testid="hero-position-pill"
                  title={`${t.hero.positionLabel}: ${positionText}`}
                  aria-label={`${t.hero.positionLabel}: ${positionText}`}
                  className="inline-flex items-center rounded-md border border-teal/45 bg-tealwash/70 px-2 py-0.5 text-[11.5px] font-semibold leading-snug text-tealdeep"
                >
                  {positionText}
                </span>
              )}
              {positionText && hero.element && (
                <span
                  data-testid="hero-meta-separator"
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 rounded-full bg-separator/80"
                />
              )}
              <ElementBadge element={hero.element} size="md" />
            </div>

            {hasIntroQuote && (
              <div
                data-testid="hero-intro-quote"
                className="mt-3 rounded-r-lg border-l-[2.5px] border-amber bg-amberwash/45 py-2 pl-3 pr-3"
              >
                {intro && (
                  <p data-testid="hero-intro" className="text-[13px] font-medium leading-snug text-inksoft">
                    {intro}
                  </p>
                )}
                {quote && (
                  <p
                    data-testid="hero-quote"
                    className={cx(
                      'text-[13px] italic leading-snug text-muted',
                      intro && 'mt-1',
                    )}
                  >
                    {quote}
                  </p>
                )}
              </div>
            )}
            {lang === 'vi' && hero.aliases && hero.aliases.length > 0 && (
              <p
                data-testid="hero-aliases"
                className="mt-2.5 text-sm italic leading-snug text-muted"
              >
                {t.hero.alsoKnownAs}: {hero.aliases.join(', ')}
              </p>
            )}
            {hero.tags
              .filter((tag) => tag === 'anniversary')
              .map((tag) => (
                <span
                  key={tag}
                  className="mt-3 inline-flex items-center gap-1 rounded-md border border-borderwarm bg-cream/70 px-2 py-0.5 text-[11.5px] font-semibold text-inksoft"
                >
                  {tagLabel(tag, lang)}
                </span>
              ))}

            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/heroes" className="btn">
                <IconArrowLeft size={14} />
                {t.hero.back}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {tabItems.length >= 2 && (
        <div className="detail-tabs no-scrollbar overflow-y-hidden" role="tablist" aria-label={hero.name}>
          {tabItems.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              aria-controls={id}
              onClick={() => scrollToSection(id)}
              className="detail-tab"
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Skills */}
      <section id="skills" className="section-anchor scroll-mt-[7rem] space-y-3 pt-1">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{t.hero.skillsTitle}</h2>
            <p className="mt-1 text-[13px] text-muted">{t.hero.skillsSub}</p>
          </div>
        </div>

        {hero.skills.length === 0 ? (
          <div className="panel p-6 text-sm text-muted">{t.common.loading}</div>
        ) : (
          <div className="space-y-3">
            {hero.skills.map((skill) => {
              const isUltimate = skill.tag.trim().toLowerCase() === 'ultimate';
              const tagLabelText = skillTagLabel(skill.tag, t);
              const displayName = skillName(skill, lang);
              const description = skillDescription(skill, lang);
              const upgrades = skillUpgrades(skill, lang);
              return (
                <article
                  key={`${skill.slot}-${skill.nameEn || skill.name}`}
                  className={cx(
                    'panel overflow-hidden p-4 sm:p-5',
                    isUltimate &&
                      'border-amber/65 shadow-[inset_3px_0_0_#D48622] dark:shadow-[inset_3px_0_0_#E5A93C]',
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cx(
                        'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs font-extrabold',
                        isUltimate
                          ? 'bg-amber text-[#2b1a0e]'
                          : 'border border-borderwarm bg-cream text-inksoft',
                      )}
                    >
                      S{skill.slot}
                    </span>
                    <span className="text-[11.5px] font-semibold text-muted">
                      {interpolate(t.hero.skillLabel, { n: skill.slot })}
                    </span>
                    {tagLabelText && (
                      <span
                        className={cx(
                          'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold',
                          isUltimate
                            ? 'border-amber/60 bg-amberwash text-goldink'
                            : 'border-borderwarm bg-paper text-inksoft',
                        )}
                      >
                        {tagLabelText}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    {skill.icon ? (
                      <img
                        src={assetUrl(skill.icon)}
                        alt=""
                        width={52}
                        height={52}
                        loading="lazy"
                        decoding="async"
                        data-testid="skill-icon"
                        className="h-[52px] w-[52px] shrink-0 rounded-lg border border-amber/45 bg-[#241c14] object-cover shadow-[0_2px_8px_-3px_rgba(21,13,7,0.65)]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        data-testid="skill-icon-fallback"
                        className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg border border-borderwarm bg-cream text-[13px] font-extrabold text-inksoft"
                      >
                        S{skill.slot}
                      </span>
                    )}
                    <h3 className="min-w-0 text-lg font-extrabold leading-tight tracking-tight text-ink sm:text-xl">
                      {displayName}
                    </h3>
                  </div>

                  {description.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      {description.map((line, index) => (
                        <p key={index} className="text-[13.5px] leading-relaxed text-inksoft">
                          <RichSkillText text={line} />
                        </p>
                      ))}
                    </div>
                  )}

                  {upgrades.length > 0 && (
                    <div className="mt-3.5">
                      <p className="mb-1.5 text-[11.5px] font-bold text-muted">
                        {t.hero.upgrades} · {upgrades.length}
                      </p>
                      <div className="space-y-1.5">
                        {upgrades.map((upgrade, index) => (
                          <div key={index} className="upgrade-row">
                            <span
                              className="upgrade-chip upgrade-chip--circled"
                              title={interpolate(t.hero.upgradeChip, { n: index + 1 })}
                              aria-label={interpolate(t.hero.upgradeChip, { n: index + 1 })}
                              data-testid="skill-upgrade-milestone"
                            >
                              {['①', '②', '③'][index] ?? index + 1}
                            </span>
                            <span className="min-w-0 text-[13px] leading-relaxed text-inksoft">
                              <RichSkillText text={upgrade} />
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Awakening (only heroes with published awakening data) */}
      {awakening && (
        <section
          id="awakening"
          data-testid="hero-awakening"
          className="section-anchor scroll-mt-[7rem] space-y-3 pt-3"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                {t.hero.awakeningTitle}
              </h2>
              <p className="mt-1 text-[13px] text-muted">{t.hero.awakeningSub}</p>
            </div>
            {awakening.upcoming ? (
              <span
                data-testid="hero-awakening-upcoming"
                className="inline-flex items-center gap-1.5 rounded-md border border-teal/45 bg-tealwash/70 px-2.5 py-1 text-[11px] font-bold leading-tight text-tealdeep"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />
                {interpolate(t.hero.awakeningUpcoming, { date: awakeningDateText })}
              </span>
            ) : (
              <span
                data-testid="hero-awakening-live"
                className="inline-flex items-center gap-1.5 rounded-md border border-amber/55 bg-amberwash/75 px-2.5 py-1 text-[11px] font-extrabold leading-tight text-goldink"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                {t.hero.awakeningLive}
              </span>
            )}
          </div>

          <article className="panel overflow-hidden p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2.5">
              {awakening.icon ? (
                <img
                  src={assetUrl(awakening.icon)}
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  data-testid="awaken-icon"
                  className="h-12 w-12 shrink-0 rounded-lg border border-amber/55 bg-[#162230] object-cover shadow-[0_2px_8px_-3px_rgba(21,13,7,0.65)]"
                />
              ) : (
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber/55 bg-amberwash/70 text-goldink"
                  aria-hidden="true"
                >
                  <IconSparkles size={17} />
                </span>
              )}
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold leading-tight tracking-tight text-ink sm:text-xl">
                  {awakening.name[lang]}
                </h3>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-goldink">
                  {t.hero.awakeningTitle} ·{' '}
                  {interpolate(t.hero.awakeningLevel, { n: awakening.level })}
                </p>
              </div>
              {awakening.releaseDate && (
                <Link
                  to="/releases/morphling"
                  data-testid="hero-awakening-release-link"
                  className="ml-auto inline-flex items-center gap-1 text-[11.5px] font-bold text-teal transition-colors hover:text-tealdeep"
                >
                  {t.hero.awakeningReleaseLink}
                  <IconArrowRight size={12} />
                </Link>
              )}
            </div>

            <div className="mt-4">
              <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                {t.hero.awakeningStats}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="hero-awakening-stats">
                {AWAKENING_STAT_ORDER.filter(
                  (key) => awakening.stats[key] !== undefined && awakening.stats[key] !== null,
                ).map((key) => (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-2 rounded-lg border border-borderwarm/70 bg-cream/45 px-3 py-2 text-[12.5px]"
                  >
                    <span className="text-muted">{awakeningStatLabel(key, t)}</span>
                    <span className="font-extrabold tabular-nums text-ink">
                      {formatNumber(awakening.stats[key], lang)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                {t.hero.awakeningEffects}
              </p>
              <ul className="space-y-2" data-testid="hero-awakening-effects">
                {awakening.effects.map((effect, index) => (
                  <li
                    key={index}
                    className="flex gap-2.5 rounded-lg border border-borderwarm/70 bg-paper/70 px-3 py-2.5 text-[13px] leading-relaxed text-inksoft"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-solid text-[10px] font-extrabold tabular-nums text-onsolid">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <RichSkillText text={effect[lang]} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>
      )}

      {hasPromotion && <PromotionGear hero={hero} />}

      <nav className="grid grid-cols-2 gap-x-2.5 gap-y-3 border-t border-borderwarm/60 pt-4 text-[12.5px] sm:grid-cols-3 sm:items-center sm:gap-2">
        {prevHero && (
          <Link
            to={`/heroes/${prevHero.slug}`}
            data-testid="hero-footer-prev"
            className="btn col-start-1 row-start-1 w-full min-w-0 justify-start sm:w-auto sm:max-w-full sm:justify-self-start"
          >
            <IconArrowLeft size={14} className="shrink-0" />
            <span className="truncate">{prevHero.name}</span>
          </Link>
        )}
        {nextHero && (
          <Link
            to={`/heroes/${nextHero.slug}`}
            data-testid="hero-footer-next"
            className="btn col-start-2 row-start-1 w-full min-w-0 justify-end text-right sm:col-start-3 sm:w-auto sm:max-w-full sm:justify-self-end"
          >
            <span className="truncate">{nextHero.name}</span>
            <IconArrowRight size={14} className="shrink-0" />
          </Link>
        )}
        <Link
          to="/heroes"
          data-testid="hero-footer-back"
          className="col-span-2 col-start-1 row-start-2 inline-flex items-center justify-center gap-1 justify-self-center font-semibold text-muted transition hover:text-ink sm:col-span-1 sm:col-start-2 sm:row-start-1"
        >
          {t.hero.back}
        </Link>
      </nav>

      {hero.cardArt &&
        artOpen &&
        createPortal(
          <div
            data-testid="card-art-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={interpolate(t.hero.cardArt.dialogLabel, { name: hero.name })}
            onClick={() => setArtOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F161D]/88 p-3 backdrop-blur-sm sm:p-6"
          >
            <div
              data-testid="card-art-lightbox-panel"
              onClick={(event) => event.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-[min(92vw,560px)] flex-col items-center"
            >
              <div className="relative max-h-[72vh] overflow-hidden rounded-2xl border border-[#E8A828]/60 bg-[#17212B] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]">
                <img
                  data-testid="card-art-lightbox-image"
                  src={assetUrl(hero.cardArt)}
                  alt={interpolate(t.hero.cardArt.imageAlt, { name: hero.name })}
                  width={484}
                  height={776}
                  decoding="async"
                  className="block max-h-[72vh] w-auto max-w-full object-contain"
                />
                <button
                  type="button"
                  data-testid="card-art-lightbox-close"
                  aria-label={t.hero.cardArt.close}
                  onClick={() => setArtOpen(false)}
                  className="absolute right-2 top-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0F161D]/80 text-[#FAF6EE] shadow-lg transition-colors hover:bg-[#0F161D] hover:text-[#F5C56B]"
                >
                  <IconX size={18} />
                </button>
              </div>
              <div className="mt-3 max-w-full px-2 text-center">
                <h2 className="text-xl font-extrabold tracking-tight text-[#FAF6EE] sm:text-2xl">
                  {hero.name}
                </h2>
                {quote && (
                  <p
                    data-testid="card-art-lightbox-quote"
                    className="mt-1 text-[13px] italic leading-snug text-[#C9D6DF]"
                  >
                    {quote}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
