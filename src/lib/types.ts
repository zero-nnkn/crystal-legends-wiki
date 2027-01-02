import type { Lang } from './i18n';

export type AttributeKey = 'strength' | 'agility' | 'intelligence' | 'unknown';
export type HeroElement = 'fire' | 'ice' | 'lightning';
export type HeroPosition = 'front' | 'mid' | 'back';

export type DetailKind = 'heading' | 'text' | 'bullet' | 'numbered';

export interface DetailNode {
  kind: DetailKind;
  text: string;
  depth: number;
}

export interface DetailSection {
  title: string;
  items: DetailNode[];
}

export interface Skill {
  slot: number;
  /** e.g. "Ultimate", "Bị động", "Aura", "Hào quang" (may be empty). */
  tag: string;
  /** Repo-relative icon path such as "images/skills/dome-1.jpg". */
  icon?: string;
  /** Vietnamese skill name. */
  name: string;
  /** English skill name. */
  nameEn: string;
  description: string[];
  descriptionEn: string[];
  upgrades: string[];
  upgradesEn: string[];
}

export interface BaseStats {
  hp: number | null;
  physicalAttack: number | null;
  magicAttack: number | null;
  physicalArmor: number | null;
  magicResist: number | null;
  physicalCrit: number | null;
  magicCrit: number | null;
  physicalDodge: number | null;
  magicDodge: number | null;
  attackSpeed: number | null;
  energy: number | null;
}

export type BaseStatKey = keyof BaseStats;

export type AwakeningStatKey =
  | 'strength'
  | 'agility'
  | 'intelligence'
  | 'hp'
  | 'physicalAttack'
  | 'magicPower';

export interface HeroAwakening {
  name: LocalizedText;
  /** Repo-relative Awakening item icon path such as "images/awaken/dome.jpg". */
  icon?: string;
  level: number;
  upcoming?: boolean;
  /** YYYY-MM-DD date when the awakening arrives (e.g. Morphling release). */
  releaseDate?: string;
  stats: Partial<Record<AwakeningStatKey, number>>;
  effects: LocalizedText[];
}

export interface Hero {
  id: string;
  slug: string;
  name: string;
  /** Verified Vietnamese & Dota community nicknames (search-only; optional). */
  aliases?: string[];
  attribute: AttributeKey;
  /** Element icon from the game sheet; null only when the game has no element (Enchanter) or data is pending (Morphling). */
  element: HeroElement | null;
  /** Optional verified placement (not fabricated when absent). */
  position?: HeroPosition | null;
  /** Optional verified initial star tier (1-3). */
  initialStars?: 1 | 2 | 3 | null;
  /** True for a spoiled/published hero that is not released yet. */
  upcoming?: boolean;
  tags: string[];
  skills: Skill[];
  awakening: HeroAwakening | null;
  baseStats: BaseStats;
  /** First limited-window start date (YYYY-MM-DD), when the hero is in the schedule. */
  startDate?: string | null;
  /** Relative path such as "images/heroes/dome.jpg". */
  image?: string;
  /** Optional verified in-game Detailed Stats intro (Vietnamese / English). */
  introVi?: string;
  introEn?: string;
  /** Optional verified in-game Detailed Stats quote (Vietnamese / English). */
  quoteVi?: string;
  quoteEn?: string;
  /** Optional extracted vertical card art, e.g. "images/cards/dome.jpg". */
  cardArt?: string;
  /** Optional transparent Chibi sprite, e.g. "images/chibi/dome.png". */
  chibi?: string;
}

export interface DataMeta {
  game: string;
  standard: string;
  source: string;
  spaceId: string;
  syncedAt: string;
  count: number;
  [key: string]: unknown;
}

export interface HeroesFile {
  meta: DataMeta & {
    collectionId: string;
    viewId: string;
    withSkills: number;
    withAwakening: number;
    skillsTotal: number;
  };
  heroes: Hero[];
}

export type EquipmentCategory = 'unique' | 'common';

export interface EquipmentDetailNode {
  kind: DetailKind;
  text: string;
  textEn: string;
  depth: number;
}

export interface EquipmentSection {
  title: string;
  titleEn: string;
  items: EquipmentDetailNode[];
  /** Repo-relative icon path for 3★ Skill / 4★ Rune / 5★ Rune blocks (e.g. "images/gear-skills/radiance-3.jpg"). */
  icon?: string;
}

export interface EquipmentItem {
  id: string;
  slug: string;
  tier: 1 | 2;
  category: EquipmentCategory;
  /** Official Crystal Legends Global English display name (primary in en mode). */
  name: string;
  /** Official Crystal Legends Global English display name (same as name). */
  nameEn: string;
  /** Official Vietnamese display name (shown in vi mode; name/nameEn keep the English Global name). */
  nameVi?: string;
  /** Legacy Dota / community / English Global names (search-only aliases; optional). */
  aliases?: string[];
  summary: string;
  summaryEn: string;
  status: string;
  sections: EquipmentSection[];
  image?: string;
}

