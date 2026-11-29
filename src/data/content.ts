import type {
  DungeonStage,
  GachaBanner,
  QuestDef,
  StoryChapter,
  TopUpPack,
} from '../types/game';

/**
 * 14 Phó Bản chính tương ứng ĐẦY ĐỦ 14 Cấp Bậc Quái:
 * Năng (0) -> Thường (1) -> Dị Tính (2) -> Tinh Anh (3) -> Chỉ Huy (4) -> Thủ Lĩnh (5)
 * -> Tướng Lĩnh (6) -> Tướng Quân (7) -> Quân Chủ (8) -> Quân Vương (9)
 * -> Huyền Thoại (10) -> Thánh (11) -> Đế (12) -> Thần (13)
 * + 2 Phó Bản Tài Nguyên (Vàng & Sách EXP/Đá Đột Phá)
 */
export const DUNGEONS: DungeonStage[] = [
  {
    id: 'dungeon_00_nang',
    name: 'Ải 1: Thảo Nguyên Khởi Nguyên',
    subtitle: 'Quái Cấp Năng — Khởi đầu hành trình của Quaterine',
    rankIndex: 0,
    biome: 'meadow',
    recommendedLevel: 1,
    recommendedBreakthrough: 0,
    firstClearTinhAn: 320,
    firstClearGold: 1000,
    repeatGold: 450,
    repeatExpBooks: 4,
    repeatBreakthroughStones: 2,
    repeatDivineEssence: 0,
    waves: [
      [
        { id: 'm1', name: 'Slime Nguyên Năng', rankIndex: 0, element: 'hydro', bodyType: 'slime', level: 1, primaryColor: '#38bdf8', accentColor: '#bae6fd' },
        { id: 'm2', name: 'Slime Thảo Năng', rankIndex: 0, element: 'dendro', bodyType: 'slime', level: 1, primaryColor: '#84cc16', accentColor: '#ecfccb' },
      ],
      [
        { id: 'm3', name: 'Tinh Linh Năng Lượng', rankIndex: 0, element: 'anemo', bodyType: 'slime', level: 3, isBoss: true, primaryColor: '#2dd4bf', accentColor: '#fef08a' },
      ],
    ],
  },
  {
    id: 'dungeon_01_thuong',
    name: 'Ải 2: Trại Yêu Tinh Rìa Rừng',
    subtitle: 'Quái Cấp Thường — Lũ Goblin & Sói Hoang',
    rankIndex: 1,
    biome: 'meadow',
    recommendedLevel: 10,
    recommendedBreakthrough: 0,
    firstClearTinhAn: 320,
    firstClearGold: 1600,
    repeatGold: 750,
    repeatExpBooks: 7,
    repeatBreakthroughStones: 3,
    repeatDivineEssence: 0,
    waves: [
      [
        { id: 'm1', name: 'Goblin Trộm Vàng', rankIndex: 1, element: 'wood', bodyType: 'goblin', level: 8, primaryColor: '#22c55e', accentColor: '#facc15' },
        { id: 'm2', name: 'Sói Gió Hoang', rankIndex: 1, element: 'anemo', bodyType: 'wolf', level: 9, primaryColor: '#64748b', accentColor: '#2dd4bf' },
        { id: 'm3', name: 'Goblin Hỏa Tiễn', rankIndex: 1, element: 'fire', bodyType: 'goblin', level: 9, primaryColor: '#16a34a', accentColor: '#f97316' },
      ],
      [
        { id: 'm4', name: 'Đầu Đàn Sói Hoang', rankIndex: 1, element: 'geo', bodyType: 'wolf', level: 12, isBoss: true, primaryColor: '#78350f', accentColor: '#facc15' },
      ],
    ],
  },
  {
    id: 'dungeon_02_ditinh',
    name: 'Ải 3: Rừng Cổ Thụ Biến Dị',
    subtitle: 'Quái Cấp Dị Tính — Sinh vật đột biến nguyên tố',
    rankIndex: 2,
    biome: 'forest',
    recommendedLevel: 24,
    recommendedBreakthrough: 1,
    firstClearTinhAn: 400,
    firstClearGold: 2600,
    repeatGold: 1300,
    repeatExpBooks: 12,
    repeatBreakthroughStones: 5,
    repeatDivineEssence: 0,
    waves: [
      [
        { id: 'm1', name: 'Orc Độc Dị Tính', rankIndex: 2, element: 'dendro', bodyType: 'orc', level: 22, primaryColor: '#3f6212', accentColor: '#a3e635' },
        { id: 'm2', name: 'Sói Lôi Biến Dị', rankIndex: 2, element: 'electro', bodyType: 'wolf', level: 23, primaryColor: '#581c87', accentColor: '#c084fc' },
      ],
      [
        { id: 'm3', name: 'Cổ Mộc Dị Tính', rankIndex: 2, element: 'wood', bodyType: 'golem', level: 26, isBoss: true, primaryColor: '#14532d', accentColor: '#4ade80' },
      ],
    ],
  },
  {
    id: 'dungeon_03_tinhanh',
    name: 'Ải 4: Hầm Mộ Bạch Cốt',
    subtitle: 'Quái Cấp Tinh Anh — Đội quân kỵ sĩ xương sống dậy',
    rankIndex: 3,
    biome: 'forest',
    recommendedLevel: 45,
    recommendedBreakthrough: 1,
    firstClearTinhAn: 400,
    firstClearGold: 4200,
    repeatGold: 2200,
    repeatExpBooks: 18,
    repeatBreakthroughStones: 8,
    repeatDivineEssence: 0,
    waves: [
      [
        { id: 'm1', name: 'Kỵ Sĩ Xương Tinh Anh', rankIndex: 3, element: 'metal', bodyType: 'skeleton', level: 42, primaryColor: '#cbd5e1', accentColor: '#38bdf8' },
        { id: 'm2', name: 'Pháp Sư Xương Băng', rankIndex: 3, element: 'ice', bodyType: 'mage', level: 44, primaryColor: '#0e7490', accentColor: '#67e8f9' },
      ],
      [
        { id: 'm3', name: 'Đội Trưởng Xương Tinh Anh', rankIndex: 3, element: 'dark', bodyType: 'knight', level: 48, isBoss: true, primaryColor: '#334155', accentColor: '#a78bfa' },
      ],
    ],
  },
  {
    id: 'dungeon_04_chihuy',
    name: 'Ải 5: Hẻm Núi Dung Nham',
    subtitle: 'Quái Cấp Chỉ Huy — Đội quân Hỏa Ngục',
    rankIndex: 4,
    biome: 'volcano',
    recommendedLevel: 72,
    recommendedBreakthrough: 2,
    firstClearTinhAn: 480,
    firstClearGold: 6800,
    repeatGold: 3600,
    repeatExpBooks: 26,
    repeatBreakthroughStones: 12,
    repeatDivineEssence: 0,
    waves: [
      [
        { id: 'm1', name: 'Chiến Binh Dung Nham', rankIndex: 4, element: 'fire', bodyType: 'orc', level: 68, primaryColor: '#7f1d1d', accentColor: '#f97316' },
        { id: 'm2', name: 'Golem Nham Thạch', rankIndex: 4, element: 'geo', bodyType: 'golem', level: 70, primaryColor: '#78350f', accentColor: '#facc15' },
      ],
      [
        { id: 'm3', name: 'Chỉ Huy Liệt Diễm', rankIndex: 4, element: 'fire', bodyType: 'knight', level: 76, isBoss: true, primaryColor: '#991b1b', accentColor: '#fde047' },
      ],
    ],
  },
  {
    id: 'dungeon_05_thulinh',
    name: 'Ải 6: Hang Rồng Lửa',
    subtitle: 'Quái Cấp Thủ Lĩnh — Chạm trán Long Tộc cổ xưa',
    rankIndex: 5,
    biome: 'volcano',
    recommendedLevel: 105,
    recommendedBreakthrough: 3,
    firstClearTinhAn: 480,
    firstClearGold: 11000,
    repeatGold: 5600,
    repeatExpBooks: 36,
    repeatBreakthroughStones: 18,
    repeatDivineEssence: 1,
    waves: [
      [
        { id: 'm1', name: 'Rồng Non Hỏa Diễm', rankIndex: 5, element: 'fire', bodyType: 'wyvern', level: 100, primaryColor: '#dc2626', accentColor: '#fb923c' },
        { id: 'm2', name: 'Vu Sư Dung Nham', rankIndex: 5, element: 'dark', bodyType: 'mage', level: 102, primaryColor: '#4c1d95', accentColor: '#f43f5e' },
      ],
      [
        { id: 'm3', name: 'Thủ Lĩnh Hỏa Long', rankIndex: 5, element: 'fire', bodyType: 'wyvern', level: 110, isBoss: true, primaryColor: '#b91c1c', accentColor: '#facc15' },
      ],
    ],
  },
  {
    id: 'dungeon_06_tuonglinh',
    name: 'Ải 7: Pháo Đài Băng Giá',
    subtitle: 'Quái Cấp Tướng Lĩnh — Quân đoàn Hàn Băng bất tử',
    rankIndex: 6,
    biome: 'glacier',
    recommendedLevel: 140,
    recommendedBreakthrough: 4,
    firstClearTinhAn: 560,
    firstClearGold: 17000,
    repeatGold: 8800,
    repeatExpBooks: 48,
    repeatBreakthroughStones: 26,
    repeatDivineEssence: 2,
    waves: [
      [
        { id: 'm1', name: 'Kỵ Sĩ Băng Tuyết', rankIndex: 6, element: 'ice', bodyType: 'knight', level: 136, primaryColor: '#0e7490', accentColor: '#67e8f9' },
        { id: 'm2', name: 'Người Khổng Lồ Băng', rankIndex: 6, element: 'hydro', bodyType: 'golem', level: 138, primaryColor: '#1d4ed8', accentColor: '#bae6fd' },
      ],
      [
        { id: 'm3', name: 'Tướng Lĩnh Hàn Băng', rankIndex: 6, element: 'ice', bodyType: 'knight', level: 145, isBoss: true, primaryColor: '#155e75', accentColor: '#f0f9ff' },
      ],
    ],
  },
  {
    id: 'dungeon_07_tuongquan',
    name: 'Ải 8: Đỉnh Tuyết Tuyệt Vọng',
    subtitle: 'Quái Cấp Tướng Quân — Đại Tướng Quân trấn thủ cực bắc',
    rankIndex: 7,
    biome: 'glacier',
    recommendedLevel: 178,
    recommendedBreakthrough: 5,
    firstClearTinhAn: 640,
    firstClearGold: 26000,
    repeatGold: 13500,
    repeatExpBooks: 62,
    repeatBreakthroughStones: 36,
    repeatDivineEssence: 3,
    waves: [
      [
        { id: 'm1', name: 'Long Kỵ Băng Giá', rankIndex: 7, element: 'ice', bodyType: 'wyvern', level: 172, primaryColor: '#0284c7', accentColor: '#67e8f9' },
        { id: 'm2', name: 'Hộ Vệ Tinh Kim', rankIndex: 7, element: 'metal', bodyType: 'knight', level: 175, primaryColor: '#475569', accentColor: '#f8fafc' },
      ],
      [
        { id: 'm3', name: 'Đại Tướng Quân Băng Thiết', rankIndex: 7, element: 'metal', bodyType: 'titan', level: 182, isBoss: true, primaryColor: '#334155', accentColor: '#67e8f9' },
      ],
    ],
  },
  {
    id: 'dungeon_08_quanchu',
    name: 'Ải 9: Tháp Lôi Điện Hoàng Kim',
    subtitle: 'Quái Cấp Quân Chủ — Chúa tể sấm sét giáng lâm',
    rankIndex: 8,
    biome: 'thunder_spire',
    recommendedLevel: 215,
    recommendedBreakthrough: 6,
    firstClearTinhAn: 720,
    firstClearGold: 40000,
    repeatGold: 21000,
    repeatExpBooks: 80,
    repeatBreakthroughStones: 50,
    repeatDivineEssence: 5,
    waves: [
      [
        { id: 'm1', name: 'Ác Ma Sấm Sét', rankIndex: 8, element: 'electro', bodyType: 'demon', level: 210, primaryColor: '#581c87', accentColor: '#c084fc' },
        { id: 'm2', name: 'Tế Tư Lôi Quang', rankIndex: 8, element: 'light', bodyType: 'mage', level: 212, primaryColor: '#854d0e', accentColor: '#fef08a' },
      ],
      [
        { id: 'm3', name: 'Quân Chủ Thiên Lôi', rankIndex: 8, element: 'electro', bodyType: 'demon', level: 220, isBoss: true, primaryColor: '#6b21a8', accentColor: '#fde047' },
      ],
    ],
  },
  {
    id: 'dungeon_09_quanvuong',
    name: 'Ải 10: Hoàng Thành Ma Vương',
    subtitle: 'Quái Cấp Quân Vương — Ngưỡng cửa Phàm Trần Lv.250',
    rankIndex: 9,
    biome: 'thunder_spire',
    recommendedLevel: 250,
    recommendedBreakthrough: 7,
    firstClearTinhAn: 800,
    firstClearGold: 62000,
    repeatGold: 32000,
    repeatExpBooks: 105,
    repeatBreakthroughStones: 68,
    repeatDivineEssence: 8,
    waves: [
      [
        { id: 'm1', name: 'Hộ Vệ Ma Vương', rankIndex: 9, element: 'dark', bodyType: 'knight', level: 242, primaryColor: '#1e1b4b', accentColor: '#f43f5e' },
        { id: 'm2', name: 'Hắc Long Vương', rankIndex: 9, element: 'dark', bodyType: 'wyvern', level: 245, primaryColor: '#312e81', accentColor: '#a855f7' },
      ],
      [
        { id: 'm3', name: 'Quân Vương Hắc Ám', rankIndex: 9, element: 'dark', bodyType: 'demon', level: 250, isBoss: true, primaryColor: '#3b0764', accentColor: '#fb7185' },
      ],
    ],
  },
  {
    id: 'dungeon_10_huyenthoai',
    name: 'Ải 11: Khe Nứt Hư Không',
    subtitle: 'Quái Cấp Huyền Thoại — Dành cho nhân vật đã mở giới hạn Lv.500!',
    rankIndex: 10,
    biome: 'astral_void',
    recommendedLevel: 310,
    recommendedBreakthrough: 8,
    firstClearTinhAn: 960,
    firstClearGold: 95000,
    repeatGold: 50000,
    repeatExpBooks: 140,
    repeatBreakthroughStones: 90,
    repeatDivineEssence: 14,
    waves: [
      [
        { id: 'm1', name: 'Tinh Hồn Hư Không', rankIndex: 10, element: 'dark', bodyType: 'mage', level: 300, primaryColor: '#312e81', accentColor: '#38bdf8' },
        { id: 'm2', name: 'Cự Nhân Tinh Vân', rankIndex: 10, element: 'geo', bodyType: 'titan', level: 305, primaryColor: '#713f12', accentColor: '#facc15' },
      ],
      [
        { id: 'm3', name: 'Huyền Thoại Tinh Long', rankIndex: 10, element: 'light', bodyType: 'wyvern', level: 320, isBoss: true, primaryColor: '#ca8a04', accentColor: '#ffffff' },
      ],
    ],
  },
  {
    id: 'dungeon_11_thanh',
    name: 'Ải 12: Thánh Vực Phán Quyết',
    subtitle: 'Quái Cấp Thánh — Thiên Sứ Sa Ngã & Cổ Thánh',
    rankIndex: 11,
    biome: 'astral_void',
    recommendedLevel: 390,
    recommendedBreakthrough: 9,
    firstClearTinhAn: 1120,
    firstClearGold: 145000,
    repeatGold: 78000,
    repeatExpBooks: 190,
    repeatBreakthroughStones: 120,
    repeatDivineEssence: 22,
    waves: [
      [
        { id: 'm1', name: 'Thánh Vệ Quang Minh', rankIndex: 11, element: 'light', bodyType: 'seraph', level: 380, primaryColor: '#eab308', accentColor: '#fef08a' },
        { id: 'm2', name: 'Ám Thánh Sứ', rankIndex: 11, element: 'dark', bodyType: 'seraph', level: 385, primaryColor: '#4c1d95', accentColor: '#f43f5e' },
      ],
      [
        { id: 'm3', name: 'Thánh Giả Nhật Thực', rankIndex: 11, element: 'light', bodyType: 'seraph', level: 405, isBoss: true, primaryColor: '#f59e0b', accentColor: '#f472b6' },
      ],
    ],
  },
  {
    id: 'dungeon_12_de',
    name: 'Ải 13: Hoàng Cung Cổ Đế',
    subtitle: 'Quái Cấp Đế — Chạm trán Cổ Đế đỉnh phong Lv.500',
    rankIndex: 12,
    biome: 'pantheon',
    recommendedLevel: 480,
    recommendedBreakthrough: 10,
    firstClearTinhAn: 1280,
    firstClearGold: 220000,
    repeatGold: 120000,
    repeatExpBooks: 260,
    repeatBreakthroughStones: 165,
    repeatDivineEssence: 36,
    waves: [
      [
        { id: 'm1', name: 'Đế Vệ Bất Tử', rankIndex: 12, element: 'metal', bodyType: 'titan', level: 470, primaryColor: '#be123c', accentColor: '#fde047' },
        { id: 'm2', name: 'Hỏa Đế Long', rankIndex: 12, element: 'fire', bodyType: 'wyvern', level: 475, primaryColor: '#9f1239', accentColor: '#fb923c' },
      ],
      [
        { id: 'm3', name: 'Cổ Đế Tinh Hải', rankIndex: 12, element: 'dark', bodyType: 'titan', level: 500, isBoss: true, primaryColor: '#881337', accentColor: '#facc15' },
      ],
    ],
  },
  {
    id: 'dungeon_13_than',
    name: 'Ải 14: Thần Điện Vĩnh Hằng',
    subtitle: 'Quái Cấp THẦN — Thử thách tối thượng cho cảnh giới Thần Minh!',
    rankIndex: 13,
    biome: 'pantheon',
    recommendedLevel: 500,
    recommendedBreakthrough: 11,
    firstClearTinhAn: 1600,
    firstClearGold: 400000,
    repeatGold: 220000,
    repeatExpBooks: 400,
    repeatBreakthroughStones: 250,
    repeatDivineEssence: 65,
    waves: [
      [
        { id: 'm1', name: 'Sứ Giả Thần Giới', rankIndex: 12, element: 'light', bodyType: 'seraph', level: 500, primaryColor: '#facc15', accentColor: '#ffffff' },
        { id: 'm2', name: 'Thần Thú Hỗn Độn', rankIndex: 12, element: 'dark', bodyType: 'demon', level: 500, primaryColor: '#581c87', accentColor: '#f472b6' },
      ],
      [
        { id: 'm3', name: 'THẦN NGUYÊN THỦY · AETHERION', rankIndex: 13, element: 'light', bodyType: 'seraph', level: 500, isBoss: true, primaryColor: '#ec4899', accentColor: '#fef08a' },
      ],
    ],
  },

  // === 2 PHÓ BẢN TÀI NGUYÊN ===
  {
    id: 'dungeon_res_gold',
    name: 'Kho Báu Hoàng Kim (Farm Vàng)',
    subtitle: 'Đánh bại Yêu Tinh Kho Báu nhận lượng lớn Vàng nâng cấp!',
    rankIndex: 2,
    biome: 'volcano',
    recommendedLevel: 12,
    recommendedBreakthrough: 0,
    isResourceDungeon: 'gold',
    firstClearTinhAn: 320,
    firstClearGold: 12000,
    repeatGold: 9500,
    repeatExpBooks: 5,
    repeatBreakthroughStones: 4,
    repeatDivineEssence: 1,
    waves: [
      [
        { id: 'g1', name: 'Goblin Túi Vàng', rankIndex: 1, element: 'geo', bodyType: 'goblin', level: 10, primaryColor: '#ca8a04', accentColor: '#fef08a' },
        { id: 'g2', name: 'Slime Hoàng Kim', rankIndex: 1, element: 'geo', bodyType: 'slime', level: 10, primaryColor: '#eab308', accentColor: '#ffffff' },
      ],
      [
        { id: 'g3', name: 'Vua Kho Báu Nham Kim', rankIndex: 2, element: 'geo', bodyType: 'golem', level: 14, isBoss: true, primaryColor: '#f59e0b', accentColor: '#fef08a' },
      ],
    ],
  },
  {
    id: 'dungeon_res_exp',
    name: 'Thánh Tích Tu Luyện (Farm EXP & Đá Đột Phá)',
    subtitle: 'Thu thập Sách Kinh Nghiệm, Đá Đột Phá và Thần Tinh!',
    rankIndex: 3,
    biome: 'astral_void',
    recommendedLevel: 18,
    recommendedBreakthrough: 0,
    isResourceDungeon: 'exp',
    firstClearTinhAn: 320,
    firstClearGold: 5000,
    repeatGold: 3200,
    repeatExpBooks: 35,
    repeatBreakthroughStones: 18,
    repeatDivineEssence: 3,
    waves: [
      [
        { id: 'e1', name: 'Tinh Linh Sách Cổ', rankIndex: 2, element: 'anemo', bodyType: 'mage', level: 15, primaryColor: '#0ea5e9', accentColor: '#bae6fd' },
        { id: 'e2', name: 'Vệ Binh Tinh Ấn', rankIndex: 2, element: 'light', bodyType: 'knight', level: 16, primaryColor: '#4f46e5', accentColor: '#fde047' },
      ],
      [
        { id: 'e3', name: 'Người Gác Đền Cổ Thư', rankIndex: 3, element: 'electro', bodyType: 'golem', level: 20, isBoss: true, primaryColor: '#7c3aed', accentColor: '#facc15' },
      ],
    ],
  },
];

