import type { EquipmentCategory } from './types';

/**
 * Verified in-game Gear rarity borders from the Global Inventory screen:
 * - Unique Gear: crisp 2px Red/Crimson frame (#DC2626 Light, #F05252 Dark).
 * - Common Gear: crisp 2px Silver-White frame (#94A3B8 Light, #E2E8F0 Dark).
 * Canvas posters are always drawn on the Dark Slate backdrop, so the export
 * strokes use the verified dark-canvas palette (#EF4444 / #E2E8F0).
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
    lightHex: '#DC2626',
    darkHex: '#F05252',
    canvasHex: '#EF4444',
    className:
      'border-2 border-[#DC2626] dark:border-[#F05252] shadow-[0_6px_14px_-10px_rgba(220,38,38,0.55)] dark:shadow-[0_6px_14px_-10px_rgba(240,82,82,0.50)]',
  },
  common: {
    category: 'common',
    tone: 'common',
    label: 'Common Gear',
    lightHex: '#94A3B8',
    darkHex: '#E2E8F0',
    canvasHex: '#E2E8F0',
    className:
      'border-2 border-[#94A3B8] dark:border-[#E2E8F0] shadow-[0_6px_14px_-10px_rgba(148,163,184,0.55)] dark:shadow-[0_6px_14px_-10px_rgba(226,232,240,0.45)]',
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
