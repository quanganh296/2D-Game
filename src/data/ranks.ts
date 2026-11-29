export interface MonsterRankInfo {
  index: number;
  name: string;
  badge: string;
  color: string;
  borderColor: string;
  glowColor: string;
  hpMult: number;
  atkMult: number;
  scale: number;
  goldMult: number;
  description: string;
}

/**
 * 14 Cấp Bậc Quái theo đúng thứ tự yêu cầu:
 * Năng -> Thường -> Dị Tính -> Tinh Anh -> Chỉ Huy -> Thủ Lĩnh -> Tướng Lĩnh -> Tướng Quân
 * -> Quân Chủ -> Quân Vương -> Huyền Thoại -> Thánh -> Đế -> Thần
 */
export const MONSTER_RANKS: MonsterRankInfo[] = [
  {
    index: 0,
    name: 'Năng',
    badge: 'NĂNG',
    color: '#94a3b8',
    borderColor: '#64748b',
    glowColor: 'rgba(148,163,184,0.35)',
    hpMult: 1.0,
    atkMult: 1.0,
    scale: 0.9,
    goldMult: 1.0,
    description: 'Sinh vật ngưng tụ nguyên năng sơ khai yếu ớt nhất lục địa.',
  },
  {
    index: 1,
    name: 'Thường',
    badge: 'THƯỜNG',
    color: '#cbd5e1',
    borderColor: '#94a3b8',
    glowColor: 'rgba(203,213,225,0.4)',
    hpMult: 1.5,
    atkMult: 1.25,
    scale: 1.0,
    goldMult: 1.4,
    description: 'Quái vật phổ biến lang thang khắp thảo nguyên và khu rừng.',
  },
  {
    index: 2,
    name: 'Dị Tính',
    badge: 'DỊ TÍNH',
    color: '#4ade80',
    borderColor: '#16a34a',
    glowColor: 'rgba(74,222,128,0.45)',
    hpMult: 2.3,
    atkMult: 1.65,
    scale: 1.08,
    goldMult: 2.0,
    description: 'Biến dị bởi mạch nguyên tố hỗn loạn, sở hữu sức mạnh bất thường.',
  },
  {
    index: 3,
    name: 'Tinh Anh',
    badge: 'TINH ANH',
    color: '#38bdf8',
    borderColor: '#0284c7',
    glowColor: 'rgba(56,189,248,0.5)',
    hpMult: 3.6,
    atkMult: 2.2,
    scale: 1.15,
    goldMult: 3.0,
    description: 'Chiến binh quái vật dày dạn chiến trận, giáp dày và kỹ năng sắc bén.',
  },
  {
    index: 4,
    name: 'Chỉ Huy',
    badge: 'CHỈ HUY',
    color: '#60a5fa',
    borderColor: '#2563eb',
    glowColor: 'rgba(96,165,250,0.55)',
    hpMult: 5.5,
    atkMult: 3.0,
    scale: 1.22,
    goldMult: 4.5,
    description: 'Kẻ chỉ huy các đội quân ma vật tuần tra khu vực nguy hiểm.',
  },
  {
    index: 5,
    name: 'Thủ Lĩnh',
    badge: 'THỦ LĨNH',
    color: '#a78bfa',
    borderColor: '#7c3aed',
    glowColor: 'rgba(167,139,250,0.6)',
    hpMult: 8.4,
    atkMult: 4.1,
    scale: 1.3,
    goldMult: 6.5,
    description: 'Thủ lĩnh thống trị cả một vùng lãnh thổ ma thú rộng lớn.',
  },
  {
    index: 6,
    name: 'Tướng Lĩnh',
    badge: 'TƯỚNG LĨNH',
    color: '#c084fc',
    borderColor: '#9333ea',
    glowColor: 'rgba(192,132,252,0.65)',
    hpMult: 13.0,
    atkMult: 5.5,
    scale: 1.36,
    goldMult: 9.5,
    description: 'Chiến tướng ma tộc sở hữu chiến kỹ hủy diệt và nguyên tố thuần túy.',
  },
  {
    index: 7,
    name: 'Tướng Quân',
    badge: 'TƯỚNG QUÂN',
    color: '#e879f9',
    borderColor: '#c026d3',
    glowColor: 'rgba(232,121,249,0.7)',
    hpMult: 20.0,
    atkMult: 7.4,
    scale: 1.42,
    goldMult: 13.5,
    description: 'Đại Tướng Quân chỉ huy vạn quân, áp lực chiến trường nghẹt thở.',
  },
  {
    index: 8,
    name: 'Quân Chủ',
    badge: 'QUÂN CHỦ',
    color: '#fb923c',
    borderColor: '#ea580c',
    glowColor: 'rgba(251,146,60,0.72)',
    hpMult: 32.0,
    atkMult: 10.2,
    scale: 1.5,
    goldMult: 19.0,
    description: 'Chúa tể một cõi, mang vương miện bóng tối và uy áp nguyên tố.',
  },
  {
    index: 9,
    name: 'Quân Vương',
    badge: 'QUÂN VƯƠNG',
    color: '#f97316',
    borderColor: '#c2410c',
    glowColor: 'rgba(249,115,22,0.78)',
    hpMult: 52.0,
    atkMult: 14.0,
    scale: 1.56,
    goldMult: 27.0,
    description: 'Vị vua tuyệt đối của ma vực, một đòn đánh rung chuyển núi non.',
  },
  {
    index: 10,
    name: 'Huyền Thoại',
    badge: 'HUYỀN THOẠI',
    color: '#facc15',
    borderColor: '#ca8a04',
    glowColor: 'rgba(250,204,21,0.82)',
    hpMult: 88.0,
    atkMult: 20.0,
    scale: 1.65,
    goldMult: 40.0,
    description: 'Tồn tại chỉ còn lưu truyền trong cổ thư thần thoại nghìn năm.',
  },
  {
    index: 11,
    name: 'Thánh',
    badge: 'THÁNH',
    color: '#fef08a',
    borderColor: '#eab308',
    glowColor: 'rgba(254,240,138,0.88)',
    hpMult: 150.0,
    atkMult: 28.5,
    scale: 1.72,
    goldMult: 60.0,
    description: 'Bậc Thánh Vực siêu phàm, thao túng quy luật nguyên tố nguyên thủy.',
  },
  {
    index: 12,
    name: 'Đế',
    badge: 'ĐẾ',
    color: '#fb7185',
    borderColor: '#e11d48',
    glowColor: 'rgba(251,113,133,0.92)',
    hpMult: 260.0,
    atkMult: 40.0,
    scale: 1.8,
    goldMult: 90.0,
    description: 'Cổ Đế bất hủ trấn áp tinh hải, uy năng áp đảo vạn sinh linh.',
  },
  {
    index: 13,
    name: 'Thần',
    badge: 'THẦN',
    color: '#f5d0fe',
    borderColor: '#ec4899',
    glowColor: 'rgba(244,114,182,1)',
    hpMult: 480.0,
    atkMult: 58.0,
    scale: 1.92,
    goldMult: 140.0,
    description: 'Thần Linh tối cao vượt ngoài phàm giới — thử thách tối thượng của Tinh Ấn Ký!',
  },
];