/**
 * Cốt Truyện Chính của Quaterine (Kiếm Tinh Ấn & Vàng lớn!)
 */
export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'story_ch1',
    chapterNumber: 1,
    title: 'Chương I: Ánh Sáng Thức Tỉnh',
    subtitle: 'Quaterine thức giấc với thanh Hàn Thiết Kiếm 3 sao',
    biome: 'meadow',
    rewardTinhAn: 800,
    rewardGold: 5000,
    rewardExpBooks: 15,
    dialogues: [
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Đây là đâu...? Trên mu bàn tay mình đang tỏa sáng một dấu ấn hình ngôi sao — Tinh Ấn!',
      },
      {
        speaker: 'Thủ Vệ Cổ Thư',
        portraitMonster: { bodyType: 'seraph', color: '#fde047', accent: '#ffffff', rankIndex: 10 },
        text: 'Chào mừng Đấu Sĩ 5 sao Quaterine. Lục địa Thập Nhất Nguyên Tố đang bị chia cắt bởi 14 tầng quái vật từ bậc Năng cho đến bậc Thần.',
      },
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Trên tay ta hiện mới chỉ có thanh Hàn Thiết Kiếm 3 sao này thôi... Nhưng không sao! Ta sẽ tích góp Tinh Ấn triệu hồi đồng đội và đột phá tới tận cảnh giới Thần Minh!',
      },
    ],
    battleStage: {
      id: 'story_battle_1',
      name: 'Cốt Truyện I: Đẩy Lùi Làn Sóng Năng',
      subtitle: 'Trận chiến đầu tiên của Quaterine',
      rankIndex: 0,
      biome: 'meadow',
      recommendedLevel: 1,
      recommendedBreakthrough: 0,
      firstClearTinhAn: 0,
      firstClearGold: 0,
      repeatGold: 500,
      repeatExpBooks: 5,
      repeatBreakthroughStones: 2,
      repeatDivineEssence: 0,
      waves: [
        [
          { id: 's1m1', name: 'Slime Hỗn Loạn', rankIndex: 0, element: 'dark', bodyType: 'slime', level: 1, primaryColor: '#6b21a8', accentColor: '#f43f5e' },
          { id: 's1m2', name: 'Slime Gió Lốc', rankIndex: 0, element: 'anemo', bodyType: 'slime', level: 1, primaryColor: '#2dd4bf', accentColor: '#ccfbf1' },
        ],
        [
          { id: 's1m3', name: 'Yêu Tinh Rừng Thấp', rankIndex: 1, element: 'wood', bodyType: 'goblin', level: 3, isBoss: true, primaryColor: '#16a34a', accentColor: '#facc15' },
        ],
      ],
    },
  },
  {
    id: 'story_ch2',
    chapterNumber: 2,
    title: 'Chương II: Bí Mật Thập Nhất Nguyên Tố',
    subtitle: 'Băng, Hỏa, Mộc, Nham, Kim, Lôi, Thủy, Phong, Thảo giao thoa',
    biome: 'forest',
    rewardTinhAn: 960,
    rewardGold: 12000,
    rewardExpBooks: 28,
    dialogues: [
      {
        speaker: 'Aurelia',
        portraitCharId: 'lumina_healer',
        text: 'Quaterine! Hãy kết hợp nguyên tố Ánh Sáng hiếm của cô với nguyên tố của đồng đội để tạo ra Phản Ứng Nguyên Tố cực mạnh!',
      },
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Khi Ánh Sáng gặp Bóng Tối sẽ kích hoạt Nhật Thực Hủy Diệt x2.8 sát thương! Ta hiểu rồi, mau tiến vào khu rừng Dị Tính thôi!',
      },
    ],
    battleStage: {
      id: 'story_battle_2',
      name: 'Cốt Truyện II: Hộ Vệ Rừng Dị Tính',
      subtitle: 'Giải phóng mạch nguyên tố Mộc & Thảo',
      rankIndex: 2,
      biome: 'forest',
      recommendedLevel: 20,
      recommendedBreakthrough: 1,
      firstClearTinhAn: 0,
      firstClearGold: 0,
      repeatGold: 1400,
      repeatExpBooks: 12,
      repeatBreakthroughStones: 6,
      repeatDivineEssence: 0,
      waves: [
        [
          { id: 's2m1', name: 'Sói Độc Dị Tính', rankIndex: 2, element: 'dendro', bodyType: 'wolf', level: 18, primaryColor: '#3f6212', accentColor: '#a3e635' },
          { id: 's2m2', name: 'Orc Hỏa Ngục', rankIndex: 2, element: 'fire', bodyType: 'orc', level: 19, primaryColor: '#991b1b', accentColor: '#fb923c' },
        ],
        [
          { id: 's2m3', name: 'Mộc Ma Dị Tính', rankIndex: 3, element: 'wood', bodyType: 'golem', level: 22, isBoss: true, primaryColor: '#14532d', accentColor: '#facc15' },
        ],
      ],
    },
  },
  {
    id: 'story_ch3',
    chapterNumber: 3,
    title: 'Chương III: Hẻm Núi Liệt Diễm',
    subtitle: 'Cuộc đối đầu với Chỉ Huy & Thủ Lĩnh Hỏa Long',
    biome: 'volcano',
    rewardTinhAn: 1120,
    rewardGold: 24000,
    rewardExpBooks: 45,
    dialogues: [
      {
        speaker: 'Kaelia',
        portraitCharId: 'ignis_valkyrie',
        text: 'Đỉnh núi lửa này đang bị Chỉ Huy Hỏa Ngục chiếm đóng. Thanh Trọng Kiếm của tôi sẽ mở đường cho cô, Quaterine!',
      },
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Hãy cùng nhau đột phá giới hạn! Từ Thường -> Hiếm -> Tinh Anh -> Quân Chủ, không kẻ thù nào cản được chúng ta!',
      },
    ],
    battleStage: {
      id: 'story_battle_3',
      name: 'Cốt Truyện III: Long Vương Núi Lửa',
      subtitle: 'Đánh bại Chỉ Huy Dung Nham',
      rankIndex: 4,
      biome: 'volcano',
      recommendedLevel: 65,
      recommendedBreakthrough: 2,
      firstClearTinhAn: 0,
      firstClearGold: 0,
      repeatGold: 4000,
      repeatExpBooks: 28,
      repeatBreakthroughStones: 14,
      repeatDivineEssence: 1,
      waves: [
        [
          { id: 's3m1', name: 'Kỵ Sĩ Lửa', rankIndex: 4, element: 'fire', bodyType: 'knight', level: 62, primaryColor: '#991b1b', accentColor: '#fb923c' },
        ],
        [
          { id: 's3m2', name: 'Thủ Lĩnh Dung Nham', rankIndex: 5, element: 'fire', bodyType: 'wyvern', level: 68, isBoss: true, primaryColor: '#dc2626', accentColor: '#fde047' },
        ],
      ],
    },
  },
  {
    id: 'story_ch4',
    chapterNumber: 4,
    title: 'Chương IV: Pháo Đài Băng & Tháp Lôi',
    subtitle: 'Tướng Lĩnh & Tướng Quân chặn đứng đường lên đỉnh',
    biome: 'glacier',
    rewardTinhAn: 1280,
    rewardGold: 50000,
    rewardExpBooks: 75,
    dialogues: [
      {
        speaker: 'Seryna',
        portraitCharId: 'glacia_queen',
        text: 'Quân đoàn Băng Thiết của Đại Tướng Quân không hề khoan nhượng. Hãy chuẩn bị đầy đủ Healer và Đỡ Đòn.',
      },
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Đội hình 4 người của chúng ta đã sẵn sàng. Tiến lên!',
      },
    ],
    battleStage: {
      id: 'story_battle_4',
      name: 'Cốt Truyện IV: Phá Vỡ Băng Thành',
      subtitle: 'Chiến thắng Tướng Quân Băng Giá',
      rankIndex: 7,
      biome: 'glacier',
      recommendedLevel: 160,
      recommendedBreakthrough: 5,
      firstClearTinhAn: 0,
      firstClearGold: 0,
      repeatGold: 13000,
      repeatExpBooks: 60,
      repeatBreakthroughStones: 35,
      repeatDivineEssence: 4,
      waves: [
        [
          { id: 's4m1', name: 'Tướng Lĩnh Băng', rankIndex: 6, element: 'ice', bodyType: 'knight', level: 155, primaryColor: '#0e7490', accentColor: '#67e8f9' },
        ],
        [
          { id: 's4m2', name: 'Đại Tướng Quân Băng Hoàng', rankIndex: 7, element: 'ice', bodyType: 'titan', level: 165, isBoss: true, primaryColor: '#155e75', accentColor: '#f8fafc' },
        ],
      ],
    },
  },
  {
    id: 'story_ch5',
    chapterNumber: 5,
    title: 'Chương V: Phá Giới Hạn Huyền Thoại (Lv.250 → Lv.500)',
    subtitle: 'Đánh bại Quân Vương để chạm tay vào cảnh giới Huyền Thoại',
    biome: 'astral_void',
    rewardTinhAn: 1600,
    rewardGold: 110000,
    rewardExpBooks: 120,
    dialogues: [
      {
        speaker: 'Nyxar',
        portraitCharId: 'noctis_veil',
        text: 'Cấp độ 250 chỉ là giới hạn của phàm nhân. Khi đột phá từ Vương Quyền lên Huyền Thoại, ngươi sẽ mở khóa sức mạnh lên tới cấp 500!',
      },
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Vậy thì hãy để Quân Vương Hắc Ám trở thành bậc thang cho thanh kiếm của ta!',
      },
    ],
    battleStage: {
      id: 'story_battle_5',
      name: 'Cốt Truyện V: Vượt Ngưỡng Phàm Trần',
      subtitle: 'Chinh phục Quân Vương Hư Vô',
      rankIndex: 9,
      biome: 'astral_void',
      recommendedLevel: 245,
      recommendedBreakthrough: 7,
      firstClearTinhAn: 0,
      firstClearGold: 0,
      repeatGold: 32000,
      repeatExpBooks: 100,
      repeatBreakthroughStones: 70,
      repeatDivineEssence: 10,
      waves: [
        [
          { id: 's5m1', name: 'Quân Chủ Ám Ảnh', rankIndex: 8, element: 'dark', bodyType: 'demon', level: 238, primaryColor: '#3b0764', accentColor: '#c084fc' },
        ],
        [
          { id: 's5m2', name: 'Quân Vương Tinh Vực', rankIndex: 9, element: 'dark', bodyType: 'demon', level: 250, isBoss: true, primaryColor: '#1e1b4b', accentColor: '#f43f5e' },
        ],
      ],
    },
  },
  {
    id: 'story_ch6',
    chapterNumber: 6,
    title: 'Chương VI: Siêu Việt Thành Thần Minh',
    subtitle: 'Trận quyết chiến cuối cùng tại Thần Điện Vĩnh Hằng',
    biome: 'pantheon',
    rewardTinhAn: 3200,
    rewardGold: 300000,
    rewardExpBooks: 250,
    dialogues: [
      {
        speaker: 'Aetherion · Thần Nguyên Thủy',
        portraitMonster: { bodyType: 'seraph', color: '#ec4899', accent: '#fef08a', rankIndex: 13 },
        text: 'Phàm nhân Quaterine, ngươi đã bước qua Huyền Thoại, Thánh và Đế... Nếu đánh bại ta, mọi con số cấp độ sẽ tan biến, ngươi sẽ bước vào Cấp Độ THẦN MINH!',
      },
      {
        speaker: 'Quaterine',
        portraitCharId: 'quaterine',
        text: 'Vì ánh sáng của toàn lục địa và tất cả đồng đội đã sát cánh bên ta — HÃY TIẾP CHIÊU!',
      },
    ],
    battleStage: {
      id: 'story_battle_6',
      name: 'Cốt Truyện VI: Thần Chiến Vĩnh Hằng',
      subtitle: 'Quyết chiến với Thần Nguyên Thủy',
      rankIndex: 13,
      biome: 'pantheon',
      recommendedLevel: 490,
      recommendedBreakthrough: 10,
      firstClearTinhAn: 0,
      firstClearGold: 0,
      repeatGold: 150000,
      repeatExpBooks: 300,
      repeatBreakthroughStones: 200,
      repeatDivineEssence: 50,
      waves: [
        [
          { id: 's6m1', name: 'Cổ Đế Hộ Pháp', rankIndex: 12, element: 'dark', bodyType: 'titan', level: 485, primaryColor: '#881337', accentColor: '#facc15' },
        ],
        [
          { id: 's6m2', name: 'THẦN NGUYÊN THỦY · AETHERION', rankIndex: 13, element: 'light', bodyType: 'seraph', level: 500, isBoss: true, primaryColor: '#ec4899', accentColor: '#fef08a' },
        ],
      ],
    },
  },
];

