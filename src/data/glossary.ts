/**
 * Crystal Legends Global — in-game glossary reference.
 *
 * Colors come from the 14 in-game color groups (exact Dark Slate hex values
 * plus deeper WCAG-readable Light Mode twins) and a neutral mechanic accent
 * for crowd control / skill mechanics that are not part of the 14 stat colors.
 */

export type GlossaryCategoryId =
  | 'core_attributes'
  | 'damage_stats'
  | 'crowd_control'
  | 'defense_immunity'
  | 'mechanics';

export type GlossaryColorGroup =
  | 'physical'
  | 'magic'
  | 'sacred'
  | 'dot'
  | 'armor'
  | 'resist'
  | 'crit'
  | 'lifesteal'
  | 'energy'
  | 'healing'
  | 'dodge'
  | 'agility'
  | 'intelligence'
  | 'interrupt'
  | 'mechanic';

export interface GlossaryColorMeta {
  dark: string;
  light: string;
  labelEn: string;
  labelVi: string;
}

export const GLOSSARY_COLOR_GROUPS: Record<GlossaryColorGroup, GlossaryColorMeta> = {
  physical: {
    dark: '#EF8020',
    light: '#C25600',
    labelEn: 'Physical Orange',
    labelVi: 'Cam vật lý',
  },
  magic: {
    dark: '#5181F1',
    light: '#2553C7',
    labelEn: 'Magic Blue',
    labelVi: 'Xanh dương phép',
  },
  sacred: {
    dark: '#F1CE00',
    light: '#9A7400',
    labelEn: 'Radiant Gold (Sacred / Speed)',
    labelVi: 'Vàng rực (Thánh / Tốc)',
  },
  dot: {
    dark: '#F2CF61',
    light: '#A16E00',
    labelEn: 'Honey Gold (DoT / Shadow)',
    labelVi: 'Vàng mật (DoT / Bóng tối)',
  },
  armor: {
    dark: '#F0E06F',
    light: '#8C7200',
    labelEn: 'Cream Gold (Armor / Penetration)',
    labelVi: 'Vàng kem (Giáp / Xuyên giáp)',
  },
  resist: {
    dark: '#D15FDD',
    light: '#9629A4',
    labelEn: 'Pink Purple (Resist / Magic Penetration)',
    labelVi: 'Tím hồng (Kháng / Xuyên phép)',
  },
  crit: {
    dark: '#EA2D2D',
    light: '#C41E1E',
    labelEn: 'Bright Red (Crit / STR)',
    labelVi: 'Đỏ tươi (Chí mạng / STR)',
  },
  lifesteal: {
    dark: '#E04111',
    light: '#B82E05',
    labelEn: 'Orange Red (Lifesteal / HP)',
    labelVi: 'Đỏ cam (Hút máu / HP)',
  },
  energy: {
    dark: '#5FCEBE',
    light: '#0F7E70',
    labelEn: 'Jade Teal (Energy)',
    labelVi: 'Xanh ngọc (Năng lượng)',
  },
  healing: {
    dark: '#01F071',
    light: '#0A8A45',
    labelEn: 'Bright Green (Healing)',
    labelVi: 'Xanh lá rực (Hồi máu)',
  },
  dodge: {
    dark: '#92F391',
    light: '#2E7D32',
    labelEn: 'Light Green (Dodge)',
    labelVi: 'Xanh lá nhạt (Né tránh)',
  },
  agility: {
    dark: '#6FEF31',
    light: '#3B8A0B',
    labelEn: 'Lime Green (AGI)',
    labelVi: 'Xanh lá mạ (AGI)',
  },
  intelligence: {
    dark: '#41B1F2',
    light: '#0C74B8',
    labelEn: 'Sky Blue (INT)',
    labelVi: 'Xanh da trời (INT)',
  },
  interrupt: {
    dark: '#A0D0E0',
    light: '#2E6F85',
    labelEn: 'Ice Gray Blue (Interrupt Threshold)',
    labelVi: 'Xanh xám băng (Ngưỡng ngắt)',
  },
  mechanic: {
    dark: '#D8C4A6',
    light: '#6B4F2E',
    labelEn: 'Neutral Mechanic Accent',
    labelVi: 'Trung tính cơ chế',
  },
};

export interface GlossaryTerm {
  id: string;
  category: GlossaryCategoryId;
  termEn: string;
  termVi: string;
  aliasesEn: string[];
  aliasesVi: string[];
  meaningEn: string;
  meaningVi: string;
  colorGroup: GlossaryColorGroup;
}

