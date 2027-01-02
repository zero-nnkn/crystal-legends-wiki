/**
 * Seed data for the 12 Global Eternal Dream bosses.
 * Written into src/data/bosses.json on the first sync (or with --reset-bosses).
 * After that, owners can maintain bosses.json directly.
 */
import { BESPOKE_BOSS_ART, BOSS_NOTION_PORTRAIT_MAP } from './boss-art.mjs';

const EMPTY_COMP = () => [null, null, null, null, null];

const CHECKPOINTS = [
  { time: '0:00', label: { vi: 'Mở màn', en: 'Opening' } },
  { time: '0:30', label: { vi: 'Vòng Ult đầu', en: 'First ult cycle' } },
  { time: '1:00', label: { vi: 'Giữa trận', en: 'Mid fight' } },
  { time: '1:15', label: { vi: 'Mốc bùng nổ', en: 'Burst window' } },
  { time: '1:30', label: { vi: 'Pha quyết định', en: 'Deciding phase' } },
  { time: '2:00', label: { vi: 'Chốt sát thương', en: 'Final burn' } },
];

const RAW_BOSSES = [
  {
    id: 'fuzzy-behemoth',
    slug: 'fuzzy-behemoth',
    name: 'Fuzzy Behemoth',
    nameVi: 'Fuzzy Behemoth',
    aliases: ['Fuzzy Behemoth'],
    damageType: 'physical',
    notes: {
      vi: 'Boss hàng trước thiên về sát thương vật lý diện rộng. Ưu tiên giảm sát thương vật lý và hồi máu để hàng sau không bị quét sạch trước các mốc Ult.',
      en: 'Frontline boss built around physical area damage. Prioritize physical damage reduction and sustain so the backline survives through ultimate cycles.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'gunboat-overlord',
    slug: 'gunboat-overlord',
    name: 'Gunboat Overlord',
    nameVi: 'Gunboat Overlord',
    aliases: ['Gunboat Overlord'],
    damageType: 'physical',
    notes: {
      vi: 'Boss hỏa lực bắn phá liên tục trên diện rộng. Khiên và giảm sát thương giúp giữ đội hình, trong khi DPS căn nhịp Ult để bùng nổ giữa các đợt bắn.',
      en: 'Sustained area barrage boss. Shields and damage reduction keep the team standing while DPS lines up ultimates between bombardment waves.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'naga-goddess',
    slug: 'naga-goddess',
    name: 'Naga Goddess / Dark Naga',
    nameVi: 'Naga Goddess / Dark Naga',
    aliases: ['Naga Goddess', 'Dark Naga'],
    damageType: 'magic',
    notes: {
      vi: 'Boss phép áp lực tầm xa. Xếp kháng phép, thanh tẩy hiệu ứng và dồn DPS vào đúng cửa sổ bùng nổ sau khi boss xả chiêu.',
      en: 'Magic-heavy ranged pressure. Stack magic resist, cleanse debuffs and dump DPS into the burst window right after the boss spends its skill.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'nature-prophet',
    slug: 'nature-prophet',
    name: 'Nature Prophet',
    nameVi: 'Nature Prophet',
    aliases: ['Nature Prophet', "Nature's Prophet"],
    damageType: 'magic',
    notes: {
      vi: 'Boss triệu hồi kèm sát thương phép lan rộng. Dọn lính phụ nhanh, tránh để chúng ăn hết thời gian, rồi tập trung burst vào boss.',
      en: 'Summoner with spreading magic damage. Clear adds quickly so they do not eat your timer, then focus burst on the boss.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'monkey-king',
    slug: 'monkey-king',
    name: 'Monkey King',
    nameVi: 'Monkey King',
    aliases: ['Monkey King'],
    damageType: 'physical',
    notes: {
      vi: 'Boss cơ động, đánh nhiều mục tiêu và có pha gây choáng. Cần miễn khống chế đúng lúc và DPS bám sát để không mất nhịp khi boss di chuyển.',
      en: 'Mobile multi-target boss with stun windows. Time crowd-control immunity and keep DPS sticky so the rotation does not drop while the boss moves.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'crimson-mars',
    slug: 'crimson-mars',
    name: 'Crimson Mars',
    nameVi: 'Crimson Mars',
    aliases: ['Crimson Mars'],
    damageType: 'physical',
    notes: {
      vi: 'Đấu sĩ vật lý chống chịu, có khiêu khích và choáng. Bố trí DPS tầm xa, đề phòng mục tiêu bị khóa và tranh thủ khe hở sau khi boss tung chiêu.',
      en: 'Tanky physical bruiser with taunt and stun. Position ranged DPS carefully, watch target locks and punish the cooldown gap after its skill.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'wild-dragoness',
    slug: 'wild-dragoness',
    name: 'Wild Dragoness',
    nameVi: 'Wild Dragoness',
    aliases: ['Wild Dragoness', 'Wild Dragon Princess'],
    damageType: 'magic',
    notes: {
      vi: 'Boss phép có các đợt bùng nổ theo nhịp. Giữ năng lượng và bật miễn nhiễm/giảm sát thương đúng thời điểm để sống qua pha xả chiêu.',
      en: 'Magic boss with rhythmic burst windows. Bank energy and time immunity or mitigation cooldowns to survive each cast.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'seductive-queen',
    slug: 'seductive-queen',
    name: 'Seductive Queen',
    nameVi: 'Seductive Queen',
    aliases: ['Seductive Queen'],
    damageType: 'magic',
    notes: {
      vi: 'Boss khống chế mềm (quyến rũ/charm) và rút năng lượng. Ưu tiên miễn khống chế cùng các tướng hỗ trợ năng lượng để giữ nhịp Ult.',
      en: 'Soft crowd-control (charm) and energy-drain boss. Bring crowd-control immunity and energy batteries to keep ultimate cycles running.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'frenzy-warlock',
    slug: 'frenzy-warlock',
    name: 'Frenzy Warlock',
    nameVi: 'Frenzy Warlock',
    aliases: ['Frenzy Warlock'],
    damageType: 'magic',
    notes: {
      vi: 'Pháp sư triệu hồi gây sát thương lan. Kiểm soát cụm lính, giảm sát thương phép và giữ đội hình tản mỏng để tránh ăn AoE.',
      en: 'Summoning caster with spread damage. Control add clusters, mitigate magic damage and spread your team to limit AoE overlap.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'fallen-angel',
    slug: 'fallen-angel',
    name: 'Fallen Angel (Doomsday Envoy)',
    nameVi: 'Fallen Angel (Doomsday Envoy)',
    aliases: ['Fallen Angel', 'Doomsday Envoy'],
    damageType: 'hybrid',
    notes: {
      vi: 'Boss gây cả sát thương vật lý lẫn phép và có pha kết liễu. Giữ khiên, hồi máu cho giai đoạn cuối; tránh dùng hết chiêu phòng thủ quá sớm.',
      en: 'Mixed physical and magic pressure with execute-style phases. Save shields and heals for the late phase and avoid burning defensive cooldowns too early.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'torch-swordman',
    slug: 'torch-swordman',
    name: 'Torch Swordman',
    nameVi: 'Torch Swordman',
    aliases: ['Torch Swordman', 'Torch Swordsman'],
    damageType: 'physical',
    notes: {
      vi: 'Boss vật lý bùng nổ đơn mục tiêu cao. Giảm sát thương vật lý và hồi máu ổn định là chìa khóa để trụ qua các đòn đánh liên tiếp.',
      en: 'High single-target physical burst. Physical mitigation and steady sustain are the keys to surviving its chained strikes.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
  {
    id: 'frozen-witch',
    slug: 'frozen-witch',
    name: 'Frozen Witch',
    nameVi: 'Frozen Witch',
    aliases: ['Frozen Witch'],
    damageType: 'magic',
    notes: {
      vi: 'Pháp sư băng gây làm chậm/đóng băng. Ưu tiên miễn khống chế và kháng phép để đội hình không bị đóng băng đúng nhịp Ult.',
      en: 'Ice caster with slow and freeze effects. Prioritize crowd-control immunity and magic resist so your rotation does not freeze mid-ultimate.',
    },
    safeComp: EMPTY_COMP(),
    highRollComp: EMPTY_COMP(),
    timelineCheckpoints: CHECKPOINTS,
  },
];

export const BOSSES_SEED = RAW_BOSSES.map((boss) => {
  const mappedHero = BOSS_NOTION_PORTRAIT_MAP[boss.slug];
  if (mappedHero) {
    return {
      ...boss,
      image: `images/bosses/${boss.slug}.jpg`,
      imageSource: `hero:${mappedHero}`,
    };
  }
  const bespoke = BESPOKE_BOSS_ART[boss.slug];
  if (bespoke) {
    return {
      ...boss,
      image: `images/bosses/${bespoke.file}`,
      imageSource: 'bespoke',
    };
  }
  return boss;
});