/**
 * Hệ Thống Banner Cầu Nguyện (Giống Genshin Impact!)
 * 1 lần = 160 Tinh Ấn | 10 lần = 1600 Tinh Ấn
 */
export const GACHA_BANNERS: GachaBanner[] = [
  {
    id: 'banner_char_nyxar',
    name: 'Nhật Thực Giáng Lâm',
    subtitle: 'Cầu Nguyện Nhân Vật Giới Hạn (Thuộc Tính Hiếm: Bóng Tối)',
    kind: 'character_event',
    featured5StarIds: ['noctis_veil'],
    featured4StarIds: ['nova_gunner', 'grimm_greatsword', 'kuro_warlock'],
    accentColor: '#a855f7',
    secondaryColor: '#f43f5e',
    description: 'Tăng mạnh tỉ lệ nhận Nyxar 5★ (Bóng Tối · Kiếm Sĩ)! Bảo hiểm 5★ tại lượt 90, cơ chế 50/50 chuẩn Genshin.',
  },
  {
    id: 'banner_char_kaelia',
    name: 'Phượng Hoàng Tái Sinh',
    subtitle: 'Cầu Nguyện Nhân Vật Giới Hạn (Hỏa · Trọng Kiếm)',
    kind: 'character_event',
    featured5StarIds: ['ignis_valkyrie'],
    featured4StarIds: ['kaen_fighter', 'hazel_witch', 'mei_healer'],
    accentColor: '#f97316',
    secondaryColor: '#facc15',
    description: 'Tăng mạnh tỉ lệ nhận Kaelia 5★ (Hỏa · Trọng Kiếm Sĩ) cùng dàn nhân vật 4★ bùng nổ sát thương!',
  },
  {
    id: 'banner_char_morgana',
    name: 'Đêm Hội Tinh Vân',
    subtitle: 'Cầu Nguyện Nhân Vật Giới Hạn (Bóng Tối · Phù Thủy)',
    kind: 'character_event',
    featured5StarIds: ['morrigan_witch'],
    featured4StarIds: ['sora_mage', 'aria_support', 'lyra_archer'],
    accentColor: '#ec4899',
    secondaryColor: '#7c3aed',
    description: 'Tăng mạnh tỉ lệ nhận Đại Phù Thủy Morgana 5★ (Bóng Tối · Ma Trượng)! Chung lượt Pity với Banner Nhân Vật.',
  },
  {
    id: 'banner_weapon_event',
    name: 'Thần Binh Tinh Ấn',
    subtitle: 'Cầu Nguyện Vũ Khí 5★ (Bảo hiểm 80 lượt)',
    kind: 'weapon_event',
    featured5StarIds: ['thanh_kiem_thai_duong', 'phuong_hoang_trong_kiem', 'tinh_van_ma_nu_truong'],
    featured4StarIds: ['tinh_quang_kiem', 'huyet_nguyet_trong_kiem', 'sung_tinh_ngan', 'san_ho_thanh_truong'],
    accentColor: '#facc15',
    secondaryColor: '#38bdf8',
    description: 'Triệu hồi Trấn Phái 5★ cho Quaterine (Thánh Kiếm Tinh Ấn 5★) và các vũ khí siêu phẩm khắp 12 hệ!',
  },
  {
    id: 'banner_standard',
    name: 'Tinh Giới Vĩnh Hằng',
    subtitle: 'Cầu Nguyện Thường (Đủ 11 Nguyên Tố & 12 Vũ Khí)',
    kind: 'standard',
    featured5StarIds: ['glacia_queen', 'raiden_spear', 'morax_shield', 'lumina_healer', 'zephyr_bow', 'chrome_gunner', 'verdan_wood', 'flora_dendro'],
    featured4StarIds: ['linh_swordsman', 'boris_tank', 'drake_lancer', 'mei_healer'],
    accentColor: '#38bdf8',
    secondaryColor: '#818cf8',
    description: 'Banner vĩnh viễn chứa toàn bộ nhân vật 5★ & 4★ khắp 11 nguyên tố cùng kho vũ khí thần binh.',
  },
];

