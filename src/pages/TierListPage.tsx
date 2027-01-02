import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type TouchEvent as ReactTouchEvent,
  type SetStateAction,
} from 'react';
import { createPortal } from 'react-dom';
import { interpolate, useI18n } from '../lib/i18n';
import {
  equipmentDisplayName,
  equipmentItems,
  equipmentMatchesQuery,
  equipmentOrdered,
  heroesById,
  heroesOrdered,
  heroMatchesQuery,
} from '../lib/data';
import type {
  AttributeKey,
  EquipmentCategory,
  EquipmentItem,
  Hero,
  HeroElement,
  HeroPosition,
} from '../lib/types';
import { readStorage, writeStorage } from '../lib/labStorage';
import {
  defaultEternalDreamAssignments,
  defaultHeroPvpAssignments,
  defaultGearAssignments,
  defaultIllusoryTowerAssignments,
  formatTierUpdatedDate,
  GEAR_STAR_LEVELS,
  isEmptyBoardAssignments,
  isEmptyAssignments,
  legacyDefaultEternalDreamAssignments,
  legacyDefaultHeroPvpAssignments,
  legacyDefaultGearAssignments,
  legacyV2DefaultHeroPvpAssignments,
  legacyV2DefaultGearAssignments,
  legacyV3DefaultGearAssignments,
  matchesBoardAssignments,
  matchesTierAssignments,
  PVE_TIER_KEYS,
  previousDefaultHeroPvpAssignments,
  previousDefaultGearAssignments,
  TIER_KEYS,
  TIER_DEFAULTS_UPDATED_AT,
  type BoardAssignments,
  type BoardTierKey,
  type GearStarLevel,
  type PveTierKey,
  type TierKey,
} from '../lib/tierDefaults';
import {
  downloadTierListPosterBlob,
  renderTierListPosterPng,
  type TierListPosterTier,
} from '../lib/tierListPoster';
import { assetUrl, cx } from '../lib/utils';
import {
  HERO_PORTRAIT_CROP_CLASS,
  heroRarityBorderClass,
  heroRarityDataAttrs,
} from '../lib/heroRarityBorder';
import { Pill } from '../components/ui';
import { GearFilterBar, HeroFilterBar } from '../components/Filters';
import { GearArtwork } from '../components/GearArtwork';
import { IconDownload, IconX } from '../components/Icons';
import type { Copy } from '../lib/i18n';

type Mode = 'heroes' | 'gear';
type HeroBanner = 'pvp' | 'eternal-dream' | 'illusory-tower';
const LEGACY_HERO_STORAGE_KEY = 'crystal-legends-global:tierlist:v1';
const LEGACY_HERO_PVP_STORAGE_KEY = 'crystal-legends-global:tierlist:pvp:v1';
const LEGACY_V2_HERO_PVP_STORAGE_KEY = 'crystal-legends-global:tierlist:pvp:v2';
const PREVIOUS_HERO_PVP_STORAGE_KEY = 'crystal-legends-global:tierlist:pvp:v3';
const LEGACY_ETERNAL_DREAM_STORAGE_KEY = 'crystal-legends-global:tierlist:eternal-dream:v1';
const LEGACY_ILLUSORY_TOWER_STORAGE_KEY = 'crystal-legends-global:tierlist:illusory-tower:v1';
const HERO_STORAGE_KEYS: Record<HeroBanner, string> = {
  pvp: 'crystal-legends-global:tierlist:pvp:v4',
  'eternal-dream': 'crystal-legends-global:tierlist:eternal-dream:v2',
  'illusory-tower': 'crystal-legends-global:tierlist:illusory-tower:v2',
};
const HERO_BANNER_KEYS: HeroBanner[] = ['pvp', 'eternal-dream', 'illusory-tower'];
// Pre-star-level storage key: boards saved here belonged to the old 4★ default.
const LEGACY_GEAR_STORAGE_KEY = 'crystal-legends-global:tierlist:gear:v1';
const GEAR_STORAGE_KEYS: Record<GearStarLevel, string> = {
  '3': 'crystal-legends-global:tierlist:gear:3:v5',
  '4': 'crystal-legends-global:tierlist:gear:4:v5',
  '5': 'crystal-legends-global:tierlist:gear:5:v5',
};
const PREVIOUS_GEAR_STORAGE_KEYS: Record<GearStarLevel, string> = {
  '3': 'crystal-legends-global:tierlist:gear:3:v4',
  '4': 'crystal-legends-global:tierlist:gear:4:v4',
  '5': 'crystal-legends-global:tierlist:gear:5:v4',
};
const LEGACY_V3_GEAR_STORAGE_KEYS: Record<GearStarLevel, string> = {
  '3': 'crystal-legends-global:tierlist:gear:3:v3',
  '4': 'crystal-legends-global:tierlist:gear:4:v3',
  '5': 'crystal-legends-global:tierlist:gear:5:v3',
};
const LEGACY_V2_GEAR_STORAGE_KEYS: Record<GearStarLevel, string> = {
  '3': 'crystal-legends-global:tierlist:gear:3:v2',
  '4': 'crystal-legends-global:tierlist:gear:4:v2',
  '5': 'crystal-legends-global:tierlist:gear:5:v2',
};
const LEGACY_GEAR_STORAGE_KEYS: Record<GearStarLevel, string> = {
  '3': 'crystal-legends-global:tierlist:gear:3:v1',
  '4': 'crystal-legends-global:tierlist:gear:4:v1',
  '5': 'crystal-legends-global:tierlist:gear:5:v1',
};
type Assignments = BoardAssignments;
type DropTarget = BoardTierKey | 'unranked';
type PosterPreviewState = {
  url: string;
  blob: Blob;
  filename: string;
  width: number;
  height: number;
};
type TouchDragState = {
  itemId: string;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  timerId: number | null;
  active: boolean;
  ghost: HTMLElement | null;
  ghostWidth: number;
  ghostHeight: number;
  target: DropTarget | null;
};
type LegacyTierKey = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';

const GEAR_ITEMS_BY_ID = new Map(equipmentItems.map((item) => [item.id, item]));
const GEAR_ID_BY_SLUG = new Map(equipmentItems.map((item) => [item.slug, item.id]));

// Palette 1 (Prydwen Heat Scale): solid tier label fills on both hero and gear boards.
const TIER_STYLE: Record<
  TierKey,
  { fill: string; text: string; zone: string; pick: string; drop: string }
> = {
  T0: {
    fill: '#C4362C',
    text: '#FFFDF7',
    zone: 'border-[#C4362C]/35 bg-[#C4362C]/5 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#C4362C] hover:bg-[#C4362C]/10 dark:hover:bg-[#243444]',
    drop: 'border-[#C4362C] bg-[#C4362C]/10 ring-2 ring-inset ring-[#C4362C] dark:bg-[#243444]',
  },
  'T0.5': {
    fill: '#DD6E24',
    text: '#FFFDF7',
    zone: 'border-[#DD6E24]/35 bg-[#DD6E24]/5 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#DD6E24] hover:bg-[#DD6E24]/10 dark:hover:bg-[#243444]',
    drop: 'border-[#DD6E24] bg-[#DD6E24]/10 ring-2 ring-inset ring-[#DD6E24] dark:bg-[#243444]',
  },
  T1: {
    fill: '#E3B23C',
    text: '#2E1D10',
    zone: 'border-[#E3B23C]/60 bg-[#E3B23C]/10 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#C99A2D] hover:bg-[#E3B23C]/15 dark:hover:bg-[#243444]',
    drop: 'border-[#E3B23C] bg-[#E3B23C]/15 ring-2 ring-inset ring-[#E3B23C] dark:bg-[#243444]',
  },
  T2: {
    fill: '#4D8B5B',
    text: '#FFFDF7',
    zone: 'border-[#4D8B5B]/40 bg-[#4D8B5B]/5 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#4D8B5B] hover:bg-[#4D8B5B]/10 dark:hover:bg-[#243444]',
    drop: 'border-[#4D8B5B] bg-[#4D8B5B]/10 ring-2 ring-inset ring-[#4D8B5B] dark:bg-[#243444]',
  },
  T3: {
    fill: '#8B8073',
    text: '#FFFDF7',
    zone: 'border-[#8B8073]/45 bg-[#8B8073]/5 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#8B8073] hover:bg-[#8B8073]/10 dark:hover:bg-[#243444]',
    drop: 'border-[#8B8073] bg-[#8B8073]/10 ring-2 ring-inset ring-[#8B8073] dark:bg-[#243444]',
  },
};

