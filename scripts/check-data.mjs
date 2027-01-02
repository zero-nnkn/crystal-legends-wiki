#!/usr/bin/env node
/**
 * Global cutoff + artwork guard (v2.1 owner feedback spec).
 *
 * Enforces:
 *  - 110 released Global heroes up to Dome (2025-11-04) + the spoiled
 *    upcoming Morphling (111 total) with its full 4-skill kit, `upcoming: true`,
 *    attribute agility, position mid, 3 initial stars and `awakening: null`;
 *    the 17 CN-future heroes and the 4 unreleased heroes (Eye of Watcher,
 *    Golem, Thorn, Spider Maiden) stay out of heroes.json, artwork and UI data
 *  - no pre-release badge tags on hero records; Awakenings follow the owner
 *    Global rule: Doomsday Envoy and Zeus carry spoiled upcoming Awakenings
 *    (`upcoming: true`, `releaseDate: 2027-01-04`); the 8 unspoiled upcoming
 *    heroes (Lil' Deer, Storm Mage, Bone Monarch, Soul Guard, Gearwork, Troll,
 *    Gallant Assassin, Silver Sting) keep `awakening: null`; every other
 *    Global hero whose Notion page carries Awakening data (38 heroes,
 *    including Little, Blue Pudge, Slaughterflower and Phantom Assassin)
 *    exposes a verified
 *    Lv.25 live Awakening (`upcoming: false`, no `releaseDate`)
 *  - schedule.json publishes Global-only order/window/Soul Chest III fields
 *    (Bugsy released before Beast King; both already in Soul Chest III with
 *    Beast King confirmed Dec 14 2026, later entries on a 1-hero-per-release
 *    / 3-week cadence); ForecastPage never reads raw CN schedule dates
 *  - forecast.json publishes the owner-approved single-page 4-row icon-grid
 *    Release Forecast strictly aligned to the owner reference image:
 *    15 Upcoming Heroes = Morphling (2027-01-05) + the 14 CN limited heroes
 *    after Morphling (Weaver -> Batrider) with predicted Global release
 *    dates (+3 weeks after Morphling 2027-01-05) and predicted Soul Chest
 *    III dates (+6 months); 10 pending Global limited heroes for Soul Chest
 *    III (Sanguine -> Morphling); 10 upcoming Awakenings = Doomsday Envoy &
 *    Zeus featured on 2027-01-04 plus the 8 pending Awakenings in A->Z wave
 *    pairs (Lil' Deer, Storm Mage, Bone Monarch, Soul Guard, Gearwork, Troll,
 *    Gallant Assassin, Silver Sting); Little, Pudge / blue-pudge and Phantom
 *    Assassin are already
 *    awakened on Global and excluded from the forecast list; the 5
 *    unreleased post-Dagon Unique Gear
 *    items (Ghost Scepter, Desolator, Scythe of Vyse, Orchid Malevolence,
 *    Butterfly) + Faerie Fire, Yasha (Common Gear) with local artwork under
 *    public/images/forecast/
 *  - 7 Unique Gear items up to Dagon + 5 released Common Gear items = 12 total
 *  - Faerie Fire, Yasha and Kaya (unreleased Common Gear) are fully removed
 *    from data and images
 *  - Hero names stay English; the 12 Global Gear items use their official
 *    Crystal Legends Global English names (name/nameEn) and official
 *    Vietnamese names (nameVi, shown only in VI mode), with legacy Dota names
 *    and official English names preserved as ASCII search aliases
 *  - Every Hero skill and every Gear section/text has clean English text with
 *    zero Vietnamese diacritics
 *  - releases.json is a curated 3-week Release Hub with only 2 releases:
 *    1 upcoming release (Morphling, Jan 4 2027 at index 0) and 1 LIVE release
 *    (Dome, Dec 14 2026); the 37 older pre-Dome schedule entries are not
 *    exposed as releases. Morphling is a hero teaser with its official 16:9
 *    banner linking to /heroes/morphling, pending official Patch Notes and
 *    the verified Doomsday Envoy / Zeus Lv.25 Awakenings (Little is live, not
 *    an upcoming Morphling awakening); Dome carries valid
 *    stages, its official 16:9 LIVE banner, Hero Balance, System Updates,
 *    Events and Bug Fixes in both Vietnamese and English, with zero
 *    Vietnamese diacritics in EN.
 *  - Divine Staffs are not released Global, so no staff data/tags/images ship
 *  - every hero, equipment item, release hero and boss has a local image file
 *  - every hero carries a Fire / Ice / Lightning element mapped from the
 *    in-game Heroes sheet plus the 19 confirmed overrides/additions, with
 *    only Enchanter and Morphling kept at element: null; the 3 real element
 *    icons ship locally under public/images/elements/ as 64x64 JPEGs
 *  - Giftcodes are limited to the 4 active Global codes (randomdraft,
 *    showmethemoney, greedisgood, whosyourdaddy), all marked active; /codes
 *    renders clean code rows with no status badges, status legend, subtitle or
 *    Notion/owner mentions
 *  - internal-only data/promotion-zh-map.json (root data/, never imported by
 *    src/ and never bundled into dist/) maps all 255 promotion items
 *    (promo-01..promo-255) to their exact Simplified Chinese in-game names
 *    (zh), en: null and matching rarity, with zero duplicate names; the
 *    Batch 1 + Batch 2 + Batch 3 hero videos plus the Bloodseeker / Mammoth /
 *    Panda-to-Wolfy / Legion Commander uploads add 5 new items (promo-251..
 *    promo-255) and 3 new recipes (92 total, zero duplicate recipes per item /
 *    ingredient) for 29 visible promotion heroes (tidal-wave, dragon-knight,
 *    axe-monarch, captain, little, slaughterflower, branco-bull, dark-knight,
 *    bone-monarch, alchemist, stoutback, chaos-knight, gearwork, warrior-monk,
 *    crimson-count, undead-lord, grim, silver-sting, timbernatic,
 *    guardian-treant, centaur, sanguine, mammoth, brewmaster, crimson-mars,
 *    mageblade, beast-king, blue-pudge, wolfy) plus hidden unreleased
 *    son-of-odin, naix, phantom-assassin-reverse-blade, abyss-lord, roshan,
 *    golem, puppet-butcher and legion-commander (`hidden: true`), all with 15
 *    stored ranks (W..O3) x 6 icon-only 112x112 JPEG items
 *  - zero CJK characters in data or image filenames
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const PROMOTION_MAP_PATH = path.join(ROOT, 'data', 'promotion-zh-map.json');
const PROMOTION_MAP_ZH_RE = /^[\u3400-\u4dbf\u4e00-\u9fff0-9]+$/;
const PROMOTION_ITEM_COUNT = 255;
const PROMOTION_RECIPE_COUNT = 92;
const PROMOTION_RANK_COUNT = 15;
const PROMOTION_IMAGE_SIZE = 112;
const PROMOTION_RARITIES = ['orange', 'purple', 'blue', 'green', 'white'];
const PROMOTION_RANK_ORDER = [
  'O3',
  'O2',
  'O1',
  'O0',
  'P4',
  'P3',
  'P2',
  'P1',
  'P0',
  'B2',
  'B1',
  'B0',
  'G1',
  'G0',
  'W',
];
const PROMOTION_VISIBLE_HERO_SLUGS = [
  'tidal-wave',
  'dragon-knight',
  'axe-monarch',
  'captain',
  'little',
  'slaughterflower',
  'branco-bull',
  'dark-knight',
  'bone-monarch',
  'alchemist',
  'stoutback',
  'chaos-knight',
  'gearwork',
  'warrior-monk',
  'crimson-count',
  'undead-lord',
  'grim',
  'silver-sting',
  'timbernatic',
  'guardian-treant',
  'centaur',
  'sanguine',
  'mammoth',
  'brewmaster',
  'crimson-mars',
  'mageblade',
  'beast-king',
  'blue-pudge',
  'wolfy',
];
const PROMOTION_HIDDEN_HERO_SLUGS = [
  'son-of-odin',
  'naix',
  'phantom-assassin-reverse-blade',
  'abyss-lord',
  'roshan',
  'golem',
  'puppet-butcher',
  'legion-commander',
];

const HERO_CUTOFF_DATE = '2025-11-04';
const UNRELEASED_HERO_SLUGS = [
  'eye-of-watcher',
  'golem',
  'thorn',
  'spider-maiden',
];
const UNRELEASED_HERO_NAMES = ['Eye of Watcher', 'Golem', 'Thorn', 'Spider Maiden'];
const BONE_ARCHER_SLUG = 'bone-archer';
const BONE_ARCHER_STARS = 3;
// Elements extracted from column G of the Heroes sheet plus the 19 confirmed
// overrides/additions. Only Enchanter (no element in game design) and
// Morphling (pending, listed as Aquatic in the sheet) keep element: null.
const VALID_HERO_ELEMENTS = ['fire', 'ice', 'lightning'];
const EXPECTED_ELEMENT_SLUGS = {
  fire: [
    'mammoth',
    'chaos-knight',
    'doomsday-envoy',
    'crimson-mars',
    'axe-monarch',
    'alchemist',
    'branco-bull',
    'bone-monarch',
    'sanguine',
    'valkyrie',
    'spirit-of-ashes',
    'phantom-assassin',
    'soul-guard',
    'sorcerer',
    'necromancer',
    'queen-of-pain',
    'bounty-hunter',
    'storm-bear',
    'nemesis',
    'shadow-fiend',
    'grim',
    'void-nemesis',
    'bone-archer',
    'the-witcher',
    'sand-lord',
    'dual-dragon',
    'phoenix',
    'minotaur',
    'divine-guard',
    'mageblade',
    'beast-king',
    'crimson-count',
    'timbernatic',
    'night-overlord',
    'bone-mage',
    'blue-pudge',
    'stoutback',
    'brewmaster',
    'ronin-blade',
    'vulcano',
    'centaur',
    'swiftwind',
    'sniper',
    'dragon-knight',
    'silver-sting',
    'troll',
  ],
  ice: [
    'slaughterflower',
    'little',
    'versatile-knight',
    'python',
    'serpent',
    'lil-deer',
    'selena',
    'frost-dragon',
    'gemini',
    'lich-queen',
    'bryrona',
    'dark-knight',
    'apespear',
    'undead-lord',
    'enchantress',
    'voodoo-doctor',
    'wavehunter',
    'tidal-wave',
    'medusa',
    'echidna',
    'blue-doom',
    'frost-spirit',
    'misty-shaman',
    'lil-naga',
    'dark-shepherd',
    'seafarer',
    'fishfolk',
    'guardian-treant',
    'icy',
    'captain',
    'shadow',
    'dark-prophet',
    'white-tiger',
    'venom-dragon',
  ],
  lightning: [
    'divine-bull',
    'swordmaster',
    'storm-mage',
    'dome',
    'zeus',
    'explosive-expert',
    'fantasy-venerable',
    'dark-savant',
    'mecha-racoon',
    'sorceress-dragon',
    'dark-raven',
    'storm-spirit',
    'wolfy',
    'matron-spider',
    'bugsy',
    'alice',
    'pixie-sprite',
    'jammer',
    'ancient-stag',
    'spectre',
    'demon-warlock',
    'silencer',
    'light-mage',
    'warrior-monk',
    'tinker',
    'prophet',
    'electric-soul',
    'gallant-assassin',
    'gearwork',
  ],
};
const EXPECTED_NULL_ELEMENT_SLUGS = ['enchanter', 'morphling'];
// 110 heroes visited in the Crystal Legends Global videos (45 in the 15m53s video +
// 38 in the Batch 2 14m55s video + 27 in the Batch 3 video), with all four
// skill icons + official Lvl 80 Details (and ①②③ upgrades) extracted from it.
const VIDEO_SKILL_HERO_SLUGS = [
  'phantom-assassin',
  'sorcerer',
  'dark-prophet',
  'frost-dragon',
  'centaur',
  'icy',
  'vulcano',
  'white-tiger',
  'chaos-knight',
  'spectre',
  'doomsday-envoy',
  'apespear',
  'sanguine',
  'undead-lord',
  'electric-soul',
  'swordmaster',
  'dark-raven',
  'swiftwind',
  'grim',
  'dark-knight',
  'sand-lord',
  'sorceress-dragon',
  'nemesis',
  'versatile-knight',
  'shadow',
  'slaughterflower',
  'gemini',
  'selena',
  'storm-mage',
  'captain',
  'voodoo-doctor',
  'void-nemesis',
  'necromancer',
  'serpent',
  'bounty-hunter',
  'dark-savant',
  'dome',
  'lich-queen',
  'phoenix',
  'shadow-fiend',
  'mammoth',
  'medusa',
  'storm-bear',
  'lil-deer',
  'queen-of-pain',
  'lil-naga',
  'mecha-racoon',
  'soul-guard',
  'enchanter',
  'zeus',
  'divine-guard',
  'troll',
  'venom-dragon',
  'little',
  'axe-monarch',
  'enchantress',
  'mageblade',
  'minotaur',
  'wolfy',
  'crimson-mars',
  'bone-monarch',
  'wavehunter',
  'silver-sting',
  'dual-dragon',
  'bugsy',
  'fantasy-venerable',
  'bryrona',
  'alchemist',
  'storm-spirit',
  'branco-bull',
  'explosive-expert',
  'sniper',
  'valkyrie',
  'dragon-knight',
  'matron-spider',
  'the-witcher',
  'blue-doom',
  'divine-bull',
  'pixie-sprite',
  'bone-archer',
  'spirit-of-ashes',
  'jammer',
  'ancient-stag',
  'frost-spirit',
  'tidal-wave',
  'fishfolk',
  'demon-warlock',
  'warrior-monk',
  'brewmaster',
  'dark-shepherd',
  'blue-pudge',
  'timbernatic',
  'light-mage',
  'crimson-count',
  'gearwork',
  'night-overlord',
  'bone-mage',
  'silencer',
  'gallant-assassin',
  'tinker',
  'beast-king',
  'alice',
  'python',
  'echidna',
  'misty-shaman',
  'guardian-treant',
  'prophet',
  'ronin-blade',
  'seafarer',
  'stoutback',
];
// 37 live-awakened heroes whose Awaken tab was shown in the video (24 + 8 Batch 2 + 5 Batch 3).
const VIDEO_AWAKEN_ICON_SLUGS = [
  'phantom-assassin',
  'sorcerer',
  'dark-prophet',
  'centaur',
  'icy',
  'vulcano',
  'white-tiger',
  'apespear',
  'undead-lord',
  'electric-soul',
  'swordmaster',
  'dark-raven',
  'swiftwind',
  'dark-knight',
  'nemesis',
  'shadow',
  'slaughterflower',
  'selena',
  'captain',
  'voodoo-doctor',
  'phoenix',
  'shadow-fiend',
  'storm-bear',
  'queen-of-pain',
  'lil-naga',
  'venom-dragon',
  'little',
  'axe-monarch',
  'enchantress',
  'mageblade',
  'sniper',
  'divine-bull',
  'demon-warlock',
  'brewmaster',
  'blue-pudge',
  'bone-mage',
  'silencer',
];
const SKILL_ICON_SIZE = 112;
const AWAKEN_ICON_SIZE = 128;
const EXPECTED_ELEMENT_OVERRIDES = {
  alchemist: 'fire',
  'beast-king': 'fire',
  'bounty-hunter': 'fire',
  'chaos-knight': 'fire',
  'crimson-count': 'fire',
  mammoth: 'fire',
  'sand-lord': 'fire',
  sanguine: 'fire',
  'the-witcher': 'fire',
  echidna: 'ice',
  gemini: 'ice',
  python: 'ice',
  serpent: 'ice',
  alice: 'lightning',
  bugsy: 'lightning',
  dome: 'lightning',
  'explosive-expert': 'lightning',
  'fantasy-venerable': 'lightning',
  'mecha-racoon': 'lightning',
};
const ELEMENT_ICON_PATHS = {
  fire: 'images/elements/fire.jpg',
  ice: 'images/elements/ice.jpg',
  lightning: 'images/elements/lightning.jpg',
};
const ATTRIBUTE_ICON_PATHS = {
  strength: { path: 'images/attributes/str.png', dominant: 'red' },
  agility: { path: 'images/attributes/agi.png', dominant: 'green' },
  intelligence: { path: 'images/attributes/int.png', dominant: 'blue' },
};
const REMOVED_HERO_SLUGS = [
  'weaver',
  'abyss-lord',
  'swordmaster-kenshin-syu',
  'chen',
  'earth-spirit',
  'puppet-butcher-sbut',
  'jim',
  'gyrocopter',
  'naix',
  'phantom-assassin-reverse-blade-spa',
  'roshan',
  'visage',
  'legion-commander',
  'batrider',
  'flame-lizard',
  'lina-nirvana',
  'black-dragon',
];
const REMOVED_NAME_PATTERNS = [
  /^Weaver$/i,
  /^Abyss Lord$/i,
  /^Swordmaster Kenshin/i,
  /^Chen$/i,
  /^Earth Spirit$/i,
  /^Puppet Butcher/i,
  /^Jim$/i,
  /^Gyrocopter$/i,
  /^Naix$/i,
  /^Phantom Assassin.*Reverse Blade/i,
  /^Roshan$/i,
  /^Visage$/i,
  /^Legion Commander$/i,
  /^Batrider$/i,
  /^Flame Lizard$/i,
  /^Lina.*Nirvana/i,
  /^Black Dragon$/i,
];
const UNIQUE_EQUIPMENT = [
  'heart-of-tarrasque',
  'shiva-s-guard',
  'manta-style',
  'blade-mail',
  'radiance',
  'maelstrom',
  'dagon',
];
const COMMON_EQUIPMENT = [
  'vanguard',
  'veil-of-discord',
  'oblivion-staff',
  'falcon-blade',
  'sange',
];
const UNRELEASED_EQUIPMENT = [
  'faerie-fire',
  'yasha',
  'kaya',
];
const EQUIPMENT_ENGLISH_NAMES = {
  'heart-of-tarrasque': 'Dragoncore',
  'shiva-s-guard': 'Frost Armor',
  'manta-style': 'Phantom Axe',
  'blade-mail': 'Spiked Armor',
  radiance: 'Radiance',
  maelstrom: 'Whirlpool',
  dagon: 'Dagon',
  vanguard: 'Vanguard Shield',
  'veil-of-discord': 'Hades Veil',
  'oblivion-staff': 'Zen Staff',
  'falcon-blade': 'Eagle Blade',
  sange: 'Aurora',
};
// Official Vietnamese names shown as the primary gear name in VI mode.
const EQUIPMENT_VIETNAMESE_NAMES = {
  'heart-of-tarrasque': 'Tim Rồng',
  'shiva-s-guard': 'Giáp Băng',
  'manta-style': 'Rìu Ảo Ảnh',
  'blade-mail': 'Giáp Gai',
  radiance: 'Kiếm Ánh Sáng',
  maelstrom: 'Búa Sét',
  dagon: 'Trượng Dagon',
  vanguard: 'Khiên Tiên Phong',
  'veil-of-discord': 'Đầu Lâu Tím',
  'oblivion-staff': 'Trượng Khỉ',
  'falcon-blade': 'Kiếm Chim Ưng',
  sange: 'Kiếm Tím',
};
// ASCII-only search aliases (legacy Dota names + official English names).
const EQUIPMENT_ALIASES = {
  'heart-of-tarrasque': ['Heart of Tarrasque', 'Heart', 'Dragoncore'],
  'shiva-s-guard': ["Shiva's Guard", 'Shiva', 'Frost Armor'],
  'manta-style': ['Manta Style', 'Manta', 'Phantom Axe'],
  'blade-mail': ['Blade Mail', 'Spiked Armor'],
  radiance: ['Radiance'],
  maelstrom: ['Maelstrom', 'Whirlpool'],
  dagon: ['Dagon'],
  vanguard: ['Vanguard', 'Vanguard Shield'],
  'veil-of-discord': ['Veil of Discord', 'Veil', 'Hades Veil'],
  'oblivion-staff': ['Oblivion Staff', 'Oblivion', 'MKB', 'Zen Staff'],
  'falcon-blade': ['Falcon Blade', 'Falcon', 'Eagle Blade'],
  sange: ['Sange', 'Aurora'],
};
const EXCLUDED_EQUIPMENT = [
  'ghost-scepter',
  'desolator',
  'scythe-of-vyse',
  'orchid-malevolence',
  'butterfly',
  'crimson-guard',
];
const UPCOMING_HERO_SLUGS = ['morphling'];
const CURATED_RELEASE_SLUGS = ['morphling', 'dome'];
const TOTAL_HERO_COUNT = 111;
const RELEASED_HERO_COUNT = 110;
const FORBIDDEN_HERO_TAGS = ['latest', 'next-week', 'next-patch-awakening', 'awakening', 'divine-staff'];
// Verified Vietnamese & Dota community nicknames (search-only aliases).
const EXPECTED_HERO_ALIASES = {
  'spectre': ['Spec'],
  'phantom-assassin': ['PA'],
  'sorcerer': ['WL', 'Warlock'],
  'vulcano': ['Lina'],
  'centaur': ['Cen'],
  'dark-prophet': ['PP'],
  'slaughterflower': ['Pudge', 'Tóc hồng'],
  'white-tiger': ['Hổ'],
  'dark-raven': ['Destroyer'],
  'electric-soul': ['RZ', 'Razor'],
  'swiftwind': ['Wind', 'Win'],
  'bugsy': ['Bọ hung'],
  'necromancer': ['Nec'],
  'sanguine': ['Blood', 'BS'],
  'sand-lord': ['Sand King', 'SK', 'Bọ cạp'],
  'doomsday-envoy': ['Doom'],
  'grim': ['Riki'],
  'bounty-hunter': ['BH'],
  'selena': ['Luna'],
  'dark-savant': ['DS'],
  'frost-dragon': ['Rồng băng'],
  'gemini': ['Song tử', 'Song ngư'],
  'shadow-fiend': ['SF'],
  'mageblade': ['AM', 'Antimage'],
  'mecha-racoon': ['Robo'],
  'storm-spirit': ['Storm', 'Gấu điện'],
  'branco-bull': ['Bò xanh'],
  'lil-naga': ['Naga'],
  'queen-of-pain': ['QOP'],
  'swordmaster': ['Yu'],
  'apespear': ['Khỉ'],
  'pixie-sprite': ['IO'],
  'sorceress-dragon': ['Puck'],
  'chaos-knight': ['CK'],
  'little': ['Tiny'],
  'morphling': ['Morph'],
  'lich-queen': ['Lich'],
};
const CJK_RE = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;
const VI_DIACRITIC_RE =
  /[ăâđêôơưĂÂĐÊÔƠƯáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/u;

const EXPECTED_GUIDES = {
  newbie: ['summon-rules', 'wish-goddess'],
  modes: ['eternal-dream', 'super-arena', 'underground-expedition', 'tower-of-mirage', 'ancient-forge'],
  achievements: ['hidden-achievements'],
  progression: ['f2p-lv1-80-roadmap'],
};
const EXPECTED_GUIDE_CATEGORIES = ['newbie', 'modes', 'achievements', 'progression'];
const EXPECTED_AWAKENING_HEROES = {
  'doomsday-envoy': { vi: "Phán Quyết Hỏa Viêm", en: "Blazing Judgment", upcoming: true, releaseDate: '2027-01-04' },
  'zeus': { vi: "Quyền Năng Thần Sấm", en: "Power of Thunder", upcoming: true, releaseDate: '2027-01-04' },
  'slaughterflower': { vi: "Rìu Xé Hồn", en: "Soulrend Axe", upcoming: false },
  'little': { vi: "Gậy Hồi Âm", en: "Staff of Echo", upcoming: false },
  'axe-monarch': { vi: "Rìu Xẻ Vách", en: "Cliff Splitter", upcoming: false },
  'divine-bull': { vi: "Đại Địa Chi Chùy", en: "Hammer of Earth", upcoming: false },
  'selena': { vi: "Luân Xa Ánh Trăng", en: "Luna Chakram", upcoming: false },
  'swordmaster': { vi: "Nanh Lửa", en: "Fiery Fang", upcoming: false },
  'sorcerer': { vi: "Trượng Ác Ý", en: "Staff of Malice", upcoming: false },
  'queen-of-pain': { vi: "Đoản Đao Nhức Nhối", en: "Sore Dagger", upcoming: false },
  'dark-knight': { vi: "Băng Hống", en: "Glacier Wail", upcoming: false },
  'storm-bear': { vi: "Vuốt Ánh Kim", en: "Auric Claw", upcoming: false },
  'nemesis': { vi: "Thương Chiến Thần", en: "Mars Lance", upcoming: false },
  'shadow-fiend': { vi: "Sừng Ma Ảnh", en: "Shadow Fiend Horn", upcoming: false },
  'apespear': { vi: "Thương Hầu Vương", en: "Monkey King's Spear", upcoming: false },
  'undead-lord': { vi: "Khóa Hồn", en: "Soulbinder", upcoming: false },
  'dark-raven': { vi: "Trượng Trói Hồn", en: "Staff of Soulbinding", upcoming: false },
  'enchantress': { vi: "Tinh Xoáy", en: "Stellar Spiral", upcoming: false },
  'voodoo-doctor': { vi: "Trượng Tiên Dược", en: "Elixir Staff", upcoming: false },
  'medusa': { vi: "Cung Rắn Hoàng Kim", en: "Golden Serpent Bow", upcoming: false },
  'phoenix': { vi: "Vương Miện Bất Diệt", en: "Undying Crown", upcoming: false },
  'mageblade': { vi: "Kẻ Chặn Phép", en: "Spell Blocker", upcoming: false },
  'demon-warlock': { vi: "Pháp Trượng Vịt Đen", en: "Black Duck Staff", upcoming: false },
  'lil-naga': { vi: "Lưỡi Dao Hải Ca", en: "Seasong Edge", upcoming: false },
  'bone-mage': { vi: "Quyền Trượng Vĩnh Hằng", en: "Staff of Eternity", upcoming: false },
  'blue-pudge': { vi: "Hào Quang Trí Tuệ", en: "Aura of Wisdom", upcoming: false },
  'silencer': { vi: "Lưỡi Dao Vô Ngôn", en: "Silent Blade", upcoming: false },
  'brewmaster': { vi: "Bút Trời", en: "Heaven Brush", upcoming: false },
  'icy': { vi: "Trượng Hoàng Kim", en: "Golden Staff", upcoming: false },
  'captain': { vi: "Đao Chém Chiến Hạm", en: "Shipbreaker Blade", upcoming: false },
  'shadow': { vi: "Trường Cung Du Hiệp", en: "Ranger Longbow", upcoming: false },
  'dark-prophet': { vi: "Lời Thì Thầm Địa Ngục", en: "Hellwhisper", upcoming: false },
  'vulcano': { vi: "Quạt Lửa", en: "Fiery Fan", upcoming: false },
  'white-tiger': { vi: "Cuồng Phong", en: "Stormwind", upcoming: false },
  'centaur': { vi: "Rìu Xẻ Đất", en: "Earthshatter Axe", upcoming: false },
  'swiftwind': { vi: "Cung Đại Bàng", en: "Eagle Bow", upcoming: false },
  'electric-soul': { vi: "Tia Chớp", en: "Thunderbolt", upcoming: false },
  'sniper': { vi: "Hỏa Khí Huyền Bí", en: "Mystic Firearm", upcoming: false },
  'venom-dragon': { vi: "Cánh Độc", en: "Toxic Wings", upcoming: false },
  'phantom-assassin': { vi: "Song Ảnh Đao", en: "Dual Shadowblades", upcoming: false },
};
const EXPECTED_UNSPOILED_UPCOMING_AWAKENING_SLUGS = [
  'lil-deer',
  'storm-mage',
  'bone-monarch',
  'soul-guard',
  'gearwork',
  'troll',
  'gallant-assassin',
  'silver-sting',
];
const EXPECTED_UPCOMING_AWAKENING_SLUGS = ['doomsday-envoy', 'zeus'];
const EXPECTED_AWAKENING_STATS = {
  'doomsday-envoy': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'zeus': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'slaughterflower': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'little': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'axe-monarch': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'divine-bull': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'selena': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'swordmaster': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'sorcerer': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'queen-of-pain': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'dark-knight': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'storm-bear': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'nemesis': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'shadow-fiend': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'apespear': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'undead-lord': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'dark-raven': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'enchantress': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'voodoo-doctor': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'medusa': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'phoenix': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'mageblade': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'demon-warlock': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'lil-naga': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'bone-mage': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'blue-pudge': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'silencer': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'brewmaster': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'icy': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'captain': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'shadow': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'dark-prophet': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'vulcano': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'white-tiger': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'centaur': { strength: 27, agility: 15, intelligence: 20, hp: 840, physicalAttack: 70, magicPower: 47 },
  'swiftwind': { strength: 20, agility: 15, intelligence: 27, hp: 570, physicalAttack: 67, magicPower: 185 },
  'electric-soul': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'sniper': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'venom-dragon': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
  'phantom-assassin': { strength: 20, agility: 27, intelligence: 15, hp: 570, physicalAttack: 150, magicPower: 47 },
};
const AWAKENING_STAT_KEYS = ['strength', 'agility', 'intelligence', 'hp', 'physicalAttack', 'magicPower'];
const RELEASE_BANNER_IMAGES = {
  morphling: 'images/releases/morphling-banner.jpg',
  dome: 'images/releases/dome-banner.jpg',
};
const GLOBAL_SCHEDULE_COUNT = 39;
const GLOBAL_CHEST3_UPCOMING = 10;
const GLOBAL_CHEST3_IN = 29;
const GLOBAL_SCHEDULE_AS_OF = '2026-12-29';
const BEAST_KING_CHEST3_DATE = '2026-12-14';
const BUGSY_CHEST3_DATE = '2026-11-23';
const BUGSY_ORDER = 28;
const BEAST_KING_ORDER = 29;
const CHEST3_CADENCE_DAYS = 21;
const MORPHLING_GLOBAL_DATE = '2027-01-05';
const FORECAST_GLOBAL_CADENCE_DAYS = 21;
const FORECAST_SOUL_CHEST3_MONTHS = 6;
const EXPECTED_FORECAST_HERO_SLUGS = [
  'weaver',
  'abyss-lord',
  'swordmaster-kenshin-syu',
  'chen',
  'earth-spirit',
  'puppet-butcher-sbut',
  'jim',
  'gyrocopter',
  'naix',
  'phantom-assassin-reverse-blade-spa',
  'roshan',
  'visage',
  'legion-commander',
  'batrider',
];
const EXPECTED_FORECAST_HERO_NAMES = [
  'Weaver',
  'Abyss Lord',
  'Swordmaster Kenshin',
  'Chen',
  'Earth Spirit',
  'Puppet Butcher',
  'Jim',
  'Gyrocopter',
  'Naix',
  'Phantom Assassin Reverse Blade',
  'Roshan',
  'Visage',
  'Legion Commander',
  'Batrider',
];
const EXPECTED_FORECAST_FEATURED_AWAKENINGS = ['doomsday-envoy', 'zeus'];
const EXPECTED_FORECAST_AWAKENING_DATE = '2027-01-04';
const EXPECTED_FORECAST_PENDING_AWAKENINGS = 8;
const EXPECTED_FORECAST_AWAKENING_PRIORITY = [
  'lil-deer',
  'storm-mage',
  'bone-monarch',
  'soul-guard',
  'gearwork',
  'troll',
  'gallant-assassin',
  'silver-sting',
];
const EXPECTED_FORECAST_PENDING_AWAKENING_NAMES = [
  "Lil' Deer",
  'Storm Mage',
  'Bone Monarch',
  'Soul Guard',
  'Gearwork',
  'Troll',
  'Gallant Assassin',
  'Silver Sting',
];
const EXPECTED_FORECAST_PENDING_AWAKENING_EN = [
  'Deep Forest Healing Staff',
  'Heaven-Slaying Holy Staff',
  'Immortal King’s Ring',
  'Soul Prison Mirror',
  'Molten Core Drill',
  'Twin Headhunter Axes',
  'Energy Refraction',
  'Silver Frost Judgement',
];
const EXCLUDED_FORECAST_AWAKENING_SLUGS = ['little', 'blue-pudge', 'pudge', 'phantom-assassin'];
const EXPECTED_FORECAST_UNIQUE_GEAR = [
  'ghost-scepter',
  'desolator',
  'scythe-of-vyse',
  'orchid-malevolence',
  'butterfly',
];
const EXPECTED_FORECAST_COMMON_GEAR = ['faerie-fire', 'yasha'];
const EXPECTED_FORECAST_GEAR_NAMES = {
  'ghost-scepter': 'Ghost Scepter',
  desolator: 'Desolator',
  'scythe-of-vyse': 'Scythe of Vyse',
  'orchid-malevolence': 'Orchid Malevolence',
  butterfly: 'Butterfly',
  'faerie-fire': 'Faerie Fire',
  yasha: 'Yasha',
};
const F2P_GUIDE_SLUG = 'f2p-lv1-80-roadmap';
const EXPECTED_F2P_HERO_CHIPS = [
  'sorcerer',
  'frost-dragon',
  'sanguine',
  'mammoth',
  'chaos-knight',
  'doomsday-envoy',
  'serpent',
  'sand-lord',
  'slaughterflower',
  'spectre',
  'centaur',
  'white-tiger',
  'lich-queen',
  'shadow-fiend',
  'blue-doom',
  'troll',
  'little',
  'valkyrie',
  'vulcano',
  'shadow',
  'lil-deer',
  'zeus',
  'captain',
  'phantom-assassin',
  'phoenix',
  'sniper',
  'nemesis',
  'voodoo-doctor',
  'apespear',
  'electric-soul',
  'swiftwind',
  'selena',
  'dark-raven',
  'dark-knight',
  'medusa',
  'axe-monarch',
  'swordmaster',
  'queen-of-pain',
];
const EXPECTED_F2P_KEY_PHRASES_VI = [
  'Kinh nghiệm chơi gần 2 năm',
  'Novice Portal',
  'Minimarket',
  'Swift Strides',
  'Winged Boots',
  'Dragoncore',
  'Dwarf Arsenal',
  'Fantasy Codex',
  'Illusory Tower',
];
const EXPECTED_F2P_KEY_PHRASES_EN = [
  'Nearly 2 years of play experience',
  'Novice Portal',
  'Minimarket',
  'Swift Strides',
  'Winged Boots',
  'Dragoncore',
  'Dwarf Arsenal',
  'Fantasy Codex',
  'Illusory Tower',
];
const EXPECTED_GUIDE_BLOCKS = {
  'summon-rules': '44119b6f-d193-81c8-97f9-cbd03b19184d',
  'wish-goddess': '44119b6f-d193-81ca-a45d-cccf2359916b',
  'super-arena': '38319b6f-d193-801d-b00b-daabfea19155',
  'underground-expedition': '38319b6f-d193-807d-bd87-ded2367dac2a',
  'tower-of-mirage': '39819b6f-d193-80b8-841d-f7016fd46565',
  'ancient-forge': '3b219b6f-d193-8084-9dab-c4ad2e73874c',
  'hidden-achievements': '3de19b6f-d193-803a-840f-da231c53005e',
};
const CODE_BLOCK_ID = '44119b6f-d193-819b-af95-e122b6c6adba';
const EXPECTED_CODES = [
  'randomdraft',
  'showmethemoney',
  'greedisgood',
  'whosyourdaddy',
];
const FORBIDDEN_GLOBAL_TERMS = ['Bàn Cờ Ác Ma', 'Thần Vực Mê Cung', 'Gói nạp'];
const FORBIDDEN_GLOBAL_TERMS_EN = [
  'Demon Board',
  'Demon Chess',
  'Top-up',
  'Top up',
  'Divine Realm Maze',
  'God Realm Maze',
];

const failures = [];
function check(condition, message) {
  if (!condition) failures.push(message);
}

async function readJson(name) {
  return JSON.parse(await fs.readFile(path.join(DATA_DIR, name), 'utf8'));
}

async function fileOk(relPath) {
  if (!relPath) return false;
  const full = path.join(ROOT, 'public', relPath);
  try {
    const stat = await fs.stat(full);
    return stat.isFile() && stat.size > 1200;
  } catch {
    return false;
  }
}

async function fileExists(fullPath) {
  try {
    return (await fs.stat(fullPath)).isFile();
  } catch {
    return false;
  }
}

function addDays(iso, days) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return '';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addMonths(iso, months) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return '';
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1 + months;
  const day = Number(match[3]);
  const targetYear = year + Math.floor(monthIndex / 12);
  const targetMonth = ((monthIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

async function jpegDimensions(relPath) {
  const full = path.join(ROOT, 'public', relPath);
  try {
    const buf = await fs.readFile(full);
    if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      if (marker === 0xd9 || marker === 0xda) break;
      const length = buf.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        return {
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        };
      }
      offset += 2 + length;
    }
  } catch {
    return null;
  }
  return null;
}

async function pngDimensions(relPath) {
  const full = path.join(ROOT, 'public', relPath);
  try {
    const buf = await fs.readFile(full);
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (buf.length < 24 || !signature.every((byte, index) => buf[index] === byte)) return null;
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  } catch {
    return null;
  }
}

/** Decode an 8-bit RGBA PNG into raw pixels for transparency/color checks. */
async function pngPixels(relPath) {
  const full = path.join(ROOT, 'public', relPath);
  try {
    const buf = await fs.readFile(full);
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (buf.length < 33 || !signature.every((byte, index) => buf[index] === byte)) return null;
    let offset = 8;
    let width = 0;
    let height = 0;
    let bitDepth = 0;
    let colorType = 0;
    const idat = [];
    while (offset + 8 <= buf.length) {
      const length = buf.readUInt32BE(offset);
      const type = buf.toString('ascii', offset + 4, offset + 8);
      const dataStart = offset + 8;
      if (type === 'IHDR') {
        width = buf.readUInt32BE(dataStart);
        height = buf.readUInt32BE(dataStart + 4);
        bitDepth = buf[dataStart + 8];
        colorType = buf[dataStart + 9];
      } else if (type === 'IDAT') {
        idat.push(buf.subarray(dataStart, dataStart + length));
      } else if (type === 'IEND') {
        break;
      }
      offset = dataStart + length + 4;
    }
    if (colorType !== 6 || bitDepth !== 8) return null;
    const raw = inflateSync(Buffer.concat(idat));
    const bpp = 4;
    const stride = width * bpp;
    if (raw.length < height * (stride + 1)) return null;
    const pixels = Buffer.alloc(height * stride);
    for (let y = 0; y < height; y += 1) {
      const filter = raw[y * (stride + 1)];
      const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
      const out = pixels.subarray(y * stride, (y + 1) * stride);
      const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;
      for (let x = 0; x < stride; x += 1) {
        const left = x >= bpp ? out[x - bpp] : 0;
        const up = prev ? prev[x] : 0;
        const upLeft = prev && x >= bpp ? prev[x - bpp] : 0;
        let value = row[x];
        if (filter === 1) value += left;
        else if (filter === 2) value += up;
        else if (filter === 3) value += Math.floor((left + up) / 2);
        else if (filter === 4) {
          const p = left + up - upLeft;
          const pa = Math.abs(p - left);
          const pb = Math.abs(p - up);
          const pc = Math.abs(p - upLeft);
          value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
        }
        out[x] = value & 0xff;
      }
    }
    return { width, height, pixels };
  } catch {
    return null;
  }
}