export interface CharacterBreakthroughInfo {
  stage: number; // 0..11
  name: string;
  maxLevel: number; // 25..250 -> 330..500 -> Infinity (Thần Minh!)
  isMythicCapUnlocked: boolean; // true starting at Huyền Thoại (stage 8 -> unlocks cap 500)
  isDivine: boolean; // true at Thần (stage 11 -> Cấp Độ Thần Minh!)
  color: string;
  bgColor: string;
  statMultiplier: number;
  goldCostToReach: number;
  stoneCostToReach: number;
  divineEssenceCostToReach: number;
  titleBonus: string;
}

/**
 * 12 Cấp Bậc Đột Phá Nhân Vật theo đúng thứ tự yêu cầu:
 * Thường -> Hiếm -> Tinh Anh -> Quân Chủ -> Thủ Hộ -> Đế Quân -> Thánh Nhân -> Vương Quyền
 * -> Huyền Thoại (mở giới hạn cấp 250 -> 500) -> Thánh -> Đế -> Thần (không còn cấp độ -> Cấp Độ Thần Minh!)
 */
export const CHARACTER_BREAKTHROUGHS: CharacterBreakthroughInfo[] = [
  {
    stage: 0,
    name: 'Thường',
    maxLevel: 25,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#cbd5e1',
    bgColor: 'rgba(148,163,184,0.18)',
    statMultiplier: 1.0,
    goldCostToReach: 0,
    stoneCostToReach: 0,
    divineEssenceCostToReach: 0,
    titleBonus: 'Khởi hành (Giới hạn Lv.25)',
  },
  {
    stage: 1,
    name: 'Hiếm',
    maxLevel: 50,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#4ade80',
    bgColor: 'rgba(74,222,128,0.18)',
    statMultiplier: 1.25,
    goldCostToReach: 1200,
    stoneCostToReach: 3,
    divineEssenceCostToReach: 0,
    titleBonus: 'Mở giới hạn Lv.50 • +25% Chỉ số',
  },
  {
    stage: 2,
    name: 'Tinh Anh',
    maxLevel: 80,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#38bdf8',
    bgColor: 'rgba(56,189,248,0.18)',
    statMultiplier: 1.6,
    goldCostToReach: 3200,
    stoneCostToReach: 8,
    divineEssenceCostToReach: 0,
    titleBonus: 'Mở giới hạn Lv.80 • +60% Chỉ số',
  },
  {
    stage: 3,
    name: 'Quân Chủ',
    maxLevel: 115,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#818cf8',
    bgColor: 'rgba(129,140,248,0.2)',
    statMultiplier: 2.05,
    goldCostToReach: 7500,
    stoneCostToReach: 16,
    divineEssenceCostToReach: 0,
    titleBonus: 'Mở giới hạn Lv.115 • +105% Chỉ số',
  },
  {
    stage: 4,
    name: 'Thủ Hộ',
    maxLevel: 150,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#a78bfa',
    bgColor: 'rgba(167,139,250,0.2)',
    statMultiplier: 2.65,
    goldCostToReach: 15000,
    stoneCostToReach: 28,
    divineEssenceCostToReach: 0,
    titleBonus: 'Mở giới hạn Lv.150 • +165% Chỉ số',
  },
  {
    stage: 5,
    name: 'Đế Quân',
    maxLevel: 185,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#d946ef',
    bgColor: 'rgba(217,70,239,0.2)',
    statMultiplier: 3.45,
    goldCostToReach: 28000,
    stoneCostToReach: 45,
    divineEssenceCostToReach: 0,
    titleBonus: 'Mở giới hạn Lv.185 • +245% Chỉ số',
  },
  {
    stage: 6,
    name: 'Thánh Nhân',
    maxLevel: 220,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#fb923c',
    bgColor: 'rgba(251,146,60,0.2)',
    statMultiplier: 4.5,
    goldCostToReach: 50000,
    stoneCostToReach: 70,
    divineEssenceCostToReach: 0,
    titleBonus: 'Mở giới hạn Lv.220 • +350% Chỉ số',
  },
  {
    stage: 7,
    name: 'Vương Quyền',
    maxLevel: 250,
    isMythicCapUnlocked: false,
    isDivine: false,
    color: '#f97316',
    bgColor: 'rgba(249,115,22,0.22)',
    statMultiplier: 5.9,
    goldCostToReach: 85000,
    stoneCostToReach: 100,
    divineEssenceCostToReach: 0,
    titleBonus: 'Đỉnh Phàm Trần Lv.250 • Chuẩn bị hóa Huyền Thoại',
  },
  {
    stage: 8,
    name: 'Huyền Thoại',
    maxLevel: 330,
    isMythicCapUnlocked: true,
    isDivine: false,
    color: '#facc15',
    bgColor: 'rgba(250,204,21,0.24)',
    statMultiplier: 8.2,
    goldCostToReach: 150000,
    stoneCostToReach: 150,
    divineEssenceCostToReach: 10,
    titleBonus: 'PHÁ GIỚI HẠN 250 → 500! (Mở Lv.330)',
  },
  {
    stage: 9,
    name: 'Thánh',
    maxLevel: 415,
    isMythicCapUnlocked: true,
    isDivine: false,
    color: '#fef08a',
    bgColor: 'rgba(254,240,138,0.25)',
    statMultiplier: 11.5,
    goldCostToReach: 280000,
    stoneCostToReach: 220,
    divineEssenceCostToReach: 25,
    titleBonus: 'Bậc Thánh Siêu Phàm • Mở giới hạn Lv.415',
  },
  {
    stage: 10,
    name: 'Đế',
    maxLevel: 500,
    isMythicCapUnlocked: true,
    isDivine: false,
    color: '#fb7185',
    bgColor: 'rgba(251,113,133,0.26)',
    statMultiplier: 16.5,
    goldCostToReach: 480000,
    stoneCostToReach: 320,
    divineEssenceCostToReach: 50,
    titleBonus: 'Đỉnh Huyền Thoại Lv.500 • Ngưỡng Cửa Thành Thần',
  },
  {
    stage: 11,
    name: 'Thần',
    maxLevel: 500,
    isMythicCapUnlocked: true,
    isDivine: true,
    color: '#f5d0fe',
    bgColor: 'rgba(236,72,153,0.28)',
    statMultiplier: 26.0,
    goldCostToReach: 900000,
    stoneCostToReach: 500,
    divineEssenceCostToReach: 100,
    titleBonus: 'XÓA BỎ CẤP ĐỘ → CẤP ĐỘ THẦN MINH!',
  },
];

export const DIVINE_REALM_NAMES = [
  'Thần Minh · Nhất Trọng',
  'Thần Minh · Nhị Trọng',
  'Thần Minh · Tam Trọng',
  'Thần Minh · Tứ Trọng',
  'Thần Minh · Ngũ Trọng',
  'Thần Minh · Lục Trọng',
  'Thần Minh · Thất Trọng',
  'Thần Minh · Bát Trọng',
  'Thần Minh · Cửu Trọng',
  'Thần Minh · Chí Tôn Vĩnh Hằng',
];

export function formatCharacterLevel(level: number, breakthrough: number, divineTier: number): string {
  const bt = CHARACTER_BREAKTHROUGHS[breakthrough];
  if (bt?.isDivine) {
    const realm = DIVINE_REALM_NAMES[Math.min(divineTier - 1, DIVINE_REALM_NAMES.length - 1)];
    return divineTier > DIVINE_REALM_NAMES.length ? `Thần Minh · Tầng ${divineTier}` : realm;
  }
  return `Lv.${level} / ${bt ? bt.maxLevel : 25}`;
}