export const GLOSSARY_CATEGORY_ORDER: GlossaryCategoryId[] = [
  'core_attributes',
  'damage_stats',
  'crowd_control',
  'defense_immunity',
  'mechanics',
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // ---- 1. Damage Types (6) ------------------------------------------------
  {
    id: 'physical-dmg',
    category: 'damage_stats',
    termEn: 'Physical DMG',
    termVi: 'Sát thương vật lý',
    aliasesEn: [
      'Physical DMG',
      'Physical Damage',
      'Physical Dmg',
      'Physical Attack Damage',
      'Physical Skill Damage',
    ],
    aliasesVi: ['Sát thương vật lý', 'ST vật lý'],
    meaningEn:
      'Physical damage from basic attacks and physical skills. Reduced by Physical Armor, can be dodged by Physical Dodge, can critically hit and can trigger Lifesteal.',
    meaningVi:
      'Sát thương từ đòn đánh thường và kỹ năng vật lý. Giảm bởi Giáp vật lý, có thể bị Né vật lý, có thể Chí mạng và kích hoạt Hút máu.',
    colorGroup: 'physical',
  },
  {
    id: 'magic-dmg',
    category: 'damage_stats',
    termEn: 'Magic DMG',
    termVi: 'Sát thương phép',
    aliasesEn: ['Magic DMG', 'Magic Damage', 'Magic Dmg', 'Magic Skill Damage'],
    aliasesVi: ['Sát thương phép', 'ST phép'],
    meaningEn:
      'Magic damage from skills. Reduced by Magic Resist, normally cannot be dodged by Physical Dodge, and can critically hit.',
    meaningVi:
      'Sát thương từ kỹ năng phép. Giảm bởi Kháng phép, thường không bị Né vật lý tránh và có thể Chí mạng phép.',
    colorGroup: 'magic',
  },
  {
    id: 'pure-true-dmg',
    category: 'damage_stats',
    termEn: 'Pure / True DMG',
    termVi: 'Sát thương chuẩn',
    aliasesEn: [
      'Pure / True DMG',
      'Pure Damage',
      'True Damage',
      'Pure DMG',
      'True DMG',
      'Sacred Damage',
      'Sacred DMG',
    ],
    aliasesVi: ['Sát thương chuẩn', 'Sát thương thuần', 'ST chuẩn'],
    meaningEn:
      'Sacred / true damage ignores Physical Armor and Magic Resist completely. Only Shields, damage immunity or Invulnerable states can stop it.',
    meaningVi:
      'Sát thương chuẩn (Sacred Damage) bỏ qua hoàn toàn Giáp vật lý và Kháng phép. Chỉ Khiên, Miễn nhiễm sát thương hoặc Bất khả xâm phạm mới chặn được.',
    colorGroup: 'sacred',
  },
  {
    id: 'dot',
    category: 'damage_stats',
    termEn: 'DoT (Damage over Time)',
    termVi: 'Sát thương theo thời gian',
    aliasesEn: [
      'DoT (Damage over Time)',
      'Damage over Time',
      'Damage-over-Time',
      'DoT',
      'DoTs',
      'Shadow DMG',
      'Shadow Damage',
      'shadow damage',
      'poison damage',
      'Poison DMG',
      'Burning DMG',
      'Burning Damage',
      'Burn Damage',
      'Apocalypse DMG',
      'Apocalypse Damage',
      'Bleed Damage',
      'Bleeding Damage',
    ],
    aliasesVi: [
      'Sát thương theo thời gian',
      'Sát thương duy trì',
      'Rút máu',
      'Thiêu đốt',
      'Trúng độc',
      'Chảy máu',
      'Sát thương bóng tối',
    ],
    meaningEn:
      'Damage over Time deals damage in ticks every second (poison, burning, bleed, shadow or apocalypse damage). It does not interrupt skills and is reduced by DoT Resistance.',
    meaningVi:
      'Sát thương theo thời gian gây sát thương từng nhịp mỗi giây (trúng độc, thiêu đốt, chảy máu, bóng tối hoặc apocalypse). Không ngắt chiêu và giảm bởi Kháng DoT.',
    colorGroup: 'dot',
  },
  {
    id: 'aoe',
    category: 'damage_stats',
    termEn: 'AoE (Area of Effect)',
    termVi: 'Diện rộng',
    aliasesEn: ['AoE (Area of Effect)', 'Area of Effect', 'AoE', 'AOE', 'Area Damage', 'Splash Damage'],
    aliasesVi: ['Diện rộng', 'Sát thương diện rộng', 'Phạm vi rộng', 'AoE'],
    meaningEn:
      'Area of Effect — an attack or skill that hits every valid target inside a set radius or zone.',
    meaningVi:
      'Diện rộng — đòn đánh hoặc kỹ năng tác động lên mọi mục tiêu hợp lệ trong một bán kính hoặc vùng nhất định.',
    colorGroup: 'mechanic',
  },
  {
    id: 'reflect-dmg',
    category: 'damage_stats',
    termEn: 'Reflect DMG',
    termVi: 'Phản sát thương',
    aliasesEn: [
      'Reflect DMG',
      'Reflect Damage',
      'Damage Reflect',
      'Reflected Damage',
      'Reflect',
      'Reflects',
      'Reflected',
    ],
    aliasesVi: ['Phản sát thương', 'Phản đòn', 'Phản dmg', 'Phản lại sát thương'],
    meaningEn:
      'Returns part of the damage taken back to the attacker, usually as true or physical damage depending on the hero or item.',
    meaningVi:
      'Trả lại một phần sát thương nhận vào lên kẻ tấn công, thường là sát thương chuẩn hoặc vật lý tùy tướng hoặc trang bị.',
    colorGroup: 'mechanic',
  },

  // ---- 2. Combat Stats (15) ----------------------------------------------
  {
    id: 'physical-atk',
    category: 'damage_stats',
    termEn: 'Physical ATK',
    termVi: 'Công vật lý',
    aliasesEn: ['Physical ATK', 'Physical Attack', 'Physical Atk', 'Physical Power', 'ATK'],
    aliasesVi: ['Công vật lý', 'Công VL', 'Công vật lý cộng thêm'],
    meaningEn: 'Physical Attack — the stat that scales basic attacks and physical skills.',
    meaningVi: 'Công vật lý — chỉ số quyết định sát thương đòn đánh thường và kỹ năng vật lý.',
    colorGroup: 'physical',
  },
  {
    id: 'magic-intensity',
    category: 'damage_stats',
    termEn: 'Magic Intensity',
    termVi: 'Cường độ phép',
    aliasesEn: ['Magic Intensity', 'Magic Power', 'Magic ATK', 'Magic Attack', 'Spell Power'],
    aliasesVi: ['Cường độ phép', 'Điểm cường độ phép'],
    meaningEn:
      'Magic Intensity (also shown as Magic Power) — the stat that scales magic skill damage and mage healing.',
    meaningVi:
      'Cường độ phép — chỉ số nền quyết định sát thương kỹ năng phép và lượng hồi máu của pháp sư.',
    colorGroup: 'magic',
  },
  {
    id: 'physical-armor',
    category: 'damage_stats',
    termEn: 'Physical Armor',
    termVi: 'Giáp vật lý',
    aliasesEn: ['Physical Armor', 'Armor', 'Physical Defense'],
    aliasesVi: ['Giáp vật lý'],
    meaningEn:
      'Flat defense stat that reduces incoming physical damage. Can be reduced by Armor Penetration.',
    meaningVi:
      'Chỉ số giáp cơ bản giúp giảm sát thương vật lý nhận vào. Có thể bị giảm bởi Xuyên giáp.',
    colorGroup: 'armor',
  },
  {
    id: 'final-physical-dmg-resist',
    category: 'damage_stats',
    termEn: 'Final Physical DMG Resist',
    termVi: 'Kháng sát thương vật lý cuối',
    aliasesEn: [
      'Final Physical DMG Resist',
      'Final Physical Damage Resist',
      'Final Physical Damage Reduction',
      'Final Physical Damage',
      'Physical DMG Resist',
      'Physical Damage Resist',
    ],
    aliasesVi: [
      'Kháng sát thương vật lý cuối cùng',
      'Kháng sát thương vật lý cuối',
      'Giảm sát thương vật lý cuối cùng',
      'Giảm sát thương vật lý cuối',
      'Miễn giảm sát thương vật lý cuối cùng',
      'Miễn giảm sát thương vật lý cuối',
      'Sát thương vật lý cuối',
      'Kháng sát thương vật lý',
      'Miễn giảm sát thương vật lý',
    ],
    meaningEn:
      'Percentage reduction applied at the final step of physical damage calculation, after Physical Armor is applied.',
    meaningVi:
      'Tỷ lệ phần trăm giảm sát thương vật lý áp dụng ở bước tính cuối cùng (sau khi đã trừ Giáp vật lý).',
    colorGroup: 'armor',
  },
  {
    id: 'magic-resist',
    category: 'damage_stats',
    termEn: 'Magic Resist',
    termVi: 'Kháng phép',
    aliasesEn: ['Magic Resist', 'Magic Resistance', 'Magic Defense'],
    aliasesVi: ['Kháng phép'],
    meaningEn:
      'Flat defense stat that reduces incoming magic damage. Can be reduced by Magic Penetration.',
    meaningVi:
      'Chỉ số kháng phép cơ bản giúp giảm sát thương phép nhận vào. Có thể bị giảm bởi Xuyên kháng phép.',
    colorGroup: 'resist',
  },
  {
    id: 'final-magic-dmg-resist',
    category: 'damage_stats',
    termEn: 'Final Magic DMG Resist',
    termVi: 'Kháng sát thương phép cuối',
    aliasesEn: [
      'Final Magic DMG Resist',
      'Final Magic Damage Resist',
      'Final Magic Damage Reduction',
      'Final Magic Damage',
      'Magic DMG Resist',
      'Magic Damage Resist',
    ],
    aliasesVi: [
      'Kháng sát thương phép cuối cùng',
      'Kháng sát thương phép cuối',
      'Giảm sát thương phép cuối cùng',
      'Giảm sát thương phép cuối',
      'Miễn giảm sát thương phép cuối cùng',
      'Miễn giảm sát thương phép cuối',
      'Sát thương phép cuối',
      'Kháng sát thương phép',
      'Miễn giảm sát thương phép',
    ],
    meaningEn:
      'Percentage reduction applied at the final step of magic damage calculation, after Magic Resist is applied.',
    meaningVi:
      'Tỷ lệ phần trăm giảm sát thương phép áp dụng ở bước tính cuối cùng (sau khi đã trừ Kháng phép).',
    colorGroup: 'resist',
  },
  {
    id: 'armor-penetration',
    category: 'damage_stats',
    termEn: 'Armor Penetration',
    termVi: 'Xuyên giáp',
    aliasesEn: ['Armor Penetration', 'Physical Penetration', 'Armor Pen'],
    aliasesVi: ['Xuyên giáp', 'Xuyên giáp vật lý'],
    meaningEn:
      'Bypasses a portion of the target\'s Physical Armor when calculating physical damage.',
    meaningVi:
      'Bỏ qua một phần Giáp vật lý của mục tiêu khi tính sát thương vật lý.',
    colorGroup: 'armor',
  },
  {
    id: 'magic-penetration',
    category: 'damage_stats',
    termEn: 'Magic Penetration',
    termVi: 'Xuyên kháng phép',
    aliasesEn: ['Magic Penetration', 'Magic Pen'],
    aliasesVi: ['Xuyên kháng phép', 'Xuyên phép'],
    meaningEn:
      'Bypasses a portion of the target\'s Magic Resist when calculating magic damage.',
    meaningVi:
      'Bỏ qua một phần Kháng phép của mục tiêu khi tính sát thương phép.',
    colorGroup: 'resist',
  },
  {
    id: 'physical-magic-crit',
    category: 'damage_stats',
    termEn: 'Physical / Magic Crit',
    termVi: 'Chí mạng vật lý / Chí mạng phép',
    aliasesEn: [
      'Physical / Magic Crit',
      'Physical Crit DMG',
      'Physical Crit Damage',
      'Physical Crit',
      'Magic Crit DMG',
      'Magic Crit Damage',
      'Magic Crit',
      'Critical Hit',
      'Critical Hits',
      'Critical Damage',
      'Crit DMG',
      'Crit Damage',
      'Crit',
    ],
    aliasesVi: ['Chí mạng', 'Chí mạng vật lý', 'Chí mạng phép', 'Sát thương chí mạng', 'Bạo kích'],
    meaningEn:
      'Critical hit chance and critical damage multiplier. Critical hits multiply damage dealt; Physical Crit DMG and Magic Crit DMG are separate stats.',
    meaningVi:
      'Tỷ lệ chí mạng và hệ số sát thương chí mạng. Đòn chí mạng nhân sát thương gây ra; Chí mạng vật lý và Chí mạng phép là hai chỉ số riêng.',
    colorGroup: 'crit',
  },
  {
    id: 'physical-dodge',
    category: 'damage_stats',
    termEn: 'Physical Dodge',
    termVi: 'Né đòn vật lý',
    aliasesEn: [
      'Physical Dodge',
      'physical dodge',
      'Physical Dodge Rate',
      'Dodge',
      'Dodges',
      'Dodged',
      'Dodging',
      'Evasion',
    ],
    aliasesVi: ['Né đòn vật lý', 'Né vật lý', 'Né tránh', 'Né'],
    meaningEn:
      'Chance to completely avoid a basic attack or physical skill, except attacks that explicitly cannot be dodged.',
    meaningVi:
      'Tỷ lệ né hoàn toàn đòn đánh thường hoặc kỹ năng vật lý, trừ đòn được ghi rõ là không thể né.',
    colorGroup: 'dodge',
  },
  {
    id: 'lifesteal',
    category: 'damage_stats',
    termEn: 'Lifesteal Level',
    termVi: 'Cấp hút máu',
    aliasesEn: ['Lifesteal Level', 'Lifesteal Rate', 'Lifesteal', 'Life Steal'],
    aliasesVi: ['Cấp hút máu', 'Hút máu'],
    meaningEn:
      'Lifesteal Level determines the healing ratio from physical damage (or skills marked as able to lifesteal) dealt to enemies.',
    meaningVi:
      'Cấp hút máu quyết định tỷ lệ hồi máu theo lượng sát thương vật lý (hoặc kỹ năng có ghi chú hút máu) gây ra lên kẻ địch.',
    colorGroup: 'lifesteal',
  },
  {
    id: 'energy',
    category: 'damage_stats',
    termEn: 'Energy',
    termVi: 'Năng lượng',
    aliasesEn: ['Energy', 'Energy Gauge', 'Energy Points'],
    aliasesVi: ['Năng lượng'],
    meaningEn:
      'Energy builds from basic attacks, taking damage, kills and support skills. At 1,000 Energy the hero can cast the Ultimate.',
    meaningVi:
      'Năng lượng tích lũy từ đánh thường, nhận sát thương, tiêu diệt hoặc kỹ năng hỗ trợ. Đạt 1.000 Năng lượng thì có thể dùng Tuyệt kỹ.',
    colorGroup: 'energy',
  },
  {
    id: 'attack-speed-move-speed',
    category: 'damage_stats',
    termEn: 'Attack Speed / Move Speed',
    termVi: 'Tốc độ đánh / Tốc độ di chuyển',
    aliasesEn: [
      'Attack Speed / Move Speed',
      'Attack Speed',
      'Attack SPD',
      'Action Speed',
      'Move Speed',
      'Move SPD',
      'Movement Speed',
      'Haste',
    ],
    aliasesVi: [
      'Tốc độ đánh',
      'Tốc độ ra đòn',
      'Tốc độ hành động',
      'Tốc độ di chuyển',
      'Tốc độ chạy',
      'Tăng tốc',
    ],
    meaningEn:
      'Attack Speed (Action Speed) governs attack cadence and skill animation speed. Move Speed and Haste affect how fast a hero advances and repositions.',
    meaningVi:
      'Tốc độ đánh (tốc độ hành động) quyết định nhịp ra đòn và tốc độ tung hoạt ảnh kỹ năng. Tốc độ di chuyển và Haste ảnh hưởng tốc độ áp sát của tướng.',
    colorGroup: 'sacred',
  },
  {
    id: 'interrupt-threshold',
    category: 'damage_stats',
    termEn: 'Interrupt Threshold',
    termVi: 'Ngưỡng ngắt chiêu',
    aliasesEn: [
      'Interrupt Threshold',
      'Interruption Threshold',
      'Interruption Resistance Threshold',
      'Interrupt Resistance Threshold',
      'Stagger Threshold',
    ],
    aliasesVi: ['Ngưỡng ngắt chiêu', 'Ngưỡng ngắt', 'Ngưỡng kháng gián đoạn'],
    meaningEn:
      'The minimum damage a single hit must deal (often a percentage of max HP after mitigation) to stagger the target and cancel an active skill.',
    meaningVi:
      'Lượng sát thương tối thiểu trong một đòn đánh đơn lẻ (thường tính theo phần trăm Máu tối đa sau giảm trừ) để làm mục tiêu khựng và hủy kỹ năng đang vận chiêu.',
    colorGroup: 'interrupt',
  },
  {
    id: 'interrupt-stagger',
    category: 'damage_stats',
    termEn: 'Interrupt / Stagger',
    termVi: 'Ngắt chiêu',
    aliasesEn: [
      'Interrupt / Stagger',
      'Interrupt',
      'Interrupts',
      'Interrupted',
      'Interrupting',
      'Stagger',
      'Staggers',
      'Staggered',
      'Staggering',
    ],
    aliasesVi: ['Ngắt chiêu', 'Khựng', 'Ngắt động tác', 'Làm khựng'],
    meaningEn:
      'When a hit exceeds the Interrupt Threshold or meets hard crowd control, the target\'s current cast is cancelled and staggered.',
    meaningVi:
      'Khi một đòn vượt Ngưỡng ngắt chiêu hoặc dính khống chế cứng, động tác tung chiêu hiện tại của mục tiêu bị hủy và khựng lại.',
    colorGroup: 'mechanic',
  },
  {
    id: 'interrupt-resistance',
    category: 'damage_stats',
    termEn: 'Interrupt Resistance (Hardiness)',
    termVi: 'Kháng ngắt chiêu',
    aliasesEn: [
      'Interrupt Resistance (Hardiness)',
      'Interrupt Resistance',
      'Interruption Resistance',
      'Interrupt Resist',
      'Stagger Resistance',
      'Hardiness',
    ],
    aliasesVi: ['Kháng ngắt chiêu', 'Kháng ngắt', 'Chống khựng', 'Kháng gián đoạn'],
    meaningEn: 'Raises the damage needed to stagger the hero, making casts harder to interrupt.',
    meaningVi:
      'Tăng ngưỡng sát thương cần thiết để làm tướng bị khựng, giúp ít bị ngắt động tác hơn.',
    colorGroup: 'interrupt',
  },
  {
    id: 'dot-resistance',
    category: 'damage_stats',
    termEn: 'DoT Resistance',
    termVi: 'Kháng ST theo thời gian',
    aliasesEn: [
      'DoT Resistance',
      'DoT Resist',
      'Damage over Time Resistance',
      'Damage-over-Time Resistance',
      'DoT Reduction',
      'Status Resistance',
    ],
    aliasesVi: [
      'Kháng ST theo thời gian',
      'Kháng DoT',
      'Kháng sát thương theo thời gian',
      'Kháng sát thương duy trì',
      'Giảm sát thương theo thời gian',
    ],
    meaningEn:
      'Reduces damage taken from damage-over-time effects such as poison, burning, bleed and shadow damage.',
    meaningVi:
      'Giảm sát thương nhận vào từ các hiệu ứng sát thương theo thời gian như trúng độc, thiêu đốt, chảy máu và sát thương bóng tối.',
    colorGroup: 'dot',
  },
  {
    id: 'healing-reduction',
    category: 'damage_stats',
    termEn: 'Healing Reduction / Anti-Heal',
    termVi: 'Giảm hồi máu / Cấm hồi máu',
    aliasesEn: [
      'Healing Reduction / Anti-Heal',
      'Healing Reduction',
      'Anti-Heal',
      'Anti Heal',
      'Heal Cut',
      'Grievous Wounds',
    ],
    aliasesVi: ['Giảm hồi máu / Cấm hồi máu', 'Giảm hồi máu', 'Cấm hồi máu', 'Giảm lượng hồi máu'],
    meaningEn:
      'Reduces the amount of healing received, or blocks healing completely with Anti-Heal effects.',
    meaningVi:
      'Giảm phần trăm lượng máu hồi nhận được, hoặc chặn hồi máu hoàn toàn với hiệu ứng Cấm hồi máu.',
    colorGroup: 'healing',
  },

  // ---- 3. Crowd Control (13) ---------------------------------------------
  {
    id: 'stun',
    category: 'crowd_control',
    termEn: 'Stun',
    termVi: 'Choáng',
    aliasesEn: ['Stun', 'Stuns', 'Stunned', 'Stunning', 'Stun Duration'],
    aliasesVi: ['Choáng', 'Làm choáng'],
    meaningEn:
      'Immediately interrupts casts. The target cannot move, basic attack or use skills for the duration.',
    meaningVi:
      'Ngắt chiêu ngay lập tức. Mục tiêu không thể di chuyển, đánh thường hay tung kỹ năng trong thời gian hiệu lực.',
    colorGroup: 'mechanic',
  },
  {
    id: 'silence',
    category: 'crowd_control',
    termEn: 'Silence',
    termVi: 'Câm lặng',
    aliasesEn: ['Silence', 'Silences', 'Silenced', 'Silencing'],
    aliasesVi: ['Câm lặng', 'Khóa phép', 'Làm câm lặng', 'Bị câm lặng'],
    meaningEn: 'Prevents skill casts and interrupts an active cast, but the target can still basic attack.',
    meaningVi: 'Ngăn dùng kỹ năng và ngắt chiêu đang vận, nhưng mục tiêu vẫn có thể đánh thường.',
    colorGroup: 'mechanic',
  },
  {
    id: 'freeze',
    category: 'crowd_control',
    termEn: 'Freeze',
    termVi: 'Đóng băng',
    aliasesEn: ['Freeze', 'Freezes', 'Frozen', 'Freezing'],
    aliasesVi: ['Đóng băng', 'Bị đóng băng'],
    meaningEn:
      'A hard immobilize similar to Stun; the target cannot act at all, usually tied to the Ice element.',
    meaningVi: 'Bất động hoàn toàn tương tự Choáng, thường gắn với nguyên tố Băng.',
    colorGroup: 'mechanic',
  },
  {
    id: 'petrify',
    category: 'crowd_control',
    termEn: 'Petrify',
    termVi: 'Hóa đá',
    aliasesEn: ['Petrify', 'Petrifies', 'Petrified', 'Petrification'],
    aliasesVi: ['Hóa đá', 'Bị hóa đá'],
    meaningEn:
      'A hard immobilize similar to Stun. Some skills also reduce armor or reveal stealth while petrified.',
    meaningVi:
      'Bất động hoàn toàn như Choáng. Một số kỹ năng kèm giảm giáp hoặc lộ tàng hình khi mục tiêu bị hóa đá.',
    colorGroup: 'mechanic',
  },
  {
    id: 'sleep',
    category: 'crowd_control',
    termEn: 'Sleep',
    termVi: 'Ngủ',
    aliasesEn: ['Sleep', 'Sleeps', 'Sleeping', 'Asleep'],
    aliasesVi: ['Ngủ', 'Ngủ say', 'Gây ngủ'],
    meaningEn:
      'The target cannot act and is woken immediately when it takes damage (unless the skill says otherwise).',
    meaningVi:
      'Mục tiêu không thể hành động và bị đánh thức ngay khi nhận sát thương (trừ khi mô tả chiêu ghi khác).',
    colorGroup: 'mechanic',
  },
  {
    id: 'charm',
    category: 'crowd_control',
    termEn: 'Charm',
    termVi: 'Mê hoặc',
    aliasesEn: ['Charm', 'Charmed', 'Charms', 'Charming'],
    aliasesVi: ['Mê hoặc', 'Bị mê hoặc'],
    meaningEn: 'The target turns against its own allies and attacks them for the duration.',
    meaningVi: 'Mục tiêu quay sang tấn công chính đồng minh của mình trong thời gian hiệu lực.',
    colorGroup: 'mechanic',
  },
  {
    id: 'root-bind',
    category: 'crowd_control',
    termEn: 'Root / Bind',
    termVi: 'Trói',
    aliasesEn: ['Root / Bind', 'Root', 'Roots', 'Rooted', 'Rooting', 'Bind', 'Binds', 'Bound', 'Binding', 'Snare'],
    aliasesVi: ['Trói', 'Trói chân', 'Trói buộc', 'Bị trói', 'Giam chân'],
    meaningEn:
      'Prevents movement and displacement, but the target can still basic attack or cast skills in place.',
    meaningVi:
      'Không thể di chuyển hoặc dịch chuyển vị trí, nhưng vẫn có thể đánh thường hoặc dùng chiêu tại chỗ.',
    colorGroup: 'mechanic',
  },
  {
    id: 'blind',
    category: 'crowd_control',
    termEn: 'Blind',
    termVi: 'Mù',
    aliasesEn: ['Blind', 'Blinds', 'Blinded', 'Blinding', 'Blindness'],
    aliasesVi: ['Làm mù', 'Hiệu ứng mù', 'Bị mù', 'Mù mắt'],
    meaningEn: 'Sharply reduces accuracy or increases the miss chance of physical attacks.',
    meaningVi: 'Giảm mạnh độ chính xác hoặc tăng tỷ lệ đánh trượt của đòn đánh vật lý.',
    colorGroup: 'mechanic',
  },
  {
    id: 'knockback',
    category: 'crowd_control',
    termEn: 'Knockback',
    termVi: 'Đẩy lùi',
    aliasesEn: [
      'Knockback',
      'Knock Back',
      'Knocked Back',
      'Knocking Back',
      'Knock Up',
      'Knock-Up',
      'Knockup',
      'Knocked Up',
      'Knocking Up',
    ],
    aliasesVi: ['Đẩy lùi', 'Hất tung', 'Hất văng', 'Đẩy ngã', 'Knockback'],
    meaningEn:
      'Knocks the target backward, interrupting casts and disrupting formation; knock-up launches the target into the air.',
    meaningVi:
      'Hất văng mục tiêu về phía sau, ngắt chiêu đang tung và làm xáo trộn đội hình; hất tung sẽ đưa mục tiêu lên không trung.',
    colorGroup: 'mechanic',
  },
  {
    id: 'pull-hook',
    category: 'crowd_control',
    termEn: 'Pull / Hook',
    termVi: 'Kéo',
    aliasesEn: ['Pull / Hook', 'Pull', 'Pulls', 'Pulled', 'Pulling', 'Hook', 'Hooks', 'Hooked', 'Hooking'],
    aliasesVi: ['Kéo mục tiêu', 'Kéo tướng địch', 'Kéo kẻ địch', 'Kéo về phía', 'Kéo tới', 'Móc câu', 'Móc kéo'],
    meaningEn:
      'Drags the target toward the caster, interrupting casts and exposing backline units.',
    meaningVi: 'Kéo mục tiêu về phía mình, ngắt chiêu và phá vỡ vị trí hàng sau.',
    colorGroup: 'mechanic',
  },
  {
    id: 'fear',
    category: 'crowd_control',
    termEn: 'Fear',
    termVi: 'Hoảng sợ',
    aliasesEn: ['Fear', 'Fears', 'Feared', 'Fearing', 'Terror'],
    aliasesVi: ['Hoảng sợ', 'Sợ hãi', 'Sợ', 'Chạy loạn', 'Khiếp sợ'],
    meaningEn: 'The target flees out of control and cannot attack or cast skills for the duration.',
    meaningVi: 'Mục tiêu bỏ chạy mất kiểm soát, không thể tấn công hay tung chiêu trong thời gian hiệu lực.',
    colorGroup: 'mechanic',
  },
  {
    id: 'banish-imprison',
    category: 'crowd_control',
    termEn: 'Banish / Imprison',
    termVi: 'Giam cầm',
    aliasesEn: ['Banish / Imprison', 'Banish', 'Banishes', 'Banished', 'Imprison', 'Imprisons', 'Imprisoned', 'Imprisonment'],
    aliasesVi: ['Giam cầm', 'Giam giữ', 'Nhốt', 'Bị giam cầm'],
    meaningEn:
      'Temporarily removes the target from the battlefield. It cannot act and usually cannot be targeted for a few seconds.',
    meaningVi:
      'Biến mục tiêu tạm thời khỏi chiến trường. Mục tiêu không thể hành động và thường không bị chọn làm mục tiêu trong vài giây.',
    colorGroup: 'mechanic',
  },
  {
    id: 'doom-seal',
    category: 'crowd_control',
    termEn: 'Doom / Seal',
    termVi: 'Khóa chiêu',
    aliasesEn: ['Doom / Seal', 'Doom', 'Doomed', 'Seal', 'Seals', 'Sealed', 'Skill Seal'],
    aliasesVi: ['Khóa chiêu', 'Khóa kỹ năng', 'Phong ấn', 'Cấm kỹ năng'],
    meaningEn:
      'Locks out skills (including some triggered passives) and deals damage over time for the duration.',
    meaningVi:
      'Khóa hoàn toàn kỹ năng (kể cả một số nội tại kích hoạt) kèm rút máu theo thời gian trong thời gian hiệu lực.',
    colorGroup: 'mechanic',
  },

  // ---- 4. Defensive & Special States (9) ---------------------------------
  {
    id: 'invulnerable',
    category: 'defense_immunity',
    termEn: 'Invulnerable',
    termVi: 'Bất khả xâm phạm',
    aliasesEn: ['Invulnerable', 'Invulnerability', 'Invulnerable State', 'Immortal'],
    aliasesVi: ['Bất khả xâm phạm', 'Bất tử', 'Vô địch'],
    meaningEn:
      'Takes no damage and ignores crowd control for the duration, often during a dash or transformation.',
    meaningVi:
      'Không nhận sát thương và không chịu khống chế trong thời gian hiệu lực, thường xuất hiện khi lướt hoặc biến hình.',
    colorGroup: 'mechanic',
  },
  {
    id: 'untargetable',
    category: 'defense_immunity',
    termEn: 'Untargetable',
    termVi: 'Không thể bị chọn mục tiêu',
    aliasesEn: ['Untargetable', 'Un-targetable', 'Cannot be Targeted', 'Not Targetable'],
    aliasesVi: ['Không thể bị chọn mục tiêu', 'Không thể bị chọn', 'Không thể chọn mục tiêu'],
    meaningEn:
      'Cannot be targeted by targeted skills or basic attacks, though already-flying projectiles may still hit.',
    meaningVi:
      'Kỹ năng chỉ định mục tiêu và đòn đánh thường không thể nhắm vào, nhưng đạn đang bay vẫn có thể trúng.',
    colorGroup: 'mechanic',
  },
  {
    id: 'damage-immunity',
    category: 'defense_immunity',
    termEn: 'Damage Immunity',
    termVi: 'Miễn nhiễm sát thương',
    aliasesEn: ['Damage Immunity', 'Damage Immune', 'Damage Immunity State', 'Immune to Damage'],
    aliasesVi: ['Miễn nhiễm sát thương', 'Miễn sát thương', 'Miễn dmg'],
    meaningEn:
      'Blocks 100% of damage of a type (physical, magic or all, depending on the skill). Does not prevent crowd control by itself.',
    meaningVi:
      'Chặn 100% sát thương (vật lý, phép hoặc mọi loại tùy chiêu). Bản thân hiệu ứng này không chặn khống chế.',
    colorGroup: 'mechanic',
  },
  {
    id: 'cc-immunity',
    category: 'defense_immunity',
    termEn: 'Control / CC Immunity',
    termVi: 'Miễn nhiễm khống chế',
    aliasesEn: [
      'Control / CC Immunity',
      'Control Immunity',
      'CC Immunity',
      'Crowd Control Immunity',
      'Status Immunity',
      'Immune to Control',
      'Immune to Crowd Control',
    ],
    aliasesVi: ['Miễn nhiễm khống chế', 'Miễn khống chế', 'Kháng CC', 'Miễn CC', 'Kháng trạng thái'],
    meaningEn: 'Prevents crowd control effects such as Stun, Silence and Knockback for the duration.',
    meaningVi:
      'Không bị ảnh hưởng bởi các hiệu ứng khống chế như Choáng, Câm lặng, Đẩy lùi trong thời gian hiệu lực.',
    colorGroup: 'mechanic',
  },
  {
    id: 'magic-immunity',
    category: 'defense_immunity',
    termEn: 'Magic Immunity',
    termVi: 'Miễn nhiễm phép',
    aliasesEn: ['Magic Immunity', 'Magic Immune', 'Immune to Magic', 'Magic Immunity State'],
    aliasesVi: ['Miễn nhiễm phép', 'Miễn phép', 'Kháng phép 100%'],
    meaningEn: 'Blocks magic damage and most magic effects for the duration.',
    meaningVi: 'Miễn sát thương phép và phần lớn hiệu ứng phép trong thời gian hiệu lực.',
    colorGroup: 'mechanic',
  },
  {
    id: 'shield',
    category: 'defense_immunity',
    termEn: 'Shield',
    termVi: 'Khiên / Lá chắn',
    aliasesEn: ['Shield', 'Shields', 'Shielded', 'Shielding', 'Barrier'],
    aliasesVi: ['Khiên', 'Lá chắn', 'Giáp ảo', 'Khiên bảo vệ'],
    meaningEn:
      'A virtual health layer that absorbs damage before real HP is reduced. Shields may block all damage or only physical/magic damage.',
    meaningVi:
      'Lớp máu ảo hấp thụ sát thương trước khi trừ vào máu thật. Có loại chặn mọi sát thương, có loại chỉ chặn vật lý hoặc phép.',
    colorGroup: 'mechanic',
  },
  {
    id: 'dispel-cleanse',
    category: 'defense_immunity',
    termEn: 'Dispel / Cleanse',
    termVi: 'Giải trừ / Thanh tẩy',
    aliasesEn: ['Dispel / Cleanse', 'Dispel', 'Dispels', 'Dispelled', 'Dispelling', 'Cleanse', 'Cleansed', 'Purify', 'Unpurgeable'],
    aliasesVi: ['Giải trừ', 'Thanh tẩy', 'Giải hiệu ứng', 'Giải trừ hiệu ứng'],
    meaningEn:
      'Removes harmful debuffs and crowd control from allies, or strips beneficial buffs from enemies.',
    meaningVi: 'Xóa hiệu ứng bất lợi và khống chế trên đồng minh, hoặc xóa hiệu ứng có lợi trên kẻ địch.',
    colorGroup: 'mechanic',
  },
  {
    id: 'stealth',
    category: 'defense_immunity',
    termEn: 'Stealth / Invisible',
    termVi: 'Tàng hình',
    aliasesEn: ['Stealth / Invisible', 'Stealth', 'Stealthed', 'Stealthy', 'Invisible', 'Invisibility'],
    aliasesVi: ['Tàng hình', 'Ẩn thân', 'Vô hình'],
    meaningEn: 'Hides the hero from enemy targeting until it attacks or is revealed.',
    meaningVi: 'Ẩn thân, kẻ địch không thể chọn làm mục tiêu trực tiếp cho đến khi tấn công hoặc bị lộ diện.',
    colorGroup: 'mechanic',
  },
  {
    id: 'reveal-true-sight',
    category: 'defense_immunity',
    termEn: 'Reveal / True Sight',
    termVi: 'Lộ tàng hình',
    aliasesEn: ['Reveal / True Sight', 'Reveal', 'Revealed', 'True Sight', 'True Sight Reveal', 'Detect Stealth'],
    aliasesVi: ['Lộ tàng hình', 'Soi tàng hình', 'Phát hiện tàng hình'],
    meaningEn: 'Breaks Stealth and lets the team target hidden enemies.',
    meaningVi: 'Phá trạng thái Tàng hình, cho phép cả đội tấn công mục tiêu đang ẩn thân.',
    colorGroup: 'mechanic',
  },

  // ---- 5. Units & Skills (7) ---------------------------------------------
  {
    id: 'ultimate',
    category: 'mechanics',
    termEn: 'Ultimate',
    termVi: 'Tuyệt kỹ',
    aliasesEn: ['Ultimate', 'Ultimates', 'Ultimate Skill', 'Ulti', 'Ult'],
    aliasesVi: ['Tuyệt kỹ', 'Chiêu cuối', 'Ulti'],
    meaningEn: 'The hero\'s signature skill, available when Energy reaches 1,000.',
    meaningVi: 'Kỹ năng chủ lực kích hoạt khi đầy 1.000 Năng lượng.',
    colorGroup: 'mechanic',
  },
  {
    id: 'basic-attack',
    category: 'mechanics',
    termEn: 'Basic Attack',
    termVi: 'Đòn đánh thường',
    aliasesEn: ['Basic Attack', 'Basic Attacks', 'Normal Attack', 'Normal Attacks', 'Basic ATK', 'Auto Attack'],
    aliasesVi: ['Đòn đánh thường', 'Đánh thường', 'Đánh tay', 'Đòn cơ bản'],
    meaningEn: 'The basic, resource-free attack every hero uses between skills.',
    meaningVi: 'Đòn đánh cơ bản không tốn năng lượng mà mọi tướng đều dùng.',
    colorGroup: 'mechanic',
  },
  {
    id: 'passive',
    category: 'mechanics',
    termEn: 'Passive',
    termVi: 'Nội tại',
    aliasesEn: ['Passive', 'Passives', 'Passive Skill', 'Passive Effect'],
    aliasesVi: ['Nội tại', 'Kỹ năng nội tại'],
    meaningEn: 'A skill or stat bonus that is always active without being cast.',
    meaningVi: 'Kỹ năng tự kích hoạt hoặc cộng thẳng chỉ số mà không cần tung chiêu.',
    colorGroup: 'mechanic',
  },
  {
    id: 'awakening-skill',
    category: 'mechanics',
    termEn: 'Awakening Skill',
    termVi: 'Kỹ năng Thức Tỉnh',
    aliasesEn: ['Awakening Skill', 'Awakening Skills', 'Awakened Skill', 'Awakening'],
    aliasesVi: ['Kỹ năng Thức Tỉnh', 'Thức tỉnh', 'Chiêu thức tỉnh', 'Chiêu TT'],
    meaningEn: 'A skill unlocked after Awakening at milestone levels 5, 15 and 25.',
    meaningVi: 'Kỹ năng mở khóa sau khi tướng Thức tỉnh tại các mốc cấp 5, 15 và 25.',
    colorGroup: 'mechanic',
  },
  {
    id: 'summon',
    category: 'mechanics',
    termEn: 'Summon',
    termVi: 'Vật triệu hồi',
    aliasesEn: ['Summon', 'Summons', 'Summoned', 'Summoning', 'Summoned Unit', 'Summoned Units'],
    aliasesVi: ['Vật triệu hồi', 'Triệu hồi', 'Đơn vị triệu hồi', 'Lính triệu hồi', 'Ảo ảnh triệu hồi'],
    meaningEn: 'A unit called onto the battlefield to fight or support, such as a golem, wolf or turret.',
    meaningVi: 'Đơn vị được gọi ra hỗ trợ chiến đấu như golem, sói hoặc ụ súng.',
    colorGroup: 'mechanic',
  },
  {
    id: 'illusion-clone',
    category: 'mechanics',
    termEn: 'Illusion / Clone',
    termVi: 'Phân thân',
    aliasesEn: ['Illusion / Clone', 'Illusion', 'Illusions', 'Clone', 'Clones', 'Clone Illusion'],
    aliasesVi: ['Phân thân', 'Ảo ảnh', 'Bản sao'],
    meaningEn: 'A copy of a hero that inherits a percentage of the original\'s stats.',
    meaningVi: 'Bản sao của tướng, thừa hưởng một phần trăm chỉ số của bản chính.',
    colorGroup: 'mechanic',
  },
  {
    id: 'cooldown',
    category: 'mechanics',
    termEn: 'Cooldown (CD)',
    termVi: 'Hồi chiêu',
    aliasesEn: ['Cooldown (CD)', 'Cooldown', 'Cooldowns', 'Cooldown Reduction', 'CD', 'CDR'],
    aliasesVi: ['Hồi chiêu', 'Thời gian hồi chiêu', 'Giảm hồi chiêu'],
    meaningEn: 'The wait time before the same skill can be cast again. Cooldown Reduction shortens this timer.',
    meaningVi: 'Thời gian chờ giữa hai lần kích hoạt cùng một kỹ năng. Giảm hồi chiêu rút ngắn khoảng chờ này.',
    colorGroup: 'mechanic',
  },

  // ---- 6. Extra stat / healing terms (8) ---------------------------------
  {
    id: 'hp-regen',
    category: 'damage_stats',
    termEn: 'HP Regen',
    termVi: 'Hồi phục HP',
    aliasesEn: [
      'HP Regen',
      'HP Regeneration',
      'Health Regen',
      'Health Regeneration',
      'HP Recovery',
      'HP Regen Rate',
    ],
    aliasesVi: ['Hồi phục HP', 'Hồi HP', 'Hồi máu theo giây'],
    meaningEn: 'Health regeneration — HP restored gradually over time, shown as HP Regen.',
    meaningVi: 'Hồi phục HP — lượng máu hồi dần theo thời gian, hiển thị là Hồi phục HP hoặc HP Regen.',
    colorGroup: 'healing',
  },
  {
    id: 'regen',
    category: 'damage_stats',
    termEn: 'Regen',
    termVi: 'Hồi phục',
    aliasesEn: ['Regen', 'Regeneration', 'Regenerate', 'Regenerates', 'Regenerating', 'Regen Rate'],
    aliasesVi: ['Hồi phục', 'Tự hồi', 'Hồi lại'],
    meaningEn: 'Any gradual recovery over time, such as health regeneration or resource regeneration.',
    meaningVi: 'Mọi dạng hồi phục dần theo thời gian, ví dụ hồi phục máu hoặc hồi phục tài nguyên.',
    colorGroup: 'healing',
  },
  {
    id: 'healing',
    category: 'damage_stats',
    termEn: 'Healing',
    termVi: 'Hồi máu',
    aliasesEn: ['Healing', 'Heal', 'Heals', 'Healed', 'Healing Effect', 'Heal Effect'],
    aliasesVi: ['Hồi máu', 'Hồi Máu', 'Hiệu ứng hồi máu', 'Tăng hồi máu', 'Điểm hồi máu', 'Hồi phục máu', 'Khả năng hồi máu'],
    meaningEn: 'Restoring HP to an ally or to yourself, including from skills, Lifesteal and HP Regen.',
    meaningVi: 'Hồi máu cho đồng minh hoặc bản thân, bao gồm từ kỹ năng, Hút máu và Hồi phục HP.',
    colorGroup: 'healing',
  },
  {
    id: 'restores',
    category: 'damage_stats',
    termEn: 'Restores',
    termVi: 'Hồi lại',
    aliasesEn: ['Restores', 'Restore', 'Restored', 'Restoring', 'Recovers', 'Recover', 'Recovered', 'Recovering'],
    aliasesVi: ['Hồi lại', 'Phục hồi', 'Khôi phục', 'Hồi phục tài nguyên'],
    meaningEn: 'The verb used when a skill, item or effect gives back HP, Energy or another resource.',
    meaningVi: 'Động từ chỉ việc kỹ năng, trang bị hoặc hiệu ứng hồi lại Máu, Năng lượng hoặc tài nguyên khác.',
    colorGroup: 'healing',
  },
  {
    id: 'max-hp',
    category: 'damage_stats',
    termEn: 'Max HP',
    termVi: 'Máu tối đa',
    aliasesEn: ['Max HP', 'Maximum HP', 'Max Health', 'Maximum Health', 'Max HP%'],
    aliasesVi: ['Máu tối đa', 'Máu tối đa của', 'HP tối đa', 'Giới hạn Máu'],
    meaningEn:
      'Maximum HP — the hero\'s total health pool. Many skills scale with or convert a percentage of Max HP.',
    meaningVi:
      'Máu tối đa — tổng lượng máu của tướng. Nhiều kỹ năng tính theo hoặc chuyển hóa phần trăm Máu tối đa.',
    colorGroup: 'lifesteal',
  },
  {
    id: 'str',
    category: 'core_attributes',
    termEn: 'STR',
    termVi: 'Sức mạnh',
    aliasesEn: ['STR', 'Strength', 'Strength Attribute'],
    aliasesVi: ['Sức mạnh', 'Điểm sức mạnh'],
    meaningEn:
      'Strength — core hero attribute. Each 1 STR grants +18 Max HP and +0.15 Physical Armor (plus +1 Physical ATK if it is the hero\'s primary attribute).',
    meaningVi:
      'Sức mạnh — chỉ số cơ bản của tướng. Mỗi 1 STR tăng +18 Max HP, +0.15 Giáp vật lý (cộng thêm +1 Công vật lý nếu là thuộc tính chính của tướng).',
    colorGroup: 'crit',
  },
  {
    id: 'agility',
    category: 'core_attributes',
    termEn: 'Agility / AGI',
    termVi: 'Nhanh nhẹn / AGI',
    aliasesEn: ['Agility / AGI', 'Agility', 'AGI', 'Agility Attribute'],
    aliasesVi: ['Nhanh nhẹn', 'AGI', 'Mẫn tiệp'],
    meaningEn:
      'Agility — core hero attribute. Each 1 AGI grants +0.4 Physical Crit, +0.4 Physical ATK, and +0.08 Physical Armor (plus +1 Physical ATK if it is the hero\'s primary attribute).',
    meaningVi:
      'Nhanh nhẹn — chỉ số cơ bản của tướng. Mỗi 1 AGI tăng +0.4 Chí mạng vật lý, +0.4 Công vật lý, +0.08 Giáp vật lý (cộng thêm +1 Công vật lý nếu là thuộc tính chính của tướng).',
    colorGroup: 'agility',
  },
  {
    id: 'intelligence',
    category: 'core_attributes',
    termEn: 'Intelligence / INT',
    termVi: 'Trí tuệ / INT',
    aliasesEn: ['Intelligence / INT', 'Intelligence', 'INT', 'Intelligence Attribute'],
    aliasesVi: ['Trí tuệ', 'Trí lực', 'INT'],
    meaningEn:
      'Intelligence — core hero attribute. Each 1 INT grants +2.4 Magic Intensity and +0.1 Magic Resist (plus +1 Physical ATK if it is the hero\'s primary attribute).',
    meaningVi:
      'Trí tuệ — chỉ số cơ bản của tướng. Mỗi 1 INT tăng +2.4 Cường độ phép, +0.1 Kháng phép (cộng thêm +1 Công vật lý nếu là thuộc tính chính của tướng).',
    colorGroup: 'intelligence',
  },
  {
    id: 'str-potential',
    category: 'core_attributes',
    termEn: 'STR Potential',
    termVi: 'Tiềm năng Sức mạnh',
    aliasesEn: ['STR Potential', 'Strength Potential', 'Strength Growth'],
    aliasesVi: ['Tiềm năng Sức mạnh', 'Tăng trưởng Sức mạnh', 'Tiềm năng STR'],
    meaningEn:
      'Natural STR gained per hero level (scales with star rating). Gear with +% STR Potential increases that natural STR growth across all current levels.',
    meaningVi:
      'Lượng điểm STR tự nhiên tướng nhận được mỗi khi lên cấp (tăng theo số sao). Trang bị cộng +% STR Potential sẽ tăng tỷ lệ phần trăm lượng tăng trưởng STR tự nhiên đó trên toàn bộ cấp độ hiện tại.',
    colorGroup: 'crit',
  },
  {
    id: 'agi-potential',
    category: 'core_attributes',
    termEn: 'AGI Potential',
    termVi: 'Tiềm năng Nhanh nhẹn',
    aliasesEn: ['AGI Potential', 'Agility Potential', 'Agility Growth'],
    aliasesVi: ['Tiềm năng Nhanh nhẹn', 'Tăng trưởng Nhanh nhẹn', 'Tăng trưởng Mẫn tiệp', 'Tiềm năng AGI'],
    meaningEn:
      'Natural AGI gained per hero level (scales with star rating). Gear with +% AGI Potential increases that natural AGI growth across all current levels.',
    meaningVi:
      'Lượng điểm AGI tự nhiên tướng nhận được mỗi khi lên cấp (tăng theo số sao). Trang bị cộng +% AGI Potential sẽ tăng tỷ lệ phần trăm lượng tăng trưởng AGI tự nhiên đó trên toàn bộ cấp độ hiện tại.',
    colorGroup: 'agility',
  },
  {
    id: 'int-potential',
    category: 'core_attributes',
    termEn: 'INT Potential',
    termVi: 'Tiềm năng Trí tuệ',
    aliasesEn: ['INT Potential', 'Intelligence Potential', 'Intelligence Growth'],
    aliasesVi: ['Tiềm năng Trí tuệ', 'Tăng trưởng Trí tuệ', 'Tăng trưởng Trí lực', 'Tiềm năng INT'],
    meaningEn:
      'Natural INT gained per hero level (scales with star rating). Gear with +% INT Potential increases that natural INT growth across all current levels.',
    meaningVi:
      'Lượng điểm INT tự nhiên tướng nhận được mỗi khi lên cấp (tăng theo số sao). Trang bị cộng +% INT Potential sẽ tăng tỷ lệ phần trăm lượng tăng trưởng INT tự nhiên đó trên toàn bộ cấp độ hiện tại.',
    colorGroup: 'intelligence',
  },
];