export const DAILY_QUESTS: QuestDef[] = [
  {
    id: 'daily_dungeon_1',
    category: 'daily',
    title: 'Ủy Thác Chiến Đấu',
    description: 'Hoàn thành 2 lần Phó Bản bất kỳ.',
    metric: 'dungeon_clears',
    target: 2,
    rewardTinhAn: 240,
    rewardGold: 2500,
    rewardStones: 3,
  },
  {
    id: 'daily_kill_8',
    category: 'daily',
    title: 'Thanh Trừ Ma Vật',
    description: 'Tiêu diệt 8 quái vật trong chiến đấu.',
    metric: 'monsters_killed',
    target: 8,
    rewardTinhAn: 240,
    rewardGold: 2500,
    rewardStones: 3,
  },
  {
    id: 'daily_react_5',
    category: 'daily',
    title: 'Nghiên Cứu Phản Ứng',
    description: 'Kích hoạt 5 lần Phản Ứng Nguyên Tố.',
    metric: 'reactions_triggered',
    target: 5,
    rewardTinhAn: 240,
    rewardGold: 3000,
  },
  {
    id: 'daily_upgrade_1',
    category: 'daily',
    title: 'Rèn Luyện Mỗi Ngày',
    description: 'Nâng cấp nhân vật hoặc vũ khí 1 lần.',
    metric: 'upgrades_done',
    target: 1,
    rewardTinhAn: 240,
    rewardGold: 2000,
  },
];