const heroesFile = await readJson('heroes.json');
const scheduleFile = await readJson('schedule.json');
const forecastFile = await readJson('forecast.json');
const equipmentFile = await readJson('equipment.json');
const bossesFile = await readJson('bosses.json');
const releasesFile = await readJson('releases.json');
const guidesFile = await readJson('guides.json');
const codesFile = await readJson('codes.json');
const promotionGearFile = await readJson('promotionGear.json');

// ---- Promotion Gear data + internal-only Chinese name map -----------------
// Root-level data/promotion-zh-map.json is a translation/extraction reference
// only. It must cover all 250 promotion items and must never be referenced by
// src/ (or shipped in dist/). src/data/promotionGear.json stays icon-only with
// zero CJK; unreleased heroes are stored with `hidden: true`.
const promoItems = promotionGearFile.items ?? {};
const promoIds = Object.keys(promoItems).sort();
const expectedPromoIds = Array.from(
  { length: PROMOTION_ITEM_COUNT },
  (_, index) => `promo-${String(index + 1).padStart(2, '0')}`,
);
const expectedPromoIdsSorted = expectedPromoIds.slice().sort();
check(
  promoIds.length === PROMOTION_ITEM_COUNT,
  `promotionGear.json must contain ${PROMOTION_ITEM_COUNT} items, found ${promoIds.length}`,
);
check(
  promoIds.length === expectedPromoIds.length &&
    promoIds.every((id, index) => id === expectedPromoIdsSorted[index]),
  `promotionGear.json item keys must be promo-01..promo-${PROMOTION_ITEM_COUNT} sequentially`,
);

