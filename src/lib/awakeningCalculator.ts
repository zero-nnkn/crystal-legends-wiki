export const AWAKENING_STORAGE_KEY = 'cl_tool_awakening_cost_v1';

export const AWAKENING_GOLD_PER_MATERIAL = 320;
export const AWAKENING_MAX_LEVEL = 25;
export const AWAKENING_MAX_CURRENT_LEVEL = 24;

export type AwakeningShopMode = 'direct' | 'chests' | 'both';

export interface AwakeningInputs {
  currentLevel: number;
  targetLevel: number;
  ownedMaterial: number;
  shopMode: AwakeningShopMode;
}

export interface AwakeningLevelCost {
  level: number;
  material: number;
  gold: number;
}

export interface AwakeningShopPack {
  mode: AwakeningShopMode;
  material: number;
  cost: number;
  goldPerMaterial: number;
}

export interface AwakeningBreakdownRow {
  level: number;
  material: number;
  gold: number;
  cumulativeMaterial: number;
  cumulativeGold: number;
}

export interface AwakeningResult {
  currentLevel: number;
  targetLevel: number;
  levelCount: number;
  rows: AwakeningBreakdownRow[];
  totalMaterial: number;
  ownedMaterial: number;
  missingMaterial: number;
  upgradeGold: number;
  shopMode: AwakeningShopMode;
  shopPackMaterial: number;
  shopPackCost: number;
  shopPacks: number;
  shopMaterialCovered: number;
  shopExtraMaterial: number;
  shopGold: number;
  totalGoldWithShop: number;
  isReady: boolean;
}

export const AWAKENING_SHOP_MODES: readonly AwakeningShopMode[] = ['direct', 'chests', 'both'];

export const AWAKENING_SHOP_PACKS: Record<AwakeningShopMode, AwakeningShopPack> = {
  direct: { mode: 'direct', material: 200, cost: 120000, goldPerMaterial: 600 },
  chests: { mode: 'chests', material: 200, cost: 180000, goldPerMaterial: 900 },
  both: { mode: 'both', material: 400, cost: 300000, goldPerMaterial: 750 },
};

export const AWAKENING_DEFAULTS: AwakeningInputs = {
  currentLevel: 0,
  targetLevel: AWAKENING_MAX_LEVEL,
  ownedMaterial: 0,
  shopMode: 'direct',
};

// Verified per-level Material costs (Lv.1 -> Lv.25); Gold is always Material * 320.
const LEVEL_MATERIAL_RANGES: ReadonlyArray<readonly [start: number, end: number, material: number]> = [
  [1, 2, 500],
  [3, 4, 600],
  [5, 6, 700],
  [7, 8, 800],
  [9, 10, 900],
  [11, 12, 1000],
  [13, 14, 1100],
  [15, 16, 1200],
  [17, 18, 1300],
  [19, 20, 1500],
  [21, 22, 1800],
  [23, 25, 2000],
];

export const AWAKENING_LEVEL_COSTS: readonly AwakeningLevelCost[] = LEVEL_MATERIAL_RANGES.flatMap(
  ([start, end, material]) =>
    Array.from({ length: end - start + 1 }, (_, index) => ({
      level: start + index,
      material,
      gold: material * AWAKENING_GOLD_PER_MATERIAL,
    })),
);

function clampInt(
  value: unknown,
  fallback: number,
  min: number,
  max: number = Number.MAX_SAFE_INTEGER,
): number {
  const parsed =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number.parseInt(value.replace(/[^\d]/g, ''), 10)
        : Number.NaN;
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

function isShopMode(value: unknown): value is AwakeningShopMode {
  return value === 'direct' || value === 'chests' || value === 'both';
}

export function normalizeAwakeningInputs(raw: unknown): AwakeningInputs {
  const source = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const currentLevel = clampInt(
    source.currentLevel,
    AWAKENING_DEFAULTS.currentLevel,
    0,
    AWAKENING_MAX_CURRENT_LEVEL,
  );
  let targetLevel = clampInt(source.targetLevel, AWAKENING_DEFAULTS.targetLevel, 1, AWAKENING_MAX_LEVEL);
  if (targetLevel <= currentLevel) {
    targetLevel = Math.min(AWAKENING_MAX_LEVEL, currentLevel + 1);
  }
  const ownedMaterial = clampInt(source.ownedMaterial, AWAKENING_DEFAULTS.ownedMaterial, 0);
  const shopMode = isShopMode(source.shopMode) ? source.shopMode : AWAKENING_DEFAULTS.shopMode;
  return { currentLevel, targetLevel, ownedMaterial, shopMode };
}

export function loadAwakeningInputs(): AwakeningInputs {
  if (typeof window === 'undefined') return { ...AWAKENING_DEFAULTS };
  try {
    const raw = window.localStorage.getItem(AWAKENING_STORAGE_KEY);
    if (!raw) return { ...AWAKENING_DEFAULTS };
    return normalizeAwakeningInputs(JSON.parse(raw));
  } catch {
    return { ...AWAKENING_DEFAULTS };
  }
}

export function saveAwakeningInputs(inputs: AwakeningInputs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AWAKENING_STORAGE_KEY, JSON.stringify(inputs));
  } catch {
    // ignore storage access errors
  }
}

export function calculateAwakening(rawInputs: AwakeningInputs): AwakeningResult {
  const inputs = normalizeAwakeningInputs(rawInputs);
  const rows: AwakeningBreakdownRow[] = [];
  let totalMaterial = 0;
  let upgradeGold = 0;
  let cumulativeMaterial = 0;
  let cumulativeGold = 0;

  for (let level = inputs.currentLevel + 1; level <= inputs.targetLevel; level += 1) {
    const cost = AWAKENING_LEVEL_COSTS[level - 1];
    totalMaterial += cost.material;
    upgradeGold += cost.gold;
    cumulativeMaterial += cost.material;
    cumulativeGold += cost.gold;
    rows.push({
      level,
      material: cost.material,
      gold: cost.gold,
      cumulativeMaterial,
      cumulativeGold,
    });
  }

  const missingMaterial = Math.max(0, totalMaterial - inputs.ownedMaterial);
  const pack = AWAKENING_SHOP_PACKS[inputs.shopMode];
  const shopPacks = missingMaterial > 0 ? Math.ceil(missingMaterial / pack.material) : 0;
  const shopMaterialCovered = shopPacks * pack.material;
  const shopExtraMaterial = Math.max(0, shopMaterialCovered - missingMaterial);
  const shopGold = shopPacks * pack.cost;
  const totalGoldWithShop = upgradeGold + shopGold;

  return {
    currentLevel: inputs.currentLevel,
    targetLevel: inputs.targetLevel,
    levelCount: rows.length,
    rows,
    totalMaterial,
    ownedMaterial: inputs.ownedMaterial,
    missingMaterial,
    upgradeGold,
    shopMode: inputs.shopMode,
    shopPackMaterial: pack.material,
    shopPackCost: pack.cost,
    shopPacks,
    shopMaterialCovered,
    shopExtraMaterial,
    shopGold,
    totalGoldWithShop,
    isReady: missingMaterial === 0,
  };
}
