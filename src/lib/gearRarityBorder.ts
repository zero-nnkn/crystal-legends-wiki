import type { EquipmentCategory } from './types';

/**
 * Verified in-game Gear rarity borders from the Global Unique/Common Gear label palette:
 * - Unique Gear: crisp 2px Orange frame (#DF6714 Light, #EE7621 Dark).
 * - Common Gear: crisp 2px Warm Gold frame (#B6913B Light, #CCA954 Dark).
 * Canvas posters are always drawn on the Dark Slate backdrop, so the export
 * strokes use the exact in-game label palette (#EE7621 / #CCA954).
 */
export interface GearRarityBorderSpec {
  category: EquipmentCategory;
  tone: 'unique' | 'common';
  label: string;
  lightHex: string;
  darkHex: string;
  canvasHex: string;
  className: string;
}

export const GEAR_RARITY_BORDER_SPECS: Record<EquipmentCategory, GearRarityBorderSpec> = {
  unique: {
    category: 'unique',
    tone: 'unique',
    label: 'Unique Gear',
    lightHex: '#DF6714',
    darkHex: '#EE7621',
    canvasHex: '#EE7621',
    className:
      'border-2 border-[#DF6714] dark:border-[#EE7621] shadow-[0_6px_14px_-10px_rgba(223,103,20,0.55)] dark:shadow-[0_6px_14px_-10px_rgba(238,118,33,0.50)]',
  },
  common: {
    category: 'common',
    tone: 'common',
    label: 'Common Gear',
    lightHex: '#B6913B',
    darkHex: '#CCA954',
    canvasHex: '#CCA954',
    className:
      'border-2 border-[#B6913B] dark:border-[#CCA954] shadow-[0_6px_14px_-10px_rgba(182,145,59,0.55)] dark:shadow-[0_6px_14px_-10px_rgba(204,169,84,0.45)]',
  },
};

export function gearRarityBorderClass(category: EquipmentCategory): string {
  return GEAR_RARITY_BORDER_SPECS[category].className;
}

/** Exact 2px canvas stroke colour for PNG tier-list exports on the dark canvas. */
export function gearRarityCanvasStroke(category: EquipmentCategory): string {
  return GEAR_RARITY_BORDER_SPECS[category].canvasHex;
}

/** Stable DOM metadata for Playwright/CSS verification of the in-game border palette. */
export function gearRarityDataAttrs(category: EquipmentCategory): {
  'data-gear-border': EquipmentCategory;
  'data-gear-border-light': string;
  'data-gear-border-dark': string;
  'data-gear-border-width': string;
} {
  const spec = GEAR_RARITY_BORDER_SPECS[category];
  return {
    'data-gear-border': category,
    'data-gear-border-light': spec.lightHex,
    'data-gear-border-dark': spec.darkHex,
    'data-gear-border-width': '2',
  };
}
