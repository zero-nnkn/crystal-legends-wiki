import type { Hero } from './types';

/**
 * Base-star rarity border for hero portraits, matching the official in-game
 * Destiny Soul Box palette (Light + Dark Slate aware, crisp 2px border with
 * subtle inner/outer depth) plus exact canvas strokes for PNG posters.
 *
 * IMPORTANT: the 1★ tier is Sky/Azure BLUE (never green).
 */
export type BaseStarRarity = 1 | 2 | 3;
export type BaseStarTone = 'gold' | 'purple' | 'blue';

/**
 * The 328x526 hero portrait JPGs have a baked-in photo-card frame along their
 * top and right edges (12px). Scaling a cover-fitted portrait to 1.08 crops
 * ~12px horizontally and ~19.5px vertically from every edge around the center,
 * removing that baked border so the art sits flush inside the crisp 2px rarity
 * border with no gap, no off-center shift and no double-border bleed.
 */
export const HERO_PORTRAIT_CROP_SCALE = 1.08;
export const HERO_PORTRAIT_CROP_CLASS = 'scale-[1.08] object-cover object-center';

export interface HeroRarityBorderSpec {
  stars: BaseStarRarity;
  tone: BaseStarTone;
  label: string;
  /** Light palette border color. */
  lightHex: string;
  /** Dark Slate palette border color. */
  darkHex: string;
  /** Exact stroke color drawn by canvas posters on the dark slate canvas. */
  canvasHex: string;
  /** Tailwind utilities: 2px Light/Dark border + subtle inner/outer depth. */
  className: string;
}

export const HERO_RARITY_BORDER_SPECS: Record<BaseStarRarity, HeroRarityBorderSpec> = {
  3: {
    stars: 3,
    tone: 'gold',
    label: 'Gold',
    lightHex: '#D98A14',
    darkHex: '#F0B429',
    canvasHex: '#E8A828',
    className:
      'border-2 border-[#D98A14] dark:border-[#F0B429] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22),0_0_0_1px_rgba(217,138,20,0.30),0_8px_18px_-12px_rgba(217,138,20,0.45)] dark:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.32),0_0_0_1px_rgba(240,180,41,0.28),0_8px_18px_-12px_rgba(240,180,41,0.42)]',
  },
  2: {
    stars: 2,
    tone: 'purple',
    label: 'Purple',
    lightHex: '#9333EA',
    darkHex: '#B66BFF',
    canvasHex: '#A855F7',
    className:
      'border-2 border-[#9333EA] dark:border-[#B66BFF] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22),0_0_0_1px_rgba(147,51,234,0.30),0_8px_18px_-12px_rgba(147,51,234,0.45)] dark:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.32),0_0_0_1px_rgba(182,107,255,0.28),0_8px_18px_-12px_rgba(182,107,255,0.42)]',
  },
  1: {
    stars: 1,
    tone: 'blue',
    label: 'Blue',
    lightHex: '#0284C7',
    darkHex: '#38BDF8',
    canvasHex: '#38BDF8',
    className:
      'border-2 border-[#0284C7] dark:border-[#38BDF8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22),0_0_0_1px_rgba(2,132,199,0.30),0_8px_18px_-12px_rgba(2,132,199,0.45)] dark:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.32),0_0_0_1px_rgba(56,189,248,0.28),0_8px_18px_-12px_rgba(56,189,248,0.42)]',
  },
};

/** Tailwind classes keyed by base star tier (for direct lookup in TSX). */
export const HERO_RARITY_BORDER_CLASS: Record<BaseStarRarity, string> = {
  3: HERO_RARITY_BORDER_SPECS[3].className,
  2: HERO_RARITY_BORDER_SPECS[2].className,
  1: HERO_RARITY_BORDER_SPECS[1].className,
};

/** Exact canvas stroke colors keyed by base star tier (for PNG export). */
export const HERO_RARITY_CANVAS_STROKE: Record<BaseStarRarity, string> = {
  3: HERO_RARITY_BORDER_SPECS[3].canvasHex,
  2: HERO_RARITY_BORDER_SPECS[2].canvasHex,
  1: HERO_RARITY_BORDER_SPECS[1].canvasHex,
};

/**
 * Clean neutral 2px border used where a hero's base stars are unknown
 * (e.g. unreleased Forecast heroes without a heroes.json record).
 */
export const HERO_RARITY_NEUTRAL_CLASS =
  'border-2 border-[#C9B78F] dark:border-[#3B4F64] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35),0_4px_12px_-8px_rgba(58,38,22,0.25)] dark:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.28),0_4px_12px_-8px_rgba(0,0,0,0.45)]';

/** Neutral canvas stroke fallback for unknown stars. */
export const HERO_RARITY_NEUTRAL_CANVAS_STROKE = '#B9A27B';

export type HeroRarityBorderInput = number | null | undefined;

export function normalizeBaseStars(value: HeroRarityBorderInput): BaseStarRarity | null {
  if (value === 1 || value === 2 || value === 3) return value;
  return null;
}

export function getHeroBaseStars(
  hero?: Pick<Hero, 'initialStars'> | null,
): BaseStarRarity | null {
  return normalizeBaseStars(hero?.initialStars);
}

export function heroRarityBorderSpec(
  input: HeroRarityBorderInput,
): HeroRarityBorderSpec | null {
  const stars = normalizeBaseStars(input);
  return stars ? HERO_RARITY_BORDER_SPECS[stars] : null;
}

/**
 * Tailwind border + depth classes for a hero avatar. Returns the neutral
 * 2px frame when base stars are unknown.
 */
export function heroRarityBorderClass(input: HeroRarityBorderInput): string {
  const stars = normalizeBaseStars(input);
  return stars ? HERO_RARITY_BORDER_CLASS[stars] : HERO_RARITY_NEUTRAL_CLASS;
}

/** Exact canvas stroke for poster export, or null when base stars are unknown. */
export function heroRarityCanvasStroke(input: HeroRarityBorderInput): string | null {
  const stars = normalizeBaseStars(input);
  return stars ? HERO_RARITY_CANVAS_STROKE[stars] : null;
}

/** Tone key (`gold`/`purple`/`blue`/`neutral`) for data attributes and tests. */
export function heroRarityTone(input: HeroRarityBorderInput): BaseStarTone | 'neutral' {
  const stars = normalizeBaseStars(input);
  return stars ? HERO_RARITY_BORDER_SPECS[stars].tone : 'neutral';
}

/** Stable DOM data attributes for rarity border verification. */
export function heroRarityDataAttrs(input: HeroRarityBorderInput): {
  'data-rarity-border': string;
  'data-rarity-tone': string;
} {
  const stars = normalizeBaseStars(input);
  return {
    'data-rarity-border': stars ? String(stars) : 'neutral',
    'data-rarity-tone': heroRarityTone(input),
  };
}
