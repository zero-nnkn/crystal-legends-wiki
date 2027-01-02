import { Fragment, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { Hero } from '../lib/types';
import { interpolate, useI18n } from '../lib/i18n';
import { assetUrl, cx, formatNumber } from '../lib/utils';
import { IconChevronRight, IconDownload, IconX } from './Icons';
import { PromotionIcon } from './promotion/PromotionIcon';
import {
  PROMOTION_RANK_TIER_THEME,
  RANK_DOT_COLORS,
  RARITY_THEME,
} from './promotion/promotionIconPaths';
import { exportPromotionPosterPng } from './promotion/promotionPoster';
import {
  PROMOTION_ITEMS,
  PROMOTION_RANK_RARITY,
  VISIBLE_PROMOTION_RANK_ORDER,
  computePromotionMaterialRanking,
  getHeroPromotionData,
  isIconOnlyPromotionHero,
  type PromotionItem,
  type PromotionRankKey,
  type PromotionSourceType,
} from '../data/promotionGear';

type PromotionView = 'details' | 'summary';

const SOURCE_PILL_CLASS: Record<PromotionSourceType, string> = {
  elite:
    'border-[#E3A27E] bg-[#F8E1D4] text-[#9A3B16] dark:border-[#8A4C32] dark:bg-[#3A241B] dark:text-[#F2B08C]',
  normal: 'border-teal/40 bg-tealwash text-tealdeep',
  shop: 'border-amber/50 bg-amberwash text-goldink',
  trial:
    'border-[#C9A9EC] bg-[#EFE4FA] text-[#633B99] dark:border-[#6E4CA8] dark:bg-[#2A2038] dark:text-[#D8BEFC]',
};

export function PromotionGear({ hero }: { hero: Hero }) {
  const { t, lang } = useI18n();
  const heroData = getHeroPromotionData(hero.slug);
  const ranks = heroData?.ranks ?? null;
  const iconOnly = isIconOnlyPromotionHero(hero.slug);

  const [view, setView] = useState<PromotionView>('details');
  const [rank, setRank] = useState<PromotionRankKey>('O2');
  const [trail, setTrail] = useState<string[] | null>(null);
  const [posterOpen, setPosterOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

  const ranking = useMemo(() => computePromotionMaterialRanking(hero.slug), [hero.slug]);

  useEffect(() => {
    setView('details');
    setRank('O2');
    setTrail(null);
    setPosterOpen(false);
    setDownloading(false);
    setDownloadError(false);
  }, [hero.slug]);

  const modalItemId = trail && trail.length > 0 ? trail[trail.length - 1] : null;
  const modalItem = modalItemId ? PROMOTION_ITEMS[modalItemId] : undefined;
  const anyModalOpen = Boolean(trail) || posterOpen;

  useEffect(() => {
    if (!anyModalOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [anyModalOpen]);

  useEffect(() => {
    if (!anyModalOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (posterOpen) {
        setPosterOpen(false);
        return;
      }
      setTrail(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, posterOpen]);

  if (!ranks) return null;

  const availableRanks = VISIBLE_PROMOTION_RANK_ORDER.filter(
    (rankKey) => (ranks[rankKey]?.length ?? 0) > 0,
  );
  const activeRank =
    (ranks[rank]?.length ?? 0) > 0 ? rank : (availableRanks[0] ?? 'O2');
  const detailItems = (ranks[activeRank] ?? [])
    .map((itemId) => PROMOTION_ITEMS[itemId])
    .filter((item): item is PromotionItem => Boolean(item));

  const canOpenItem = (item: PromotionItem | undefined): boolean => {
    if (!item) return false;
    return iconOnly ? (item.recipe?.length ?? 0) > 0 : Boolean(item.name);
  };
  const openItem = (itemId: string) => {
    const item = PROMOTION_ITEMS[itemId];
    if (!canOpenItem(item)) return;
    setTrail([itemId]);
  };
  const closeItemModal = () => setTrail(null);
  const drillInto = (itemId: string) => {
    const item = PROMOTION_ITEMS[itemId];
    if (!canOpenItem(item)) return;
    setTrail((previous) => (previous ? [...previous, itemId] : [itemId]));
  };
  const activeRarity = PROMOTION_RANK_RARITY[activeRank];
  const tierTheme = PROMOTION_RANK_TIER_THEME[activeRarity];
  const renderArenaSlot = (item: PromotionItem | undefined, slotIndex: number) => {
    if (!item) return null;
    const openable = (item.recipe?.length ?? 0) > 0;
    const slotContent = (
      <>
        <img
          data-testid="promotion-item-image"
          src={assetUrl(item.image)}
          alt=""
          width={112}
          height={112}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover"
        />
        {openable && (
          <span
            data-testid="promotion-craft-badge"
            aria-hidden="true"
            className="absolute bottom-0.5 right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/55 text-[9px] leading-none text-[#F8E7C4] shadow-sm"
          >
            {'\u2726'}
          </span>
        )}
      </>
    );
    const slotClass =
      'relative block h-[60px] w-[60px] shrink-0 overflow-hidden rounded-[10px] shadow-md sm:h-[68px] sm:w-[68px]';
    return openable ? (
      <button
        key={`${activeRank}-${slotIndex}-${item.id}`}
        type="button"
        data-testid="promotion-item-card"
        data-item-id={item.id}
        data-rarity={item.rarity}
        data-slot-index={slotIndex}
        data-icon-only="true"
        data-craftable="true"
        aria-label={t.promotion.openRecipe}
        onClick={() => openItem(item.id)}
        className={cx(slotClass, 'cursor-pointer transition-transform duration-150 hover:scale-105')}
      >
        {slotContent}
      </button>
    ) : (
      <div
        key={`${activeRank}-${slotIndex}-${item.id}`}
        data-testid="promotion-item-card"
        data-item-id={item.id}
        data-rarity={item.rarity}
        data-slot-index={slotIndex}
        data-icon-only="true"
        data-craftable="false"
        className={cx(slotClass, 'cursor-default')}
      >
        {slotContent}
      </div>
    );
  };
  const openPoster = () => {
    setDownloadError(false);
    setPosterOpen(true);
  };
  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      await exportPromotionPosterPng({
        lang,
        heroName: hero.name,
        heroImageUrl: assetUrl(hero.image),
        heading: t.promotion.summaryTitle,
        subtitle: t.promotion.poster.subtitle,
        rows: ranking,
        filename: `${hero.slug}-o2-prefarm.png`,
      });
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  const modalStats = modalItem?.stats ?? [];
  const modalRecipe = modalItem?.recipe ?? [];
  const modalSources = modalItem?.sources ?? [];
  const modalName = modalItem?.name ?? '';

  const modalHasRecipe = (modalItem?.recipe?.length ?? 0) > 0;
  const itemModal =
    trail && modalItem && (iconOnly ? modalHasRecipe : true)
      ? createPortal(
          iconOnly ? (
            <div
              data-testid="promotion-item-modal"
              data-icon-only="true"
              className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#070B10]/70 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-label={t.promotion.modal.recipe}
              onClick={(event) => {
                if (event.target === event.currentTarget) closeItemModal();
              }}
            >
              <div className="panel relative my-auto w-full max-w-[520px] overflow-hidden bg-paper shadow-[0_26px_70px_-24px_rgba(21,13,7,0.85)]">
                <div className="flex items-center gap-2 border-b border-borderwarm/70 bg-creamlight/75 px-3 py-2.5 dark:bg-cream/60">
                  <nav
                    aria-label={t.promotion.modal.breadcrumbLabel}
                    data-testid="promotion-breadcrumb"
                    className="scroll-slim flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
                  >
                    {trail.map((crumbId, index) => {
                      const crumb = PROMOTION_ITEMS[crumbId];
                      if (!crumb || !crumb.image) return null;
                      const isCurrent = index === trail.length - 1;
                      return (
                        <Fragment key={`${crumbId}-${index}`}>
                          {index > 0 && (
                            <IconChevronRight
                              size={13}
                              className="shrink-0 text-separator"
                              aria-hidden="true"
                            />
                          )}
                          <button
                            type="button"
                            data-testid="promotion-breadcrumb-item"
                            data-item-id={crumbId}
                            data-breadcrumb-index={index}
                            data-rarity={crumb.rarity}
                            aria-label={t.promotion.modal.currentItem}
                            aria-current={isCurrent ? 'true' : undefined}
                            onClick={() => setTrail(trail.slice(0, index + 1))}
                            className={cx(
                              'inline-flex shrink-0 items-center justify-center rounded-lg border p-1 transition-colors',
                              isCurrent
                                ? 'border-amber/60 bg-paper'
                                : 'border-transparent hover:border-borderwarm hover:bg-paper',
                            )}
                          >
                            <img
                              data-testid="promotion-breadcrumb-image"
                              src={assetUrl(crumb.image)}
                              alt=""
                              width={112}
                              height={112}
                              loading="eager"
                              decoding="async"
                              className="h-9 w-9 rounded-md object-cover"
                            />
                          </button>
                        </Fragment>
                      );
                    })}
                  </nav>
                  <button
                    type="button"
                    data-testid="promotion-modal-close"
                    aria-label={t.promotion.modal.close}
                    title={t.promotion.modal.close}
                    onClick={closeItemModal}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-inksoft transition-colors hover:bg-cream hover:text-ink"
                  >
                    <IconX size={17} />
                  </button>
                </div>

                <div className="space-y-4 p-4 sm:p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="aspect-square w-[84px] shrink-0 sm:w-[96px]">
                      <img
                        data-testid="promotion-modal-parent-image"
                        src={assetUrl(modalItem.image)}
                        alt=""
                        width={112}
                        height={112}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full rounded-xl object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[14px] font-extrabold uppercase tracking-[0.06em] text-muted">
                        {t.promotion.modal.recipe}
                      </h3>
                      <span
                        className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-borderwarm bg-cream/60 px-2 py-0.5 text-[11px] font-bold text-inksoft"
                        aria-hidden="true"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: RANK_DOT_COLORS[modalItem.rarity] }}
                        />
                        <span className="tabular-nums">{`×${modalRecipe.reduce((sum, entry) => sum + entry.qty, 0)}`}</span>
                      </span>
                    </div>
                  </div>

                  {modalRecipe.length > 0 && (
                    <section className="space-y-2">
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {modalRecipe.map((entry, index) => {
                          const ingredient = PROMOTION_ITEMS[entry.itemId];
                          if (!ingredient || !ingredient.image) return null;
                          const ingredientHasRecipe = (ingredient.recipe?.length ?? 0) > 0;
                          const content = (
                            <>
                              <div className="aspect-square w-12 shrink-0 sm:w-14">
                                <img
                                  data-testid="promotion-recipe-ingredient-image"
                                  src={assetUrl(ingredient.image)}
                                  alt=""
                                  width={112}
                                  height={112}
                                  loading="eager"
                                  decoding="async"
                                  className="h-full w-full rounded-lg object-cover"
                                />
                              </div>
                              <span
                                data-testid="promotion-recipe-qty"
                                className="ml-auto shrink-0 rounded-md border border-amber/40 bg-amberwash/70 px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums text-goldink"
                              >
                                {`×${entry.qty}`}
                              </span>
                              {ingredientHasRecipe && (
                                <IconChevronRight
                                  size={14}
                                  className="shrink-0 text-mutedsoft"
                                  aria-hidden="true"
                                />
                              )}
                            </>
                          );
                          return ingredientHasRecipe ? (
                            <button
                              key={`${entry.itemId}-${index}`}
                              type="button"
                              data-testid="promotion-recipe-ingredient"
                              data-item-id={ingredient.id}
                              data-qty={entry.qty}
                              data-has-recipe="true"
                              data-rarity={ingredient.rarity}
                              onClick={() => drillInto(ingredient.id)}
                              className="flex items-center gap-2 rounded-xl border border-borderwarm/70 bg-cream/35 p-2 text-left transition hover:border-amber/65 hover:bg-amberwash/35"
                            >
                              {content}
                            </button>
                          ) : (
                            <div
                              key={`${entry.itemId}-${index}`}
                              data-testid="promotion-recipe-ingredient"
                              data-item-id={ingredient.id}
                              data-qty={entry.qty}
                              data-has-recipe="false"
                              data-rarity={ingredient.rarity}
                              className="flex items-center gap-2 rounded-xl border border-borderwarm/70 bg-cream/35 p-2"
                            >
                              {content}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </div>
          ) : (
          <div
            data-testid="promotion-item-modal"
            className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#070B10]/70 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={modalName}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeItemModal();
            }}
          >
            <div className="panel relative my-auto w-full max-w-[580px] overflow-hidden bg-paper shadow-[0_26px_70px_-24px_rgba(21,13,7,0.85)]">
              <div className="flex items-center gap-2 border-b border-borderwarm/70 bg-creamlight/75 px-3 py-2.5 dark:bg-cream/60">
                <nav
                  aria-label={t.promotion.modal.breadcrumbLabel}
                  data-testid="promotion-breadcrumb"
                  className="scroll-slim flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
                >
                  {trail.map((crumbId, index) => {
                    const crumb = PROMOTION_ITEMS[crumbId];
                    if (!crumb) return null;
                    const crumbName = crumb.name ?? '';
                    const isCurrent = index === trail.length - 1;
                    return (
                      <Fragment key={`${crumbId}-${index}`}>
                        {index > 0 && (
                          <IconChevronRight
                            size={13}
                            className="shrink-0 text-separator"
                            aria-hidden="true"
                          />
                        )}
                        <button
                          type="button"
                          data-testid="promotion-breadcrumb-item"
                          data-item-id={crumbId}
                          data-breadcrumb-index={index}
                          aria-label={
                            isCurrent
                              ? crumbName
                              : interpolate(t.promotion.modal.backTo, { name: crumbName })
                          }
                          title={crumbName}
                          aria-current={isCurrent ? 'true' : undefined}
                          onClick={() => setTrail(trail.slice(0, index + 1))}
                          className={cx(
                            'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-1.5 py-1 text-left transition-colors',
                            isCurrent
                              ? 'border-amber/60 bg-paper text-ink'
                              : 'border-transparent text-muted hover:border-borderwarm hover:bg-paper hover:text-ink',
                          )}
                        >
                          <PromotionIcon item={crumb} size={26} className="shrink-0" />
                          <span className="max-w-[132px] break-words text-[10.5px] font-bold leading-tight">
                            {crumbName}
                          </span>
                        </button>
                      </Fragment>
                    );
                  })}
                </nav>
                <button
                  type="button"
                  data-testid="promotion-modal-close"
                  aria-label={t.promotion.modal.close}
                  title={t.promotion.modal.close}
                  onClick={closeItemModal}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-inksoft transition-colors hover:bg-cream hover:text-ink"
                >
                  <IconX size={17} />
                </button>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <PromotionIcon item={modalItem} size={76} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3
                      data-testid="promotion-modal-item-name"
                      className="text-[19px] font-extrabold leading-tight tracking-tight text-ink sm:text-[21px]"
                    >
                      {modalName}
                    </h3>
                    {modalItem.levelReq !== undefined && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          data-testid="promotion-modal-level"
                          className="inline-flex items-center rounded-md border border-borderwarm bg-cream/70 px-2 py-0.5 text-[11px] font-bold tabular-nums text-inksoft"
                        >
                          {interpolate(t.promotion.level, { level: modalItem.levelReq })}
                        </span>
                      </div>
                    )}
                    {modalStats.length > 0 && (
                      <div
                        className="mt-2.5 flex flex-wrap gap-1.5"
                        data-testid="promotion-stat-chips"
                      >
                        {modalStats.map((stat) => (
                          <span
                            key={stat}
                            data-testid="promotion-stat-chip"
                            className="inline-flex items-center rounded-md border border-amber/40 bg-amberwash/55 px-2 py-1 text-[11.5px] font-semibold text-goldinkdeep"
                          >
                            {stat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {modalRecipe.length > 0 && (
                  <section className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-muted">
                        {t.promotion.modal.recipe}
                      </h4>
                      {modalItem.gold !== undefined && (
                        <span
                          data-testid="promotion-gold-cost"
                          className="inline-flex items-center gap-1.5 rounded-md border border-amber/45 bg-amberwash/70 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-goldink"
                        >
                          <span
                            className="inline-block h-2 w-2 rounded-full bg-amber"
                            aria-hidden="true"
                          />
                          {interpolate(t.promotion.modal.goldValue, {
                            value: formatNumber(modalItem.gold, lang),
                          })}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {modalRecipe.map((entry, index) => {
                        const ingredient = PROMOTION_ITEMS[entry.itemId];
                        if (!ingredient) return null;
                        const ingredientName = ingredient.name ?? '';
                        return (
                          <button
                            key={`${entry.itemId}-${index}`}
                            type="button"
                            data-testid="promotion-recipe-ingredient"
                            data-item-id={ingredient.id}
                            data-qty={entry.qty}
                            onClick={() => drillInto(ingredient.id)}
                            className="group flex items-center gap-2.5 rounded-xl border border-borderwarm/70 bg-cream/35 p-2 text-left transition hover:border-amber/65 hover:bg-amberwash/35"
                          >
                            <PromotionIcon item={ingredient} size={38} className="shrink-0" />
                            <span className="min-w-0 flex-1 break-words text-[12.5px] font-bold leading-snug text-ink">
                              {ingredientName}
                            </span>
                            <span
                              data-testid="promotion-recipe-qty"
                              className="shrink-0 rounded-md border border-amber/40 bg-amberwash/70 px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums text-goldink"
                            >
                              {`\u00D7${entry.qty}`}
                            </span>
                            <IconChevronRight
                              size={14}
                              className="shrink-0 text-mutedsoft transition group-hover:translate-x-0.5 group-hover:text-amber"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {modalSources.length > 0 && (
                  <section className="space-y-2">
                    <h4 className="text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-muted">
                      {t.promotion.modal.sources}
                    </h4>
                    <ul className="space-y-1.5" data-testid="promotion-sources">
                      {modalSources.map((source, index) => (
                        <li
                          key={`${source.label}-${index}`}
                          data-testid="promotion-source-row"
                          className="flex items-center justify-between gap-2 rounded-lg border border-borderwarm/65 bg-paper/80 px-3 py-2"
                        >
                          <span className="min-w-0 break-words text-[12.5px] font-semibold text-inksoft">
                            {source.label}
                          </span>
                          <span
                            data-testid="promotion-source-pill"
                            data-source-type={source.type}
                            className={cx(
                              'inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[10.5px] font-bold leading-tight',
                              SOURCE_PILL_CLASS[source.type],
                            )}
                          >
                            {t.promotion.sourceTypes[source.type]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </div>
          </div>
          ),
          document.body,
        )
      : null;

  const posterModal = posterOpen
    ? createPortal(
        <div
          data-testid="promotion-poster-modal"
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-[#0a1216]/80 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t.promotion.poster.previewLabel}
          onClick={(event) => {
            if (event.target === event.currentTarget) setPosterOpen(false);
          }}
        >
          <div className="my-auto w-full max-w-[440px]">
            <div className="mb-2 flex items-center justify-between gap-2 text-white/80">
              <span className="text-[12px] font-bold uppercase tracking-[0.08em]">
                {t.promotion.poster.previewLabel}
              </span>
              <button
                type="button"
                data-testid="promotion-poster-close"
                aria-label={t.promotion.poster.close}
                title={t.promotion.poster.close}
                onClick={() => setPosterOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <IconX size={17} />
              </button>
            </div>

            <div
              data-testid="promotion-poster-preview"
              className="relative overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]"
              style={{ backgroundColor: '#142026' }}
            >
              <div className="relative h-[196px] overflow-hidden">
                <img
                  src={assetUrl(hero.image)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20"
                  decoding="async"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20,32,38,0.42) 0%, rgba(20,32,38,0.78) 58%, #142026 100%)',
                  }}
                />
                <div className="absolute inset-x-0 top-3.5 flex flex-col items-center px-4 text-center">
                  <span
                    className="relative inline-flex h-[78px] w-[78px] items-center justify-center rounded-full p-[3px]"
                    style={{
                      background: 'linear-gradient(135deg, #F4D58B, #D99A2B 55%, #B67814)',
                    }}
                  >
                    <img
                      data-testid="promotion-poster-avatar"
                      src={assetUrl(hero.image)}
                      alt={interpolate(t.promotion.poster.avatarAlt, { name: hero.name })}
                      width={164}
                      height={164}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full rounded-full border-2 border-[#1a2a33] object-cover object-top"
                    />
                  </span>
                  <p className="mt-1.5 text-[20px] font-extrabold leading-tight text-[#FAF6EE]">
                    {hero.name}
                  </p>
                  <p
                    data-testid="promotion-poster-subtitle"
                    className="mt-0.5 text-[10.5px] font-medium text-[#B7C8CF]"
                  >
                    {t.promotion.poster.subtitle}
                  </p>
                  <p
                    data-testid="promotion-poster-heading"
                    className="mt-1.5 text-[13px] font-extrabold leading-tight text-[#E6B34A]"
                  >
                    {t.promotion.summaryTitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 px-2.5 pb-2.5 pt-1">
                {ranking.map((row) => (
                  <div
                    key={row.item.id}
                    data-testid="promotion-poster-preview-row"
                    data-rank={row.rank}
                    data-item-id={row.item.id}
                    data-count={row.count}
                    data-rarity={row.item.rarity}
                    className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-2 py-1.5"
                  >
                    {row.item.image ? (
                      <span
                        className="inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-md border-2 bg-[#101820]"
                        style={{ borderColor: RARITY_THEME[row.item.rarity].border }}
                      >
                        <img
                          data-testid="promotion-poster-item-image"
                          src={assetUrl(row.item.image)}
                          alt=""
                          width={112}
                          height={112}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </span>
                    ) : (
                      <span
                        className="inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-md border-2"
                        style={{ borderColor: RARITY_THEME[row.item.rarity].border }}
                      >
                        <PromotionIcon item={row.item} size={28} className="shrink-0" />
                      </span>
                    )}
                    {row.item.name && (
                      <span className="min-w-0 flex-1 break-words text-[8.5px] font-bold leading-[1.15] text-[#F2F5F6]">
                        {row.item.name}
                      </span>
                    )}
                    <span
                      className={cx(
                        'shrink-0 rounded-full border border-[#F2A24B]/35 bg-[#F2A24B]/10 px-2 py-0.5 text-[10px] font-extrabold leading-none tabular-nums text-[#F2A24B]',
                        row.item.image && !row.item.name && 'ml-auto',
                      )}
                    >
                      {`\u00D7${row.count}`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5">
                <span className="text-[9.5px] font-semibold text-[#8FA4AE]">
                  {t.promotion.poster.watermark}
                </span>
                <span
                  data-testid="promotion-poster-footer-hero"
                  className="text-[9px] font-medium text-[#6F858F]"
                >
                  {hero.name}
                </span>
              </div>
            </div>

            <button
              type="button"
              data-testid="promotion-download-png"
              disabled={downloading}
              onClick={() => {
                void handleDownload();
              }}
              className="btn btn-amber mt-3 w-full py-2.5 text-[13px]"
            >
              <IconDownload size={15} />
              {downloading ? t.promotion.poster.downloading : t.promotion.poster.download}
            </button>
            {downloadError && (
              <p
                data-testid="promotion-download-error"
                role="alert"
                className="mt-2 text-center text-[11.5px] font-semibold text-[#FFD2C2]"
              >
                {t.promotion.poster.error}
              </p>
            )}
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <section
      id="promotion"
      data-testid="promotion-gear-section"
      className="section-anchor scroll-mt-[7rem] space-y-3 pt-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            {t.promotion.title}
          </h2>
        </div>
        <div
          role="tablist"
          aria-label={t.promotion.tabsLabel}
          className="inline-flex items-center gap-0.5 rounded-full border border-borderwarm/80 bg-cream/65 p-0.5"
        >
          {(['details', 'summary'] as const).map((tab) => {
            const active = view === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`promotion-tab-${tab}`}
                onClick={() => setView(tab)}
                className={cx(
                  'rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors',
                  active
                    ? 'bg-paper text-ink shadow-[0_1px_3px_rgba(58,38,22,0.16)]'
                    : 'text-muted hover:text-ink',
                )}
              >
                {t.promotion.tabs[tab]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="panel p-3 sm:p-4">
        {view === 'details' ? (
          <div className="space-y-3" role="tabpanel" data-testid="promotion-details-panel">
            <div
              role="group"
              aria-label={t.promotion.ranksLabel}
              data-testid="promotion-rank-selector"
              className="no-scrollbar flex w-full max-w-full items-center gap-1 overflow-x-auto rounded-full border border-borderwarm/70 bg-cream/50 p-1 sm:gap-1.5"
            >
              {availableRanks.map((rankKey) => {
                const active = activeRank === rankKey;
                const rarity = PROMOTION_RANK_RARITY[rankKey];
                return (
                  <button
                    key={rankKey}
                    type="button"
                    data-testid={`promotion-rank-${rankKey}`}
                    data-rarity={rarity}
                    aria-pressed={active}
                    aria-label={t.promotion.ranks[rankKey]}
                    onClick={() => setRank(rankKey)}
                    className={cx(
                      'inline-flex min-w-0 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[11.5px] font-bold transition-colors sm:gap-1.5 sm:px-3 sm:text-[12px]',
                      active
                        ? 'bg-paper text-ink shadow-[0_1px_3px_rgba(58,38,22,0.16)]'
                        : 'text-muted hover:text-ink',
                    )}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: RANK_DOT_COLORS[rarity] }}
                      aria-hidden="true"
                    />
                    <span className="sm:hidden">{rankKey}</span>
                    <span className="hidden sm:inline">{t.promotion.ranks[rankKey]}</span>
                  </button>
                );
              })}
            </div>

            {iconOnly ? (
              <div
                data-testid="promotion-arena-card"
                data-rank-rarity={activeRarity}
                className="relative overflow-hidden rounded-xl border border-[#E5DCC9] bg-white p-3 transition-colors duration-300 dark:border-borderwarm dark:bg-[#17212B] sm:p-6"
              >
                <div
                  data-testid="promotion-arena-aura"
                  aria-hidden="true"
                  className="promotion-aura pointer-events-none absolute inset-0"
                  style={
                    {
                      '--promo-aura': tierTheme.aura,
                      '--promo-aura-dark': tierTheme.auraDark,
                    } as CSSProperties
                  }
                />
                <div className="relative mx-auto flex w-full max-w-[340px] flex-col items-center gap-3 sm:max-w-[400px]">
                  <div
                    data-testid="promotion-detail-grid"
                    className="grid w-full grid-cols-[60px_minmax(0,1fr)_60px] items-center justify-items-center gap-x-4 sm:grid-cols-[68px_minmax(0,1fr)_68px] sm:gap-x-6"
                  >
                    <div className="flex flex-col items-center gap-3">
                      {[0, 2, 4].map((slotIndex) => renderArenaSlot(detailItems[slotIndex], slotIndex))}
                    </div>
                    <div className="flex min-w-0 flex-col items-center">
                      {hero.chibi ? (
                        <div
                          data-testid="promotion-arena-portrait-frame"
                          data-has-chibi="true"
                          className="relative flex w-full max-w-[196px] flex-col items-center justify-end pb-1 sm:max-w-[220px]"
                        >
                          <div
                            data-testid="promotion-arena-ground-shadow"
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-[2%] left-1/2 h-4 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-[5px] sm:h-5"
                          />
                          <img
                            data-testid="promotion-arena-chibi"
                            src={assetUrl(hero.chibi)}
                            alt={interpolate(t.common.heroPortrait, { name: hero.name })}
                            loading="eager"
                            decoding="async"
                            className="relative z-[1] h-auto max-h-[196px] w-auto max-w-full object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,0.22)] sm:max-h-[226px]"
                          />
                        </div>
                      ) : (
                        <div
                          data-testid="promotion-arena-portrait-frame"
                          data-has-chibi="false"
                          className="relative w-full max-w-[164px] overflow-hidden rounded-xl shadow-[0_14px_30px_-18px_rgba(58,38,22,0.55)] sm:max-w-[186px]"
                          style={{ aspectRatio: '3 / 4', border: `2.5px solid ${tierTheme.color}` }}
                        >
                          <img
                            data-testid="promotion-arena-portrait"
                            src={assetUrl(hero.image)}
                            alt={interpolate(t.common.heroPortrait, { name: hero.name })}
                            width={328}
                            height={526}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full scale-[1.08] object-cover object-top"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          <span
                            data-testid="promotion-arena-hero-name"
                            className="absolute inset-x-0 bottom-0 truncate px-1.5 pb-1.5 text-center text-[12px] font-extrabold leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] sm:text-[13px]"
                          >
                            {hero.name}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      {[1, 3, 5].map((slotIndex) => renderArenaSlot(detailItems[slotIndex], slotIndex))}
                    </div>
                  </div>
                  <span
                    data-testid="promotion-arena-rank-pill"
                    data-rarity={activeRarity}
                    className="inline-flex items-center justify-center rounded-full px-3 py-1 text-[11.5px] font-extrabold leading-none text-white shadow-sm sm:text-[12.5px]"
                    style={{ backgroundColor: tierTheme.color }}
                  >
                    {t.promotion.ranks[activeRank]}
                  </span>
                </div>
              </div>
            ) : (
              <div
                data-testid="promotion-detail-grid"
                className="grid grid-cols-3 gap-2 sm:gap-3"
              >
                {detailItems.map((item, index) => (
                  <button
                    key={`${activeRank}-${index}-${item.id}`}
                    type="button"
                    data-testid="promotion-item-card"
                    data-item-id={item.id}
                    data-rarity={item.rarity}
                    aria-label={interpolate(t.promotion.openItem, {
                      name: item.name ?? item.id,
                    })}
                    onClick={() => openItem(item.id)}
                    className="group flex min-w-0 flex-col items-center rounded-xl border border-borderwarm/75 bg-paper/75 p-2.5 text-center transition duration-150 hover:-translate-y-0.5 hover:border-amber/70 hover:bg-paper hover:shadow-[0_10px_22px_-16px_rgba(58,38,22,0.6)] sm:p-3.5"
                  >
                    {item.image ? (
                      <div className="aspect-square w-full max-w-[72px] shrink-0 sm:max-w-[84px]">
                        <img
                          src={assetUrl(item.image)}
                          alt=""
                          width={112}
                          height={112}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full rounded-lg object-cover"
                        />
                      </div>
                    ) : (
                      <PromotionIcon
                        item={item}
                        size={48}
                        className="h-10 w-10 shrink-0 drop-shadow-[0_2px_4px_rgba(21,13,7,0.18)] transition-transform duration-150 group-hover:scale-[1.04] sm:h-12 sm:w-12"
                      />
                    )}
                    {item.name && (
                      <span
                        data-testid="promotion-item-name"
                        className="mt-1.5 w-full break-normal text-[11px] font-semibold leading-tight text-ink sm:mt-2 sm:text-xs"
                      >
                        {item.name}
                      </span>
                    )}
                    {item.levelReq !== undefined && (
                      <span
                        data-testid="promotion-item-level"
                        className="mt-1 text-[10px] font-semibold tabular-nums text-muted sm:text-[11px]"
                      >
                        {interpolate(t.promotion.level, { level: item.levelReq })}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3" role="tabpanel" data-testid="promotion-summary-panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                data-testid="promotion-summary-title"
                className="text-[13.5px] font-extrabold tracking-tight text-ink sm:text-[14.5px]"
              >
                {t.promotion.summaryTitle}
              </h3>
              <button
                type="button"
                data-testid="promotion-save-image"
                onClick={openPoster}
                className="btn btn-outline-amber px-2.5 py-1.5 text-[11.5px]"
              >
                <IconDownload size={14} />
                {t.promotion.saveImage}
              </button>
            </div>

            {iconOnly ? (
              <div
                data-testid="promotion-summary-grid"
                className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-5"
              >
                {ranking.map((row) => {
                  const openable = (row.item.recipe?.length ?? 0) > 0;
                  const rarityColor = RARITY_THEME[row.item.rarity].border;
                  const inner = (
                    <>
                      <div
                        className="aspect-square w-full max-w-[64px] overflow-hidden rounded-xl border-2 bg-paper sm:max-w-[72px]"
                        style={{ borderColor: rarityColor }}
                      >
                        <img
                          data-testid="promotion-ranked-image"
                          src={assetUrl(row.item.image)}
                          alt=""
                          width={112}
                          height={112}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span
                        data-testid="promotion-ranked-count"
                        className="inline-flex min-w-[40px] items-center justify-center rounded-full border border-amber/45 bg-amberwash/70 px-2 py-0.5 text-[11.5px] font-extrabold leading-none tabular-nums text-goldbright"
                      >
                        {`\u00D7${row.count}`}
                      </span>
                    </>
                  );
                  const baseClass =
                    'flex min-w-0 flex-col items-center gap-1.5 rounded-xl border border-borderwarm/70 bg-paper/75 p-2 text-center sm:p-2.5';
                  return openable ? (
                    <button
                      key={row.item.id}
                      type="button"
                      data-testid="promotion-ranked-row"
                      data-rank={row.rank}
                      data-item-id={row.item.id}
                      data-count={row.count}
                      data-rarity={row.item.rarity}
                      aria-label={openable ? `${t.promotion.openRecipe}: \u00D7${row.count}` : `\u00D7${row.count}`}
                      onClick={() => openItem(row.item.id)}
                      className={cx(
                        baseClass,
                        'cursor-pointer transition hover:border-amber/65 hover:bg-paper hover:shadow-[0_8px_18px_-15px_rgba(58,38,22,0.55)]',
                      )}
                    >
                      {inner}
                    </button>
                  ) : (
                    <div
                      key={row.item.id}
                      data-testid="promotion-ranked-row"
                      data-rank={row.rank}
                      data-item-id={row.item.id}
                      data-count={row.count}
                      data-rarity={row.item.rarity}
                      aria-label={`\u00D7${row.count}`}
                      className={cx(baseClass, 'cursor-default')}
                    >
                      {inner}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                data-testid="promotion-summary-grid"
                className="grid grid-cols-2 gap-2 lg:grid-cols-3"
              >
                {ranking.map((row) => (
                  <button
                    key={row.item.id}
                    type="button"
                    data-testid="promotion-ranked-row"
                    data-rank={row.rank}
                    data-item-id={row.item.id}
                    data-count={row.count}
                    aria-label={`${row.item.name ?? row.item.id} \u00D7${row.count}`}
                    onClick={() => openItem(row.item.id)}
                    className="flex min-w-0 items-center gap-2 rounded-xl border border-borderwarm/70 bg-paper/75 px-2 py-2 text-left transition hover:border-amber/65 hover:bg-paper hover:shadow-[0_8px_18px_-15px_rgba(58,38,22,0.55)]"
                  >
                    {row.item.image ? (
                      <span
                        className="inline-flex aspect-square w-10 shrink-0 overflow-hidden rounded-lg border-2 bg-paper"
                        style={{ borderColor: RARITY_THEME[row.item.rarity].border }}
                      >
                        <img
                          src={assetUrl(row.item.image)}
                          alt=""
                          width={112}
                          height={112}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </span>
                    ) : (
                      <span
                        className="inline-flex aspect-square w-10 shrink-0 overflow-hidden rounded-lg border-2"
                        style={{ borderColor: RARITY_THEME[row.item.rarity].border }}
                      >
                        <PromotionIcon item={row.item} size={34} className="shrink-0" />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span
                        data-testid="promotion-ranked-name"
                        className="break-words text-[11.5px] font-bold leading-tight text-ink"
                      >
                        {row.item.name ?? ''}
                      </span>
                      <span
                        data-testid="promotion-ranked-count"
                        className="mt-0.5 text-[12px] font-extrabold leading-none tabular-nums text-goldbright"
                      >
                        {`\u00D7${row.count}`}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {itemModal}
      {posterModal}
    </section>
  );
}