let promoRecipeCount = 0;
for (const id of promoIds) {
  const item = promoItems[id];
  check(
    Boolean(item && typeof item === 'object' && !Array.isArray(item)),
    `promotionGear.json ${id}: item must be an object`,
  );
  if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
  const keys = Object.keys(item).sort();
  check(
    keys.join(',') === 'id,image,rarity' || keys.join(',') === 'id,image,rarity,recipe',
    `promotionGear.json ${id}: item must be icon-only { id, rarity, image, recipe? }, found ${keys.join(', ')}`,
  );
  check(item.id === id, `promotionGear.json ${id}: id field mismatch (${JSON.stringify(item.id)})`);
  check(
    PROMOTION_RARITIES.includes(item.rarity),
    `promotionGear.json ${id}: invalid rarity ${JSON.stringify(item.rarity)}`,
  );
  check(
    item.image === `images/promotion-items/${id}.jpg`,
    `promotionGear.json ${id}: image must be images/promotion-items/${id}.jpg, found ${JSON.stringify(item.image)}`,
  );
  check(
    keys.every((key) => !CJK_RE.test(`${key}${typeof item[key] === 'string' ? item[key] : ''}`)),
    `promotionGear.json ${id}: item data must contain zero CJK characters`,
  );
  check(
    !('name' in item) && !('sources' in item) && !('stats' in item) && !('gold' in item) && !('levelReq' in item),
    `promotionGear.json ${id}: icon-only items must not carry names/sources/stats/gold/levelReq`,
  );
  check(await fileOk(item.image), `promotionGear.json ${id}: missing local icon artwork ${item.image}`);
  const dims = await jpegDimensions(item.image);
  check(
    dims?.width === PROMOTION_IMAGE_SIZE && dims?.height === PROMOTION_IMAGE_SIZE,
    `promotionGear.json ${id}: icon must be a ${PROMOTION_IMAGE_SIZE}x${PROMOTION_IMAGE_SIZE} JPEG, found ${JSON.stringify(dims)}`,
  );
  if (Array.isArray(item.recipe)) {
    promoRecipeCount += 1;
    check(
      item.recipe.length >= 2,
      `promotionGear.json ${id}: recipe must contain at least 2 ingredients`,
    );
    const seenIngredients = new Set();
    for (const entry of item.recipe) {
      check(
        Boolean(entry && typeof entry === 'object' && !Array.isArray(entry)),
        `promotionGear.json ${id}: recipe entry must be an object`,
      );
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const entryKeys = Object.keys(entry).sort();
      check(
        entryKeys.join(',') === 'itemId,qty',
        `promotionGear.json ${id}: recipe entry schema must be { itemId, qty }, found ${entryKeys.join(', ')}`,
      );
      check(
        typeof entry.itemId === 'string' && Boolean(promoItems[entry.itemId]),
        `promotionGear.json ${id}: recipe references unknown itemId ${JSON.stringify(entry.itemId)}`,
      );
      check(
        Number.isInteger(entry.qty) && entry.qty >= 1,
        `promotionGear.json ${id}: recipe qty must be a positive integer, found ${JSON.stringify(entry.qty)}`,
      );
      check(
        !seenIngredients.has(entry.itemId),
        `promotionGear.json ${id}: duplicate recipe ingredient ${entry.itemId}`,
      );
      seenIngredients.add(entry.itemId);
    }
  } else {
    check(
      !('recipe' in item),
      `promotionGear.json ${id}: recipe field must be omitted when empty`,
    );
  }
}
check(
  promoRecipeCount === PROMOTION_RECIPE_COUNT,
  `promotionGear.json must contain ${PROMOTION_RECIPE_COUNT} recipes, found ${promoRecipeCount}`,
);

const promoHeroEntries = promotionGearFile.heroes ?? {};
const promoHeroSlugs = Object.keys(promoHeroEntries);
const heroSlugsEarly = new Set((heroesFile.heroes ?? []).map((hero) => hero.slug));
check(
  promoHeroSlugs.length === PROMOTION_VISIBLE_HERO_SLUGS.length + PROMOTION_HIDDEN_HERO_SLUGS.length,
  `promotionGear.json heroes must contain ${PROMOTION_VISIBLE_HERO_SLUGS.length} visible + ${PROMOTION_HIDDEN_HERO_SLUGS.length} hidden hero entries, found ${promoHeroSlugs.length}`,
);
for (const slug of PROMOTION_VISIBLE_HERO_SLUGS) {
  check(
    Boolean(promoHeroEntries[slug]),
    `promotionGear.json missing visible promotion hero ${slug}`,
  );
  check(
    heroSlugsEarly.has(slug),
    `visible promotion hero ${slug} must exist in heroes.json`,
  );
  check(
    promoHeroEntries[slug]?.hidden !== true,
    `visible promotion hero ${slug} must not be marked hidden`,
  );
}
for (const slug of PROMOTION_HIDDEN_HERO_SLUGS) {
  check(
    promoHeroEntries[slug]?.hidden === true,
    `hidden unreleased promotion hero ${slug} must be stored with hidden: true`,
  );
  check(
    !heroSlugsEarly.has(slug),
    `hidden unreleased promotion hero ${slug} must not be added to heroes.json`,
  );
}
for (const slug of promoHeroSlugs) {
  const entry = promoHeroEntries[slug];
  check(
    Boolean(entry && typeof entry === 'object' && !Array.isArray(entry)),
    `promotionGear.json hero ${slug}: entry must be an object`,
  );
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
  const heroKeys = Object.keys(entry).sort();
  check(
    heroKeys.join(',') === 'ranks' || heroKeys.join(',') === 'hidden,ranks',
    `promotionGear.json hero ${slug}: schema must be { ranks, hidden? }, found ${heroKeys.join(', ')}`,
  );
  if ('hidden' in entry) {
    check(
      entry.hidden === true,
      `promotionGear.json hero ${slug}: hidden must be true when present`,
    );
  }
  const isHidden = entry.hidden === true;
  check(
    isHidden ? !heroSlugsEarly.has(slug) : heroSlugsEarly.has(slug),
    `promotionGear.json hero ${slug}: hidden flag must match heroes.json membership`,
  );
  check(
    Boolean(entry.ranks && typeof entry.ranks === 'object' && !Array.isArray(entry.ranks)),
    `promotionGear.json hero ${slug}: ranks must be an object`,
  );
  if (!entry.ranks || typeof entry.ranks !== 'object' || Array.isArray(entry.ranks)) continue;
  const rankKeys = Object.keys(entry.ranks).sort();
  const expectedRankKeys = [...PROMOTION_RANK_ORDER].sort();
  check(
    rankKeys.length === PROMOTION_RANK_COUNT && rankKeys.every((key, index) => key === expectedRankKeys[index]),
    `promotionGear.json hero ${slug}: ranks must contain exactly ${PROMOTION_RANK_COUNT} keys (${PROMOTION_RANK_ORDER.join(', ')}), found ${rankKeys.join(', ')}`,
  );
  for (const rank of PROMOTION_RANK_ORDER) {
    const ids = entry.ranks[rank];
    check(
      Array.isArray(ids) && ids.length === 6,
      `promotionGear.json hero ${slug} rank ${rank}: expected 6 item ids, found ${Array.isArray(ids) ? ids.length : typeof ids}`,
    );
    if (!Array.isArray(ids)) continue;
    for (const itemId of ids) {
      check(
        typeof itemId === 'string' && Boolean(promoItems[itemId]),
        `promotionGear.json hero ${slug} rank ${rank}: unknown itemId ${JSON.stringify(itemId)}`,
      );
    }
  }
}
const promoMeta = promotionGearFile.meta ?? {};
check(promoMeta.hero === promoHeroSlugs.join(', '), `promotionGear.json meta.hero must be "${promoHeroSlugs.join(', ')}"`);
check(promoMeta.rankCount === PROMOTION_RANK_COUNT, `promotionGear.json meta.rankCount must be ${PROMOTION_RANK_COUNT}`);
check(promoMeta.itemCount === promoIds.length, 'promotionGear.json meta.itemCount is stale');
check(promoMeta.recipeCount === promoRecipeCount, 'promotionGear.json meta.recipeCount is stale');
check(promoMeta.imageSize === PROMOTION_IMAGE_SIZE, `promotionGear.json meta.imageSize must be ${PROMOTION_IMAGE_SIZE}`);

const promotionMapRaw = await fs.readFile(PROMOTION_MAP_PATH, 'utf8').catch(() => null);
check(Boolean(promotionMapRaw), 'data/promotion-zh-map.json must exist at root data/ (internal-only)');
if (promotionMapRaw) {
  let promotionMap = null;
  try {
    promotionMap = JSON.parse(promotionMapRaw);
  } catch {
    check(false, 'data/promotion-zh-map.json must be valid JSON');
  }
  if (promotionMap && typeof promotionMap === 'object' && !Array.isArray(promotionMap)) {
    const mapIds = Object.keys(promotionMap).sort();
    check(
      mapIds.length === promoIds.length && mapIds.every((id, index) => id === promoIds[index]),
      `data/promotion-zh-map.json keys must exactly match promotionGear.json (${promoIds.length} items), found ${mapIds.length}`,
    );
    const seenZh = new Map();
    for (const id of promoIds) {
      const entry = promotionMap[id];
      check(
        Boolean(entry && typeof entry === 'object' && !Array.isArray(entry)),
        `data/promotion-zh-map.json ${id}: entry must be an object`,
      );
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const keys = Object.keys(entry).sort();
      check(
        keys.length === 3 && keys[0] === 'en' && keys[1] === 'rarity' && keys[2] === 'zh',
        `data/promotion-zh-map.json ${id}: schema must be exactly { zh, en, rarity }, found ${keys.join(', ')}`,
      );
      check(
        typeof entry.zh === 'string' && PROMOTION_MAP_ZH_RE.test(entry.zh),
        `data/promotion-zh-map.json ${id}: zh must be a clean Simplified Chinese name, found ${JSON.stringify(entry.zh)}`,
      );
      check(
        entry.en === null,
        `data/promotion-zh-map.json ${id}: en must be null for the future English fill-in, found ${JSON.stringify(entry.en)}`,
      );
      check(
        entry.rarity === promoItems[id]?.rarity,
        `data/promotion-zh-map.json ${id}: rarity ${JSON.stringify(entry.rarity)} must match promotionGear.json ${JSON.stringify(promoItems[id]?.rarity)}`,
      );
      if (typeof entry.zh === 'string') {
        if (seenZh.has(entry.zh)) {
          check(
            false,
            `data/promotion-zh-map.json duplicate zh ${JSON.stringify(entry.zh)} for ${seenZh.get(entry.zh)} and ${id}`,
          );
        } else {
          seenZh.set(entry.zh, id);
        }
      }
    }
    check(
      seenZh.size === promoIds.length,
      `data/promotion-zh-map.json must have ${promoIds.length} unique Chinese names, found ${seenZh.size}`,
    );
  } else {
    check(false, 'data/promotion-zh-map.json must be a JSON object keyed by promo-XX');
  }
}
async function checkSrcHasNoPromotionMapRef(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await checkSrcHasNoPromotionMapRef(full);
    } else if (/\.(ts|tsx|js|jsx|mjs|cjs|json|css|html)$/i.test(entry.name)) {
      const text = await fs.readFile(full, 'utf8');
      check(
        !/promotion-zh-map/i.test(text),
        `src/ must never reference internal-only data/promotion-zh-map.json: ${path.relative(ROOT, full)}`,
      );
    }
  }
}
await checkSrcHasNoPromotionMapRef(path.join(ROOT, 'src'));

const heroes = heroesFile.heroes;
const schedule = scheduleFile.entries;
const equipment = equipmentFile.items;
const bosses = bossesFile.bosses;
const releases = releasesFile.releases || [];
const currentReleases = releases.filter((release) => release.status === 'live');
const upcomingReleases = releases.filter((release) => release.status === 'upcoming');
const pastReleases = releasesFile.past || [];

// ---- Counts ---------------------------------------------------------------
check(
  heroes.length === TOTAL_HERO_COUNT,
  `expected ${TOTAL_HERO_COUNT} Global heroes (110 released + upcoming Morphling), found ${heroes.length}`,
);
check(schedule.length === GLOBAL_SCHEDULE_COUNT, `expected ${GLOBAL_SCHEDULE_COUNT} Global schedule rows, found ${schedule.length}`);
check(equipment.length === 12, `expected 12 gear items (7 Unique + 5 Common), found ${equipment.length}`);
check(bosses.length === 12, `expected 12 Eternal Dream bosses, found ${bosses.length}`);
check(heroesFile.meta.count === heroes.length, 'heroes.json meta.count is stale');
check(heroesFile.meta.withImages === heroes.length, 'heroes.json meta.withImages is stale');
check(heroesFile.meta.cutoff?.removedUnreleasedHeroes === UNRELEASED_HERO_SLUGS.length, 'heroes.json meta.cutoff.removedUnreleasedHeroes is stale');
check(scheduleFile.meta.count === schedule.length, 'schedule.json meta.count is stale');
check(scheduleFile.meta.upcoming === GLOBAL_CHEST3_UPCOMING, `schedule.json meta.upcoming must be ${GLOBAL_CHEST3_UPCOMING}, found ${scheduleFile.meta.upcoming}`);
check(scheduleFile.meta.inChest === GLOBAL_CHEST3_IN, `schedule.json meta.inChest must be ${GLOBAL_CHEST3_IN}, found ${scheduleFile.meta.inChest}`);
check(
  scheduleFile.meta.upcoming + scheduleFile.meta.inChest === schedule.length,
  'schedule.json meta Soul Chest III counts must sum to entry count',
);
check(heroesFile.meta.withAwakening === Object.keys(EXPECTED_AWAKENING_HEROES).length, 'heroes.json meta.withAwakening is stale');
check(equipmentFile.meta.count === equipment.length, 'equipment.json meta.count is stale');
check(equipmentFile.meta.unique === 7 && equipmentFile.meta.common === 5, 'equipment.json meta unique/common counts are stale');
check(equipmentFile.meta.cutoff?.commonGear === 5, 'equipment.json meta.cutoff.commonGear is stale');
check(Array.isArray(releasesFile.releases), 'releases.json must expose a releases array');
check(releases.length === 2, `expected 2 release hub entries, found ${releases.length}`);
check(currentReleases.length === 1, `expected 1 LIVE release, found ${currentReleases.length}`);
check(upcomingReleases.length === 1, `expected 1 upcoming release, found ${upcomingReleases.length}`);
check(
  pastReleases.length === 0,
  `expected no pre-Dome past releases, found ${pastReleases.length}`,
);
check(
  CURATED_RELEASE_SLUGS.every((slug) => releases.some((release) => release.slug === slug)) &&
    releases.length === CURATED_RELEASE_SLUGS.length,
  `expected only curated releases ${CURATED_RELEASE_SLUGS.join(', ')}, found ${releases.map((release) => release.slug).join(', ')}`,
);
check(releases[0]?.status === 'upcoming', 'releases[0] must be the upcoming Morphling release');
check(releasesFile.meta.currentCount === currentReleases.length, 'releases.json meta.currentCount is stale');
check(releasesFile.meta.upcomingCount === upcomingReleases.length, 'releases.json meta.upcomingCount is stale');
check(releasesFile.meta.upcomingVersion === 'Morphling', 'releases.json meta.upcomingVersion must be Morphling');
check(releasesFile.meta.pastCount === pastReleases.length, 'releases.json meta.pastCount is stale');

// ---- Hero cutoff ----------------------------------------------------------
const heroSlugs = new Set(heroes.map((hero) => hero.slug));
for (const slug of REMOVED_HERO_SLUGS) {
  check(!heroSlugs.has(slug), `CN-future hero still present in heroes.json: ${slug}`);
  check(
    !schedule.some((entry) => entry.heroSlug === slug || entry.slug === slug),
    `CN-future hero still present in schedule.json: ${slug}`,
  );
}
for (const slug of UPCOMING_HERO_SLUGS) {
  check(heroSlugs.has(slug), `upcoming hero must be published in heroes.json: ${slug}`);
}
for (const slug of UNRELEASED_HERO_SLUGS) {
  check(!heroSlugs.has(slug), `unreleased hero still present in heroes.json: ${slug}`);
  check(
    !schedule.some((entry) => entry.heroSlug === slug || entry.slug === slug),
    `unreleased hero still present in schedule.json: ${slug}`,
  );
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'svg']) {
    check(
      !(await fileExists(path.join(IMAGES_DIR, 'heroes', `${slug}.${ext}`))),
      `unreleased hero image still present: ${slug}.${ext}`,
    );
  }
}
for (const hero of heroes) {
  check(
    !UNRELEASED_HERO_NAMES.some((name) => name.toLowerCase() === String(hero.name || '').trim().toLowerCase()),
    `unreleased hero name still present: ${hero.name}`,
  );
}
for (const hero of heroes) {
  check(
    !REMOVED_NAME_PATTERNS.some((pattern) => pattern.test(hero.name)),
    `CN-future hero name still present: ${hero.name}`,
  );
  check(!hero.startDate || hero.startDate <= HERO_CUTOFF_DATE, `hero startDate after cutoff: ${hero.name} (${hero.startDate})`);
}
for (const entry of schedule) {
  check(entry.limitedStart <= HERO_CUTOFF_DATE, `schedule entry after cutoff: ${entry.name} (${entry.limitedStart})`);
}