export const GLOSSARY_TERMS_BY_ID: Map<string, GlossaryTerm> = new Map(
  GLOSSARY_TERMS.map((term) => [term.id, term]),
);

export function glossaryColorHex(colorGroup: GlossaryColorGroup, theme: 'light' | 'dark'): string {
  return GLOSSARY_COLOR_GROUPS[colorGroup][theme];
}

export function glossaryTermsByCategory(category: GlossaryCategoryId): GlossaryTerm[] {
  return GLOSSARY_TERMS.filter((term) => term.category === category);
}

export function glossaryCategoryCount(category: GlossaryCategoryId): number {
  return GLOSSARY_TERMS.filter((term) => term.category === category).length;
}

// ---------------------------------------------------------------------------
// Safe plain-text tokenizer (no HTML injection, 0 CSP issues)
// ---------------------------------------------------------------------------

type GlossaryToken =
  | { kind: 'text'; text: string }
  | { kind: 'term'; text: string; term: GlossaryTerm };

const ALIAS_TO_TERM = new Map<string, GlossaryTerm>();

function aliasKey(value: string): string {
  return value.normalize('NFC').toLowerCase();
}

function registerAliases(term: GlossaryTerm, aliases: string[]): void {
  for (const raw of aliases) {
    const alias = raw.trim();
    if (!alias) continue;
    const key = aliasKey(alias);
    if (!ALIAS_TO_TERM.has(key)) ALIAS_TO_TERM.set(key, term);
  }
}

for (const term of GLOSSARY_TERMS) {
  registerAliases(term, [term.termEn, ...term.aliasesEn, ...term.aliasesVi]);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SORTED_ALIASES = Array.from(ALIAS_TO_TERM.keys()).sort(
  (a, b) => b.length - a.length || a.localeCompare(b),
);

// Longest-match-first, case-insensitive, Unicode letter/digit word boundaries.
const GLOSSARY_TOKEN_SOURCE = `(?<![\\p{L}\\p{N}_])(?:${SORTED_ALIASES.map(escapeRegExp).join(
  '|',
)})(?![\\p{L}\\p{N}_])`;

export function tokenizeGlossaryText(text: string): GlossaryToken[] {
  if (!text) return [];
  const regex = new RegExp(GLOSSARY_TOKEN_SOURCE, 'giu');
  const tokens: GlossaryToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex += 1;
      continue;
    }
    const term = ALIAS_TO_TERM.get(aliasKey(match[0]));
    if (!term) continue;
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', text: text.slice(lastIndex, match.index) });
    }
    tokens.push({ kind: 'term', text: match[0], term });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    tokens.push({ kind: 'text', text: text.slice(lastIndex) });
  }
  return tokens;
}