export const DAILY_ALL_BONUS = {
  tinhAn: 640, // Total daily = 4*240 + 640 = 1600 Tinh Ấn (đủ 1 lần roll x10 mỗi ngày!)
  gold: 6000,
  stones: 6,
};

export const WEEKLY_QUESTS: QuestDef[] = [
  {
    id: 'weekly_dungeon_10',
    category: 'weekly',
    title: 'Chinh Phạt Phó Bản Tuần',
    description: 'Vượt 10 lần Phó Bản trong tuần.',
    metric: 'dungeon_clears',
    target: 10,
    rewardTinhAn: 800,
    rewardGold: 15000,
    rewardStones: 15,
  },
  {
    id: 'weekly_boss_5',
    category: 'weekly',
    title: 'Thợ Săn Thủ Lĩnh',
    description: 'Tiêu diệt 5 Boss cuối ải.',
    metric: 'boss_kills',
    target: 5,
    rewardTinhAn: 800,
    rewardGold: 18000,
    rewardStones: 18,
  },
  {
    id: 'weekly_react_25',
    category: 'weekly',
    title: 'Bậc Thầy Thập Nhất Nguyên Tố',
    description: 'Kích hoạt 25 Phản Ứng Nguyên Tố.',
    metric: 'reactions_triggered',
    target: 25,
    rewardTinhAn: 640,
    rewardGold: 12000,
    rewardStones: 12,
  },
  {
    id: 'weekly_gacha_10',
    category: 'weekly',
    title: 'Khế Ước Tinh Ấn',
    description: 'Thực hiện 10 lượt Cầu Nguyện Tinh Ấn.',
    metric: 'gacha_pulls',
    target: 10,
    rewardTinhAn: 800,
    rewardGold: 10000,
  },
  {
    id: 'weekly_upgrade_10',
    category: 'weekly',
    title: 'Con Đường Thành Thần',
    description: 'Thực hiện 10 lần nâng cấp / đột phá.',
    metric: 'upgrades_done',
    target: 10,
    rewardTinhAn: 640,
    rewardGold: 15000,
    rewardStones: 20,
  },
];

