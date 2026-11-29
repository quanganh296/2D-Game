import type { RoleId, TacticalPillar, WeaponTypeId } from '../types/game';

export interface RoleInfo {
  id: RoleId;
  name: string;
  pillar: TacticalPillar;
  pillarName: string;
  color: string;
  attackRange: number; // pixel range in combat
  attackSpeed: number; // attacks per second
  passiveName: string;
  passiveDesc: string;
  bonusHpPct: number;
  bonusAtkPct: number;
  bonusDefPct: number;
  bonusCritRate: number;
}

export interface WeaponTypeInfo {
  id: WeaponTypeId;
  name: string;
  shortName: string;
  attackStyle: 'melee_slash' | 'melee_heavy' | 'melee_thrust' | 'ranged_arrow' | 'ranged_bullet' | 'magic_orb' | 'magic_wave' | 'shield_bash';
  description: string;
}

/**
 * Hệ Thống Vai Trò Nhân Vật (12 Vai Trò tích hợp đầy đủ:
 * Đấu Sĩ, Đỡ Đòn, Healer, Pháp Sư, Kiếm Sĩ, Thuật Sư, Cung Thủ, Hỗ Trợ,
 * Thương, Trọng Kiếm, Súng, Phù Thủy)
 */
export const ROLES: Record<RoleId, RoleInfo> = {
  fighter: {
    id: 'fighter',
    name: 'Đấu Sĩ',
    pillar: 'vanguard',
    pillarName: 'Tiền Tuyến',
    color: '#f97316',
    attackRange: 64,
    attackSpeed: 2.3,
    passiveName: 'Ý Chí Chiến Đấu',
    passiveDesc: 'Cân bằng Công & Máu, mỗi đòn đánh hồi 3% sát thương thành HP và tăng +10% Tấn Công.',
    bonusHpPct: 0.12,
    bonusAtkPct: 0.12,
    bonusDefPct: 0.08,
    bonusCritRate: 0.05,
  },
  tank: {
    id: 'tank',
    name: 'Đỡ Đòn',
    pillar: 'vanguard',
    pillarName: 'Tiền Tuyến',
    color: '#eab308',
    attackRange: 56,
    attackSpeed: 1.7,
    passiveName: 'Thành Lũy Bất Hoại',
    passiveDesc: 'Tăng +30% HP & +35% Phòng Thủ, tự động tạo Khiên hộ thân khi vào trận và giảm sát thương nhận.',
    bonusHpPct: 0.3,
    bonusAtkPct: 0.0,
    bonusDefPct: 0.35,
    bonusCritRate: 0.0,
  },
  healer: {
    id: 'healer',
    name: 'Healer',
    pillar: 'support',
    pillarName: 'Yểm Trợ',
    color: '#4ade80',
    attackRange: 175,
    attackSpeed: 1.9,
    passiveName: 'Ân Điển Sinh Mệnh',
    passiveDesc: 'Kỹ năng hồi phục toàn đội hình theo % HP tối đa, thanh tẩy hiệu ứng bất lợi và hồi máu liên tục.',
    bonusHpPct: 0.22,
    bonusAtkPct: 0.05,
    bonusDefPct: 0.1,
    bonusCritRate: 0.0,
  },
  mage: {
    id: 'mage',
    name: 'Pháp Sư',
    pillar: 'arcane',
    pillarName: 'Pháp Thuật',
    color: '#38bdf8',
    attackRange: 215,
    attackSpeed: 1.85,
    passiveName: 'Bùng Nổ Ma Năng',
    passiveDesc: 'Đòn đánh mang sẵn ấn Nguyên Tố, sát thương Kỹ Năng & Nộ diện rộng tăng +22%.',
    bonusHpPct: 0.0,
    bonusAtkPct: 0.22,
    bonusDefPct: 0.0,
    bonusCritRate: 0.08,
  },
  swordsman: {
    id: 'swordsman',
    name: 'Kiếm Sĩ',
    pillar: 'dps',
    pillarName: 'Chủ Lực',
    color: '#f43f5e',
    attackRange: 66,
    attackSpeed: 2.7,
    passiveName: 'Kiếm Ý Tuyệt Luân',
    passiveDesc: 'Tốc độ xuất kiếm cực nhanh, tăng +14% Tỉ Lệ Chí Mạng và xuyên giáp kẻ địch.',
    bonusHpPct: 0.05,
    bonusAtkPct: 0.18,
    bonusDefPct: 0.04,
    bonusCritRate: 0.14,
  },
  warlock: {
    id: 'warlock',
    name: 'Thuật Sư',
    pillar: 'arcane',
    pillarName: 'Pháp Thuật',
    color: '#a855f7',
    attackRange: 200,
    attackSpeed: 2.0,
    passiveName: 'Ấn Ký Phản Ứng',
    passiveDesc: 'Khuếch đại sát thương Phản Ứng Nguyên Tố thêm +30% và hồi nhanh năng lượng Nộ.',
    bonusHpPct: 0.04,
    bonusAtkPct: 0.18,
    bonusDefPct: 0.04,
    bonusCritRate: 0.06,
  },
  archer: {
    id: 'archer',
    name: 'Cung Thủ',
    pillar: 'dps',
    pillarName: 'Chủ Lực',
    color: '#2dd4bf',
    attackRange: 255,
    attackSpeed: 2.4,
    passiveName: 'Mũi Tên Xuyên Tâm',
    passiveDesc: 'Tầm bắn xa nhất đội hình, mũi tên xuyên mục tiêu và cộng +16% Chí Mạng.',
    bonusHpPct: 0.0,
    bonusAtkPct: 0.18,
    bonusDefPct: 0.0,
    bonusCritRate: 0.16,
  },
  support: {
    id: 'support',
    name: 'Hỗ Trợ',
    pillar: 'support',
    pillarName: 'Yểm Trợ',
    color: '#fde047',
    attackRange: 185,
    attackSpeed: 2.0,
    passiveName: 'Khúc Ca Cổ Vũ',
    passiveDesc: 'Tăng +18% Tấn Công & +25% Nạp Năng Lượng cho toàn đội khi có mặt trong đội hình.',
    bonusHpPct: 0.14,
    bonusAtkPct: 0.08,
    bonusDefPct: 0.12,
    bonusCritRate: 0.04,
  },
  lancer: {
    id: 'lancer',
    name: 'Thương Sĩ',
    pillar: 'dps',
    pillarName: 'Chủ Lực',
    color: '#60a5fa',
    attackRange: 92,
    attackSpeed: 2.45,
    passiveName: 'Đột Kích Trường Thương',
    passiveDesc: 'Tầm đâm xa, đòn đánh xuyên hàng kẻ địch phía trước và cộng +15% Tấn Công.',
    bonusHpPct: 0.1,
    bonusAtkPct: 0.17,
    bonusDefPct: 0.08,
    bonusCritRate: 0.09,
  },
  greatsword: {
    id: 'greatsword',
    name: 'Trọng Kiếm Sĩ',
    pillar: 'vanguard',
    pillarName: 'Tiền Tuyến',
    color: '#fb7185',
    attackRange: 84,
    attackSpeed: 1.55,
    passiveName: 'Phá Giáp Trảm',
    passiveDesc: 'Mỗi nhát chém nặng cực đại, phá vỡ Khiên quái vật và gây +26% Tấn Công diện rộng.',
    bonusHpPct: 0.18,
    bonusAtkPct: 0.26,
    bonusDefPct: 0.12,
    bonusCritRate: 0.06,
  },
  gunner: {
    id: 'gunner',
    name: 'Xạ Thủ Súng',
    pillar: 'dps',
    pillarName: 'Chủ Lực',
    color: '#cbd5e1',
    attackRange: 240,
    attackSpeed: 3.1,
    passiveName: 'Liên Xạ Ma Đạn',
    passiveDesc: 'Tốc độ xả đạn siêu nhanh, liên tục tích năng lượng Nộ và gây sát thương dồn dập.',
    bonusHpPct: 0.02,
    bonusAtkPct: 0.16,
    bonusDefPct: 0.02,
    bonusCritRate: 0.12,
  },
  witch: {
    id: 'witch',
    name: 'Phù Thủy',
    pillar: 'arcane',
    pillarName: 'Pháp Thuật',
    color: '#c084fc',
    attackRange: 210,
    attackSpeed: 1.9,
    passiveName: 'Lời Nguyền Hắc Ma',
    passiveDesc: 'Gieo lời nguyền làm giảm 20% phòng thủ kẻ địch và gây bùng nổ ma pháp liên hoàn.',
    bonusHpPct: 0.03,
    bonusAtkPct: 0.24,
    bonusDefPct: 0.02,
    bonusCritRate: 0.1,
  },
};