export interface EquipmentFile {
  meta: DataMeta & {
    tier1: number;
    tier2: number;
    unique: number;
    common: number;
  };
  items: EquipmentItem[];
}

export interface ReleaseText {
  vi: string;
  en: string;
}

export type ReleaseStatus = 'upcoming' | 'live' | 'past';

export interface ReleaseStages {
  heroTeaser: boolean;
  awakeningTeaser: boolean;
  patchNotes: boolean;
}

export interface ReleaseNewServer {
  active: boolean;
  title: ReleaseText;
  openTime: string;
  note: ReleaseText;
}

export interface ReleaseHeroRule extends ReleaseText {
  id: string;
}

export interface ReleaseHeroPreview {
  attribute: AttributeKey;
  position: HeroPosition;
  stars: 1 | 2 | 3;
  role: ReleaseText;
}

export interface ReleaseHeroBanner {
  /** Present only when the banner hero is already in the released roster. */
  heroSlug?: string;
  heroName: string;
  image: string;
  badge?: string;
  window: ReleaseText;
  summary: ReleaseText;
  rules?: ReleaseHeroRule[];
  preview?: ReleaseHeroPreview;
}

export interface ReleaseAwakening {
  id: string;
  heroSlug?: string;
  heroName: string;
  image?: string;
  awakeningName?: ReleaseText;
  level?: number;
  note?: ReleaseText;
}

export interface ReleaseBalanceChange {
  heroSlug: string;
  heroName: string;
  image?: string;
  attribute?: AttributeKey;
  changes: ReleaseText[];
}

export interface ReleaseUpdate {
  id: string;
  icon?: string;
  title: ReleaseText;
  description: ReleaseText;
}

export interface ReleaseEvent {
  id: string;
  title: ReleaseText;
  start: string;
  end: string;
  window: ReleaseText;
  description: ReleaseText;
  rewards?: ReleaseText;
}

export interface ReleaseBugFix {
  id: string;
  target: string;
  heroSlug?: string;
  description: ReleaseText;
}

export interface ReleaseEntry {
  id: string;
  slug: string;
  status: ReleaseStatus;
  title: ReleaseText;
  releaseDate: string;
  maintenanceWindow: ReleaseText;
  stages: ReleaseStages;
  newServer?: ReleaseNewServer;
  heroBanner?: ReleaseHeroBanner;
  awakenings: ReleaseAwakening[];
  balanceChanges: ReleaseBalanceChange[];
  updates: ReleaseUpdate[];
  events: ReleaseEvent[];
  bugFixes: ReleaseBugFix[];
}

export interface ReleasesFile {
  meta: DataMeta & {
    currentVersion: string;
    upcomingVersion?: string;
    currentCount: number;
    upcomingCount: number;
    pastCount: number;
    bannerNote: string;
    schema?: string;
    cycle?: string;
  };
  releases: ReleaseEntry[];
}

export type GlobalScheduleStatus = 'in' | 'upcoming';

export interface ScheduleEntry {
  id: string;
  slug: string;
  name: string;
  attribute: AttributeKey;
  /** Raw source banner dates (never rendered as Global dates). */
  limitedStart: string;
  limitedEnd: string;
  days: number | null;
  soulChest3Status: string;
  soulChest3StatusKey: 'in' | 'upcoming' | 'unknown';
  soulChest3PredictedDate: string;
  note: string;
  icon: string;
  heroSlug: string | null;
  /** 1 = earliest Global limited hero (Brewmaster) ... 39 = latest (Morphling). */
  globalOrder: number;
  /** Estimated/known Global banner window (ISO dates); raw CN dates are never shown. */
  globalStart: string;
  globalEnd: string;
  globalStartConfirmed: boolean;
  globalEndConfirmed: boolean;
  /** Global Soul Chest III status as of the current patch (Dome, Dec 2026). */
  globalChest3Status: GlobalScheduleStatus;
  /** Confirmed date (Beast King) or estimated +6 months date for upcoming heroes. */
  globalChest3Date: string;
  globalChest3DateConfirmed: boolean;
}

export interface ScheduleFile {
  meta: DataMeta & {
    upcoming: number;
    inChest: number;
    globalAsOf?: string;
    globalLastEntered?: string;
    globalLastEnteredDate?: string;
  };
  entries: ScheduleEntry[];
}

// ---- Release Forecast (Dự đoán) ------------------------------------------

export interface ForecastUpcomingHero {
  slug: string;
  name: string;
  attribute: AttributeKey;
  image: string;
  cnOrder: number;
  globalOrder: number;
  globalReleaseDate: string;
  soulChest3Date: string;
  globalReleaseConfirmed: boolean;
  soulChest3Confirmed: boolean;
  status: 'upcoming';
}

export interface ForecastAwakening {
  slug: string;
  name: string;
  attribute: AttributeKey;
  image: string;
  awakeningName: LocalizedText;
  releaseDate?: string;
  globalHero: boolean;
  featured?: boolean;
  status?: 'cn-awakened';
}

export interface ForecastGearItem {
  slug: string;
  name: string;
  nameEn: string;
  category: EquipmentCategory;
  tier: 1 | 2;
  image: string;
  summary: LocalizedText;
  status: string;
}