export interface LoginDayReward {
  day: number;
  title: string;
  tinhAn: number;
  gold: number;
  expBooks: number;
  stones: number;
  divineEssence: number;
}

export const LOGIN_7_DAYS: LoginDayReward[] = [
  { day: 1, title: 'Ngày 1 · Quà Hội Ngộ', tinhAn: 1600, gold: 8000, expBooks: 15, stones: 5, divineEssence: 0 },
  { day: 2, title: 'Ngày 2 · Kho Báu Vàng', tinhAn: 640, gold: 20000, expBooks: 20, stones: 8, divineEssence: 0 },
  { day: 3, title: 'Ngày 3 · Tinh Ấn Rực Rỡ', tinhAn: 1600, gold: 12000, expBooks: 25, stones: 12, divineEssence: 1 },
  { day: 4, title: 'Ngày 4 · Rèn Kiếm Sắc', tinhAn: 800, gold: 25000, expBooks: 35, stones: 16, divineEssence: 2 },
  { day: 5, title: 'Ngày 5 · Quà Đột Phá', tinhAn: 1600, gold: 30000, expBooks: 45, stones: 25, divineEssence: 4 },
  { day: 6, title: 'Ngày 6 · Ánh Sáng Thánh', tinhAn: 1280, gold: 45000, expBooks: 60, stones: 35, divineEssence: 6 },
  { day: 7, title: 'Ngày 7 · Đại Lễ Tinh Ấn', tinhAn: 3200, gold: 80000, expBooks: 100, stones: 60, divineEssence: 15 },
];