// ---- Global schedule (raw CN dates are never rendered) --------------------
check(scheduleFile.meta.globalAsOf === GLOBAL_SCHEDULE_AS_OF, `schedule.json meta.globalAsOf must be ${GLOBAL_SCHEDULE_AS_OF}`);
check(
  scheduleFile.meta.globalLastEntered === 'beast-king',
  `schedule.json meta.globalLastEntered must be beast-king, found ${scheduleFile.meta.globalLastEntered}`,
);
check(
  scheduleFile.meta.globalLastEnteredDate === BEAST_KING_CHEST3_DATE,
  `schedule.json meta.globalLastEnteredDate must be ${BEAST_KING_CHEST3_DATE}`,
);
check(
  Array.isArray(heroesFile.meta.cutoff?.upcomingAwakening) &&
    JSON.stringify(heroesFile.meta.cutoff.upcomingAwakening) ===
      JSON.stringify(EXPECTED_UPCOMING_AWAKENING_SLUGS),
  `heroes.json meta.cutoff.upcomingAwakening must be ${JSON.stringify(EXPECTED_UPCOMING_AWAKENING_SLUGS)}`,
);
check(
  Array.isArray(scheduleFile.meta.cutoff?.upcomingAwakening) &&
    JSON.stringify(scheduleFile.meta.cutoff.upcomingAwakening) ===
      JSON.stringify(EXPECTED_UPCOMING_AWAKENING_SLUGS),
  `schedule.json meta.cutoff.upcomingAwakening must be ${JSON.stringify(EXPECTED_UPCOMING_AWAKENING_SLUGS)}`,
);
const globalOrders = schedule.map((entry) => entry.globalOrder).sort((a, b) => a - b);
check(
  globalOrders.every((order, index) => order === index + 1),
  `schedule.globalOrder must cover 1..${GLOBAL_SCHEDULE_COUNT} uniquely`,
);
check(
  schedule.filter((entry) => entry.globalChest3Status === 'in').length === GLOBAL_CHEST3_IN,
  'schedule Global Soul Chest III in-chest count mismatch',
);
check(
  schedule.filter((entry) => entry.globalChest3Status === 'upcoming').length === GLOBAL_CHEST3_UPCOMING,
  'schedule Global Soul Chest III upcoming count mismatch',
);
for (const entry of schedule) {
  check(Boolean(entry.heroSlug && heroSlugs.has(entry.heroSlug)), `schedule entry hero missing from heroes.json: ${entry.slug}`);
  check(
    /^\d{4}-\d{2}-\d{2}$/.test(entry.globalStart || '') && /^\d{4}-\d{2}-\d{2}$/.test(entry.globalEnd || ''),
    `schedule ${entry.slug}: Global banner window must be ISO dates`,
  );
  check(entry.globalStart <= entry.globalEnd, `schedule ${entry.slug}: globalStart must be <= globalEnd`);
  check(
    entry.globalStart >= '2024-12-06' && entry.globalEnd <= '2027-01-25',
    `schedule ${entry.slug}: Global window out of range (${entry.globalStart}..${entry.globalEnd})`,
  );
  check(
    entry.globalStart !== entry.limitedStart && entry.globalEnd !== entry.limitedEnd,
    `schedule ${entry.slug}: Global dates must not copy raw CN dates`,
  );
  check(typeof entry.globalStartConfirmed === 'boolean', `schedule ${entry.slug}: globalStartConfirmed must be boolean`);
  check(typeof entry.globalEndConfirmed === 'boolean', `schedule ${entry.slug}: globalEndConfirmed must be boolean`);
  check(
    entry.globalChest3Status === 'in' || entry.globalChest3Status === 'upcoming',
    `schedule ${entry.slug}: invalid globalChest3Status ${entry.globalChest3Status}`,
  );
  check(
    typeof entry.globalChest3DateConfirmed === 'boolean',
    `schedule ${entry.slug}: globalChest3DateConfirmed must be boolean`,
  );
  if (entry.globalChest3Status === 'upcoming') {
    check(Boolean(entry.globalChest3Date), `schedule ${entry.slug}: upcoming Soul Chest III date missing`);
    check(
      entry.globalChest3Date > GLOBAL_SCHEDULE_AS_OF,
      `schedule ${entry.slug}: upcoming Soul Chest III date must be after as-of date`,
    );
    if (!entry.globalChest3DateConfirmed) {
      const expectedDate = addDays(
        BEAST_KING_CHEST3_DATE,
        (entry.globalOrder - BEAST_KING_ORDER) * CHEST3_CADENCE_DAYS,
      );
      check(
        entry.globalChest3Date === expectedDate,
        `schedule ${entry.slug}: unconfirmed Soul Chest III date must follow the 3-week cadence after Beast King (${expectedDate})`,
      );
    }
  } else if (entry.globalChest3Date) {
    check(
      entry.globalChest3Date <= GLOBAL_SCHEDULE_AS_OF,
      `schedule ${entry.slug}: in-chest date must not be after as-of date`,
    );
  }
  if (entry.globalChest3DateConfirmed) {
    check(
      entry.slug === 'beast-king' && entry.globalChest3Date === BEAST_KING_CHEST3_DATE,
      `only Beast King may carry a confirmed Soul Chest III date (${BEAST_KING_CHEST3_DATE})`,
    );
  }
}
const beastKingEntry = schedule.find((entry) => entry.slug === 'beast-king');
check(
  beastKingEntry?.globalOrder === BEAST_KING_ORDER &&
    beastKingEntry?.globalStart === '2026-06-20' &&
    beastKingEntry?.globalEnd === '2026-07-09' &&
    beastKingEntry?.globalChest3Status === 'in' &&
    beastKingEntry?.globalChest3Date === BEAST_KING_CHEST3_DATE &&
    beastKingEntry?.globalChest3DateConfirmed === true,
  'Beast King must follow Bugsy at Global order #29 and be confirmed in Soul Chest III on Dec 14, 2026',
);
const bugsyEntry = schedule.find((entry) => entry.slug === 'bugsy');
check(
  bugsyEntry?.globalOrder === BUGSY_ORDER &&
    bugsyEntry?.globalStart === '2026-05-31' &&
    bugsyEntry?.globalEnd === '2026-06-19' &&
    bugsyEntry?.globalChest3Status === 'in' &&
    bugsyEntry?.globalChest3Date === BUGSY_CHEST3_DATE &&
    bugsyEntry.globalChest3Date < BEAST_KING_CHEST3_DATE,
  'Bugsy must be released before Beast King (Global order #28) and already be in Soul Chest III',
);
const sanguineEntry = schedule.find((entry) => entry.slug === 'sanguine');
check(
  sanguineEntry?.globalOrder === BEAST_KING_ORDER + 1 &&
    sanguineEntry?.globalChest3Status === 'upcoming' &&
    sanguineEntry?.globalChest3Date === addDays(BEAST_KING_CHEST3_DATE, CHEST3_CADENCE_DAYS),
  'Sanguine must be the next hero estimated to enter Soul Chest III (3 weeks after Beast King)',
);
const scheduleMorphling = schedule.find((entry) => entry.slug === 'morphling');
check(
  scheduleMorphling?.globalOrder === 39 &&
    scheduleMorphling?.globalStart === '2027-01-05' &&
    scheduleMorphling?.globalChest3Status === 'upcoming',
  'Morphling must be Global order #39 with an upcoming Soul Chest III date',
);
check(
  schedule.find((entry) => entry.slug === 'dome')?.globalStart === '2026-12-15',
  'Dome Global banner must start Dec 15, 2026',
);
const forecastPageSource = await fs.readFile(path.join(ROOT, 'src', 'pages', 'ForecastPage.tsx'), 'utf8');
check(
  !/\b(?:limitedStart|limitedEnd|soulChest3Status|soulChest3PredictedDate)\b/.test(forecastPageSource),
  'ForecastPage must never reference raw CN schedule dates',
);
check(
  /globalChest3Status/.test(forecastPageSource) && /globalChest3Date/.test(forecastPageSource),
  'ForecastPage must render Global Soul Chest III fields',
);
check(
  /forecastUpcomingHeroes/.test(forecastPageSource) &&
    /forecastFeaturedAwakenings/.test(forecastPageSource) &&
    /forecastPendingAwakenings/.test(forecastPageSource) &&
    /forecastGear/.test(forecastPageSource),
  'ForecastPage must render the forecast heroes, awakenings and gear datasets',
);
check(
  !/role="tablist"|forecast-tab-|ForecastTab|setTab\(/.test(forecastPageSource) &&
    !/<table/.test(forecastPageSource),
  'ForecastPage must render the single-page 4-section icon grid (no tabs or tables)',
);
check(
  /id="upcoming-heroes"/.test(forecastPageSource) &&
    /id="soul-chest"/.test(forecastPageSource) &&
    /id="awakenings"/.test(forecastPageSource) &&
    /id="gear"/.test(forecastPageSource),
  'ForecastPage must expose the four jump anchors: #upcoming-heroes, #soul-chest, #awakenings, #gear',
);
check(
  /heroesBySlug\.get\(['"]morphling['"]\)/.test(forecastPageSource) &&
    /forecastUpcomingHeroes\.map/.test(forecastPageSource),
  'ForecastPage must lead Upcoming Heroes with Morphling before the 14 post-Morphling forecast heroes',
);
check(
  /globalChest3Status\s*===\s*['"]upcoming['"]/.test(forecastPageSource),
  'ForecastPage Soul Chest III section must render only pending (upcoming) Global limited heroes',
);
const layoutSource = await fs.readFile(path.join(ROOT, 'src', 'components', 'Layout.tsx'), 'utf8');
const homePageSource = await fs.readFile(path.join(ROOT, 'src', 'pages', 'HomePage.tsx'), 'utf8');
const appSource = await fs.readFile(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
const postbuildSource = await fs.readFile(path.join(ROOT, 'scripts', 'postbuild.mjs'), 'utf8');
const i18nSourceEarly = await fs.readFile(path.join(ROOT, 'src', 'lib', 'i18n.tsx'), 'utf8');
check(
  /to:\s*['"]\/forecast['"]/.test(layoutSource) && /key:\s*['"]forecast['"]/.test(layoutSource),
  'Sidebar TIMELINE must point its second item to /forecast',
);
check(
  /path="forecast"/.test(appSource) &&
    /path="schedule"/.test(appSource) &&
    /Navigate to="\/forecast"/.test(appSource),
  'App routes must render ForecastPage at /forecast and redirect /schedule to /forecast',
);
check(
  /to:\s*['"]\/forecast['"]/.test(homePageSource) && !/to:\s*['"]\/schedule['"]/.test(homePageSource),
  'Home shortcut must point to /forecast',
);
check(
  /['"]forecast['"]/.test(postbuildSource) && /['"]schedule['"]/.test(postbuildSource),
  'postbuild must generate static shells for both /forecast and /schedule',
);
check(
  !/Lịch tướng & Rương Hồn 3/.test(i18nSourceEarly) &&
    !/Lịch tướng & Rương Hồn 3/.test(homePageSource) &&
    !/Lịch tướng & Rương Hồn 3/.test(layoutSource) &&
    /forecast:\s*'Dự đoán'/.test(i18nSourceEarly) &&
    /forecast:\s*'Forecast'/.test(i18nSourceEarly),
  'Sidebar and Home forecast labels must be Dự đoán (VI) / Forecast (EN), replacing the old schedule label',
);
check(
  /to:\s*['"]\/guides['"]/.test(layoutSource) && /key:\s*['"]guides['"]/.test(layoutSource),
  'Sidebar RESOURCES must link to /guides (the footer reuses NAV_GROUPS)',
);
check(
  /['"]f2p-lv1-80-roadmap['"]/.test(homePageSource) &&
    /to=\{`\/guides\/\$\{featuredGuide\.slug\}`\}/.test(homePageSource) &&
    /to=\s*['"]\/guides['"]/.test(homePageSource),
  'Home must render the Featured Guide linking to /guides/f2p-lv1-80-roadmap with a subtle /guides link',
);
check(
  (await fileExists(path.join(ROOT, 'src', 'pages', 'GuidesPage.tsx'))) &&
    (await fileExists(path.join(ROOT, 'src', 'pages', 'GuideDetailPage.tsx'))),
  'Guides pages must remain in the repo and be publicly reachable',
);
const guidesPageSource = await fs.readFile(path.join(ROOT, 'src', 'pages', 'GuidesPage.tsx'), 'utf8');
const guideDetailSource = await fs.readFile(path.join(ROOT, 'src', 'pages', 'GuideDetailPage.tsx'), 'utf8');
const dataSource = await fs.readFile(path.join(ROOT, 'src', 'lib', 'data.ts'), 'utf8');
check(
  /export const guides: Guide\[\] = guidesFile\.guides\.filter\(\(guide\) => guide\.published !== false\)/.test(dataSource) &&
    /guideBySlug = new Map\(guides\.map/.test(dataSource),
  'data.ts must export only published guides and build guideBySlug from visible guides',
);
check(
  /visibleGuides\.length\s*>\s*1/.test(guidesPageSource) &&
    /showFilters &&/.test(guidesPageSource) &&
    /testId="guides-search"/.test(guidesPageSource),
  'GuidesPage must keep the category filter and search bar conditional for when more guides are published',
);
check(
  /guideBySlug\.get\(slug\)/.test(guideDetailSource) && !/guidesFile/.test(guideDetailSource),
  'GuideDetailPage must resolve guide slugs only through visible guideBySlug',
);
check(
  !/meta\.audience/.test(guidesPageSource) &&
    !/meta\.audience/.test(guideDetailSource) &&
    !/meta\.audience/.test(homePageSource) &&
    !/guide-card-audience|guide-meta-audience/.test(
      `${guidesPageSource}\n${guideDetailSource}\n${homePageSource}`,
    ),
  'Guide pages must not render an F2P audience pill/tag',
);
check(
  /filter\(\(guide\) => guide && guide\.published !== false\)/.test(postbuildSource),
  'postbuild must only pre-render static shells for published guides',
);
check(
  !/Notion|owner|chữ Hán|chữ Trung|Chinese|CJK|stripped/i.test(i18nSourceEarly),
  'i18n UI copy must not mention Notion, owner, or stripped Chinese/CJK provenance',
);
for (const dir of ['pages', 'components']) {
  for (const entry of await fs.readdir(path.join(ROOT, 'src', dir), { withFileTypes: true })) {
    if (!entry.isFile() || !/\.(tsx?|jsx?)$/.test(entry.name)) continue;
    const rel = `src/${dir}/${entry.name}`;
    const text = await fs.readFile(path.join(ROOT, rel), 'utf8');
    check(
      !/Notion|owner|chữ Hán|chữ Trung|Chinese|CJK|stripped/i.test(text),
      `public UI source must not mention Notion/owner/Chinese provenance: ${rel}`,
    );
  }
}
check(heroSlugs.has('dome'), 'Dome must be in the released heroes roster');
const boneArcher = heroes.find((hero) => hero.slug === BONE_ARCHER_SLUG);
check(Boolean(boneArcher), 'Bone Archer must be in the released heroes roster');
check(
  boneArcher?.initialStars === BONE_ARCHER_STARS,
  `Bone Archer must start at ${BONE_ARCHER_STARS} stars (found ${boneArcher?.initialStars})`,
);
check(heroSlugs.has('zeus') && heroSlugs.has('doomsday-envoy'), 'Zeus and Doomsday Envoy must stay in the released roster');

// ---- Release Forecast (Dự đoán) -------------------------------------------
const forecastHeroes = forecastFile.upcomingHeroes || [];
const forecastFeatured = forecastFile.awakenings?.featured || [];
const forecastPending = forecastFile.awakenings?.pending || [];
const forecastGearItems = forecastFile.upcomingGear || [];
check(
  forecastHeroes.length === EXPECTED_FORECAST_HERO_SLUGS.length,
  `forecast.json must list ${EXPECTED_FORECAST_HERO_SLUGS.length} upcoming post-Morphling heroes, found ${forecastHeroes.length}`,
);
check(
  JSON.stringify(forecastHeroes.map((hero) => hero.slug)) ===
    JSON.stringify(EXPECTED_FORECAST_HERO_SLUGS),
  `forecast.json upcoming hero order/slugs mismatch: ${forecastHeroes.map((hero) => hero.slug).join(', ')}`,
);
check(
  JSON.stringify(forecastHeroes.map((hero) => hero.name)) ===
    JSON.stringify(EXPECTED_FORECAST_HERO_NAMES),
  `forecast.json upcoming hero English names mismatch: ${forecastHeroes.map((hero) => hero.name).join(', ')}`,
);
check(
  forecastFile.meta?.morphlingGlobalDate === MORPHLING_GLOBAL_DATE &&
    forecastFile.meta?.globalCadenceDays === FORECAST_GLOBAL_CADENCE_DAYS &&
    forecastFile.meta?.heroCutoffDate === HERO_CUTOFF_DATE &&
    forecastFile.meta?.soulChest3Months === FORECAST_SOUL_CHEST3_MONTHS,
  'forecast.json meta must document the Morphling 2027-01-05 anchor, 3-week cadence, 2025-11-04 cutoff and +6 months Soul Chest III rule',
);
check(
  forecastFile.meta?.counts?.upcomingHeroes === forecastHeroes.length &&
    forecastFile.meta?.counts?.featuredAwakenings === EXPECTED_FORECAST_FEATURED_AWAKENINGS.length &&
    forecastFile.meta?.counts?.pendingAwakenings === EXPECTED_FORECAST_PENDING_AWAKENINGS &&
    forecastFile.meta?.counts?.gearUnique === EXPECTED_FORECAST_UNIQUE_GEAR.length &&
    forecastFile.meta?.counts?.gearCommon === EXPECTED_FORECAST_COMMON_GEAR.length &&
    forecastFile.meta?.counts?.gearTotal ===
      EXPECTED_FORECAST_UNIQUE_GEAR.length + EXPECTED_FORECAST_COMMON_GEAR.length,
  'forecast.json meta.counts is stale',
);
check(
  !/"(?:limitedStart|limitedEnd|soulChest3Status|soulChest3PredictedDate)"/.test(
    JSON.stringify(forecastFile),
  ),
  'forecast.json must not carry raw CN schedule date fields',
);
const VALID_FORECAST_ATTRIBUTES = ['strength', 'agility', 'intelligence'];
for (const [index, hero] of forecastHeroes.entries()) {
  const expectedGlobalDate = addDays(
    MORPHLING_GLOBAL_DATE,
    FORECAST_GLOBAL_CADENCE_DAYS * (index + 1),
  );
  const expectedChestDate = addMonths(expectedGlobalDate, FORECAST_SOUL_CHEST3_MONTHS);
  check(hero.cnOrder === index + 1, `forecast hero ${hero.slug}: cnOrder must be ${index + 1}`);
  check(hero.globalOrder === 40 + index, `forecast hero ${hero.slug}: globalOrder must be ${40 + index}`);
  check(
    VALID_FORECAST_ATTRIBUTES.includes(hero.attribute),
    `forecast hero ${hero.slug}: invalid attribute ${hero.attribute}`,
  );
  check(
    hero.globalReleaseDate === expectedGlobalDate,
    `forecast hero ${hero.slug}: predicted Global release must be ${expectedGlobalDate}, found ${hero.globalReleaseDate}`,
  );
  check(
    hero.soulChest3Date === expectedChestDate,
    `forecast hero ${hero.slug}: predicted Soul Chest III must be ${expectedChestDate}, found ${hero.soulChest3Date}`,
  );
  check(
    hero.globalReleaseDate > '2026-12-29' && hero.soulChest3Date > hero.globalReleaseDate,
    `forecast hero ${hero.slug}: forecast dates must be in the future`,
  );
  check(
    hero.globalReleaseConfirmed === false && hero.soulChest3Confirmed === false,
    `forecast hero ${hero.slug}: estimates must not be marked confirmed`,
  );
  check(hero.status === 'upcoming', `forecast hero ${hero.slug}: status must be upcoming`);
  check(
    hero.image === `images/forecast/${hero.slug}.jpg` && (await fileOk(hero.image)),
    `forecast hero ${hero.slug}: missing forecast portrait ${hero.image}`,
  );
  check(
    !heroSlugs.has(hero.slug),
    `forecast hero ${hero.slug} must stay out of the released Global heroes.json roster`,
  );
}

check(
  JSON.stringify(forecastFeatured.map((item) => item.slug)) ===
    JSON.stringify(EXPECTED_FORECAST_FEATURED_AWAKENINGS),
  `forecast featured awakenings must be ${EXPECTED_FORECAST_FEATURED_AWAKENINGS.join(', ')}`,
);
const EXPECTED_FORECAST_FEATURED_NAMES = {
  'doomsday-envoy': {
    name: 'Doomsday Envoy',
    vi: 'Phán Quyết Hỏa Viêm',
    en: 'Blazing Judgment',
  },
  zeus: {
    name: 'Zeus',
    vi: 'Quyền Năng Thần Sấm',
    en: 'Power of Thunder',
  },
};
for (const item of forecastFeatured) {
  const expected = EXPECTED_FORECAST_FEATURED_NAMES[item.slug];
  check(Boolean(expected), `unexpected featured awakening: ${item.slug}`);
  if (!expected) continue;
  check(item.name === expected.name, `featured awakening ${item.slug}: name mismatch ${item.name}`);
  check(
    item.awakeningName?.vi === expected.vi && item.awakeningName?.en === expected.en,
    `featured awakening ${item.slug}: VI/EN awakening name mismatch`,
  );
  check(
    item.releaseDate === EXPECTED_FORECAST_AWAKENING_DATE,
    `featured awakening ${item.slug}: releaseDate must be ${EXPECTED_FORECAST_AWAKENING_DATE}`,
  );
  check(item.globalHero === true, `featured awakening ${item.slug}: must link to a Global hero`);
  check(heroSlugs.has(item.slug), `featured awakening ${item.slug}: missing from Global heroes.json`);
  check(
    Boolean(item.image) && (await fileOk(item.image)),
    `featured awakening ${item.slug}: missing portrait ${item.image}`,
  );
}
check(
  forecastPending.length === EXPECTED_FORECAST_PENDING_AWAKENINGS,
  `forecast.json must list ${EXPECTED_FORECAST_PENDING_AWAKENINGS} remaining CN-awakened heroes, found ${forecastPending.length}`,
);
check(
  Array.isArray(forecastFile.awakenings?.excludedGlobal) &&
    EXCLUDED_FORECAST_AWAKENING_SLUGS.every((slug) =>
      forecastFile.awakenings.excludedGlobal.includes(slug),
    ) &&
    !forecastPending.some((item) => EXCLUDED_FORECAST_AWAKENING_SLUGS.includes(item.slug)) &&
    !forecastFeatured.some((item) => EXCLUDED_FORECAST_AWAKENING_SLUGS.includes(item.slug)),
  'Little, Pudge (blue-pudge / pudge) and Phantom Assassin are already awakened on Global and must be excluded from forecast awakenings',
);
check(
  JSON.stringify(
    forecastPending.slice(0, EXPECTED_FORECAST_AWAKENING_PRIORITY.length).map((item) => item.slug),
  ) === JSON.stringify(EXPECTED_FORECAST_AWAKENING_PRIORITY),
  `forecast pending awakenings must lead with the owner reference sequence ${EXPECTED_FORECAST_AWAKENING_PRIORITY.join(', ')}`,
);
const seenPendingAwakenings = new Set();
for (const item of forecastPending) {
  check(!seenPendingAwakenings.has(item.slug), `duplicate forecast awakening: ${item.slug}`);
  seenPendingAwakenings.add(item.slug);
  check(
    !EXPECTED_FORECAST_FEATURED_AWAKENINGS.includes(item.slug),
    `forecast awakening duplicate of featured hero: ${item.slug}`,
  );
  check(
    heroSlugs.has(item.slug) && item.globalHero === true,
    `forecast awakening ${item.slug}: must link to an existing Global hero page`,
  );
  validateLocalized(item.awakeningName, `forecast.awakenings/${item.slug}.awakeningName`);
  check(
    item.status === 'cn-awakened',
    `forecast awakening ${item.slug}: status must be cn-awakened`,
  );
  check(
    Boolean(item.image) && (await fileOk(item.image)),
    `forecast awakening ${item.slug}: missing portrait ${item.image}`,
  );
  check(
    heroes.find((hero) => hero.slug === item.slug)?.awakening === null,
    `forecast upcoming awakening ${item.slug} must keep awakening: null until spoiled or live`,
  );
}
check(
  JSON.stringify(forecastPending.map((item) => item.name)) ===
    JSON.stringify(EXPECTED_FORECAST_PENDING_AWAKENING_NAMES),
  `forecast pending awakening names/order mismatch: ${forecastPending.map((item) => item.name).join(', ')}`,
);
check(
  JSON.stringify(forecastPending.map((item) => item.awakeningName?.en)) ===
    JSON.stringify(EXPECTED_FORECAST_PENDING_AWAKENING_EN),
  `forecast pending awakening English names mismatch: ${forecastPending.map((item) => item.awakeningName?.en).join(', ')}`,
);
check(
  forecastPending.every((item) =>
    Boolean(item.awakeningName?.vi?.trim() && item.awakeningName?.en?.trim()),
  ),
  'every forecast awakening must include VI and EN item names',
);

check(
  JSON.stringify(
    forecastGearItems.filter((item) => item.category === 'unique').map((item) => item.slug),
  ) === JSON.stringify(EXPECTED_FORECAST_UNIQUE_GEAR),
  `forecast Unique Gear must be the 5 post-Dagon items: ${EXPECTED_FORECAST_UNIQUE_GEAR.join(', ')}`,
);
check(
  JSON.stringify(
    forecastGearItems.filter((item) => item.category === 'common').map((item) => item.slug),
  ) === JSON.stringify(EXPECTED_FORECAST_COMMON_GEAR),
  `forecast Common Gear must be ${EXPECTED_FORECAST_COMMON_GEAR.join(', ')}`,
);
check(
  forecastGearItems.length ===
    EXPECTED_FORECAST_UNIQUE_GEAR.length + EXPECTED_FORECAST_COMMON_GEAR.length,
  `forecast.json must list ${EXPECTED_FORECAST_UNIQUE_GEAR.length + EXPECTED_FORECAST_COMMON_GEAR.length} upcoming gear items, found ${forecastGearItems.length}`,
);
const seenForecastGear = new Set();
for (const item of forecastGearItems) {
  check(!seenForecastGear.has(item.slug), `duplicate forecast gear: ${item.slug}`);
  seenForecastGear.add(item.slug);
  const expectedName = EXPECTED_FORECAST_GEAR_NAMES[item.slug];
  check(Boolean(expectedName), `unexpected forecast gear: ${item.slug}`);
  check(
    item.name === expectedName && item.nameEn === expectedName,
    `forecast gear name must be English proper name: ${item.slug}`,
  );
  check(
    (item.category === 'unique' && item.tier === 1) ||
      (item.category === 'common' && item.tier === 2),
    `forecast gear category/tier mismatch: ${item.slug}`,
  );
  check(
    item.category === 'unique'
      ? EXPECTED_FORECAST_UNIQUE_GEAR.includes(item.slug)
      : EXPECTED_FORECAST_COMMON_GEAR.includes(item.slug),
    `forecast gear category mismatch: ${item.slug}`,
  );
  validateLocalized(item.summary, `forecast.upcomingGear/${item.slug}.summary`);
  check(
    item.image === `images/forecast/${item.slug}.jpg` && (await fileOk(item.image)),
    `forecast gear ${item.slug}: missing local icon ${item.image}`,
  );
  check(
    !equipment.some((equipmentItem) => equipmentItem.slug === item.slug),
    `forecast gear ${item.slug} must stay out of the released equipment.json`,
  );
  check(
    !equipment.some((equipmentItem) => equipmentItem.slug === item.slug && equipmentItem.image === `images/equipment/${item.slug}.jpg`),
    `forecast gear ${item.slug} must not reuse a released equipment image`,
  );
}
check(
  forecastFile.nextCycle?.hero?.slug === 'weaver' &&
    forecastFile.nextCycle?.hero?.date === '2027-01-26' &&
    forecastFile.nextCycle?.hero?.soulChest3Date === addMonths('2027-01-26', 6),
  'forecast nextCycle hero must be Weaver estimated 2027-01-26',
);
check(
  forecastFile.nextCycle?.soulChest3?.slug === 'sanguine' &&
    forecastFile.nextCycle?.soulChest3?.date === '2027-01-04',
  'forecast nextCycle Soul Chest III must be Sanguine estimated 2027-01-04',
);
check(
  forecastFile.nextCycle?.awakenings?.date === EXPECTED_FORECAST_AWAKENING_DATE &&
    JSON.stringify(forecastFile.nextCycle?.awakenings?.names) ===
      JSON.stringify(['Doomsday Envoy', 'Zeus']),
  'forecast nextCycle awakenings must be Doomsday Envoy & Zeus on 2027-01-04',
);
check(
  forecastFile.nextCycle?.gear?.uniqueSlugs?.length === EXPECTED_FORECAST_UNIQUE_GEAR.length &&
    forecastFile.nextCycle?.gear?.commonSlugs?.length === EXPECTED_FORECAST_COMMON_GEAR.length,
  'forecast nextCycle gear must list the 5 Unique + 2 Common upcoming items',
);
check(
  !CJK_RE.test(JSON.stringify(forecastFile)),
  'CJK characters found in forecast.json',
);

// ---- Published upcoming hero + no awakening previews ----------------------
const releasedHeroes = heroes.filter((hero) => hero.upcoming !== true);
const upcomingHeroes = heroes.filter((hero) => hero.upcoming === true);
check(
  releasedHeroes.length === RELEASED_HERO_COUNT,
  `expected ${RELEASED_HERO_COUNT} released heroes, found ${releasedHeroes.length}`,
);
check(
  upcomingHeroes.length === UPCOMING_HERO_SLUGS.length &&
    UPCOMING_HERO_SLUGS.every((slug) => upcomingHeroes.some((hero) => hero.slug === slug)),
  `expected upcoming heroes ${UPCOMING_HERO_SLUGS.join(', ')}, found ${upcomingHeroes.map((hero) => hero.slug).join(', ')}`,
);
const morphling = heroes.find((hero) => hero.slug === 'morphling');
check(Boolean(morphling), 'Morphling must be published in heroes.json');
if (morphling) {
  check(morphling.upcoming === true, 'Morphling must carry upcoming: true');
  check(morphling.attribute === 'agility', `Morphling attribute must be agility: ${morphling.attribute}`);
  check(morphling.position === 'mid', `Morphling position must be mid: ${morphling.position}`);
  check(morphling.initialStars === 3, `Morphling initialStars must be 3: ${morphling.initialStars}`);
  check(morphling.awakening === null, 'Morphling awakening must be null (unconfirmed)');
  check(morphling.image === 'images/heroes/morphling.jpg', `Morphling image mismatch: ${morphling.image}`);
  check(morphling.skills.length === 4, `Morphling must have 4 skills, found ${morphling.skills.length}`);
  check(
    morphling.skills.map((skill) => skill.slot).join(',') === '1,2,3,4',
    `Morphling skills must cover slots 1-4: ${morphling.skills.map((skill) => skill.slot).join(', ')}`,
  );
  check(
    morphling.skills.every(
      (skill) =>
        skill.description.length > 0 &&
        skill.descriptionEn.length === skill.description.length &&
        skill.upgrades.length > 0 &&
        skill.upgradesEn.length === skill.upgrades.length,
    ),
    'Morphling skills must include descriptions and upgrade tiers in both VI and EN',
  );
}

for (const hero of heroes) {
  if (hero.upcoming) {
    check(hero.slug === 'morphling', `unexpected upcoming hero: ${hero.slug}`);
  } else {
    check(!hero.upcoming, `released hero must not carry upcoming badge: ${hero.name}`);
  }
  for (const tag of FORBIDDEN_HERO_TAGS) {
    check(!hero.tags.includes(tag), `hero still carries forbidden badge tag "${tag}": ${hero.name}`);
  }
  const allowedTags = hero.tags.filter((tag) => tag === 'anniversary');
  check(allowedTags.length === hero.tags.length, `unexpected hero tags on ${hero.name}: ${hero.tags.join(', ')}`);
  if (EXPECTED_UNSPOILED_UPCOMING_AWAKENING_SLUGS.includes(hero.slug)) {
    check(
      hero.awakening === null,
      `unspoiled upcoming awakening hero must keep awakening null: ${hero.name}`,
    );
  } else if (!(hero.slug in EXPECTED_AWAKENING_HEROES)) {
    check(
      hero.awakening === null,
      `awakening must be null on heroes without verified Notion Awakening data: ${hero.name}`,
    );
  }
  check(!VI_DIACRITIC_RE.test(hero.name), `hero proper name must stay English: ${hero.name}`);
  const hasVideoSkillIcons = VIDEO_SKILL_HERO_SLUGS.includes(hero.slug);
  for (const skill of hero.skills) {
    check(Boolean(skill.nameEn), `missing English skill name on ${hero.name}: ${skill.name}`);
    check(
      Array.isArray(skill.descriptionEn) && skill.descriptionEn.length === skill.description.length,
      `descriptionEn length mismatch on ${hero.name}: ${skill.name}`,
    );
    check(
      Array.isArray(skill.upgradesEn) && skill.upgradesEn.length === skill.upgrades.length,
      `upgradesEn length mismatch on ${hero.name}: ${skill.name}`,
    );
    for (const line of [skill.nameEn, ...(skill.descriptionEn || []), ...(skill.upgradesEn || [])]) {
      check(Boolean(line && line.trim()), `empty English skill text on ${hero.name}: ${skill.name}`);
      check(
        !VI_DIACRITIC_RE.test(line || ''),
        `Vietnamese text leaked into English skill on ${hero.name}: ${line}`,
      );
    }
    if (hasVideoSkillIcons) {
      const iconPath = `images/skills/${hero.slug}-${skill.slot}.jpg`;
      check(
        skill.icon === iconPath,
        `hero ${hero.slug} skill ${skill.slot}: expected icon ${iconPath}, found ${skill.icon}`,
      );
      check(await fileOk(iconPath), `hero ${hero.slug} skill ${skill.slot}: missing icon file ${iconPath}`);
      const dims = await jpegDimensions(iconPath);
      check(
        dims?.width === SKILL_ICON_SIZE && dims?.height === SKILL_ICON_SIZE,
        `hero ${hero.slug} skill ${skill.slot}: icon must be ${SKILL_ICON_SIZE}x${SKILL_ICON_SIZE} JPEG, found ${dims?.width}x${dims?.height}`,
      );
    } else {
      check(
        skill.icon === undefined,
        `hero ${hero.slug} skill ${skill.slot}: unexpected icon for hero not extracted from the video`,
      );
    }
  }
}

// ---- Verified Vietnamese & Dota hero community aliases ---------------------
check(
  Object.keys(EXPECTED_HERO_ALIASES).length === 37,
  `expected 37 alias-bearing heroes, found ${Object.keys(EXPECTED_HERO_ALIASES).length}`,
);
const aliasHeroSlugs = heroes
  .filter((hero) => hero.aliases !== undefined)
  .map((hero) => hero.slug);
check(
  aliasHeroSlugs.length === Object.keys(EXPECTED_HERO_ALIASES).length,
  `expected exactly ${Object.keys(EXPECTED_HERO_ALIASES).length} heroes with aliases, found ${aliasHeroSlugs.length}: ${aliasHeroSlugs.join(', ')}`,
);
const seenAliases = new Map();
for (const hero of heroes) {
  const expectedAliases = EXPECTED_HERO_ALIASES[hero.slug];
  if (!expectedAliases) {
    check(
      hero.aliases === undefined,
      `unexpected aliases on hero ${hero.slug}: ${JSON.stringify(hero.aliases)}`,
    );
    continue;
  }
  check(
    Array.isArray(hero.aliases),
    `hero ${hero.slug}: aliases must be an array`,
  );
  const aliases = Array.isArray(hero.aliases) ? hero.aliases : [];
  check(
    JSON.stringify(aliases) === JSON.stringify(expectedAliases),
    `hero ${hero.slug}: aliases mismatch (expected ${JSON.stringify(expectedAliases)}, found ${JSON.stringify(hero.aliases)})`,
  );
  for (const alias of aliases) {
    check(
      typeof alias === 'string' && alias.trim().length > 0 && alias === alias.trim(),
      `hero ${hero.slug}: invalid alias ${JSON.stringify(alias)}`,
    );
    check(
      !CJK_RE.test(String(alias || '')),
      `hero ${hero.slug}: CJK characters in alias ${JSON.stringify(alias)}`,
    );
    const folded = foldText(String(alias || ''));
    const owner = seenAliases.get(folded);
    check(
      !owner || owner === hero.slug,
      `duplicate alias ${JSON.stringify(alias)} on ${hero.slug} and ${owner}`,
    );
    seenAliases.set(folded, hero.slug);
  }
  check(
    new Set(aliases.map((alias) => foldText(String(alias)))).size === aliases.length,
    `hero ${hero.slug}: duplicate aliases in list`,
  );
}
for (const slug of Object.keys(EXPECTED_HERO_ALIASES)) {
  check(
    heroes.some((hero) => hero.slug === slug),
    `alias hero missing from heroes.json: ${slug}`,
  );
}
const medusaAliases = heroes.find((hero) => hero.slug === 'medusa')?.aliases || [];
check(
  !medusaAliases.some((alias) => foldText(String(alias)) === foldText('Rắn')),
  'Medusa must not have a "Rắn" alias',
);
const bluePudgeAliases = heroes.find((hero) => hero.slug === 'blue-pudge')?.aliases || [];
check(
  !bluePudgeAliases.some((alias) => foldText(String(alias)) === foldText('Pudge')),
  'Blue Pudge must not have a "Pudge" alias',
);

// ---- Verified Morphling-patch hero awakenings ------------------------------
const awakeningHeroes = heroes.filter(
  (hero) => hero.awakening !== null && hero.awakening !== undefined,
);
for (const slug of EXPECTED_UNSPOILED_UPCOMING_AWAKENING_SLUGS) {
  const hero = heroes.find((item) => item.slug === slug);
  check(Boolean(hero), `unspoiled upcoming awakening hero missing from heroes.json: ${slug}`);
  check(
    hero?.awakening === null,
    `unspoiled upcoming awakening hero must have awakening: null: ${slug}`,
  );
}
check(
  awakeningHeroes.length === Object.keys(EXPECTED_AWAKENING_HEROES).length,
  `expected ${Object.keys(EXPECTED_AWAKENING_HEROES).length} heroes with Awakening data, found ${awakeningHeroes.length}`,
);
for (const [slug, expected] of Object.entries(EXPECTED_AWAKENING_HEROES)) {
  const hero = heroes.find((item) => item.slug === slug);
  const awakening = hero?.awakening;
  check(Boolean(hero), `${slug}: awakening hero missing from heroes.json`);
  check(
    Boolean(awakening) && typeof awakening === 'object' && !Array.isArray(awakening),
    `${slug}: missing verified Awakening object`,
  );
  if (!awakening || typeof awakening !== 'object' || Array.isArray(awakening)) continue;
  validateLocalized(awakening.name, `heroes/${slug}.awakening.name`);
  check(awakening.name?.vi === expected.vi, `heroes/${slug}: Awakening VI name mismatch: ${awakening.name?.vi}`);
  check(awakening.name?.en === expected.en, `heroes/${slug}: Awakening EN name mismatch: ${awakening.name?.en}`);
  check(awakening.level === 25, `heroes/${slug}: Awakening level must be 25, found ${awakening.level}`);
  check(
    awakening.upcoming === expected.upcoming,
    `heroes/${slug}: Awakening upcoming must be ${expected.upcoming}, found ${awakening.upcoming}`,
  );
  if (expected.upcoming) {
    check(
      awakening.releaseDate === expected.releaseDate,
      `heroes/${slug}: Awakening releaseDate must be ${expected.releaseDate}, found ${awakening.releaseDate}`,
    );
  } else {
    check(
      awakening.releaseDate === undefined,
      `heroes/${slug}: live Awakening must not carry releaseDate, found ${awakening.releaseDate}`,
    );
  }
  const statKeys = Object.keys(awakening.stats || {});
  check(
    AWAKENING_STAT_KEYS.every((key) => statKeys.includes(key)),
    `heroes/${slug}: Awakening stats must include ${AWAKENING_STAT_KEYS.join(', ')}`,
  );
  for (const key of AWAKENING_STAT_KEYS) {
    check(
      awakening.stats?.[key] === EXPECTED_AWAKENING_STATS[slug][key],
      `heroes/${slug}: Awakening stat ${key} must be ${EXPECTED_AWAKENING_STATS[slug][key]}, found ${awakening.stats?.[key]}`,
    );
  }
  check(
    Array.isArray(awakening.effects) && awakening.effects.length === 3,
    `heroes/${slug}: Awakening must list 3 bilingual effects, found ${awakening.effects?.length}`,
  );
  for (const [index, effect] of (awakening.effects || []).entries()) {
    validateLocalized(effect, `heroes/${slug}.awakening.effects[${index}]`);
  }
  if (slug === 'zeus') {
    const viEffects = (awakening.effects || []).map((effect) => effect.vi).join(' ');
    const enEffects = (awakening.effects || []).map((effect) => effect.en).join(' ');
    check(
      viEffects.includes('6 giây') &&
        viEffects.includes('9 giây') &&
        viEffects.includes('7.5%') &&
        viEffects.includes('2 ×'),
      'heroes/zeus: Awakening VI effects must include the verified Notion values',
    );
    check(
      enEffects.includes('6s') &&
        enEffects.includes('9s') &&
        enEffects.includes('7.5%') &&
        enEffects.includes('2 ×'),
      'heroes/zeus: Awakening EN effects must include the verified Notion values',
    );
  }
  if (slug === 'phantom-assassin') {
    const viEffects = (awakening.effects || []).map((effect) => effect.vi).join(' ');
    const enEffects = (awakening.effects || []).map((effect) => effect.en).join(' ');
    check(
      viEffects.includes('30% Công vật lý') &&
        viEffects.includes('6 giây') &&
        viEffects.includes('3 lần Siêu Né') &&
        viEffects.includes('100 Năng lượng') &&
        viEffects.includes('Chí mạng'),
      'heroes/phantom-assassin: Awakening VI effects must include the verified video values',
    );
    check(
      enEffects.includes('30% Physical ATK') &&
        enEffects.includes('6s') &&
        enEffects.includes('3 Super Dodges') &&
        enEffects.includes('100 Energy') &&
        enEffects.includes('result in a Crit'),
      'heroes/phantom-assassin: Awakening EN effects must include the verified video values',
    );
  }
}

// ---- Video-extracted Awakening icons (live Awaken tabs shown in video) -----
for (const hero of heroes) {
  const hasAwakenIcon = VIDEO_AWAKEN_ICON_SLUGS.includes(hero.slug);
  if (hasAwakenIcon) {
    const iconPath = `images/awaken/${hero.slug}.jpg`;
    check(
      Boolean(hero.awakening) && hero.awakening?.upcoming === false,
      `hero ${hero.slug}: Awakening icon requires a live Awakening`,
    );
    check(
      hero.awakening?.icon === iconPath,
      `hero ${hero.slug}: expected Awakening icon ${iconPath}, found ${hero.awakening?.icon}`,
    );
    check(await fileOk(iconPath), `hero ${hero.slug}: missing Awakening icon file ${iconPath}`);
    const dims = await jpegDimensions(iconPath);
    check(
      dims?.width === AWAKEN_ICON_SIZE && dims?.height === AWAKEN_ICON_SIZE,
      `hero ${hero.slug}: Awakening icon must be ${AWAKEN_ICON_SIZE}x${AWAKEN_ICON_SIZE} JPEG, found ${dims?.width}x${dims?.height}`,
    );
  } else if (hero.awakening) {
    check(
      hero.awakening.icon === undefined,
      `hero ${hero.slug}: unexpected Awakening icon (Awaken tab not shown in video)`,
    );
  }
}
for (const slug of VIDEO_SKILL_HERO_SLUGS) {
  check(heroes.some((hero) => hero.slug === slug), `video skill icon hero missing from heroes.json: ${slug}`);
}
for (const slug of VIDEO_AWAKEN_ICON_SLUGS) {
  check(
    VIDEO_SKILL_HERO_SLUGS.includes(slug),
    `video awakening icon hero must also be a skill-extracted hero: ${slug}`,
  );
}
const expectedSkillIconFiles = new Set(
  VIDEO_SKILL_HERO_SLUGS.flatMap((slug) => [1, 2, 3, 4].map((slot) => `${slug}-${slot}.jpg`)),
);
const actualSkillIconFiles = (await fs.readdir(path.join(IMAGES_DIR, 'skills')).catch(() => []))
  .filter((file) => file.endsWith('.jpg'))
  .sort();
check(
  actualSkillIconFiles.length === expectedSkillIconFiles.size &&
    actualSkillIconFiles.every((file) => expectedSkillIconFiles.has(file)),
  `public/images/skills must contain exactly ${expectedSkillIconFiles.size} extracted skill icons, found ${actualSkillIconFiles.length}`,
);
const expectedAwakenIconFiles = new Set(VIDEO_AWAKEN_ICON_SLUGS.map((slug) => `${slug}.jpg`));
const actualAwakenIconFiles = (await fs.readdir(path.join(IMAGES_DIR, 'awaken')).catch(() => []))
  .filter((file) => file.endsWith('.jpg'))
  .sort();
check(
  actualAwakenIconFiles.length === expectedAwakenIconFiles.size &&
    actualAwakenIconFiles.every((file) => expectedAwakenIconFiles.has(file)),
  `public/images/awaken must contain exactly ${expectedAwakenIconFiles.size} extracted Awakening icons, found ${actualAwakenIconFiles.length}`,
);

// ---- Hero position & initial stars ---------------------------------------
const VALID_POSITIONS = ['front', 'mid', 'back'];
const VALID_STARS = [1, 2, 3];
const limitedHeroSlugs = new Set(schedule.map((entry) => entry.heroSlug || entry.slug));
const positionCounts = { front: 0, mid: 0, back: 0 };
const starCounts = { 1: 0, 2: 0, 3: 0 };
for (const hero of heroes) {
  check(
    VALID_POSITIONS.includes(hero.position),
    `invalid or missing position on hero: ${hero.name} (${hero.position})`,
  );
  check(
    Number.isInteger(hero.initialStars) && VALID_STARS.includes(hero.initialStars),
    `invalid or missing initialStars on hero: ${hero.name} (${hero.initialStars})`,
  );
  if (hero.position in positionCounts) positionCounts[hero.position] += 1;
  if (hero.initialStars in starCounts) starCounts[hero.initialStars] += 1;
  if (limitedHeroSlugs.has(hero.slug)) {
    check(hero.initialStars === 3, `post-launch limited hero must start at 3 stars: ${hero.name} (${hero.initialStars})`);
  }
}
check(
  positionCounts.front + positionCounts.mid + positionCounts.back === heroes.length,
  'every hero must have a valid position',
);
check(
  starCounts[1] + starCounts[2] + starCounts[3] === heroes.length,
  'every hero must have a valid initial star tier',
);

// ---- Hero elements (Fire / Ice / Lightning) -------------------------------
const expectedElementBySlug = new Map();
for (const element of VALID_HERO_ELEMENTS) {
  for (const slug of EXPECTED_ELEMENT_SLUGS[element]) {
    check(!expectedElementBySlug.has(slug), `duplicate hero in element expectations: ${slug}`);
    expectedElementBySlug.set(slug, element);
  }
}
for (const slug of EXPECTED_NULL_ELEMENT_SLUGS) {
  check(!expectedElementBySlug.has(slug), `hero listed as both element and null: ${slug}`);
  expectedElementBySlug.set(slug, null);
}
check(
  expectedElementBySlug.size === heroes.length,
  `element expectation map must cover all ${heroes.length} heroes, found ${expectedElementBySlug.size}`,
);
for (const hero of heroes) {
  check(
    Object.prototype.hasOwnProperty.call(hero, 'element'),
    `missing element field on hero: ${hero.name}`,
  );
  check(
    hero.element === null || VALID_HERO_ELEMENTS.includes(hero.element),
    `invalid element on hero ${hero.name}: ${JSON.stringify(hero.element)}`,
  );
  check(
    expectedElementBySlug.has(hero.slug),
    `hero missing from element expectation map: ${hero.slug}`,
  );
  check(
    expectedElementBySlug.get(hero.slug) === hero.element,
    `element mismatch on hero ${hero.name} (${hero.slug}): expected ${JSON.stringify(expectedElementBySlug.get(hero.slug))}, found ${JSON.stringify(hero.element)}`,
  );
}
for (const [slug, element] of Object.entries(EXPECTED_ELEMENT_OVERRIDES)) {
  const hero = heroes.find((item) => item.slug === slug);
  check(Boolean(hero), `confirmed element override hero missing from heroes.json: ${slug}`);
  check(
    hero?.element === element,
    `confirmed element override mismatch for ${slug}: expected ${element}, found ${hero?.element}`,
  );
}
const nullElementHeroes = heroes.filter((hero) => hero.element === null);
check(
  nullElementHeroes.length === EXPECTED_NULL_ELEMENT_SLUGS.length &&
    EXPECTED_NULL_ELEMENT_SLUGS.every((slug) =>
      nullElementHeroes.some((hero) => hero.slug === slug),
    ),
  `only ${EXPECTED_NULL_ELEMENT_SLUGS.join(', ')} may keep element null, found ${nullElementHeroes.map((hero) => hero.slug).join(', ') || 'none'}`,
);
check(
  !heroes.some((hero) => hero.slug === 'golem'),
  'Golem is unreleased and must not be present in heroes.json',
);
for (const [element, relPath] of Object.entries(ELEMENT_ICON_PATHS)) {
  const full = path.join(ROOT, 'public', relPath);
  check(await fileExists(full), `missing element icon file: ${relPath}`);
  check(await fileOk(relPath), `element icon file is empty or missing: ${relPath}`);
  const dims = await jpegDimensions(relPath);
  check(
    dims?.width === 64 && dims?.height === 64,
    `element icon ${element} must be a 64x64 JPEG, found ${dims?.width}x${dims?.height}`,
  );
}

// ---- Extracted in-game Attribute crest icons (STR / AGI / INT) ------------
for (const [attribute, meta] of Object.entries(ATTRIBUTE_ICON_PATHS)) {
  const full = path.join(ROOT, 'public', meta.path);
  check(await fileExists(full), `missing attribute icon file: ${meta.path}`);
  check(await fileOk(meta.path), `attribute icon file is empty or missing: ${meta.path}`);
  const dims = await pngDimensions(meta.path);
  check(
    dims?.width === 64 && dims?.height === 64,
    `attribute icon ${attribute} must be a 64x64 PNG, found ${dims ? `${dims.width}x${dims.height}` : 'missing/invalid'}`,
  );
  const pixels = await pngPixels(meta.path);
  check(Boolean(pixels), `attribute icon ${attribute} must be a valid 8-bit RGBA PNG: ${meta.path}`);
  if (!pixels) continue;
  const { width, height, pixels: px } = pixels;
  const alphaAt = (x, y) => px[(y * width + x) * 4 + 3];
  const cornerAlphas = [
    alphaAt(0, 0),
    alphaAt(width - 1, 0),
    alphaAt(0, height - 1),
    alphaAt(width - 1, height - 1),
  ];
  check(
    cornerAlphas.every((alpha) => alpha === 0),
    `attribute icon ${attribute} must have transparent corners (alpha=0), found ${cornerAlphas.join(', ')}`,
  );
  let red = 0;
  let green = 0;
  let blue = 0;
  let opaque = 0;
  for (let index = 0; index < px.length; index += 4) {
    if (px[index + 3] <= 128) continue;
    opaque += 1;
    const r = px[index];
    const g = px[index + 1];
    const b = px[index + 2];
    if (r >= g && r >= b) red += 1;
    else if (g >= b) green += 1;
    else blue += 1;
  }
  const dominant = red >= green && red >= blue ? 'red' : green >= blue ? 'green' : 'blue';
  const dominantCount = Math.max(red, green, blue);
  check(
    opaque > 0 && dominant === meta.dominant && dominantCount / opaque >= 0.5,
    `attribute icon ${attribute} must have ${meta.dominant} as its dominant color, found ${dominant} (${dominantCount}/${opaque})`,
  );
}
check(
  JSON.stringify(
    VALID_HERO_ELEMENTS.map((element) => heroes.filter((hero) => hero.element === element).length),
  ) === JSON.stringify(VALID_HERO_ELEMENTS.map((element) => EXPECTED_ELEMENT_SLUGS[element].length)),
  'hero element counts do not match the sheet + override expectations',
);

// ---- Releases -------------------------------------------------------------
function walkReleaseText(node, label) {
  if (!node || typeof node !== 'object') return;
  for (const [key, value] of Object.entries(node)) {
    const nextLabel = `${label}.${key}`;
    if (key === 'en' && typeof value === 'string') {
      check(Boolean(value.trim()), `empty English text at ${nextLabel}`);
      check(!VI_DIACRITIC_RE.test(value), `Vietnamese diacritics in English text at ${nextLabel}: ${value}`);
      check(!CJK_RE.test(value), `CJK text in English text at ${nextLabel}: ${value}`);
    } else if (key === 'vi' && typeof value === 'string') {
      check(Boolean(value.trim()), `empty Vietnamese text at ${nextLabel}`);
      check(!CJK_RE.test(value), `CJK text in Vietnamese text at ${nextLabel}: ${value}`);
    } else if (value && typeof value === 'object') {
      walkReleaseText(value, nextLabel);
    } else if (typeof value === 'string') {
      check(!CJK_RE.test(value), `CJK text at ${nextLabel}: ${value}`);
    }
  }
}

const VALID_RELEASE_STATUSES = ['upcoming', 'live', 'past'];
for (const release of releases) {
  check(VALID_RELEASE_STATUSES.includes(release.status), `release ${release.id} has invalid status: ${release.status}`);
  check(Boolean(release.id && release.slug && release.releaseDate), `release ${release.id} is missing id/slug/releaseDate`);
  check(
    Boolean(release.releaseDate && /^\d{4}-\d{2}-\d{2}$/.test(release.releaseDate)),
    `release ${release.id} releaseDate must be YYYY-MM-DD`,
  );
  check(Boolean(release.title?.vi?.trim() && release.title?.en?.trim()), `release ${release.id} title is not bilingual`);
  check(
    Boolean(release.maintenanceWindow?.vi?.trim() && release.maintenanceWindow?.en?.trim()),
    `release ${release.id} maintenanceWindow is not bilingual`,
  );
  check(
    typeof release.stages?.heroTeaser === 'boolean' &&
      typeof release.stages?.awakeningTeaser === 'boolean' &&
      typeof release.stages?.patchNotes === 'boolean',
    `release ${release.id} stages must expose heroTeaser/awakeningTeaser/patchNotes booleans`,
  );
  check(Array.isArray(release.awakenings), `release ${release.id} awakenings must be an array`);
  check(
    !release.stages?.awakeningTeaser || (release.awakenings || []).length > 0,
    `release ${release.id} has awakeningTeaser=true but no awakenings`,
  );
  check(
    release.stages?.awakeningTeaser || (release.awakenings || []).length === 0,
    `release ${release.id} has awakenings while awakeningTeaser=false`,
  );
  check(Array.isArray(release.balanceChanges), `release ${release.id} balanceChanges must be an array`);
  check(Array.isArray(release.updates), `release ${release.id} updates must be an array`);
  check(Array.isArray(release.events), `release ${release.id} events must be an array`);
  check(Array.isArray(release.bugFixes), `release ${release.id} bugFixes must be an array`);
  if (release.newServer) {
    check(typeof release.newServer.active === 'boolean', `release ${release.id} newServer.active must be boolean`);
    if (release.newServer.active) {
      check(
        Boolean(release.newServer.title?.vi?.trim() && release.newServer.title?.en?.trim()),
        `release ${release.id} active newServer title is not bilingual`,
      );
      check(Boolean(release.newServer.openTime?.trim()), `release ${release.id} active newServer missing openTime`);
      check(
        Boolean(release.newServer.note?.vi?.trim() && release.newServer.note?.en?.trim()),
        `release ${release.id} active newServer note is not bilingual`,
      );
    }
  }
  walkReleaseText(release, `release.${release.id}`);
}

const domeRelease = currentReleases[0];
check(domeRelease?.id === 'dome', 'current release must be Dome');
check(domeRelease?.slug === 'dome', 'current Dome release slug must be dome');
check(domeRelease?.status === 'live', 'Dome release must be LIVE');
check(
  domeRelease?.title?.vi === 'Bản cập nhật Dome (14/12/2026)',
  `Dome vi title mismatch: ${domeRelease?.title?.vi}`,
);
check(
  domeRelease?.title?.en === 'Dome Update (Dec 14, 2026)',
  `Dome en title mismatch: ${domeRelease?.title?.en}`,
);
check(domeRelease?.releaseDate === '2026-12-14', `Dome releaseDate mismatch: ${domeRelease?.releaseDate}`);
check(
  domeRelease?.stages?.heroTeaser === true &&
    domeRelease?.stages?.awakeningTeaser === false &&
    domeRelease?.stages?.patchNotes === true,
  'Dome stages must be { heroTeaser: true, awakeningTeaser: false, patchNotes: true }',
);
check(
  !domeRelease?.newServer || domeRelease.newServer.active === false,
  'Dome release must not render a New Server Alert',
);
check((domeRelease?.awakenings || []).length === 0, 'Dome release has no Awakening wave');

const upcomingRelease = upcomingReleases[0];
check(upcomingRelease?.id === 'morphling', 'upcoming release must be Morphling');
check(upcomingRelease?.slug === 'morphling', 'upcoming Morphling release slug must be morphling');
check(upcomingRelease?.status === 'upcoming', 'Morphling release must be upcoming');
check(
  upcomingRelease?.title?.vi === 'Bản cập nhật Morphling (04/01/2027)',
  `Morphling vi title mismatch: ${upcomingRelease?.title?.vi}`,
);
check(
  upcomingRelease?.title?.en === 'Morphling Update (Jan 4, 2027)',
  `Morphling en title mismatch: ${upcomingRelease?.title?.en}`,
);
check(upcomingRelease?.releaseDate === '2027-01-04', `Morphling releaseDate mismatch: ${upcomingRelease?.releaseDate}`);
check(
  upcomingRelease?.maintenanceWindow?.vi ===
    'Dự kiến bảo trì Thứ 2, 04/01/2027 · Tướng mới ra mắt Thứ 3, 05/01/2027',
  `Morphling vi maintenanceWindow mismatch: ${upcomingRelease?.maintenanceWindow?.vi}`,
);
check(
  upcomingRelease?.maintenanceWindow?.en ===
    'Expected maintenance Mon, Jan 4, 2027 · New hero banner Tue, Jan 5, 2027',
  `Morphling en maintenanceWindow mismatch: ${upcomingRelease?.maintenanceWindow?.en}`,
);
check(
  upcomingRelease?.stages?.heroTeaser === true &&
    upcomingRelease?.stages?.awakeningTeaser === true &&
    upcomingRelease?.stages?.patchNotes === false,
  'Morphling stages must be { heroTeaser: true, awakeningTeaser: true, patchNotes: false }',
);

const morphlingBanner = upcomingRelease?.heroBanner;
check(Boolean(morphlingBanner), 'Morphling release is missing heroBanner');
if (morphlingBanner) {
  check(
    morphlingBanner.heroSlug === 'morphling',
    `Morphling banner heroSlug mismatch: ${morphlingBanner.heroSlug}`,
  );
  check(heroSlugs.has('morphling'), 'Morphling banner must link to the published hero: morphling');
  check(morphlingBanner.heroName === 'Morphling', `Morphling banner heroName mismatch: ${morphlingBanner.heroName}`);
  check(
    morphlingBanner.image === RELEASE_BANNER_IMAGES.morphling,
    `Morphling banner image mismatch: ${morphlingBanner.image}`,
  );
  check(await fileOk(morphlingBanner.image), `Morphling banner image missing: ${morphlingBanner.image}`);
  check(
    morphlingBanner.window?.vi === 'Dự kiến mở quay: Thứ 3, 05/01/2027',
    `Morphling banner vi window mismatch: ${morphlingBanner.window?.vi}`,
  );
  check(
    morphlingBanner.window?.en === 'Expected banner: Tue, Jan 5, 2027',
    `Morphling banner en window mismatch: ${morphlingBanner.window?.en}`,
  );
  check(
    morphlingBanner.summary?.vi ===
      'Tướng 3★ chuyển đổi linh hoạt 2 dạng Mẫn/Lực: dạng Nhanh nhẹn tăng tốc độ và hai loại kháng; dạng Sức mạnh hồi máu liên tục.',
    `Morphling banner vi summary mismatch: ${morphlingBanner.summary?.vi}`,
  );
  check(
    morphlingBanner.summary?.en ===
      'Initial 3★ dual-form Agility/Strength switcher: Agility form boosts speed and dual resistance; Strength form continuously regenerates HP.',
    `Morphling banner en summary mismatch: ${morphlingBanner.summary?.en}`,
  );
}

const morphlingAwakenings = upcomingRelease?.awakenings || [];
check(
  morphlingAwakenings.length === EXPECTED_UPCOMING_AWAKENING_SLUGS.length,
  `Morphling release must list both upcoming awakenings (Doomsday Envoy, Zeus), found ${morphlingAwakenings.length}`,
);
check(
  JSON.stringify(morphlingAwakenings.map((item) => item.id)) ===
    JSON.stringify(EXPECTED_UPCOMING_AWAKENING_SLUGS),
  `Morphling release awakenings must be ${EXPECTED_UPCOMING_AWAKENING_SLUGS.join(', ')} in order`,
);
check(
  upcomingRelease?.stages?.awakeningTeaser === true,
  'Morphling release must set awakeningTeaser=true',
);
for (const id of EXPECTED_UPCOMING_AWAKENING_SLUGS) {
  const expected = EXPECTED_AWAKENING_HEROES[id];
  const awakening = morphlingAwakenings.find((item) => item.heroSlug === id);
  check(Boolean(awakening), `Morphling release missing awakening entry for ${id}`);
  if (!awakening) continue;
  check(awakening.id === id, `Morphling awakening id mismatch for ${id}: ${awakening.id}`);
  const hero = heroes.find((item) => item.slug === id);
  check(
    awakening.heroName === hero?.name,
    `Morphling awakening heroName mismatch for ${id}: ${awakening.heroName}`,
  );
  check(heroSlugs.has(id), `Morphling awakening links to missing hero: ${id}`);
  check(
    awakening.image === hero?.image,
    `Morphling awakening image mismatch for ${id}: ${awakening.image}`,
  );
  if (awakening.image) {
    check(await fileOk(awakening.image), `Morphling awakening image missing: ${awakening.image}`);
  }
  check(awakening.level === 25, `Morphling awakening level must be 25 for ${id}, found ${awakening.level}`);
  validateLocalized(awakening.awakeningName, `releases/morphling.awakenings/${id}.awakeningName`);
  check(
    awakening.awakeningName?.vi === expected.vi && awakening.awakeningName?.en === expected.en,
    `Morphling awakening name mismatch for ${id}`,
  );
  validateLocalized(awakening.note, `releases/morphling.awakenings/${id}.note`);
}
const morphlingReleaseJson = JSON.stringify(upcomingRelease || {});
check(
  morphlingReleaseJson.includes('Zeus') && morphlingReleaseJson.includes('Power of Thunder'),
  'Morphling release must list the verified Zeus Awakening',
);
check(
  !morphlingReleaseJson.includes('Little') &&
    !morphlingReleaseJson.includes('Gậy Hồi Âm') &&
    !morphlingReleaseJson.includes('Echo Staff'),
  'Morphling release must not claim Little is an upcoming awakening',
);
check(
  !homePageSource.includes('Little'),
  'HomePage must not reference Little as a Morphling-patch upcoming awakening',
);
const guidesJsonText = JSON.stringify(guidesFile);
check(
  !guidesJsonText.includes('Doomsday Envoy và Little') &&
    !guidesJsonText.includes('Doomsday Envoy and Little') &&
    !guidesJsonText.includes('Little also receives the Echo Staff Awakening in the Morphling update') &&
    !guidesJsonText.includes('Little còn có Thức tỉnh Gậy Hồi Âm sắp mở'),
  'guides.json must not claim Little is an upcoming Morphling awakening',
);
const readmeText = await fs.readFile(path.join(ROOT, 'README.md'), 'utf8');
check(
  !readmeText.includes('Doomsday Envoy and Little') &&
    !readmeText.includes('Doomsday Envoy / Little') &&
    !readmeText.includes('Little — Echo Staff Lv.25'),
  'README.md must not claim Little is an upcoming Morphling awakening',
);
for (const key of ['balanceChanges', 'updates', 'events', 'bugFixes']) {
  check(
    Array.isArray(upcomingRelease?.[key]) && upcomingRelease[key].length === 0,
    `Morphling upcoming release ${key} must be empty (pending official patch notes)`,
  );
}

const domeBanner = domeRelease?.heroBanner;
check(Boolean(domeBanner), 'Dome release is missing heroBanner');
if (domeBanner) {
  check(domeBanner.heroSlug === 'dome', `Dome banner heroSlug mismatch: ${domeBanner.heroSlug}`);
  check(domeBanner.heroName === 'Dome', `Dome banner heroName mismatch: ${domeBanner.heroName}`);
  check(domeBanner.image === RELEASE_BANNER_IMAGES.dome, `Dome banner image mismatch: ${domeBanner.image}`);
  check(await fileOk(domeBanner.image), `Dome banner image missing: ${domeBanner.image}`);
  check(domeBanner.badge === 'LIVE', `Dome banner badge must be LIVE: ${domeBanner.badge}`);
  check(
    Boolean(domeBanner.window?.vi?.trim() && domeBanner.window?.en?.trim()),
    'Dome banner summon window is not bilingual',
  );
  check(
    domeBanner.window?.en?.includes('Dec 15, 2026') && domeBanner.window?.en?.includes('Jan 3, 2027'),
    `Dome banner EN window mismatch: ${domeBanner.window?.en}`,
  );
  check(
    Boolean(domeBanner.summary?.vi?.trim() && domeBanner.summary?.en?.trim()),
    'Dome banner summary is not bilingual',
  );
  check(
    Array.isArray(domeBanner.rules) && domeBanner.rules.length >= 5,
    'Dome banner must list the key summon rules',
  );
  check(domeBanner.preview?.attribute === 'intelligence', 'Dome preview attribute must be intelligence');
  check(domeBanner.preview?.position === 'back', 'Dome preview position must be back');
  check(domeBanner.preview?.stars === 3, 'Dome preview stars must be 3');
  check(
    Boolean(domeBanner.preview?.role?.vi?.trim() && domeBanner.preview?.role?.en?.trim()),
    'Dome preview role is not bilingual',
  );
  check(heroSlugs.has(domeBanner.heroSlug), `Dome banner links to missing hero: ${domeBanner.heroSlug}`);
}

const balanceChanges = domeRelease?.balanceChanges || [];
check(balanceChanges.length >= 3, 'Dome release must include at least 3 Hero Balance entries');
for (const change of balanceChanges) {
  check(Boolean(change.heroSlug && heroSlugs.has(change.heroSlug)), `balance change links missing hero: ${change.heroSlug}`);
  check(Boolean(change.heroName?.trim()), `balance change missing heroName: ${change.heroSlug}`);
  check(
    !VI_DIACRITIC_RE.test(change.heroName || ''),
    `balance hero name must stay English: ${change.heroName}`,
  );
  check(Array.isArray(change.changes) && change.changes.length > 0, `balance change has no notes: ${change.heroSlug}`);
  if (change.image) check(await fileOk(change.image), `balance hero image missing: ${change.image}`);
}
for (const expected of ['dragon-knight', 'sniper', 'gallant-assassin']) {
  check(
    balanceChanges.some((change) => change.heroSlug === expected),
    `Dome Hero Balance must include ${expected}`,
  );
}

const releaseUpdates = domeRelease?.updates || [];
check(releaseUpdates.length >= 3, 'Dome release must include at least 3 System Updates');
for (const update of releaseUpdates) {
  check(Boolean(update.id && update.title?.vi?.trim() && update.title?.en?.trim()), `update ${update.id} title is not bilingual`);
  check(
    Boolean(update.description?.vi?.trim() && update.description?.en?.trim()),
    `update ${update.id} description is not bilingual`,
  );
}

const releaseEvents = domeRelease?.events || [];
check(releaseEvents.length >= 7, `Dome release must include all schedule events, found ${releaseEvents.length}`);
for (const event of releaseEvents) {
  check(Boolean(event.id && event.title?.vi?.trim() && event.title?.en?.trim()), `event ${event.id} title is not bilingual`);
  check(
    Boolean(event.window?.vi?.trim() && event.window?.en?.trim()),
    `event ${event.id} window is not bilingual`,
  );
  check(
    Boolean(event.description?.vi?.trim() && event.description?.en?.trim()),
    `event ${event.id} description is not bilingual`,
  );
  check(
    Boolean(event.rewards?.vi?.trim() && event.rewards?.en?.trim()),
    `event ${event.id} rewards are not bilingual`,
  );
  check(
    !Number.isNaN(Date.parse(`${event.start || ''}:00`)) && !Number.isNaN(Date.parse(`${event.end || ''}:00`)),
    `event ${event.id} has invalid start/end timestamps`,
  );
}
for (const expected of [
  'hero-cultivation-plan',
  'bartering-exchange-store',
  'depths-of-illusion',
  'soul-reverberations',
  'christmas-drop-event',
  'summit-arena-season-20',
  'new-year-check-in',
]) {
  check(
    releaseEvents.some((event) => event.id === expected),
    `Dome Events & Schedule is missing ${expected}`,
  );
}

const bugFixes = domeRelease?.bugFixes || [];
check(bugFixes.length >= 2, 'Dome release must include the bug fixes');
for (const fix of bugFixes) {
  check(Boolean(fix.id && fix.target?.trim()), `bug fix ${fix.id} missing target`);
  check(
    !VI_DIACRITIC_RE.test(fix.target || ''),
    `bug fix target must stay English: ${fix.target}`,
  );
  check(
    Boolean(fix.description?.vi?.trim() && fix.description?.en?.trim()),
    `bug fix ${fix.id} description is not bilingual`,
  );
}

check(
  new Set(releases.map((release) => release.slug)).size === releases.length,
  'releases.json contains duplicate release slugs',
);
for (const release of releases) {
  if (release.heroBanner) {
    check(
      await fileOk(release.heroBanner.image),
      `release ${release.slug} banner image missing: ${release.heroBanner.image}`,
    );
  }
}

// ---- Official 16:9 release banners ----------------------------------------
for (const [slug, image] of Object.entries(RELEASE_BANNER_IMAGES)) {
  const release = releases.find((item) => item.slug === slug);
  check(
    release?.heroBanner?.image === image,
    `release ${slug} must use official 16:9 banner ${image}`,
  );
  check(await fileOk(image), `official release banner missing: ${image}`);
  const size = await jpegDimensions(image);
  check(Boolean(size), `official release banner is not a readable JPG: ${image}`);
  if (size) {
    check(
      size.width >= 1600 && Math.abs(size.width / size.height - 16 / 9) < 0.02,
      `official release banner must be 16:9 JPG: ${image} (${size.width}x${size.height})`,
    );
  }
}
check(
  releases.every((release) => String(release.heroBanner?.image || '').startsWith('images/releases/')),
  'every release hero banner must use an official banner under images/releases/',
);

// ---- Equipment cutoff -----------------------------------------------------
const uniqueSlugs = equipment.filter((item) => item.category === 'unique').map((item) => item.slug);
const commonSlugs = equipment.filter((item) => item.category === 'common').map((item) => item.slug);
check(
  JSON.stringify(uniqueSlugs) === JSON.stringify(UNIQUE_EQUIPMENT),
  `Unique Gear must be the 7 items ending at Dagon, found ${uniqueSlugs.join(', ')}`,
);
check(
  JSON.stringify(commonSlugs) === JSON.stringify(COMMON_EQUIPMENT),
  `Common Gear must be the 5 released Tier-2 items, found ${commonSlugs.join(', ')}`,
);
for (const item of equipment) {
  check(item.tier === 1 || item.tier === 2, `equipment item has invalid tier: ${item.slug}`);
  check(
    (item.category === 'unique' && item.tier === 1) || (item.category === 'common' && item.tier === 2),
    `equipment category/tier mismatch: ${item.slug}`,
  );
  const expectedName = EQUIPMENT_ENGLISH_NAMES[item.slug];
  check(Boolean(expectedName), `unexpected equipment item: ${item.slug}`);
  check(item.name === expectedName, `equipment name must be the official Global name: ${item.slug} (found ${item.name})`);
  check(item.nameEn === expectedName, `equipment nameEn mismatch: ${item.slug} (found ${item.nameEn})`);
  check(!VI_DIACRITIC_RE.test(item.name || ''), `equipment proper name has Vietnamese text: ${item.slug}`);
  const expectedViName = EQUIPMENT_VIETNAMESE_NAMES[item.slug];
  check(Boolean(expectedViName), `unexpected equipment item for Vietnamese name: ${item.slug}`);
  check(
    item.nameVi === expectedViName,
    `equipment nameVi mismatch: ${item.slug} (expected ${JSON.stringify(expectedViName)}, found ${JSON.stringify(item.nameVi)})`,
  );
  check(
    typeof item.nameVi === 'string' && item.nameVi.trim().length > 0 && item.nameVi === item.nameVi.trim(),
    `equipment Vietnamese name must be a clean non-empty string: ${item.slug}`,
  );
  check(!CJK_RE.test(item.nameVi || ''), `equipment nameVi has CJK text: ${item.slug}`);
  const expectedAliases = EQUIPMENT_ALIASES[item.slug];
  if (expectedAliases) {
    check(Array.isArray(item.aliases), `equipment aliases missing: ${item.slug}`);
    check(
      JSON.stringify(item.aliases) === JSON.stringify(expectedAliases),
      `equipment aliases mismatch: ${item.slug} (expected ${JSON.stringify(expectedAliases)}, found ${JSON.stringify(item.aliases)})`,
    );
    for (const alias of Array.isArray(item.aliases) ? item.aliases : []) {
      check(
        typeof alias === 'string' && alias.trim().length > 0 && alias === alias.trim(),
        `equipment ${item.slug}: invalid alias ${JSON.stringify(alias)}`,
      );
      check(!CJK_RE.test(String(alias || '')), `equipment ${item.slug}: CJK characters in alias ${JSON.stringify(alias)}`);
      check(
        !VI_DIACRITIC_RE.test(String(alias || '')),
        `equipment ${item.slug}: aliases must stay ASCII (found Vietnamese diacritics in ${JSON.stringify(alias)})`,
      );
      check(
        /^[\x20-\x7E]+$/.test(String(alias || '')),
        `equipment ${item.slug}: aliases must be printable ASCII (found ${JSON.stringify(alias)})`,
      );
    }
  } else {
    check(
      item.aliases === undefined,
      `unexpected aliases on unchanged equipment item: ${item.slug} (found ${JSON.stringify(item.aliases)})`,
    );
  }
  check(Boolean(item.summary?.trim()) && Boolean(item.summaryEn?.trim()), `missing bilingual summary: ${item.slug}`);
  check(!VI_DIACRITIC_RE.test(item.summaryEn || ''), `Vietnamese text in equipment summaryEn: ${item.slug}`);
  for (const section of item.sections) {
    check(Boolean(section.titleEn?.trim()), `missing English section title: ${item.slug}/${section.title}`);
    check(
      !VI_DIACRITIC_RE.test(section.titleEn || ''),
      `Vietnamese text in equipment titleEn: ${item.slug}/${section.titleEn}`,
    );
    for (const node of section.items) {
      check(Boolean(node.textEn?.trim()), `missing English section text: ${item.slug}/${node.text}`);
      check(
        !VI_DIACRITIC_RE.test(node.textEn || ''),
        `Vietnamese text in equipment textEn: ${item.slug}/${node.textEn}`,
      );
    }
  }
}
for (const slug of UNRELEASED_EQUIPMENT) {
  check(!equipment.some((item) => item.slug === slug), `unreleased Common Gear still present: ${slug}`);
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'svg']) {
    check(
      !(await fileExists(path.join(IMAGES_DIR, 'equipment', `${slug}.${ext}`))),
      `unreleased Common Gear image still present: ${slug}.${ext}`,
    );
  }
}
for (const slug of EXCLUDED_EQUIPMENT) {
  check(!equipment.some((item) => item.slug === slug), `excluded / post-Dagon item present: ${slug}`);
}
for (const retiredName of ['Faerie Fire', 'Yasha', 'Kaya', 'Băng Giáp', 'Thần Lực Dagon']) {
  check(
    !JSON.stringify(equipmentFile).includes(retiredName),
    `retired gear proper name still present in equipment.json: ${retiredName}`,
  );
}

// ---- Divine Staffs --------------------------------------------------------
check(
  !(await fs
    .access(path.join(DATA_DIR, 'staffs.json'))
    .then(() => true)
    .catch(() => false)),
  'src/data/staffs.json must not exist (Divine Staffs are not released Global)',
);
check(
  !(await fs
    .stat(path.join(IMAGES_DIR, 'staffs'))
    .then(() => true)
    .catch(() => false)),
  'public/images/staffs must not exist (Divine Staffs are not released Global)',
);

// ---- Guides hub & giftcodes ------------------------------------------------
function foldText(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function validateLocalized(value, label) {
  if (!value || typeof value !== 'object') {
    check(false, `${label}: localized text object required`);
    return;
  }
  const viOk = typeof value.vi === 'string' && value.vi.trim().length > 0;
  const enOk = typeof value.en === 'string' && value.en.trim().length > 0;
  check(viOk, `${label}: missing Vietnamese (vi) text`);
  check(enOk, `${label}: missing English (en) text`);
  if (viOk) check(!CJK_RE.test(value.vi), `${label}: CJK characters found in vi text`);
  if (enOk) {
    check(!CJK_RE.test(value.en), `${label}: CJK characters found in en text`);
    check(
      !VI_DIACRITIC_RE.test(value.en),
      `${label}: Vietnamese diacritics found in en text (${value.en.slice(0, 60)})`,
    );
  }
}

const guides = Array.isArray(guidesFile.guides) ? guidesFile.guides : [];
const codes = Array.isArray(codesFile.codes) ? codesFile.codes : [];
const expectedGuideSlugs = Object.values(EXPECTED_GUIDES).flat();

check(Array.isArray(guidesFile.guides), 'guides.json must expose a guides array');
check(guides.length === 9, `expected 9 guides, found ${guides.length}`);
check(guidesFile.meta?.guideCount === guides.length, 'guides.json meta.guideCount is stale');
const visibleGuides = guides.filter((guide) => guide.published !== false);
const hiddenGuides = guides.filter((guide) => guide.published === false);
check(
  visibleGuides.length === 1 && visibleGuides[0]?.slug === F2P_GUIDE_SLUG,
  `only ${F2P_GUIDE_SLUG} must be published, found ${visibleGuides.map((guide) => guide.slug).join(', ') || 'none'}`,
);
check(
  hiddenGuides.length === 8 && hiddenGuides.every((guide) => guide.slug !== F2P_GUIDE_SLUG),
  `expected 8 hidden guides kept in guides.json, found ${hiddenGuides.length}`,
);
check(
  Array.isArray(guidesFile.meta?.categories) &&
    guidesFile.meta.categories.length === EXPECTED_GUIDE_CATEGORIES.length &&
    EXPECTED_GUIDE_CATEGORIES.every((id) =>
      guidesFile.meta.categories.some((category) => category.id === id),
    ),
  'guides.json meta.categories must list newbie, modes, achievements and progression',
);
for (const category of guidesFile.meta?.categories ?? []) {
  check(Object.keys(EXPECTED_GUIDES).includes(category.id), `guides.meta.category: unexpected id ${category.id}`);
  validateLocalized(category.label, `guides.meta.category.${category.id}.label`);
}

const seenGuideSlugs = new Set();
for (const guide of guides) {
  const label = `guides/${guide?.slug || '?'}`;
  check(typeof guide?.slug === 'string' && /^[a-z0-9-]+$/.test(guide.slug), `${label}: invalid slug`);
  check(typeof guide?.published === 'boolean', `${label}: published boolean required`);
  check(!seenGuideSlugs.has(guide.slug), `${label}: duplicate slug`);
  seenGuideSlugs.add(guide.slug);
  check(expectedGuideSlugs.includes(guide.slug), `${label}: unexpected guide slug`);
  check(Object.keys(EXPECTED_GUIDES).includes(guide.category), `${label}: invalid category ${guide.category}`);
  check(
    (EXPECTED_GUIDES[guide.category] ?? []).includes(guide.slug),
    `${label}: slug is not assigned to category ${guide.category}`,
  );
  validateLocalized(guide.title, `${label}.title`);
  validateLocalized(guide.summary, `${label}.summary`);
  const expectedBlockId = EXPECTED_GUIDE_BLOCKS[guide.slug];
  if (expectedBlockId) {
    check(guide.notionBlockId === expectedBlockId, `${label}: notionBlockId mismatch`);
  } else {
    check(!guide.notionBlockId, `${label}: unexpected notionBlockId`);
  }
  if (guide.meta !== undefined) {
    validateLocalized(guide.meta?.credit, `${label}.meta.credit`);
    validateLocalized(guide.meta?.patch, `${label}.meta.patch`);
    check(
      guide.meta?.audience === undefined,
      `${label}: F2P audience metadata must not be exposed`,
    );
  }
  if (guide.slug === F2P_GUIDE_SLUG) {
    check(guide.category === 'progression', `${label}: must be in the progression category`);
    check(guide.published === true, `${label}: must be published`);
    check(Boolean(guide.meta), `${label}: metadata badges are required`);
    check(
      guide.meta?.credit?.vi === 'Tác giả: Nguyễn Tuấn Phong' &&
        guide.meta?.credit?.en === 'Author: Nguyen Tuan Phong',
      `${label}: author credit badge mismatch`,
    );
    check(
      guide.meta?.patch?.vi === 'Patch 12/2026 · Patch Dome (O2)' &&
        guide.meta?.patch?.en === 'Patch 12/2026 · Patch Dome (O2)',
      `${label}: patch badge mismatch`,
    );
    check(
      guide.summary?.vi ===
        'Kinh nghiệm thực chiến gần 2 năm, trùng sinh gần 20 server của anh Nguyễn Tuấn Phong: lộ trình chi tiết từ đầu game đến LV80 cho người chơi F2P và Thẻ Tháng.' &&
        guide.summary?.en ===
          'Nearly 2 years of hands-on experience across nearly 20 fresh servers by Nguyen Tuan Phong: a detailed progression roadmap from early game to LV80 for F2P and Monthly Pass players.',
      `${label}: summary copy mismatch`,
    );
    check(
      guide.sections.length === 5,
      `${label}: must contain all 5 chapters, found ${guide.sections.length}`,
    );
    const pointNumbers = [];
    const f2pViText = [];
    const f2pEnText = [];
    for (const section of guide.sections) {
      for (const block of section.blocks ?? []) {
        if (!block || typeof block !== 'object') continue;
        if (block.kind === 'numbered') {
          const start = block.start ?? 1;
          block.items.forEach((item, index) => {
            pointNumbers.push(start + index);
            f2pViText.push(item?.vi || '');
            f2pEnText.push(item?.en || '');
          });
        } else if (block.kind === 'paragraph' && block.text) {
          f2pViText.push(block.text.vi || '');
          f2pEnText.push(block.text.en || '');
        }
      }
    }
    check(pointNumbers.length === 35, `${label}: must contain all 35 numbered points, found ${pointNumbers.length}`);
    check(
      pointNumbers.every((number, index) => number === index + 1),
      `${label}: numbered points must run consecutively 1–35, found ${pointNumbers.join(', ')}`,
    );
    const viCorpus = f2pViText.join('\n');
    const enCorpus = f2pEnText.join('\n');
    for (const phrase of EXPECTED_F2P_KEY_PHRASES_VI) {
      check(viCorpus.includes(phrase), `${label}: VI text missing authentic phrase "${phrase}"`);
    }
    for (const phrase of EXPECTED_F2P_KEY_PHRASES_EN) {
      check(enCorpus.includes(phrase), `${label}: EN text missing translated phrase "${phrase}"`);
    }
  }
  check(Array.isArray(guide.sections) && guide.sections.length > 0, `${label}: must have sections`);

  const seenSectionIds = new Set();
  let hasBossRoster = false;
  let hasHeroChips = false;
  const heroChipSlugs = [];
  for (const section of guide.sections ?? []) {
    const sLabel = `${label}#${section?.id || '?'}`;
    check(typeof section?.id === 'string' && /^[a-z0-9-]+$/.test(section.id), `${sLabel}: invalid section id`);
    check(!seenSectionIds.has(section.id), `${sLabel}: duplicate section id`);
    seenSectionIds.add(section.id);
    validateLocalized(section.heading, `${sLabel}.heading`);
    check(Array.isArray(section.blocks) && section.blocks.length > 0, `${sLabel}: must have blocks`);
    for (const [blockIndex, block] of (section.blocks ?? []).entries()) {
      const bLabel = `${sLabel}.blocks[${blockIndex}]`;
      if (!block || typeof block !== 'object') {
        check(false, `${bLabel}: invalid block`);
        continue;
      }
      if (block.kind === 'paragraph') {
        validateLocalized(block.text, `${bLabel}.text`);
      } else if (block.kind === 'bullets' || block.kind === 'numbered') {
        if (block.kind === 'numbered' && block.start !== undefined) {
          check(
            Number.isInteger(block.start) && block.start >= 1,
            `${bLabel}: numbered start must be a positive integer`,
          );
        }
        check(Array.isArray(block.items) && block.items.length > 0, `${bLabel}: items required`);
        for (const [i, item] of (block.items ?? []).entries()) validateLocalized(item, `${bLabel}.items[${i}]`);
      } else if (block.kind === 'table') {
        check(Array.isArray(block.headers) && block.headers.length > 0, `${bLabel}: headers required`);
        check(Array.isArray(block.rows) && block.rows.length > 0, `${bLabel}: rows required`);
        for (const [i, cell] of (block.headers ?? []).entries()) validateLocalized(cell, `${bLabel}.headers[${i}]`);
        for (const [r, row] of (block.rows ?? []).entries()) {
          check(
            Array.isArray(row) && row.length === (block.headers ?? []).length,
            `${bLabel}.rows[${r}]: column count mismatch`,
          );
          for (const [c, cell] of (row ?? []).entries()) validateLocalized(cell, `${bLabel}.rows[${r}][${c}]`);
        }
      } else if (block.kind === 'callout') {
        check(block.tone === 'amber' || block.tone === 'teal', `${bLabel}: invalid callout tone`);
        validateLocalized(block.text, `${bLabel}.text`);
        if (block.title !== undefined) validateLocalized(block.title, `${bLabel}.title`);
      } else if (block.kind === 'cards' || block.kind === 'steps') {
        check(Array.isArray(block.items) && block.items.length > 0, `${bLabel}: items required`);
        for (const [i, item] of (block.items ?? []).entries()) {
          validateLocalized(item?.title, `${bLabel}.items[${i}].title`);
          validateLocalized(item?.text, `${bLabel}.items[${i}].text`);
        }
      } else if (block.kind === 'hero-chips') {
        if (block.label !== undefined) validateLocalized(block.label, `${bLabel}.label`);
        check(Array.isArray(block.items) && block.items.length > 0, `${bLabel}: items required`);
        hasHeroChips = true;
        for (const [i, item] of (block.items ?? []).entries()) {
          check(
            typeof item?.name === 'string' && item.name.trim().length > 0,
            `${bLabel}.items[${i}]: hero name required`,
          );
          check(!VI_DIACRITIC_RE.test(item?.name || ''), `${bLabel}.items[${i}]: hero name must stay English`);
          check(
            typeof item?.slug === 'string' && heroSlugs.has(item.slug),
            `${bLabel}.items[${i}]: unknown hero slug ${item?.slug}`,
          );
          heroChipSlugs.push(item?.slug);
        }
      } else if (block.kind === 'boss-roster') {
        hasBossRoster = true;
      } else {
        check(false, `${bLabel}: unknown block kind ${block.kind}`);
      }
    }
  }

  if (guide.slug === 'eternal-dream') {
    check(hasBossRoster, 'guides/eternal-dream: must contain a boss-roster block');
    check(bosses.length === 12, 'guides/eternal-dream: bosses.json must expose 12 bosses');
  } else {
    check(!hasBossRoster, `${label}: boss-roster block is only allowed in eternal-dream`);
  }
  if (guide.slug === F2P_GUIDE_SLUG) {
    check(hasHeroChips && heroChipSlugs.length >= 4, `${label}: must render clickable hero-chips`);
    check(
      EXPECTED_F2P_HERO_CHIPS.every((slug) =>
        heroChipSlugs.includes(slug),
      ),
      `${label}: hero-chips must include every hero mentioned in the original guide`,
    );
    check(
      heroChipSlugs.every((slug) => EXPECTED_F2P_HERO_CHIPS.includes(slug)),
      `${label}: unexpected hero-chip slug outside the original guide`,
    );
  }
}
check(
  seenGuideSlugs.size === expectedGuideSlugs.length && expectedGuideSlugs.every((slug) => seenGuideSlugs.has(slug)),
  `guides.json must contain exactly: ${expectedGuideSlugs.join(', ')}`,
);

check(Array.isArray(codesFile.codes), 'codes.json must expose a codes array');
check(codes.length === EXPECTED_CODES.length, `expected ${EXPECTED_CODES.length} giftcodes, found ${codes.length}`);
check(codesFile.meta?.count === codes.length, 'codes.json meta.count is stale');
check(codesFile.meta?.notionBlockId === CODE_BLOCK_ID, 'codes.json meta.notionBlockId mismatch');
check(
  codes.every((entry) => entry.status === 'active'),
  'every published giftcode must be marked active',
);

const seenCodes = new Set();
for (const entry of codes) {
  const label = `codes/${entry?.code || '?'}`;
  check(typeof entry?.code === 'string' && /^[a-z0-9]{4,}$/i.test(entry.code), `${label}: invalid code format`);
  check(!seenCodes.has(entry.code), `${label}: duplicate code`);
  seenCodes.add(entry.code);
  check(EXPECTED_CODES.includes(entry.code), `${label}: unexpected code`);
  check(entry.status === 'active', `${label}: status must be active, found ${entry.status}`);
  validateLocalized(entry.note, `${label}.note`);
}
check(EXPECTED_CODES.every((code) => seenCodes.has(code)), 'codes.json is missing expected giftcodes');
check(
  Array.isArray(codesFile.redeemSteps) && codesFile.redeemSteps.length >= 3,
  'codes.json: redeemSteps must describe how to redeem in game',
);
for (const [index, step] of (codesFile.redeemSteps ?? []).entries()) {
  validateLocalized(step?.title, `codes.redeemSteps[${index}].title`);
  validateLocalized(step?.text, `codes.redeemSteps[${index}].text`);
}
const codesPageSource = await fs.readFile(path.join(ROOT, 'src', 'pages', 'CodesPage.tsx'), 'utf8');
check(
  !/code-status|data-code-status|statusActive|statusCheck|statusLabel|legendTitle|legendActive|legendCheck|codes-legend|sourceNote/.test(
    codesPageSource,
  ),
  'CodesPage must not render status badges, status legend, status labels or source note',
);
check(
  !/Notion|owner/i.test(codesPageSource),
  'CodesPage must not mention Notion or owner',
);
const i18nSource = await fs.readFile(path.join(ROOT, 'src', 'lib', 'i18n.tsx'), 'utf8');
const i18nCodesBlocks = [...i18nSource.matchAll(/  codes: \{[\s\S]*?\n  \},/g)].map((match) => match[0]);
check(i18nCodesBlocks.length === 2, 'i18n.tsx must define VI and EN codes copy');
for (const block of i18nCodesBlocks) {
  check(
    !/subtitle:|statusActive|statusCheck|statusLabel|legendTitle|legendActive|legendCheck|sourceNote|Notion|owner|Code tân thủ|Newbie Codes|Beginner Codes|Đang hiệu lực|Kiểm tra trong game|Check in-game/i.test(
      block,
    ),
    'i18n codes copy must not include subtitle, status labels/legend, Notion/owner or old title text',
  );
}
check(
  i18nCodesBlocks[0]?.includes("title: 'Giftcode'") &&
    i18nCodesBlocks[1]?.includes("title: 'Giftcodes'"),
  'i18n codes page titles must be Giftcode (VI) and Giftcodes (EN)',
);
check(
  !readmeText.includes('**10 codes**') &&
    !readmeText.includes('10 codes') &&
    !readmeText.includes('Active / Check in-game') &&
    !readmeText.includes('Check in-game') &&
    !readmeText.includes('status legend and source note'),
  'README.md must reflect 4 active giftcodes without status badges',
);
check(readmeText.includes('**4 codes**'), 'README.md must document 4 active giftcodes');
check(
  readmeText.includes('/forecast') &&
    readmeText.includes('Dự đoán') &&
    readmeText.includes('forecast.json') &&
    readmeText.includes('15 heroes') &&
    readmeText.includes('10 Awakenings') &&
    readmeText.includes('7 items') &&
    readmeText.includes('single-page') &&
    readmeText.includes('Pudge'),
  'README.md must document the Forecast page, /forecast route and forecast.json datasets',
);
check(
  !readmeText.includes('3-tab') &&
    !readmeText.includes('Next Cycle Forecast Strip') &&
    !readmeText.includes('56 rows'),
  'README.md must describe the single-page 4-row Forecast grid instead of the old tabs/strip/table layout',
);
check(
  !readmeText.includes('(`/schedule`), Heroes/Gear') &&
    !readmeText.includes('Hero & Soul Chest III Schedule'),
  'README.md must describe the upgraded Forecast page instead of the old /schedule page',
);

// The owner-authored F2P roadmap mentions "gói nạp" verbatim, so exclude that
// single guide from the paid-bundle term guard while keeping it for all others.
const guidesForForbiddenTerms = {
  ...guidesFile,
  guides: guides.filter((guide) => guide.slug !== F2P_GUIDE_SLUG),
};
const guidesCorpus = foldText(JSON.stringify([guidesForForbiddenTerms, codesFile]));
for (const term of [...FORBIDDEN_GLOBAL_TERMS, ...FORBIDDEN_GLOBAL_TERMS_EN]) {
  check(
    !guidesCorpus.includes(foldText(term)),
    `forbidden Global exclusion term found in guides.json / codes.json: ${term}`,
  );
}

// ---- Clean player-facing data copy (no dev/provenance mentions) ------------
const PROVENANCE_UI_RE = /Notion|owner|chữ Hán|chữ Trung|Chinese|CJK|stripped/i;
const INTERNAL_DATA_KEYS = new Set(['source', 'spaceId', 'notionBlockId', 'notionPortrait', 'syncedAt']);
function findProvenanceStrings(value, key, file, out) {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) {
      for (const item of value) findProvenanceStrings(item, key, file, out);
    } else {
      for (const [childKey, childValue] of Object.entries(value)) {
        if (INTERNAL_DATA_KEYS.has(childKey)) continue;
        findProvenanceStrings(childValue, childKey, file, out);
      }
    }
  } else if (typeof value === 'string' && PROVENANCE_UI_RE.test(value)) {
    out.push(`${file}${key ? `.${key}` : ''}: ${value.slice(0, 90)}`);
  }
}
const provenanceHits = [];
for (const [file, data] of Object.entries({
  heroesFile,
  equipmentFile,
  forecastFile,
  scheduleFile,
  bossesFile,
  releasesFile,
  guidesFile,
  codesFile,
})) {
  findProvenanceStrings(data, '', file, provenanceHits);
}
check(
  provenanceHits.length === 0,
  `data rendered strings must not mention Notion/owner/Chinese provenance: ${provenanceHits.join(' | ')}`,
);

// ---- Artwork --------------------------------------------------------------
for (const hero of heroes) {
  check(Boolean(hero.image) && hero.image.startsWith('images/heroes/'), `hero image path missing: ${hero.slug}`);
  check(await fileOk(hero.image), `hero image file missing: ${hero.slug} (${hero.image})`);
}
for (const hero of heroes) {
  for (const [label, value] of [
    ['introEn', hero.introEn],
    ['quoteEn', hero.quoteEn],
  ]) {
    if (value === undefined) continue;
    check(typeof value === 'string' && value.trim().length > 0, `hero ${hero.slug}: ${label} must be a non-empty string`);
    check(
      !VI_DIACRITIC_RE.test(value),
      `hero ${hero.slug}: Vietnamese diacritics found in ${label}: ${JSON.stringify(value)}`,
    );
    check(!CJK_RE.test(value), `hero ${hero.slug}: CJK characters found in ${label}`);
  }
  for (const [label, value] of [
    ['introVi', hero.introVi],
    ['quoteVi', hero.quoteVi],
  ]) {
    if (value === undefined) continue;
    check(typeof value === 'string' && value.trim().length > 0, `hero ${hero.slug}: ${label} must be a non-empty string`);
    check(!CJK_RE.test(value), `hero ${hero.slug}: CJK characters found in ${label}`);
  }
  for (const field of ['intro', 'quote']) {
    const viKey = `${field}Vi`;
    const enKey = `${field}En`;
    check(
      (hero[viKey] === undefined) === (hero[enKey] === undefined),
      `hero ${hero.slug}: ${viKey} and ${enKey} must be provided together`,
    );
  }
  if (hero.cardArt !== undefined) {
    const expected = `images/cards/${hero.slug}.jpg`;
    check(hero.cardArt === expected, `hero ${hero.slug}: cardArt must be ${expected}, found ${JSON.stringify(hero.cardArt)}`);
    const dims = await jpegDimensions(hero.cardArt);
    check(
      dims?.width === 484 && dims?.height === 776,
      `hero ${hero.slug}: cardArt must be a 484x776 JPEG, found ${dims?.width}x${dims?.height}`,
    );
  }
  if (hero.chibi !== undefined) {
    const expected = `images/chibi/${hero.slug}.png`;
    check(hero.chibi === expected, `hero ${hero.slug}: chibi must be ${expected}, found ${JSON.stringify(hero.chibi)}`);
    const dims = await pngDimensions(hero.chibi);
    check(Boolean(dims), `hero ${hero.slug}: chibi must be a valid PNG (${hero.chibi})`);
  }
}
for (const item of equipment) {
  check(Boolean(item.image) && item.image.startsWith('images/equipment/'), `equipment image path missing: ${item.slug}`);
  check(await fileOk(item.image), `equipment image file missing: ${item.slug} (${item.image})`);
  for (const [star, size] of [
    ['3', 96],
    ['4', 64],
    ['5', 64],
  ]) {
    const section = item.sections.find((entry) => String(entry.titleEn || '').startsWith(`${star}★`));
    check(Boolean(section), `equipment ${item.slug}: missing ${star}★ section for icon verification`);
    const expectedIcon = `images/gear-skills/${item.slug}-${star}.jpg`;
    check(
      section?.icon === expectedIcon,
      `equipment ${item.slug}: ${star}★ section icon must be ${expectedIcon}, found ${JSON.stringify(section?.icon)}`,
    );
    const dims = await jpegDimensions(expectedIcon);
    check(
      dims?.width === size && dims?.height === size,
      `equipment ${item.slug}: ${expectedIcon} must be a ${size}x${size} JPEG, found ${dims ? `${dims.width}x${dims.height}` : 'missing/invalid'}`,
    );
  }
}
for (const boss of bosses) {
  check(Boolean(boss.image) && boss.image.startsWith('images/bosses/'), `boss image path missing: ${boss.slug}`);
  check(await fileOk(boss.image), `boss image file missing: ${boss.slug} (${boss.image})`);
}

// ---- Zero CJK in data + filenames ----------------------------------------
check(
  !CJK_RE.test(JSON.stringify([heroesFile, scheduleFile, forecastFile, equipmentFile, bossesFile, releasesFile, guidesFile, codesFile])),
  'CJK characters found in src/data/*.json',
);
async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    check(!CJK_RE.test(entry.name), `CJK character in filename: ${path.relative(ROOT, full)}`);
    if (entry.isDirectory()) await walk(full);
  }
}
await walk(IMAGES_DIR);

if (failures.length > 0) {
  console.error(`Data check FAILED (${failures.length} issue${failures.length > 1 ? 's' : ''}):`);
  for (const message of failures) console.error(`  - ${message}`);
  process.exit(1);
}

const bossJpg = bosses.filter((boss) => boss.image.endsWith('.jpg')).length;
const bossSvg = bosses.filter((boss) => boss.image.endsWith('.svg')).length;
console.log(
  `Data check passed: ${heroes.length} Global heroes (${releasedHeroes.length} released up to Dome, cutoff ${HERO_CUTOFF_DATE} + ${upcomingHeroes.length} upcoming Morphling); ` +
    `${equipment.length} gear items (${uniqueSlugs.length} Unique + ${commonSlugs.length} Common); ` +
    `${releases.length} curated releases (${currentReleases.length} live / ${upcomingReleases.length} upcoming, 0 pre-Dome archive: Morphling upcoming Jan 4 2027, Dome live Dec 14 2026); ` +
    `${bosses.length} bosses (${bossJpg} Notion portraits + ${bossSvg} bespoke SVG); ` +
    `${GLOBAL_SCHEDULE_COUNT} Global schedule entries (${GLOBAL_CHEST3_IN} in Soul Chest III / ${GLOBAL_CHEST3_UPCOMING} upcoming; Bugsy before Beast King, Beast King confirmed ${BEAST_KING_CHEST3_DATE}); ` +
    `Release Forecast: ${forecastHeroes.length} upcoming post-Morphling heroes (Weaver -> Batrider, 3-week Global cadence + 6-month Soul Chest III), ` +
    `${forecastFeatured.length} featured + ${forecastPending.length} pending Awakenings (owner reference, Little, Pudge & Phantom Assassin excluded), ${forecastGearItems.length} upcoming gear items (${EXPECTED_FORECAST_UNIQUE_GEAR.length} Unique + ${EXPECTED_FORECAST_COMMON_GEAR.length} Common); ` +
    `${awakeningHeroes.length} verified hero Awakenings (Doomsday Envoy & Zeus spoiled upcoming, 38 live incl. Little, Blue Pudge & Phantom Assassin, 8 unspoiled upcoming keep null); 2 official 16:9 JPG release banners; ` +
    `no Divine Staff data; ${guides.length} bilingual guides (${visibleGuides.length} published: ${visibleGuides.map((guide) => guide.slug).join(', ')}, ${hiddenGuides.length} hidden kept in data; ${EXPECTED_GUIDE_CATEGORIES.length} data categories) + ${codes.length} active giftcodes; ` +
    `internal data/promotion-zh-map.json maps ${PROMOTION_ITEM_COUNT}/${PROMOTION_ITEM_COUNT} promotion items (0 duplicate names, ${promoRecipeCount} recipes with 0 duplicate ingredients, en: null; ${PROMOTION_VISIBLE_HERO_SLUGS.length} visible heroes + ${PROMOTION_HIDDEN_HERO_SLUGS.length} hidden ${PROMOTION_HIDDEN_HERO_SLUGS.join(', ')}); all local artwork present; 0 CJK.`,
);
