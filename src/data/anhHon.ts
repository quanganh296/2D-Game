import type { AnhHonEffect, AnhHonNode, CharacterTemplate, RoleId } from '../types/game';
import { CHARACTERS } from './characters';
import { ELEMENTS } from './elements';

const CUSTOM_ANH_HON_NAMES: Record<string, [string, string, string, string, string, string]> = {
  quaterine: [
    'Tinh Quang Sơ Khải',
    'Kiếm Ảnh Phá Hiểu',
    'Thánh Ấn Đồng Quy',
    'Hào Quang Bất Khuất',
    'Tinh Hải Vô Tận',
    'Chân Thần Tinh Ấn',
  ],
  noctis_veil: [
    'Bóng Đêm Thức Tỉnh',
    'Hắc Nguyệt Trảm Không',
    'Hư Vô Kiếm Ý',
    'Thực Hồn Ám Diệt',
    'Nhật Thực Vĩnh Hằng',
    'Ma Vương Tuyệt Đối',
  ],
  ignis_valkyrie: [
    'Tro Tàn Phượng Hoàng',
    'Liệt Diễm Phá Giáp',
    'Trọng Kiếm Hỏa Hồn',
    'Nhật Luân Thiêu Đốt',
    'Thiên Hỏa Tái Sinh',
    'Bất Tử Phượng Vương',
  ],
  glacia_queen: [
    'Sương Giá Ngưng Tụ',
    'Hàn Băng Tĩnh Lặng',
    'Băng Tâm Pháp Điển',
    'Cung Điện Vĩnh Cửu',
    'Tuyệt Đối Băng Phong',
    'Nữ Hoàng Tuyết Trắng',
  ],
  raiden_spear: [
    'Tia Chớp Sơ Khởi',
    'Tật Phong Lôi Ảnh',
    'Thần Thương Phá Vân',
    'Lôi Vực Trấn Áp',
    'Cửu Thiên Lôi Uy',
    'Thiên Lôi Đế Tôn',
  ],
  morax_shield: [
    'Bàn Thạch Kiên Định',
    'Ngọc Bích Trường Tồn',
    'Nham Tâm Hộ Quốc',
    'Hoàng Kim Thiết Lũy',
    'Thiên Tinh Trấn Nhạc',
    'Bất Hoại Thần Thuẫn',
  ],
  lumina_healer: [
    'Giọt Nước Tinh Khiết',
    'Suối Nguồn Dịu Êm',
    'Thánh Ca Đại Dương',
    'San Hô Ban Phước',
    'Thủy Triều Tái Tạo',
    'Thánh Mẫu Biển Cả',
  ],
  zephyr_bow: [
    'Ngọn Gió Tự Do',
    'Cung Tiễn Tật Ảnh',
    'Thanh Phong Ngưng Tụ',
    'Lốc Xoáy Xuyên Tâm',
    'Bão Tố Thiên Không',
    'Phong Thần Nhất Tiễn',
  ],
  morrigan_witch: [
    'Ánh Trăng Tím Thẫm',
    'Ấn Nguyền Cổ Xưa',
    'Tinh Vân Ma Pháp',
    'Bí Thuật Hắc Đêm',
    'Màn Đêm Vĩnh Cửu',
    'Nữ Hoàng Phù Thủy',
  ],
  chrome_gunner: [
    'Nòng Súng Lạnh Lẽo',
    'Đạn Bạc Xuyên Thấu',
    'Tinh Kim Liên Xạ',
    'Ngắm Bắn Chuẩn Xác',
    'Pháo Quang Hủy Diệt',
    'Xạ Thủ Huyền Ảo',
  ],
  verdan_wood: [
    'Mầm Sống Nguyên Sơ',
    'Cổ Mộc Trường Sinh',
    'Thần Ấn Rừng Già',
    'Sinh Khí Tuần Hoàn',
    'Thế Giới Thụ Uy Nghi',
    'Hiền Giả Bất Diệt',
  ],
  flora_dendro: [
    'Hạt Mầm Hy Vọng',
    'Khúc Hát Thảo Nguyên',
    'Tinh Linh Nhảy Múa',
    'Vườn Hoa Rực Rỡ',
    'Thánh Điện Trí Tuệ',
    'Thần Thảo Vĩnh Sinh',
  ],
};