export interface EventMilestone {
  id: string;
  eventName: string;
  title: string;
  description: string;
  type: 'quaterine_bt' | 'total_reactions' | 'total_dungeons' | 'total_pulls';
  target: number;
  rewardTinhAn: number;
  rewardGold: number;
  rewardDivine?: number;
}

export const EVENT_MILESTONES: EventMilestone[] = [
  {
    id: 'ev_quat_1',
    eventName: 'Hành Trình Quaterine',
    title: 'Đột phá Quaterine lên bậc Hiếm',
    description: 'Đưa nhân vật chính Quaterine đạt bậc đột phá Hiếm (Lv.25+).',
    type: 'quaterine_bt',
    target: 1,
    rewardTinhAn: 800,
    rewardGold: 10000,
  },
  {
    id: 'ev_quat_3',
    eventName: 'Hành Trình Quaterine',
    title: 'Đột phá Quaterine lên bậc Quân Chủ',
    description: 'Đưa Quaterine đạt bậc đột phá Quân Chủ.',
    type: 'quaterine_bt',
    target: 3,
    rewardTinhAn: 1600,
    rewardGold: 30000,
    rewardDivine: 3,
  },
  {
    id: 'ev_quat_8',
    eventName: 'Hành Trình Quaterine',
    title: 'Quaterine Hóa Huyền Thoại (Mở Lv.500!)',
    description: 'Đột phá Quaterine lên Huyền Thoại mở khóa giới hạn cấp 500.',
    type: 'quaterine_bt',
    target: 8,
    rewardTinhAn: 3200,
    rewardGold: 120000,
    rewardDivine: 15,
  },
  {
    id: 'ev_quat_11',
    eventName: 'Hành Trình Quaterine',
    title: 'Quaterine Đạt Cấp Độ THẦN MINH!',
    description: 'Siêu việt mọi cấp độ phàm trần, đưa Quaterine thành Thần.',
    type: 'quaterine_bt',
    target: 11,
    rewardTinhAn: 6400,
    rewardGold: 500000,
    rewardDivine: 50,
  },
  {
    id: 'ev_react_15',
    eventName: 'Thí Luyện Nguyên Tố',
    title: 'Kích hoạt 15 Phản Ứng Nguyên Tố',
    description: 'Kết hợp 11 nguyên tố trong trận chiến để kích hoạt phản ứng.',
    type: 'total_reactions',
    target: 15,
    rewardTinhAn: 800,
    rewardGold: 12000,
  },
  {
    id: 'ev_react_60',
    eventName: 'Thí Luyện Nguyên Tố',
    title: 'Kích hoạt 60 Phản Ứng Nguyên Tố',
    description: 'Chứng minh kỹ năng phối hợp nguyên tố bậc thầy.',
    type: 'total_reactions',
    target: 60,
    rewardTinhAn: 1600,
    rewardGold: 35000,
    rewardDivine: 5,
  },
  {
    id: 'ev_dung_5',
    eventName: 'Đại Hội Phó Bản',
    title: 'Hoàn thành 5 lần Phó Bản',
    description: 'Chinh phục các ải quái vật để nhận thưởng sự kiện.',
    type: 'total_dungeons',
    target: 5,
    rewardTinhAn: 800,
    rewardGold: 15000,
  },
  {
    id: 'ev_pulls_20',
    eventName: 'Lễ Hội Cầu Nguyện',
    title: 'Triệu hồi 20 lượt Tinh Ấn',
    description: 'Quà hoàn trả sự kiện cầu nguyện.',
    type: 'total_pulls',
    target: 20,
    rewardTinhAn: 1600,
    rewardGold: 20000,
  },
];