// 3-row PvE frequency structure for Eternal Dream and Illusory Tower (Palette 1 solid fills).
const PVE_TIER_STYLE: Record<
  PveTierKey,
  { fill: string; text: string; zone: string; pick: string; drop: string }
> = {
  core: {
    fill: '#C4362C',
    text: '#FFFDF7',
    zone: 'border-[#C4362C]/35 bg-[#C4362C]/5 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#C4362C] hover:bg-[#C4362C]/10 dark:hover:bg-[#243444]',
    drop: 'border-[#C4362C] bg-[#C4362C]/10 ring-2 ring-inset ring-[#C4362C] dark:bg-[#243444]',
  },
  frequent: {
    fill: '#DD6E24',
    text: '#FFFDF7',
    zone: 'border-[#DD6E24]/35 bg-[#DD6E24]/5 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#DD6E24] hover:bg-[#DD6E24]/10 dark:hover:bg-[#243444]',
    drop: 'border-[#DD6E24] bg-[#DD6E24]/10 ring-2 ring-inset ring-[#DD6E24] dark:bg-[#243444]',
  },
  situational: {
    fill: '#E3B23C',
    text: '#2E1D10',
    zone: 'border-[#E3B23C]/60 bg-[#E3B23C]/10 dark:bg-[#1E2B38]',
    pick: 'hover:border-[#C99A2D] hover:bg-[#E3B23C]/15 dark:hover:bg-[#243444]',
    drop: 'border-[#E3B23C] bg-[#E3B23C]/15 ring-2 ring-inset ring-[#E3B23C] dark:bg-[#243444]',
  },
};

const PVE_TIER_LABEL_KEY: Record<PveTierKey, 'pveTierCore' | 'pveTierFrequent' | 'pveTierSituational'> = {
  core: 'pveTierCore',
  frequent: 'pveTierFrequent',
  situational: 'pveTierSituational',
};

const HERO_BANNERS: Array<{
  key: HeroBanner;
  labelKey: 'bannerPvp' | 'bannerEternalDream' | 'bannerIllusoryTower';
}> = [
  { key: 'pvp', labelKey: 'bannerPvp' },
  { key: 'eternal-dream', labelKey: 'bannerEternalDream' },
  { key: 'illusory-tower', labelKey: 'bannerIllusoryTower' },
];

function legacyTierMap(input: Record<string, unknown>): Array<[LegacyTierKey, TierKey]> {
  const has = (key: LegacyTierKey) => Object.prototype.hasOwnProperty.call(input, key);
  if (has('S+')) {
    return [
      ['S+', 'T0'],
      ['S', 'T0.5'],
      ['A', 'T1'],
      ['B', 'T2'],
      ['C', 'T3'],
      ['D', 'T3'],
    ];
  }
  if (has('D')) {
    return [
      ['S', 'T0'],
      ['A', 'T0.5'],
      ['B', 'T1'],
      ['C', 'T2'],
      ['D', 'T3'],
    ];
  }
  return [
    ['S', 'T0'],
    ['A', 'T0.5'],
    ['B', 'T1'],
    ['C', 'T2'],
  ];
}

function sanitize<T extends BoardTierKey = TierKey>(
  input: unknown,
  validIds: Set<string>,
  resolveId?: (raw: string) => string | undefined,
  tierKeys: readonly T[] = TIER_KEYS as unknown as readonly T[],
): Partial<Record<T, string[]>> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const record = input as Record<string, unknown>;
  const buckets = new Map<T, string[]>();
  for (const tier of tierKeys) buckets.set(tier, []);
  const seen = new Set<string>();
  const collect = (raw: unknown, tier: BoardTierKey) => {
    if (!Array.isArray(raw)) return;
    const bucket = buckets.get(tier as T);
    if (!bucket) return;
    for (const id of raw) {
      if (typeof id !== 'string') continue;
      const canonical = resolveId ? resolveId(id) : id;
      if (canonical && validIds.has(canonical) && !seen.has(canonical)) {
        seen.add(canonical);
        bucket.push(canonical);
      }
    }
  };

  // New-format keys take precedence when both formats are present.
  // Use own-property lookups so inherited keys (`__proto__`, `constructor`, etc.) are ignored.
  for (const tier of tierKeys) {
    if (Object.prototype.hasOwnProperty.call(record, tier)) {
      collect(record[tier], tier);
    }
  }

  // Backwards-compatible migration from S+/S/A/B/C, S/A/B/C/D and S/A/B/C boards
  // applies only to the T0..T3 boards (PvP and Gear), never to PvE boards.
  if ((tierKeys as readonly BoardTierKey[]).includes('T0')) {
    for (const [legacyKey, tier] of legacyTierMap(record)) {
      if (Object.prototype.hasOwnProperty.call(record, legacyKey)) {
        collect(record[legacyKey], tier);
      }
    }
  }

  const out: Partial<Record<T, string[]>> = {};
  for (const tier of tierKeys) {
    const ids = buckets.get(tier);
    if (ids && ids.length > 0) out[tier] = ids;
  }
  return out;
}