function buildRoleAnhHon(tpl: CharacterTemplate): AnhHonNode[] {
  const el = ELEMENTS[tpl.element];
  const role: RoleId = tpl.role;
  const customNames = CUSTOM_ANH_HON_NAMES[tpl.id];

  const defaultNames: [string, string, string, string, string, string] = [
    `Khởi Nguyên ${el.name}`,
    `Khắc Ấn ${tpl.name}`,
    `Tinh Hoa Chiến Kỹ`,
    `Thức Tỉnh ${el.name}`,
    `Đỉnh Phong Tuyệt Kỹ`,
    `Siêu Việt ${tpl.title}`,
  ];
  const names = customNames ?? defaultNames;

  const isTank = role === 'tank';
  const isHealer = role === 'healer';
  const isSupport = role === 'support';
  const isArcane = role === 'mage' || role === 'warlock' || role === 'witch';

  const a1: AnhHonNode = isTank
    ? {
        tier: 1,
        name: names[0],
        shortTag: '+25% HP & +25% DEF • +25% Nộ đầu trận',
        description: `Tăng 25% HP tối đa, 25% Phòng Thủ và khởi đầu trận với +25% Năng Lượng Nộ.`,
        effect: { hpPct: 0.25, defPct: 0.25, startingEnergy: 25 },
      }
    : isHealer
      ? {
          tier: 1,
          name: names[0],
          shortTag: '+22% HP • +25% Hiệu Quả Hồi Máu • +25% Nộ',
          description: `Tăng 22% HP tối đa, tăng +25% lượng HP trị liệu và khởi đầu trận với +25% Nộ.`,
          effect: { hpPct: 0.22, healBoostPct: 0.25, startingEnergy: 25 },
        }
      : isSupport
        ? {
            tier: 1,
            name: names[0],
            shortTag: '+18% ATK & HP • +35% Nộ khởi đầu trận',
            description: `Tăng 18% Tấn Công, 18% HP tối đa và khởi đầu chiến đấu với +35% Năng Lượng Nộ.`,
            effect: { atkPct: 0.18, hpPct: 0.18, startingEnergy: 35 },
          }
        : {
            tier: 1,
            name: names[0],
            shortTag: '+18% Tấn Công • +25% Nộ khởi đầu trận',
            description: `Tăng 18% Tấn Công và khởi đầu mỗi trận chiến với +25% Năng Lượng Nộ để tung tuyệt kỹ sớm.`,
            effect: { atkPct: 0.18, startingEnergy: 25 },
          };

  const a2: AnhHonNode = isTank || isHealer
    ? {
        tier: 2,
        name: names[1],
        shortTag: '-20% Hồi Chiêu [E] • +20% Khiên & Trị Liệu',
        description: `Giảm 20% thời gian hồi chiêu Kỹ Năng Nguyên Tố "${tpl.skill.name}" và tăng +20% hiệu quả Hồi Máu/Khiên.`,
        effect: { skillCdReducePct: 0.2, healBoostPct: 0.2 },
      }
    : isArcane
      ? {
          tier: 2,
          name: names[1],
          shortTag: '-18% Hồi Chiêu [E] • +35% ST Phản Ứng',
          description: `Giảm 18% hồi chiêu "${tpl.skill.name}" và tăng +35% sát thương Phản Ứng Nguyên Tố khi kích hoạt.`,
          effect: { skillCdReducePct: 0.18, reactionDmgPct: 0.35, elemMastery: 30 },
        }
      : {
          tier: 2,
          name: names[1],
          shortTag: '+12% Tỉ Lệ Chí Mạng • -16% Hồi Chiêu [E]',
          description: `Tăng 12% Tỉ Lệ Chí Mạng và giảm 16% thời gian hồi chiêu "${tpl.skill.name}".`,
          effect: { critRate: 0.12, skillCdReducePct: 0.16 },
        };

  const a3: AnhHonNode = {
    tier: 3,
    name: names[2],
    shortTag: '+2 Cấp Kỹ Năng [E] • +1 Cấp Đánh Thường',
    description: `Tăng ngay +2 Cấp cho "${tpl.skill.name}" [E] và +1 Cấp cho "${tpl.normalAttackName}" (tối đa vượt ngưỡng Lv.10!).`,
    effect: { skillLvBonus: 2, normalLvBonus: 1 },
  };

  const a4: AnhHonNode = isTank
    ? {
        tier: 4,
        name: names[3],
        shortTag: '+30% HP & +30% DEF • Phản ứng +25%',
        description: `Gia cố giáp nguyên tố ${el.name}: tăng thêm 30% HP, 30% Phòng Thủ và +25% ST Phản Ứng.`,
        effect: { hpPct: 0.3, defPct: 0.3, reactionDmgPct: 0.25 },
      }
    : isHealer || isSupport
      ? {
          tier: 4,
          name: names[3],
          shortTag: '+25% ATK & +30% Hồi Máu • +25 Tinh Thông NT',
          description: `Tăng 25% Tấn Công, +30% hiệu quả Trị Liệu/Khiên và +25 Tinh Thông Nguyên Tố.`,
          effect: { atkPct: 0.25, healBoostPct: 0.3, elemMastery: 25 },
        }
      : {
          tier: 4,
          name: names[3],
          shortTag: 'Xuyên 20% Giáp • +30% ST Chí Mạng • Hút 5% Máu',
          description: `Đòn đánh xuyên qua 20% Phòng Thủ kẻ địch, tăng +30% Sát Thương Chí Mạng và hồi 5% sát thương thành HP.`,
          effect: { defIgnorePct: 0.2, critDmg: 0.3, lifestealPct: 0.05 },
        };

  const a5: AnhHonNode = {
    tier: 5,
    name: names[4],
    shortTag: '+2 Cấp Kỹ Năng Nộ [Q] • +1 Cấp Kỹ Năng [E]',
    description: `Tăng ngay +2 Cấp cho Tuyệt Kỹ Nộ "${tpl.burst.name}" [Q] và +1 Cấp cho "${tpl.skill.name}" [E].`,
    effect: { burstLvBonus: 2, skillLvBonus: 1 },
  };

  const a6: AnhHonNode = {
    tier: 6,
    name: names[5],
    shortTag: 'DƯ CHẤN NỘ x2 • +30% ATK • +40% ST Chí Mạng • Xuyên 25% Giáp',
    description: `Cảnh giới tối thượng của ${tpl.name}: Tăng +30% Tấn Công, +40% ST Chí Mạng, xuyên 25% Giáp và khi tung Nộ "${tpl.burst.name}" sẽ kích hoạt thêm Dư Chấn thứ 2 (+45% uy lực) đồng thời hồi lại 30% Nộ!`,
    effect: {
      atkPct: 0.3,
      critDmg: 0.4,
      defIgnorePct: 0.25,
      burstDoubleHit: true,
    },
  };

  return [a1, a2, a3, a4, a5, a6];
}