export const TOP_UP_PACKS: TopUpPack[] = [
  {
    id: 'pack_60',
    name: 'Túi Tinh Ấn Nhỏ',
    tinhAn: 160,
    firstTimeBonus: 160,
    regularBonus: 20,
    displayPriceVnd: '22.000đ (Mô phỏng)',
    color: '#38bdf8',
  },
  {
    id: 'pack_300',
    name: 'Hộp Tinh Ấn Lấp Lánh',
    tinhAn: 800,
    firstTimeBonus: 800,
    regularBonus: 100,
    displayPriceVnd: '109.000đ (Mô phỏng)',
    color: '#818cf8',
  },
  {
    id: 'pack_1600',
    name: 'Rương 1600 Tinh Ấn (x10 Roll)',
    tinhAn: 1600,
    firstTimeBonus: 1600,
    regularBonus: 240,
    displayPriceVnd: '219.000đ (Mô phỏng)',
    badge: 'PHỔ BIẾN',
    color: '#a855f7',
  },
  {
    id: 'pack_3200',
    name: 'Đại Rương Tinh Hải',
    tinhAn: 3280,
    firstTimeBonus: 3280,
    regularBonus: 600,
    displayPriceVnd: '499.000đ (Mô phỏng)',
    color: '#f97316',
  },
  {
    id: 'pack_6480',
    name: 'Kho Báu Hoàng Đế Tinh Ấn',
    tinhAn: 6480,
    firstTimeBonus: 6480,
    regularBonus: 1600,
    displayPriceVnd: '999.000đ (Mô phỏng)',
    badge: 'GIÁ TRỊ NHẤT',
    color: '#facc15',
  },
];