export const ROLE_LIST: RoleInfo[] = Object.values(ROLES);

export const WEAPON_TYPES: Record<WeaponTypeId, WeaponTypeInfo> = {
  sword: {
    id: 'sword',
    name: 'Kiếm',
    shortName: 'Kiếm',
    attackStyle: 'melee_slash',
    description: 'Linh hoạt, tốc đánh cao, thích hợp cho Đấu Sĩ và Kiếm Sĩ.',
  },
  greatsword: {
    id: 'greatsword',
    name: 'Trọng Kiếm',
    shortName: 'Trọng Kiếm',
    attackStyle: 'melee_heavy',
    description: 'Kiếm đại đao hạng nặng, quét rộng và phá giáp mạnh mẽ.',
  },
  spear: {
    id: 'spear',
    name: 'Thương',
    shortName: 'Thương',
    attackStyle: 'melee_thrust',
    description: 'Trường thương tầm trung đâm xuyên nhiều mục tiêu.',
  },
  bow: {
    id: 'bow',
    name: 'Cung',
    shortName: 'Cung',
    attackStyle: 'ranged_arrow',
    description: 'Tấn công tầm xa chí mạng cao bằng mũi tên nguyên tố.',
  },
  gun: {
    id: 'gun',
    name: 'Súng',
    shortName: 'Súng',
    attackStyle: 'ranged_bullet',
    description: 'Hỏa khí ma pháp bắn đạn liên thanh cực nhanh.',
  },
  staff: {
    id: 'staff',
    name: 'Pháp Trượng',
    shortName: 'Pháp Trượng',
    attackStyle: 'magic_orb',
    description: 'Trượng ma pháp dẫn truyền tinh hoa nguyên tố tầm xa.',
  },
  talisman: {
    id: 'talisman',
    name: 'Pháp Ấn',
    shortName: 'Pháp Ấn',
    attackStyle: 'magic_orb',
    description: 'Bùa chú và cổ ấn của Thuật Sư kích hoạt phản ứng nguyên tố.',
  },
  shield: {
    id: 'shield',
    name: 'Khiên Kiếm',
    shortName: 'Khiên',
    attackStyle: 'shield_bash',
    description: 'Khiên giáp nặng tạo lá chắn và xung kích cận chiến.',
  },
  scepter: {
    id: 'scepter',
    name: 'Thánh Trượng',
    shortName: 'Thánh Trượng',
    attackStyle: 'magic_wave',
    description: 'Quyền trượng trị liệu phóng sóng quang năng hồi máu cho đồng minh.',
  },
  catalyst: {
    id: 'catalyst',
    name: 'Nhạc Cụ',
    shortName: 'Nhạc Cụ',
    attackStyle: 'magic_wave',
    description: 'Pháp khí âm vang gia tăng sức mạnh và năng lượng toàn đội.',
  },
  gauntlet: {
    id: 'gauntlet',
    name: 'Quyền Giáp',
    shortName: 'Quyền Giáp',
    attackStyle: 'melee_slash',
    description: 'Găng chiến đấu cận chiến bạo liệt cho các Đấu Sĩ thuần túy.',
  },
  witch_wand: {
    id: 'witch_wand',
    name: 'Ma Trượng',
    shortName: 'Ma Trượng',
    attackStyle: 'magic_orb',
    description: 'Đũa phép phù thủy phóng tia nguyền rủa hắc ám và ma cầu.',
  },
};