export interface ForecastFile {
  meta: DataMeta & {
    asOf: string;
    heroCutoffDate: string;
    morphlingGlobalDate: string;
    globalCadenceDays: number;
    soulChest3Months: number;
    counts: {
      upcomingHeroes: number;
      featuredAwakenings: number;
      pendingAwakenings: number;
      gearUnique: number;
      gearCommon: number;
      gearTotal: number;
    };
  };
  nextCycle: {
    hero: {
      slug: string;
      name: string;
      attribute: AttributeKey;
      image: string;
      date: string;
      soulChest3Date: string;
    };
    soulChest3: {
      slug: string;
      name: string;
      image: string;
      date: string;
      confirmed: boolean;
    };
    awakenings: {
      date: string;
      slugs: string[];
      names: string[];
    };
    gear: {
      slugs: string[];
      uniqueSlugs: string[];
      commonSlugs: string[];
    };
  };
  upcomingHeroes: ForecastUpcomingHero[];
  awakenings: {
    featured: ForecastAwakening[];
    pending: ForecastAwakening[];
    excludedGlobal: string[];
  };
  upcomingGear: ForecastGearItem[];
}

export interface BossNote {
  vi: string;
  en: string;
}

export interface BossCheckpoint {
  time: string;
  label: BossNote;
}

export type BossCompSlots = (string | null)[];

export interface Boss {
  id: string;
  slug: string;
  name: string;
  nameVi: string;
  aliases: string[];
  damageType: 'physical' | 'magic' | 'hybrid' | string;
  notes: BossNote;
  safeComp: BossCompSlots;
  highRollComp: BossCompSlots;
  timelineCheckpoints: BossCheckpoint[];
  image?: string;
  imageSource?: string;
}

export interface BossesFile {
  meta: DataMeta;
  bosses: Boss[];
}

export interface ExperimentLog {
  id: string;
  date: string;
  bossId: string;
  bossName: string;
  heroIds: string[];
  heroNames: string[];
  totalDamage: number | null;
  timelineNotes: string;
  rngResetCondition: string;
  note: string;
  createdAt: string;
}

export interface BossCompOverride {
  safeComp: (string | null)[];
  highRollComp: (string | null)[];
}

export type CompOverrides = Record<string, BossCompOverride>;

export interface LabExportBundle {
  app: string;
  version: number;
  exportedAt: string;
  logs: ExperimentLog[];
  comps: CompOverrides;
}

export type LocalizedText = Record<Lang, string>;

// ---- Guides hub & giftcodes ------------------------------------------------

export type GuideCategoryId = 'newbie' | 'modes' | 'achievements' | 'progression';

export type GuideBlock =
  | { kind: 'paragraph'; text: LocalizedText }
  | { kind: 'bullets'; items: LocalizedText[] }
  | { kind: 'numbered'; start?: number; items: LocalizedText[] }
  | {
      kind: 'table';
      headers: LocalizedText[];
      rows: LocalizedText[][];
    }
  | {
      kind: 'callout';
      tone: 'amber' | 'teal';
      title?: LocalizedText;
      text: LocalizedText;
    }
  | {
      kind: 'cards';
      items: Array<{ title: LocalizedText; text: LocalizedText }>;
    }
  | {
      kind: 'steps';
      items: Array<{ title: LocalizedText; text: LocalizedText }>;
    }
  | {
      kind: 'hero-chips';
      label?: LocalizedText;
      items: Array<{ name: string; slug: string }>;
    }
  | { kind: 'boss-roster' };

export interface GuideSection {
  id: string;
  heading: LocalizedText;
  blocks: GuideBlock[];
}

export interface GuideMeta {
  /** Author / credit badge, e.g. "Nguyễn Tuấn Phong (2 năm · ~20 server)". */
  credit: LocalizedText;
  /** Content patch stamp, e.g. "12/2026 · Patch Dome (O2)". */
  patch: LocalizedText;
}

export interface Guide {
  slug: string;
  category: GuideCategoryId;
  /** Listed publicly on /guides and deep-linkable; false keeps the content stored but hidden. */
  published: boolean;
  title: LocalizedText;
  summary: LocalizedText;
  notionBlockId?: string;
  meta?: GuideMeta;
  sections: GuideSection[];
}

export interface GuideCategory {
  id: GuideCategoryId;
  label: LocalizedText;
}

export interface GuidesFile {
  meta: {
    game: string;
    source: string;
    spaceId: string;
    updatedAt: string;
    guideCount: number;
    categories: GuideCategory[];
  };
  guides: Guide[];
}

export type GiftcodeStatus = 'active';

export interface Giftcode {
  code: string;
  status: GiftcodeStatus;
  note: LocalizedText;
}

export interface RedeemStep {
  title: LocalizedText;
  text: LocalizedText;
}

export interface CodesFile {
  meta: {
    game: string;
    source: string;
    spaceId: string;
    notionBlockId: string;
    updatedAt: string;
    count: number;
  };
  codes: Giftcode[];
  redeemSteps: RedeemStep[];
}