function HeroBannerTabs({
  value,
  onChange,
}: {
  value: HeroBanner;
  onChange: (next: HeroBanner) => void;
}) {
  const { t } = useI18n();
  return (
    <div
      role="tablist"
      aria-label={t.tierList.bannerTabsLabel}
      data-testid="hero-banner-tabs"
      className="grid w-full grid-cols-3 gap-1 rounded-xl border border-borderwarm bg-cream/60 p-1"
    >
      {HERO_BANNERS.map((banner) => {
        const active = value === banner.key;
        return (
          <button
            key={banner.key}
            type="button"
            role="tab"
            aria-selected={active}
            data-hero-banner={banner.key}
            onClick={() => onChange(banner.key)}
            className={cx(
              'flex h-9 items-center justify-center rounded-lg px-2 text-center text-[12px] font-extrabold leading-none transition-colors sm:text-[13px]',
              active
                ? 'bg-amber text-[#2b1a0e] shadow-[0_2px_8px_-4px_rgba(58,38,22,0.55)]'
                : 'text-inksoft hover:bg-soft/80 hover:text-ink',
            )}
          >
            <span className="truncate">
              {t.tierList[banner.labelKey]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function HeroTile({
  hero,
  selected,
  onSelect,
  onRemove,
  removable,
  t,
  dragging,
  onDragStart,
  onDragEnd,
  onTouchStart,
}: {
  hero: Hero;
  selected?: boolean;
  onSelect?: () => void;
  onRemove?: () => void;
  removable?: boolean;
  t: Copy;
  dragging?: boolean;
  onDragStart?: (event: DragEvent<HTMLButtonElement>) => void;
  onDragEnd?: (event: DragEvent<HTMLButtonElement>) => void;
  onTouchStart?: (event: ReactTouchEvent<HTMLButtonElement>) => void;
}) {
  const removeLabel = removable
    ? interpolate(t.tierList.removeFromTier, { name: hero.name })
    : undefined;
  return (
    <div
      className="group flex w-[58px] shrink-0 flex-col items-center gap-1 sm:w-[64px]"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="relative w-full">
        <button
          type="button"
          draggable={true}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onTouchStart={onTouchStart}
          onClick={(event) => {
            event.stopPropagation();
            onSelect?.();
          }}
          aria-label={hero.name}
          aria-pressed={selected}
          title={hero.name}
          data-hero={hero.slug}
          data-hero-id={hero.id}
          data-element={hero.element ?? undefined}
          data-selected={selected ? 'true' : undefined}
          data-dragging={dragging ? 'true' : undefined}
          {...heroRarityDataAttrs(hero.initialStars)}
          className={cx(
            'relative block aspect-[328/526] w-full cursor-grab select-none overflow-hidden rounded-md bg-[#2a1a0e] transition active:cursor-grabbing',
            heroRarityBorderClass(hero.initialStars),
            selected
              ? 'ring-2 ring-teal/60 ring-offset-1 ring-offset-paper'
              : 'hover:brightness-105',
            dragging && 'scale-95 opacity-45',
          )}
        >
          <img
            src={assetUrl(hero.image)}
            alt={hero.name}
            className={`h-full w-full ${HERO_PORTRAIT_CROP_CLASS}`}
            draggable={false}
            loading="lazy"
            decoding="async"
          />
          <span className="portrait-vignette" aria-hidden="true" />
        </button>
        {removable && (
          <button
            type="button"
            data-testid="tier-remove-button"
            data-remove-id={hero.id}
            aria-label={removeLabel}
            title={removeLabel}
            onClick={(event) => {
              event.stopPropagation();
              onRemove?.();
            }}
            className="absolute -left-1.5 -top-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-full border border-ivory/80 bg-[#2a1a0e] text-ivory shadow-[0_2px_6px_rgba(21,13,7,0.45)] transition hover:bg-[#B3261E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal active:scale-95 dark:border-ivory/50 dark:bg-[#0F161D] dark:text-ivory dark:shadow-[0_2px_8px_rgba(0,0,0,0.65)] dark:hover:bg-[#B3261E] sm:h-[18px] sm:w-[18px] sm:opacity-80 sm:group-hover:opacity-100 sm:hover:opacity-100"
          >
            <IconX size={13} strokeWidth={2.4} />
          </button>
        )}
      </div>
      <span className="line-clamp-2 w-full break-normal text-center text-[10px] font-semibold leading-[1.2] tracking-[-0.01em] text-inksoft sm:text-[11px]">
        {hero.name}
      </span>
    </div>
  );
}

function GearTile({
  item,
  displayStars,
  selected,
  onSelect,
  onRemove,
  removable,
  t,
  lang,
  dragging,
  onDragStart,
  onDragEnd,
  onTouchStart,
}: {
  item: EquipmentItem;
  displayStars?: number;
  selected?: boolean;
  onSelect?: () => void;
  onRemove?: () => void;
  removable?: boolean;
  t: Copy;
  lang: 'vi' | 'en';
  dragging?: boolean;
  onDragStart?: (event: DragEvent<HTMLButtonElement>) => void;
  onDragEnd?: (event: DragEvent<HTMLButtonElement>) => void;
  onTouchStart?: (event: ReactTouchEvent<HTMLButtonElement>) => void;
}) {
  const name = equipmentDisplayName(item, lang);
  const isUnique = item.category === 'unique';
  const removeLabel = removable
    ? interpolate(t.tierList.removeFromTier, { name })
    : undefined;
  return (
    <div
      className="group flex w-[92px] shrink-0 flex-col items-center gap-1 sm:w-[106px]"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="relative w-full">
        <button
          type="button"
          draggable={true}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onTouchStart={onTouchStart}
          onClick={(event) => {
            event.stopPropagation();
            onSelect?.();
          }}
          aria-label={name}
          aria-pressed={selected}
          title={`${name} · ${isUnique ? t.equipment.categoryUnique : t.equipment.categoryCommon}`}
          data-gear={item.slug}
          data-gear-id={item.id}
          data-selected={selected ? 'true' : undefined}
          data-dragging={dragging ? 'true' : undefined}
          className={cx(
            'group relative block w-full cursor-grab select-none text-left transition active:cursor-grabbing',
            dragging && 'scale-95 opacity-45',
          )}
        >
          <GearArtwork
            image={item.image}
            name={name}
            category={item.category}
            compact
            hideBadge
            className={cx(
              'rounded-md transition',
              selected && 'ring-2 ring-teal/60 ring-offset-1 ring-offset-paper',
            )}
          >
            {displayStars && displayStars > 0 && (
              <span
                data-testid="gear-tile-stars"
                data-stars={displayStars}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-[1px] bg-gradient-to-t from-black/75 via-black/35 to-transparent pb-0.5 pt-2 text-[10px] leading-none text-[#F5C542] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] sm:text-[11px]"
              >
                {'★'.repeat(displayStars)}
              </span>
            )}
          </GearArtwork>
        </button>
        {removable && (
          <button
            type="button"
            data-testid="tier-remove-button"
            data-remove-id={item.id}
            aria-label={removeLabel}
            title={removeLabel}
            onClick={(event) => {
              event.stopPropagation();
              onRemove?.();
            }}
            className="absolute -left-1.5 -top-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-full border border-ivory/80 bg-[#2a1a0e] text-ivory shadow-[0_2px_6px_rgba(21,13,7,0.45)] transition hover:bg-[#B3261E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal active:scale-95 dark:border-ivory/50 dark:bg-[#0F161D] dark:text-ivory dark:shadow-[0_2px_8px_rgba(0,0,0,0.65)] dark:hover:bg-[#B3261E] sm:h-[18px] sm:w-[18px] sm:opacity-80 sm:group-hover:opacity-100 sm:hover:opacity-100"
          >
            <IconX size={13} strokeWidth={2.4} />
          </button>
        )}
      </div>
      <span className="w-full truncate text-center text-[9.5px] font-semibold leading-tight text-inksoft">
        {name}
      </span>
    </div>
  );
}

export function TierListPage({ mode }: { mode: Mode }) {
  const { t, lang } = useI18n();
  const [heroBoards, setHeroBoards] = useState<Record<HeroBanner, Assignments>>(() => {
    const validIds = new Set(heroesById.keys());
    const currentPvpRaw = readStorage<unknown>(HERO_STORAGE_KEYS.pvp, null);
    let pvp: Assignments;
    if (currentPvpRaw !== null) {
      const current = sanitize(currentPvpRaw, validIds);
      pvp = isEmptyAssignments(current) ? defaultHeroPvpAssignments() : current;
    } else {
      const previousRaw = readStorage<unknown>(PREVIOUS_HERO_PVP_STORAGE_KEY, null);
      if (previousRaw !== null) {
        const previous = sanitize(previousRaw, validIds);
        pvp =
          isEmptyAssignments(previous) ||
          matchesTierAssignments(previous, previousDefaultHeroPvpAssignments())
            ? defaultHeroPvpAssignments()
            : previous;
      } else {
        const legacyV2Raw = readStorage<unknown>(LEGACY_V2_HERO_PVP_STORAGE_KEY, null);
        if (legacyV2Raw !== null) {
          const legacyV2 = sanitize(legacyV2Raw, validIds);
          pvp =
            isEmptyAssignments(legacyV2) ||
            matchesTierAssignments(legacyV2, legacyV2DefaultHeroPvpAssignments())
              ? defaultHeroPvpAssignments()
              : legacyV2;
        } else {
          const legacyRaw =
            readStorage<unknown>(LEGACY_HERO_PVP_STORAGE_KEY, null) ??
            readStorage<unknown>(LEGACY_HERO_STORAGE_KEY, null);
          const legacy = sanitize(legacyRaw, validIds);
          pvp =
            isEmptyAssignments(legacy) ||
            matchesTierAssignments(legacy, legacyDefaultHeroPvpAssignments())
              ? defaultHeroPvpAssignments()
              : legacy;
        }
      }
    }
    const currentEternalDreamRaw = readStorage<unknown>(
      HERO_STORAGE_KEYS['eternal-dream'],
      null,
    );
    let eternalDream: BoardAssignments;
    if (currentEternalDreamRaw !== null) {
      const current = sanitize(currentEternalDreamRaw, validIds, undefined, PVE_TIER_KEYS);
      eternalDream = isEmptyBoardAssignments(current, PVE_TIER_KEYS)
        ? defaultEternalDreamAssignments()
        : current;
    } else {
      const legacyEternalDreamRaw = readStorage<unknown>(LEGACY_ETERNAL_DREAM_STORAGE_KEY, null);
      if (legacyEternalDreamRaw !== null) {
        const legacy = sanitize(legacyEternalDreamRaw, validIds, undefined, PVE_TIER_KEYS);
        eternalDream =
          isEmptyBoardAssignments(legacy, PVE_TIER_KEYS) ||
          matchesBoardAssignments(
            legacy,
            legacyDefaultEternalDreamAssignments(),
            PVE_TIER_KEYS,
          )
            ? defaultEternalDreamAssignments()
            : legacy;
      } else {
        eternalDream = defaultEternalDreamAssignments();
      }
    }
    const currentIllusoryTowerRaw = readStorage<unknown>(
      HERO_STORAGE_KEYS['illusory-tower'],
      null,
    );
    let illusoryTower: BoardAssignments;
    if (currentIllusoryTowerRaw !== null) {
      const current = sanitize(currentIllusoryTowerRaw, validIds, undefined, PVE_TIER_KEYS);
      illusoryTower = isEmptyBoardAssignments(current, PVE_TIER_KEYS)
        ? defaultIllusoryTowerAssignments()
        : current;
    } else {
      // v1 Illusory Tower boards had no official default: empty boards receive
      // the 15-hero default while any non-empty custom board is preserved.
      const legacyRaw = readStorage<unknown>(LEGACY_ILLUSORY_TOWER_STORAGE_KEY, null);
      const legacy = sanitize(legacyRaw, validIds, undefined, PVE_TIER_KEYS);
      illusoryTower =
        !isEmptyBoardAssignments(legacy, PVE_TIER_KEYS)
          ? legacy
          : defaultIllusoryTowerAssignments();
    }
    return {
      pvp,
      'eternal-dream': eternalDream,
      'illusory-tower': illusoryTower,
    };
  });
  const [gearBoards, setGearBoards] = useState<Record<GearStarLevel, Assignments>>(() => {
    const validIds = new Set(GEAR_ITEMS_BY_ID.keys());
    const resolveId = (raw: string) =>
      GEAR_ID_BY_SLUG.get(raw) ?? (validIds.has(raw) ? raw : undefined);
    const boards = {} as Record<GearStarLevel, Assignments>;
    for (const star of GEAR_STAR_LEVELS) {
      const currentRaw = readStorage<unknown>(GEAR_STORAGE_KEYS[star], null);
      if (currentRaw !== null) {
        const current = sanitize(currentRaw, validIds, resolveId);
        boards[star] = isEmptyAssignments(current) ? defaultGearAssignments(star) : current;
        continue;
      }

      // v4 boards: refresh unmodified defaults to the official Global-name
      // A -> Z ranking while preserving any custom board saved by returning visitors.
      const previousRaw = readStorage<unknown>(PREVIOUS_GEAR_STORAGE_KEYS[star], null);
      if (previousRaw !== null) {
        const previous = sanitize(previousRaw, validIds, resolveId);
        boards[star] =
          !isEmptyAssignments(previous) &&
          !matchesTierAssignments(previous, previousDefaultGearAssignments(star))
            ? previous
            : defaultGearAssignments(star);
        continue;
      }

      // v3 boards: same refresh-or-preserve rule.
      const legacyV3Raw = readStorage<unknown>(LEGACY_V3_GEAR_STORAGE_KEYS[star], null);
      if (legacyV3Raw !== null) {
        const legacyV3 = sanitize(legacyV3Raw, validIds, resolveId);
        boards[star] =
          !isEmptyAssignments(legacyV3) &&
          !matchesTierAssignments(legacyV3, legacyV3DefaultGearAssignments(star))
            ? legacyV3
            : defaultGearAssignments(star);
        continue;
      }

      // v2 boards: same refresh-or-preserve rule.
      const legacyV2Raw = readStorage<unknown>(LEGACY_V2_GEAR_STORAGE_KEYS[star], null);
      if (legacyV2Raw !== null) {
        const legacyV2 = sanitize(legacyV2Raw, validIds, resolveId);
        boards[star] =
          !isEmptyAssignments(legacyV2) &&
          !matchesTierAssignments(legacyV2, legacyV2DefaultGearAssignments(star))
            ? legacyV2
            : defaultGearAssignments(star);
        continue;
      }

      // v1 / pre-star-level boards: same refresh-or-preserve rule.
      const legacyRaw =
        readStorage<unknown>(LEGACY_GEAR_STORAGE_KEYS[star], null) ??
        (star === '4' ? readStorage<unknown>(LEGACY_GEAR_STORAGE_KEY, null) : null);
      const legacy = sanitize(legacyRaw, validIds, resolveId);
      if (
        !isEmptyAssignments(legacy) &&
        !matchesTierAssignments(legacy, legacyDefaultGearAssignments(star))
      ) {
        boards[star] = legacy;
      } else {
        boards[star] = defaultGearAssignments(star);
      }
    }
    return boards;
  });
  const [gearStar, setGearStar] = useState<GearStarLevel>('3');
  const [heroBanner, setHeroBanner] = useState<HeroBanner>('pvp');
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);
  const [selectedGearId, setSelectedGearId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [heroAttribute, setHeroAttribute] = useState<AttributeKey | 'all'>('all');
  const [heroElement, setHeroElement] = useState<HeroElement | 'all'>('all');
  const [heroPosition, setHeroPosition] = useState<HeroPosition | 'all'>('all');
  const [heroStars, setHeroStars] = useState<1 | 2 | 3 | 'all'>('all');
  const [gearFilter, setGearFilter] = useState<'all' | EquipmentCategory>('all');
  const [posterBusy, setPosterBusy] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [posterPreview, setPosterPreview] = useState<PosterPreviewState | null>(null);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [posterDownloadError, setPosterDownloadError] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<DropTarget | null>(null);
  const dragOverTargetRef = useRef<DropTarget | null>(null);
  const dragItemRef = useRef<string | null>(null);
  const suppressTileClickRef = useRef(false);
  const suppressTileClickResetRef = useRef<number | null>(null);
  const touchDragRef = useRef<TouchDragState | null>(null);
  const touchCleanupRef = useRef<(() => void) | null>(null);
  const mountedRef = useRef(true);

  const closePosterPreview = () => {
    setPosterOpen(false);
    setPosterPreview(null);
    setPosterError(null);
    setPosterDownloadError(null);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const url = posterPreview?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [posterPreview?.url]);

  useEffect(() => {
    if (!posterOpen || !posterPreview) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePosterPreview();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [posterOpen, posterPreview]);

  const isHeroes = mode === 'heroes';
  const isPveBoard = isHeroes && heroBanner !== 'pvp';
  const activeTierKeys: readonly BoardTierKey[] = isPveBoard ? PVE_TIER_KEYS : TIER_KEYS;
  const gearById = GEAR_ITEMS_BY_ID;
  const gearAssignments = gearBoards[gearStar];

  useEffect(() => {
    for (const key of HERO_BANNER_KEYS) writeStorage(HERO_STORAGE_KEYS[key], heroBoards[key]);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(PREVIOUS_HERO_PVP_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_V2_HERO_PVP_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_HERO_PVP_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_HERO_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_ETERNAL_DREAM_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_ILLUSORY_TOWER_STORAGE_KEY);
    } catch {
      // Storage can be unavailable (private mode / quota); the UI stays usable in memory.
    }
  }, [heroBoards]);

  useEffect(() => {
    for (const star of GEAR_STAR_LEVELS) writeStorage(GEAR_STORAGE_KEYS[star], gearBoards[star]);
    if (typeof window === 'undefined') return;
    try {
      for (const key of Object.values(PREVIOUS_GEAR_STORAGE_KEYS)) window.localStorage.removeItem(key);
      for (const key of Object.values(LEGACY_V3_GEAR_STORAGE_KEYS)) window.localStorage.removeItem(key);
      for (const key of Object.values(LEGACY_V2_GEAR_STORAGE_KEYS)) window.localStorage.removeItem(key);
      for (const key of Object.values(LEGACY_GEAR_STORAGE_KEYS)) window.localStorage.removeItem(key);
      window.localStorage.removeItem(LEGACY_GEAR_STORAGE_KEY);
    } catch {
      // Storage can be unavailable (private mode / quota); the UI stays usable in memory.
    }
  }, [gearBoards]);

  useEffect(() => {
    setSelectedHeroId(null);
    setSelectedGearId(null);
    setQuery('');
    setHeroAttribute('all');
    setHeroElement('all');
    setHeroPosition('all');
    setHeroStars('all');
    setGearFilter('all');
    setPosterOpen(false);
    setPosterPreview(null);
    setPosterError(null);
    setPosterDownloadError(null);
  }, [mode, heroBanner]);

  const assignments: Assignments = isHeroes ? heroBoards[heroBanner] : gearAssignments;
  const setAssignments = (updater: SetStateAction<Assignments>) => {
    if (isHeroes) {
      setHeroBoards((prev) => ({
        ...prev,
        [heroBanner]:
          typeof updater === 'function'
            ? (updater as (current: Assignments) => Assignments)(prev[heroBanner])
            : updater,
      }));
    } else {
      setGearBoards((prev) => ({
        ...prev,
        [gearStar]:
          typeof updater === 'function'
            ? (updater as (current: Assignments) => Assignments)(prev[gearStar])
            : updater,
      }));
    }
  };
  const selectedId = isHeroes ? selectedHeroId : selectedGearId;
  const setSelectedId = isHeroes ? setSelectedHeroId : setSelectedGearId;

  const placedIds = useMemo(() => {
    const set = new Set<string>();
    for (const tier of activeTierKeys) for (const id of assignments[tier] ?? []) set.add(id);
    return set;
  }, [assignments, activeTierKeys]);

  const heroMatchesFilters = (hero: Hero) => {
    if (heroAttribute !== 'all' && hero.attribute !== heroAttribute) return false;
    if (heroElement !== 'all' && hero.element !== heroElement) return false;
    if (heroPosition !== 'all' && hero.position !== heroPosition) return false;
    if (heroStars !== 'all' && hero.initialStars !== heroStars) return false;
    if (query.trim() && !heroMatchesQuery(hero, query)) return false;
    return true;
  };

  const unrankedHeroes = useMemo(
    () =>
      heroesOrdered.filter((hero) => {
        if (placedIds.has(hero.id)) return false;
        return heroMatchesFilters(hero);
      }),
    [placedIds, query, heroAttribute, heroElement, heroPosition, heroStars],
  );

  const unrankedGear = useMemo(
    () =>
      equipmentOrdered.filter((item) => {
        if (placedIds.has(item.id)) return false;
        if (gearFilter !== 'all' && item.category !== gearFilter) return false;
        if (query.trim() && !equipmentMatchesQuery(item, query)) return false;
        return true;
      }),
    [placedIds, query, gearFilter],
  );

  const selectedHero = selectedHeroId ? heroesById.get(selectedHeroId) : undefined;
  const selectedGear = selectedGearId ? gearById.get(selectedGearId) : undefined;
  const selectedItem: { id: string; name: string } | undefined =
    mode === 'heroes'
      ? selectedHero
        ? { id: selectedHero.id, name: selectedHero.name }
        : undefined
      : selectedGear
        ? { id: selectedGear.id, name: equipmentDisplayName(selectedGear, lang) }
        : undefined;

  const tierStyleFor = (tier: BoardTierKey) =>
    isPveBoard ? PVE_TIER_STYLE[tier as PveTierKey] : TIER_STYLE[tier as TierKey];
  const tierLabelFor = (tier: BoardTierKey) =>
    isPveBoard ? t.tierList[PVE_TIER_LABEL_KEY[tier as PveTierKey]] : tier;

  const placeItem = (id: string, tier: BoardTierKey) => {
    const valid = mode === 'heroes' ? heroesById.has(id) : gearById.has(id);
    if (!valid) return;
    setAssignments((prev) => {
      if ((prev[tier] ?? []).includes(id)) return prev;
      const next: Assignments = {};
      for (const key of activeTierKeys) {
        const list = (prev[key] ?? []).filter((itemId) => itemId !== id);
        if (list.length > 0) next[key] = list;
      }
      next[tier] = [...(next[tier] ?? []), id];
      return next;
    });
    setSelectedId(null);
  };

  const removeItem = (id: string) => {
    setAssignments((prev) => {
      let changed = false;
      const next: Assignments = {};
      for (const key of activeTierKeys) {
        const list = (prev[key] ?? []).filter((itemId) => itemId !== id);
        if (list.length !== (prev[key] ?? []).length) changed = true;
        if (list.length > 0) next[key] = list;
      }
      return changed ? next : prev;
    });
  };

  const handleTierClick = (tier: BoardTierKey) => {
    if (selectedId) placeItem(selectedId, tier);
  };

  const toggleSelection = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const removeRankedItem = (id: string) => {
    removeItem(id);
    setSelectedId((prev) => (prev === id ? null : prev));
  };

  const handleUnrankedPoolClick = () => {
    if (!selectedId || !placedIds.has(selectedId)) return;
    removeRankedItem(selectedId);
  };

  const updateDragOverTarget = (target: DropTarget | null) => {
    if (dragOverTargetRef.current === target) return;
    dragOverTargetRef.current = target;
    setDragOverTarget(target);
  };

  const clearDragState = () => {
    dragItemRef.current = null;
    setDraggingId(null);
    updateDragOverTarget(null);
  };

  const holdTileClick = () => {
    suppressTileClickRef.current = true;
    if (suppressTileClickResetRef.current !== null) {
      window.clearTimeout(suppressTileClickResetRef.current);
      suppressTileClickResetRef.current = null;
    }
  };

  const releaseTileClickSoon = () => {
    if (suppressTileClickResetRef.current !== null) {
      window.clearTimeout(suppressTileClickResetRef.current);
    }
    suppressTileClickResetRef.current = window.setTimeout(() => {
      suppressTileClickRef.current = false;
      suppressTileClickResetRef.current = null;
    }, 0);
  };

  const runTileClick = (action: () => void) => {
    if (suppressTileClickRef.current) {
      suppressTileClickRef.current = false;
      if (suppressTileClickResetRef.current !== null) {
        window.clearTimeout(suppressTileClickResetRef.current);
        suppressTileClickResetRef.current = null;
      }
      return;
    }
    action();
  };

  const dropItem = (id: string, target: DropTarget) => {
    const valid = mode === 'heroes' ? heroesById.has(id) : gearById.has(id);
    if (!valid) return;
    if (target === 'unranked') {
      removeItem(id);
      setSelectedId(null);
    } else {
      placeItem(id, target);
    }
  };

  const handleTileDragStart = (event: DragEvent<HTMLButtonElement>, id: string) => {
    const valid = mode === 'heroes' ? heroesById.has(id) : gearById.has(id);
    if (!valid) return;
    holdTileClick();
    dragItemRef.current = id;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
    setDraggingId(id);
    setSelectedId(null);
    updateDragOverTarget(null);
  };

  const handleTileDragEnd = () => {
    clearDragState();
    releaseTileClickSoon();
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>, target: DropTarget) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    updateDragOverTarget(target);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>, target: DropTarget) => {
    const related = event.relatedTarget;
    if (related instanceof Node && event.currentTarget.contains(related)) return;
    if (dragOverTargetRef.current === target) updateDragOverTarget(null);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>, target: DropTarget) => {
    event.preventDefault();
    event.stopPropagation();
    const transferred = event.dataTransfer.getData('text/plain');
    const id = transferred || dragItemRef.current || '';
    clearDragState();
    setSelectedId(null);
    if (id) dropItem(id, target);
    releaseTileClickSoon();
  };

  const isDropTarget = (value: string | null): value is DropTarget =>
    value !== null &&
    (value === 'unranked' || (activeTierKeys as readonly string[]).includes(value));

  const findDropTargetAt = (x: number, y: number): DropTarget | null => {
    if (typeof document === 'undefined') return null;
    const elements = document.elementsFromPoint(x, y);
    for (const element of elements) {
      const zone = element.closest('[data-drop-tier]');
      if (!zone) continue;
      const raw = zone.getAttribute('data-drop-tier');
      if (isDropTarget(raw)) return raw;
    }
    return null;
  };

  const cleanupTouchDrag = () => {
    const state = touchDragRef.current;
    const detach = touchCleanupRef.current;
    touchCleanupRef.current = null;
    touchDragRef.current = null;
    if (detach) detach();
    if (!state) return;
    if (state.timerId !== null) window.clearTimeout(state.timerId);
    if (state.ghost) {
      state.ghost.remove();
      state.ghost = null;
    }
    if (state.active) {
      setDraggingId((prev) => (prev === state.itemId ? null : prev));
      updateDragOverTarget(null);
    }
  };

  const beginTouchPress = (event: ReactTouchEvent<HTMLButtonElement>, itemId: string) => {
    if (event.touches.length !== 1) return;
    const valid = mode === 'heroes' ? heroesById.has(itemId) : gearById.has(itemId);
    if (!valid) return;
    cleanupTouchDrag();
    const touch = event.touches[0];
    const sourceEl = event.currentTarget;
    const state: TouchDragState = {
      itemId,
      startX: touch.clientX,
      startY: touch.clientY,
      lastX: touch.clientX,
      lastY: touch.clientY,
      timerId: null,
      active: false,
      ghost: null,
      ghostWidth: 0,
      ghostHeight: 0,
      target: null,
    };
    touchDragRef.current = state;

    const positionGhost = (x: number, y: number) => {
      if (!state.ghost) return;
      state.ghost.style.transform = `translate3d(${x - state.ghostWidth / 2}px, ${y - state.ghostHeight / 2}px, 0) scale(1.04)`;
    };

    const onActiveTouchMove = (moveEvent: TouchEvent) => {
      if (touchDragRef.current !== state || !state.active) return;
      moveEvent.preventDefault();
      const activeTouch = moveEvent.touches[0];
      if (!activeTouch) return;
      state.lastX = activeTouch.clientX;
      state.lastY = activeTouch.clientY;
      positionGhost(activeTouch.clientX, activeTouch.clientY);
      const nextTarget = findDropTargetAt(activeTouch.clientX, activeTouch.clientY);
      if (nextTarget !== state.target) {
        state.target = nextTarget;
        updateDragOverTarget(nextTarget);
      }
    };

    const onPassiveTouchMove = (moveEvent: TouchEvent) => {
      if (touchDragRef.current !== state || state.active) return;
      const activeTouch = moveEvent.touches[0];
      if (!activeTouch) return;
      state.lastX = activeTouch.clientX;
      state.lastY = activeTouch.clientY;
      const dx = activeTouch.clientX - state.startX;
      const dy = activeTouch.clientY - state.startY;
      if (Math.hypot(dx, dy) > 10) cleanupTouchDrag();
    };

    const finishTouch = (endEvent: TouchEvent, cancelled: boolean) => {
      if (touchDragRef.current !== state) return;
      if (!state.active) {
        cleanupTouchDrag();
        return;
      }
      endEvent.preventDefault();
      const endTouch = endEvent.changedTouches[0];
      const finalTarget = cancelled
        ? null
        : endTouch
          ? findDropTargetAt(endTouch.clientX, endTouch.clientY)
          : state.target;
      const draggedId = state.itemId;
      cleanupTouchDrag();
      releaseTileClickSoon();
      if (finalTarget) dropItem(draggedId, finalTarget);
    };

    const onTouchEnd = (endEvent: TouchEvent) => finishTouch(endEvent, false);
    const onTouchCancel = (cancelEvent: TouchEvent) => finishTouch(cancelEvent, true);

    const activateTouchDrag = () => {
      if (touchDragRef.current !== state || state.active) return;
      state.timerId = null;
      state.active = true;
      holdTileClick();
      setSelectedId(null);
      setDraggingId(itemId);
      const rect = sourceEl.getBoundingClientRect();
      const ghost = sourceEl.cloneNode(true) as HTMLElement;
      ghost.removeAttribute('draggable');
      ghost.removeAttribute('aria-pressed');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('tabindex', '-1');
      ghost.setAttribute('data-testid', 'tierlist-touch-ghost');
      ghost.setAttribute('data-dragging-item', itemId);
      ghost.classList.remove('scale-95', 'opacity-45', 'cursor-grab', 'active:cursor-grabbing');
      ghost.style.position = 'fixed';
      ghost.style.left = '0';
      ghost.style.top = '0';
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      ghost.style.margin = '0';
      ghost.style.pointerEvents = 'none';
      ghost.style.zIndex = '9999';
      ghost.style.opacity = '0.86';
      ghost.style.transition = 'none';
      ghost.style.willChange = 'transform';
      ghost.style.filter = 'drop-shadow(0 12px 20px rgba(21,13,7,0.28))';
      document.body.appendChild(ghost);
      state.ghost = ghost;
      state.ghostWidth = rect.width;
      state.ghostHeight = rect.height;
      positionGhost(state.lastX, state.lastY);
      const hovered = findDropTargetAt(state.lastX, state.lastY);
      state.target = hovered;
      updateDragOverTarget(hovered);
      document.removeEventListener('touchmove', onPassiveTouchMove);
      document.addEventListener('touchmove', onActiveTouchMove, { passive: false });
    };

    touchCleanupRef.current = () => {
      if (state.timerId !== null) {
        window.clearTimeout(state.timerId);
        state.timerId = null;
      }
      document.removeEventListener('touchmove', onPassiveTouchMove);
      document.removeEventListener('touchmove', onActiveTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('touchcancel', onTouchCancel);
    };

    document.addEventListener('touchmove', onPassiveTouchMove, { passive: true });
    document.addEventListener('touchend', onTouchEnd, { passive: false });
    document.addEventListener('touchcancel', onTouchCancel, { passive: false });
    state.timerId = window.setTimeout(activateTouchDrag, 250);
  };

  useEffect(() => {
    return () => {
      cleanupTouchDrag();
      if (suppressTileClickResetRef.current !== null) {
        window.clearTimeout(suppressTileClickResetRef.current);
        suppressTileClickResetRef.current = null;
      }
    };
  }, []);

  const resetBoard = () => {
    if (isHeroes) {
      setAssignments(
        heroBanner === 'pvp'
          ? defaultHeroPvpAssignments()
          : heroBanner === 'eternal-dream'
            ? defaultEternalDreamAssignments()
            : defaultIllusoryTowerAssignments(),
      );
    } else {
      setAssignments(defaultGearAssignments(gearStar));
    }
    setSelectedId(null);
    setPosterError(null);
  };

  const boardTitle = isHeroes
    ? `${t.tierList.heroTitle} · ${
        heroBanner === 'eternal-dream'
          ? t.tierList.bannerEternalDream
          : heroBanner === 'illusory-tower'
            ? t.tierList.bannerIllusoryTower
            : t.tierList.bannerPvp
      }`
    : `${t.tierList.gearTitle} · ${gearStar}★`;

  const boardUpdatedAtIso = isHeroes
    ? heroBanner === 'eternal-dream'
      ? TIER_DEFAULTS_UPDATED_AT.heroEternalDream
      : heroBanner === 'illusory-tower'
        ? TIER_DEFAULTS_UPDATED_AT.heroIllusoryTower
        : TIER_DEFAULTS_UPDATED_AT.heroPvp
    : TIER_DEFAULTS_UPDATED_AT.gear;
  const boardUpdatedAtLabel = interpolate(t.tierList.updatedAt, {
    date: formatTierUpdatedDate(boardUpdatedAtIso, lang),
  });

  const buildPosterTiers = (): TierListPosterTier[] =>
    activeTierKeys.map((tier) => {
      const style = tierStyleFor(tier);
      const items: TierListPosterTier['items'] = [];
      for (const id of assignments[tier] ?? []) {
        if (isHeroes) {
          const hero = heroesById.get(id);
          if (hero) {
            items.push({
              id,
              name: hero.name,
              image: hero.image,
              initialStars: hero.initialStars ?? null,
            });
          }
        } else {
          const item = gearById.get(id);
          if (item) {
            items.push({
              id,
              name: equipmentDisplayName(item, lang),
              image: item.image,
              category: item.category,
              displayStars: item.category === 'unique' ? Number(gearStar) : 5,
            });
          }
        }
      }
      return {
        key: tier,
        label: tierLabelFor(tier),
        fill: style.fill,
        text: style.text,
        items,
      };
    });

  const handleOpenPosterPreview = async () => {
    if (posterBusy || posterOpen) return;
    setPosterBusy(true);
    setPosterError(null);
    setPosterDownloadError(null);
    try {
      const filename = isHeroes
        ? `hero-tier-list-${heroBanner}.png`
        : `gear-tier-list-${gearStar}star.png`;
      const rendered = await renderTierListPosterPng({
        variant: isHeroes ? 'hero' : 'gear',
        title: boardTitle,
        filename,
        tiers: buildPosterTiers(),
        emptyText: t.tierList.emptyUnranked,
      });
      if (!mountedRef.current) return;
      const url = URL.createObjectURL(rendered.blob);
      setPosterPreview({
        url,
        blob: rendered.blob,
        filename: rendered.filename,
        width: rendered.width,
        height: rendered.height,
      });
      setPosterOpen(true);
    } catch {
      if (mountedRef.current) setPosterError(t.tierList.saveImageError);
    } finally {
      if (mountedRef.current) setPosterBusy(false);
    }
  };

  const handleDownloadPoster = () => {
    if (!posterPreview) return;
    setPosterDownloadError(null);
    try {
      downloadTierListPosterBlob(posterPreview.blob, posterPreview.filename);
    } catch {
      setPosterDownloadError(t.tierList.saveImageError);
    }
  };

  const changeGearStar = (next: GearStarLevel) => {
    setGearStar(next);
    setSelectedGearId(null);
    setPosterOpen(false);
    setPosterPreview(null);
    setPosterError(null);
    setPosterDownloadError(null);
  };

  const resetFilters = () => {
    setQuery('');
    if (isHeroes) {
      setHeroAttribute('all');
      setHeroElement('all');
      setHeroPosition('all');
      setHeroStars('all');
    } else {
      setGearFilter('all');
    }
  };

  const unrankedCount = isHeroes ? unrankedHeroes.length : unrankedGear.length;
  const totalItems = isHeroes ? heroesOrdered.length : equipmentItems.length;
  const hasUnrankedLeft = placedIds.size < totalItems;
  const emptyUnrankedText = hasUnrankedLeft
    ? isHeroes
      ? t.heroes.empty
      : t.equipment.empty
    : t.tierList.emptyUnranked;

  const posterModal =
    posterOpen && posterPreview
      ? createPortal(
          <div
            data-testid="tierlist-poster-modal"
            className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-[#0a1216]/80 p-3 backdrop-blur-sm sm:items-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={t.tierList.previewLabel}
            onClick={(event) => {
              if (event.target === event.currentTarget) closePosterPreview();
            }}
          >
            <div
              data-testid="tierlist-poster-dialog"
              className="my-auto flex w-full max-w-[820px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#142026] text-[#F3EFE6] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#101A21] px-4 py-3">
                <span className="truncate text-[12px] font-bold uppercase tracking-[0.08em] text-white/80">
                  {t.tierList.previewLabel}
                </span>
                <button
                  type="button"
                  data-testid="tierlist-poster-close"
                  aria-label={t.tierList.previewClose}
                  title={t.tierList.previewClose}
                  onClick={closePosterPreview}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70D2E0]"
                >
                  <IconX size={17} />
                </button>
              </div>
              <div
                data-testid="tierlist-poster-preview"
                className="flex max-h-[calc(100dvh_-_210px)] min-h-[160px] items-start justify-center overflow-auto bg-[#0B1319] p-2.5 sm:p-4"
              >
                <img
                  data-testid="tierlist-poster-preview-image"
                  src={posterPreview.url}
                  alt={t.tierList.previewImageAlt}
                  width={posterPreview.width}
                  height={posterPreview.height}
                  loading="eager"
                  decoding="async"
                  className="block h-auto max-w-full rounded-lg border border-white/10 bg-[#142026] shadow-[0_18px_45px_-22px_rgba(0,0,0,0.85)]"
                />
              </div>
              <div className="border-t border-white/10 bg-[#101A21] px-4 py-3">
                <button
                  type="button"
                  data-testid="tierlist-download-png"
                  onClick={handleDownloadPoster}
                  className="btn btn-amber w-full py-2.5 text-[13px]"
                >
                  <IconDownload size={15} />
                  {t.tierList.downloadPng}
                </button>
                {posterDownloadError && (
                  <p
                    role="alert"
                    data-testid="tierlist-download-error"
                    className="mt-2 text-center text-[11.5px] font-semibold text-[#FFD2C2]"
                  >
                    {posterDownloadError}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="space-y-3">
      <header className="space-y-1" data-testid="tierlist-header">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="text-[25px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]">
            {isHeroes ? t.tierList.heroTitle : t.tierList.gearTitle}
          </h1>
          <span
            data-testid="tierlist-updated-at"
            className="inline-flex items-center whitespace-nowrap rounded-full border border-[#E5DCC9] bg-[#F3ECE0] px-2 py-0.5 text-[10.5px] font-semibold leading-none text-[#786B5C] dark:border-[#2A394A] dark:bg-[#1E2B38] dark:text-[#9AAAB8] sm:px-2.5 sm:text-[11px]"
          >
            {boardUpdatedAtLabel}
          </span>
        </div>
        <p className="text-xs text-credit italic" data-testid="tierlist-disclaimer">
          {t.tierList.disclaimer}
        </p>
      </header>

      {isHeroes ? (
        <HeroBannerTabs value={heroBanner} onChange={setHeroBanner} />
      ) : (
        <div
          role="group"
          aria-label={t.tierList.starSwitcherLabel}
          data-testid="gear-star-switcher"
          className="grid w-full grid-cols-3 gap-1 rounded-xl border border-borderwarm bg-cream/60 p-1"
        >
          {GEAR_STAR_LEVELS.map((star) => {
            const active = gearStar === star;
            return (
              <button
                key={star}
                type="button"
                data-testid={`gear-star-${star}`}
                data-star={star}
                aria-pressed={active}
                onClick={() => changeGearStar(star)}
                className={cx(
                  'flex h-9 items-center justify-center rounded-lg px-2 text-[12px] font-extrabold leading-none transition-colors sm:text-[13px]',
                  active
                    ? 'bg-amber text-[#2b1a0e] shadow-[0_2px_8px_-4px_rgba(58,38,22,0.55)]'
                    : 'text-inksoft hover:bg-soft/80 hover:text-ink',
                )}
              >
                {star}★
              </button>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <div
          data-testid="tier-quick-picker"
          className="flex flex-wrap items-center gap-2 rounded-lg border border-teal/40 bg-tealwash/50 px-3 py-2"
        >
          <span className="text-[12px] font-bold text-ink">
            {interpolate(t.tierList.quickPickLabel, { name: selectedItem.name })}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {activeTierKeys.map((tier) => {
              const style = tierStyleFor(tier);
              return (
                <button
                  key={tier}
                  type="button"
                  data-testid={`quick-tier-${tier}`}
                  data-quick-tier={tier}
                  onClick={() => placeItem(selectedItem.id, tier)}
                  style={{ backgroundColor: style.fill, color: style.text }}
                  className="rounded-md border border-black/10 px-2.5 py-1 text-[11.5px] font-extrabold leading-none shadow-sm transition hover:brightness-105"
                >
                  {tierLabelFor(tier)}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-paper hover:text-ink"
            aria-label={t.common.clear}
            title={t.common.clear}
          >
            <IconX size={13} />
          </button>
        </div>
      )}

      <div className="space-y-2.5" data-testid="tier-rows" data-tierlist-mode={mode}>
        {activeTierKeys.map((tier) => {
          const ids = assignments[tier] ?? [];
          const heroesInRow = isHeroes
            ? ids
                .map((id) => heroesById.get(id))
                .filter((hero): hero is Hero => Boolean(hero))
            : [];
          const style = tierStyleFor(tier);
          const label = tierLabelFor(tier);
          return (
            <div
              key={tier}
              data-tier={tier}
              data-drop-tier={tier}
              className={cx(
                'flex items-stretch overflow-hidden rounded-lg border transition-colors',
                dragOverTarget === tier ? style.drop : style.zone,
                selectedId && cx('cursor-pointer', style.pick),
              )}
              onClick={() => handleTierClick(tier)}
              onDragEnter={(event) => handleDragOver(event, tier)}
              onDragOver={(event) => handleDragOver(event, tier)}
              onDragLeave={(event) => handleDragLeave(event, tier)}
              onDrop={(event) => handleDrop(event, tier)}
            >
              <div
                data-testid="tier-row-label"
                data-tier-label={tier}
                style={{ backgroundColor: style.fill, color: style.text }}
                className={cx(
                  'flex shrink-0 items-center justify-center text-center',
                  isPveBoard
                    ? 'w-[94px] px-2 text-xs font-black leading-tight sm:w-[116px] sm:text-sm'
                    : 'w-[72px] px-1 sm:w-[80px]',
                )}
              >
                <span
                  className={
                    isPveBoard
                      ? 'block max-w-full leading-tight'
                      : 'whitespace-nowrap text-[14px] font-black leading-none sm:text-[16px]'
                  }
                >
                  {label}
                </span>
              </div>
              <div
                className={cx(
                  'flex flex-1 flex-wrap items-start gap-2 px-2.5 py-3',
                  ids.length === 0 && 'min-h-[64px]',
                )}
              >
                {ids.length === 0 ? (
                  <div className="flex min-h-[64px] w-full items-center justify-center rounded-md border border-dashed border-borderwarm/80 px-3 text-[12px] text-muted">
                    {t.tierList.emptyTier}
                  </div>
                ) : isHeroes ? (
                  heroesInRow.map((hero) => (
                    <HeroTile
                      key={hero.id}
                      hero={hero}
                      t={t}
                      removable
                      selected={selectedHeroId === hero.id}
                      dragging={draggingId === hero.id}
                      onSelect={() => runTileClick(() => toggleSelection(hero.id))}
                      onRemove={() => runTileClick(() => removeRankedItem(hero.id))}
                      onDragStart={(event) => handleTileDragStart(event, hero.id)}
                      onDragEnd={handleTileDragEnd}
                      onTouchStart={(event) => beginTouchPress(event, hero.id)}
                    />
                  ))
                ) : (
                  ids
                    .map((id) => gearById.get(id))
                    .filter((item): item is EquipmentItem => Boolean(item))
                    .map((item) => (
                      <GearTile
                        key={item.id}
                        item={item}
                        displayStars={item.category === 'unique' ? Number(gearStar) : 5}
                        t={t}
                        lang={lang}
                        removable
                        selected={selectedGearId === item.id}
                        dragging={draggingId === item.id}
                        onSelect={() => runTileClick(() => toggleSelection(item.id))}
                        onRemove={() => runTileClick(() => removeRankedItem(item.id))}
                        onDragStart={(event) => handleTileDragStart(event, item.id)}
                        onDragEnd={handleTileDragEnd}
                        onTouchStart={(event) => beginTouchPress(event, item.id)}
                      />
                    ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5" data-testid="tierlist-action-bar">
        <div
          className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-end"
          data-testid="tierlist-action-toolbar"
        >
          <button
            type="button"
            onClick={() => {
              void handleOpenPosterPreview();
            }}
            disabled={posterBusy}
            data-testid="tierlist-save-image"
            className="btn btn-amber h-9 px-3 text-[12.5px]"
          >
            {`↓ ${posterBusy ? t.tierList.savingImage : t.tierList.saveImage}`}
          </button>
          <button
            type="button"
            onClick={resetBoard}
            data-testid="tierlist-reset"
            className="btn h-9 px-3 text-[12.5px]"
          >
            {`↺ ${t.tierList.reset}`}
          </button>
        </div>
        {posterError && (
          <p
            role="alert"
            data-testid="tierlist-save-error"
            className="text-[11.5px] font-semibold text-danger sm:text-right"
          >
            {posterError}
          </p>
        )}
      </div>

      <section className="space-y-3" data-testid="tierlist-unranked-section">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink">{t.tierList.unrankedTitle}</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {interpolate(isHeroes ? t.tierList.unrankedSub : t.tierList.unrankedGearSub, {
              count: unrankedCount,
            })}
          </p>
        </div>

        <div className="rounded-xl border border-borderwarm/70 bg-cream/35 p-2.5">
          {isHeroes ? (
            <HeroFilterBar
              query={query}
              onQueryChange={setQuery}
              attribute={heroAttribute}
              onAttributeChange={setHeroAttribute}
              element={heroElement}
              onElementChange={setHeroElement}
              position={heroPosition}
              onPositionChange={setHeroPosition}
              stars={heroStars}
              onStarsChange={setHeroStars}
              onReset={resetFilters}
              searchPlaceholder={t.tierList.searchPlaceholder}
              testId="tierlist-hero-filter-bar"
            />
          ) : (
            <GearFilterBar
              query={query}
              onQueryChange={setQuery}
              category={gearFilter}
              onCategoryChange={setGearFilter}
              onReset={resetFilters}
              testId="tierlist-gear-filter-bar"
            />
          )}
        </div>

        <div
          className={cx(
            'panel transition',
            unrankedCount === 0
              ? 'px-4 py-8 text-center text-[13px] text-muted'
              : 'flex flex-wrap gap-2.5 p-3',
            dragOverTarget === 'unranked' && 'ring-2 ring-inset ring-amber bg-amber/10',
            selectedId && placedIds.has(selectedId) && 'cursor-pointer',
          )}
          data-testid="tierlist-unranked"
          data-drop-tier="unranked"
          onClick={handleUnrankedPoolClick}
          onDragEnter={(event) => handleDragOver(event, 'unranked')}
          onDragOver={(event) => handleDragOver(event, 'unranked')}
          onDragLeave={(event) => handleDragLeave(event, 'unranked')}
          onDrop={(event) => handleDrop(event, 'unranked')}
        >
          {unrankedCount === 0
            ? emptyUnrankedText
            : isHeroes
              ? unrankedHeroes.map((hero) => (
                  <HeroTile
                    key={hero.id}
                    hero={hero}
                    t={t}
                    selected={selectedHeroId === hero.id}
                    dragging={draggingId === hero.id}
                    onSelect={() => runTileClick(() => toggleSelection(hero.id))}
                    onDragStart={(event) => handleTileDragStart(event, hero.id)}
                    onDragEnd={handleTileDragEnd}
                    onTouchStart={(event) => beginTouchPress(event, hero.id)}
                  />
                ))
              : unrankedGear.map((item) => (
                  <GearTile
                    key={item.id}
                    item={item}
                    displayStars={item.category === 'unique' ? Number(gearStar) : 5}
                    t={t}
                    lang={lang}
                    selected={selectedGearId === item.id}
                    dragging={draggingId === item.id}
                    onSelect={() => runTileClick(() => toggleSelection(item.id))}
                    onDragStart={(event) => handleTileDragStart(event, item.id)}
                    onDragEnd={handleTileDragEnd}
                    onTouchStart={(event) => beginTouchPress(event, item.id)}
                  />
                ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
          <Pill className="border-teal/40 bg-tealwash/60 text-tealdeep">{t.tierList.saved}</Pill>
          <span>{t.tierList.dragHint}</span>
        </div>
      </section>
      {posterModal}
    </div>
  );
}