export const WEAPON_TYPE_LIST: WeaponTypeInfo[] = Object.values(WEAPON_TYPES);

export interface PillarSynergy {
  pillar: TacticalPillar;
  name: string;
  color: string;
  effect: string;
}

export const PILLAR_SYNERGIES: Record<TacticalPillar, PillarSynergy> = {
  vanguard: {
    pillar: 'vanguard',
    name: 'Tiền Tuyến Kiên Cố',
    color: '#f97316',
    effect: 'Tăng +15% HP & +15% Phòng Thủ cho toàn đội hình.',
  },
  dps: {
    pillar: 'dps',
    name: 'Mũi Nhọn Hủy Diệt',
    color: '#f43f5e',
    effect: 'Tăng +15% Tấn Công & +8% Tỉ Lệ Chí Mạng toàn đội.',
  },
  arcane: {
    pillar: 'arcane',
    name: 'Học Viện Nguyên Tố',
    color: '#a855f7',
    effect: 'Tăng +25% Sát Thương Phản Ứng Nguyên Tố toàn đội.',
  },
  support: {
    pillar: 'support',
    name: 'Thánh Ca Hộ Mệnh',
    color: '#4ade80',
    effect: 'Tăng +20% Hiệu Quả Hồi Máu & +20% Nạp Năng Lượng Nộ.',
  },
};