const ANH_HON_CACHE: Record<string, AnhHonNode[]> = {};

export function getCharacterAnhHonList(charId: string): AnhHonNode[] {
  if (!ANH_HON_CACHE[charId]) {
    const tpl = CHARACTERS[charId];
    if (!tpl) return [];
    ANH_HON_CACHE[charId] = buildRoleAnhHon(tpl);
  }
  return ANH_HON_CACHE[charId];
}

export interface AggregatedAnhHonBonuses {
  atkPct: number;
  hpPct: number;
  defPct: number;
  critRate: number;
  critDmg: number;
  elemMastery: number;
  normalLvBonus: number;
  skillLvBonus: number;
  burstLvBonus: number;
  startingEnergy: number;
  skillCdReducePct: number;
  defIgnorePct: number;
  reactionDmgPct: number;
  lifestealPct: number;
  healBoostPct: number;
  burstDoubleHit: boolean;
}

export function computeAggregatedAnhHon(charId: string, anhHonLevel: number): AggregatedAnhHonBonuses {
  const nodes = getCharacterAnhHonList(charId);
  const out: AggregatedAnhHonBonuses = {
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    critRate: 0,
    critDmg: 0,
    elemMastery: 0,
    normalLvBonus: 0,
    skillLvBonus: 0,
    burstLvBonus: 0,
    startingEnergy: 0,
    skillCdReducePct: 0,
    defIgnorePct: 0,
    reactionDmgPct: 0,
    lifestealPct: 0,
    healBoostPct: 0,
    burstDoubleHit: false,
  };

  for (let i = 0; i < Math.min(anhHonLevel, nodes.length); i++) {
    const ef: AnhHonEffect = nodes[i].effect;
    out.atkPct += ef.atkPct ?? 0;
    out.hpPct += ef.hpPct ?? 0;
    out.defPct += ef.defPct ?? 0;
    out.critRate += ef.critRate ?? 0;
    out.critDmg += ef.critDmg ?? 0;
    out.elemMastery += ef.elemMastery ?? 0;
    out.normalLvBonus += ef.normalLvBonus ?? 0;
    out.skillLvBonus += ef.skillLvBonus ?? 0;
    out.burstLvBonus += ef.burstLvBonus ?? 0;
    out.startingEnergy += ef.startingEnergy ?? 0;
    out.skillCdReducePct += ef.skillCdReducePct ?? 0;
    out.defIgnorePct += ef.defIgnorePct ?? 0;
    out.reactionDmgPct += ef.reactionDmgPct ?? 0;
    out.lifestealPct += ef.lifestealPct ?? 0;
    out.healBoostPct += ef.healBoostPct ?? 0;
    if (ef.burstDoubleHit) out.burstDoubleHit = true;
  }

  return out;
}

