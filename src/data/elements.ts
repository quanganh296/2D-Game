import type { ElementId } from '../types/game';

export interface ElementInfo {
  id: ElementId;
  name: string;
  shortName: string;
  isRare: boolean;
  color: string;
  glowColor: string;
  bgTint: string;
  description: string;
  /** 7x7 pixel icon grid ('1' = main color, '2' = bright highlight, '.' = empty) */
  pixelIcon: string[];
}

export const ELEMENTS: Record<ElementId, ElementInfo> = {
  ice: {
    id: 'ice',
    name: 'Băng',
    shortName: 'Băng',
    isRare: false,
    color: '#67e8f9',
    glowColor: '#cffafe',
    bgTint: 'rgba(103, 232, 249, 0.16)',
    description: 'Nguyên tố hàn băng, làm chậm kẻ địch và kích hoạt Tan Chảy / Đóng Băng.',
    pixelIcon: [
      '...2...',
      '.1.1.1.',
      '..121..',
      '2122212',
      '..121..',
      '.1.1.1.',
      '...2...',
    ],
  },
  fire: {
    id: 'fire',
    name: 'Hỏa',
    shortName: 'Hỏa',
    isRare: false,
    color: '#f97316',
    glowColor: '#fde047',
    bgTint: 'rgba(249, 115, 22, 0.16)',
    description: 'Nguyên tố liệt diễm thiêu đốt, mạnh về sát thương bùng nổ Bốc Hơi & Quá Tải.',
    pixelIcon: [
      '...1...',
      '..11...',
      '..121..',
      '.12211.',
      '.12221.',
      '..121..',
      '...1...',
    ],
  },
  wood: {
    id: 'wood',
    name: 'Mộc',
    shortName: 'Mộc',
    isRare: false,
    color: '#16a34a',
    glowColor: '#86efac',
    bgTint: 'rgba(22, 163, 74, 0.16)',
    description: 'Nguyên tố cổ mộc kiên cường, trói buộc kẻ địch, hồi sinh lực và khuếch đại Thiêu Đốt.',
    pixelIcon: [
      '..121..',
      '.12221.',
      '.11211.',
      '..111..',
      '...1...',
      '...1...',
      '..111..',
    ],
  },
  geo: {
    id: 'geo',
    name: 'Nham',
    shortName: 'Nham',
    isRare: false,
    color: '#eab308',
    glowColor: '#fef08a',
    bgTint: 'rgba(234, 179, 8, 0.16)',
    description: 'Nguyên tố đại địa kiên cố, tạo Khiên Kết Tinh và nghiền nát giáp đối thủ.',
    pixelIcon: [
      '...2...',
      '..212..',
      '.21112.',
      '2112112',
      '.11111.',
      '..111..',
      '...1...',
    ],
  },
  metal: {
    id: 'metal',
    name: 'Kim',
    shortName: 'Kim',
    isRare: false,
    color: '#cbd5e1',
    glowColor: '#f8fafc',
    bgTint: 'rgba(203, 213, 225, 0.16)',
    description: 'Nguyên tố tinh kim sắc bén, xuyên giáp cao và kích hoạt Dẫn Điện cùng Lôi.',
    pixelIcon: [
      '...2...',
      '..222..',
      '..121..',
      '..121..',
      '.22222.',
      '...1...',
      '..121..',
    ],
  },
  electro: {
    id: 'electro',
    name: 'Lôi',
    shortName: 'Lôi',
    isRare: false,
    color: '#c084fc',
    glowColor: '#f3e8ff',
    bgTint: 'rgba(192, 132, 252, 0.16)',
    description: 'Nguyên tố sấm sét cực nhanh, kích hoạt Điện Cảm, Quá Tải và Siêu Dẫn.',
    pixelIcon: [
      '...22..',
      '..22...',
      '.22111.',
      '...122.',
      '..22...',
      '.21....',
      '.1.....',
    ],
  },
  hydro: {
    id: 'hydro',
    name: 'Thủy',
    shortName: 'Thủy',
    isRare: false,
    color: '#38bdf8',
    glowColor: '#bae6fd',
    bgTint: 'rgba(56, 189, 248, 0.16)',
    description: 'Nguyên tố dòng chảy linh hoạt, trị liệu tuyệt vời và kích hoạt Bốc Hơi / Đóng Băng.',
    pixelIcon: [
      '...2...',
      '..21...',
      '.1211..',
      '.12111.',
      '.11111.',
      '..111..',
      '...1...',
    ],
  },
  anemo: {
    id: 'anemo',
    name: 'Phong',
    shortName: 'Phong',
    isRare: false,
    color: '#2dd4bf',
    glowColor: '#ccfbf1',
    bgTint: 'rgba(45, 212, 191, 0.16)',
    description: 'Nguyên tố cuồng phong tự do, gom quái và kích hoạt Khuếch Tán lan tỏa sát thương.',
    pixelIcon: [
      '..122..',
      '.1...2.',
      '..221..',
      '1...21.',
      '.222...',
      '...12..',
      '..1....',
    ],
  },
  dendro: {
    id: 'dendro',
    name: 'Thảo',
    shortName: 'Thảo',
    isRare: false,
    color: '#a3e635',
    glowColor: '#ecfccb',
    bgTint: 'rgba(163, 230, 53, 0.16)',
    description: 'Nguyên tố sinh linh thảo mộc, tạo Hạt Nhân Sum Suê khi gặp Thủy và Sinh Trưởng cùng Lôi.',
    pixelIcon: [
      '....22.',
      '..1222.',
      '.12211.',
      '.1211..',
      '..11...',
      '.1.....',
      '1......',
    ],
  },
  light: {
    id: 'light',
    name: 'Ánh Sáng',
    shortName: 'Quang',
    isRare: true,
    color: '#fde047',
    glowColor: '#ffffff',
    bgTint: 'rgba(253, 224, 71, 0.2)',
    description: 'THUỘC TÍNH HIẾM — Quang minh thần thánh, khắc chế Bóng Tối và kích hoạt Nhật Thực Hủy Diệt.',
    pixelIcon: [
      '...2...',
      '.1.2.1.',
      '..222..',
      '2222222',
      '..222..',
      '.1.2.1.',
      '...2...',
    ],
  },
  dark: {
    id: 'dark',
    name: 'Bóng Tối',
    shortName: 'Ám',
    isRare: true,
    color: '#a78bfa',
    glowColor: '#f43f5e',
    bgTint: 'rgba(124, 58, 237, 0.24)',
    description: 'THUỘC TÍNH HIẾM — Hư không sâu thẳm, hút sinh lực, ăn mòn giáp và bùng nổ Nhật Thực cùng Ánh Sáng.',
    pixelIcon: [
      '..112..',
      '.11....',
      '11..2..',
      '11.....',
      '11..2..',
      '.11....',
      '..112..',
    ],
  },
};

export const ELEMENT_LIST: ElementInfo[] = Object.values(ELEMENTS);

export interface ElementalReaction {
  name: string;
  multiplier: number;
  color: string;
  effect: 'burst' | 'freeze' | 'shield' | 'swirl' | 'dot' | 'eclipse' | 'bloom' | 'shock';
  description: string;
}

export function resolveElementalReaction(
  existing: ElementId | null,
  incoming: ElementId
): ElementalReaction | null {
  if (!existing || existing === incoming) return null;
  const pair = [existing, incoming].sort().join('+');

  switch (pair) {
    case 'dark+light':
      return {
        name: 'NHẬT THỰC HỦY DIỆT',
        multiplier: 2.8,
        color: '#f472b6',
        effect: 'eclipse',
        description: 'Ánh Sáng + Bóng Tối: Vụ nổ hư không thần thánh gây x2.8 sát thương diện rộng!',
      };
    case 'fire+hydro':
      return {
        name: 'BỐC HƠI',
        multiplier: 2.0,
        color: '#fb923c',
        effect: 'burst',
        description: 'Hỏa + Thủy: Bốc hơi cực mạnh, tăng x2.0 sát thương đòn kích hoạt.',
      };
    case 'fire+ice':
      return {
        name: 'TAN CHẢY',
        multiplier: 2.0,
        color: '#fdba74',
        effect: 'burst',
        description: 'Hỏa + Băng: Tan chảy băng giá, tăng x2.0 sát thương đòn kích hoạt.',
      };
    case 'hydro+ice':
      return {
        name: 'ĐÓNG BĂNG',
        multiplier: 1.45,
        color: '#67e8f9',
        effect: 'freeze',
        description: 'Thủy + Băng: Đóng băng kẻ địch tại chỗ trong 1.8 giây.',
      };
    case 'electro+fire':
      return {
        name: 'QUÁ TẢI',
        multiplier: 1.85,
        color: '#f43f5e',
        effect: 'burst',
        description: 'Lôi + Hỏa: Phát nổ quá tải diện rộng và đẩy lùi quái vật.',
      };
    case 'electro+hydro':
      return {
        name: 'ĐIỆN CẢM',
        multiplier: 1.65,
        color: '#c084fc',
        effect: 'shock',
        description: 'Lôi + Thủy: Sét giật lan truyền sang kẻ địch lân cận.',
      };
    case 'electro+ice':
      return {
        name: 'SIÊU DẪN',
        multiplier: 1.6,
        color: '#a5b4fc',
        effect: 'shock',
        description: 'Lôi + Băng: Phá giảm phòng thủ của kẻ địch và gây sát thương băng lôi.',
      };
    case 'electro+metal':
      return {
        name: 'DẪN ĐIỆN TỪ TRƯỜNG',
        multiplier: 1.9,
        color: '#e2e8f0',
        effect: 'shock',
        description: 'Kim + Lôi: Khuếch đại dòng sét xuyên giáp tinh kim x1.9 sát thương.',
      };
    case 'fire+metal':
      return {
        name: 'LÒ RÈN NÓNG CHẢY',
        multiplier: 1.85,
        color: '#fbbf24',
        effect: 'burst',
        description: 'Hỏa + Kim: Nung chảy kim loại, phá giáp và gây sát thương cao.',
      };
    case 'dendro+hydro':
    case 'hydro+wood':
      return {
        name: 'SUM SUÊ',
        multiplier: 1.8,
        color: '#a3e635',
        effect: 'bloom',
        description: 'Thủy + Thảo/Mộc: Sinh hạt nhân nguyên tố phát nổ gây sát thương diện rộng.',
      };
    case 'dendro+fire':
    case 'fire+wood':
      return {
        name: 'THIÊU ĐỐT',
        multiplier: 1.75,
        color: '#ea580c',
        effect: 'dot',
        description: 'Hỏa + Thảo/Mộc: Ngọn lửa lan cháy mãnh liệt gây sát thương lớn.',
      };
    case 'dendro+electro':
    case 'electro+wood':
      return {
        name: 'SINH TRƯỞNG CƯỜNG HÓA',
        multiplier: 1.8,
        color: '#bef264',
        effect: 'burst',
        description: 'Lôi + Thảo/Mộc: Kích hóa sinh năng gây x1.8 sát thương sắc bén.',
      };
    case 'dendro+wood':
      return {
        name: 'CỘNG HƯỞNG RỪNG GIÀ',
        multiplier: 1.6,
        color: '#4ade80',
        effect: 'bloom',
        description: 'Mộc + Thảo: Căn nguyên sinh mệnh trói chặt và nổ gai nguyên tố.',
      };
    case 'geo+metal':
      return {
        name: 'TRỌNG GIÁP ĐỊA KIM',
        multiplier: 1.65,
        color: '#fcd34d',
        effect: 'shield',
        description: 'Nham + Kim: Nghiền ép tinh thể và tạo Khiên hộ thân cực dày.',
      };
    default:
      break;
  }

  if (existing === 'anemo' || incoming === 'anemo') {
    return {
      name: 'KHUẾCH TÁN',
      multiplier: 1.55,
      color: '#2dd4bf',
      effect: 'swirl',
      description: 'Phong + Nguyên Tố: Cuốn xoáy khuếch tán nguyên tố sang toàn bộ quái gần đó.',
    };
  }
  if (existing === 'geo' || incoming === 'geo') {
    return {
      name: 'KẾT TINH',
      multiplier: 1.45,
      color: '#facc15',
      effect: 'shield',
      description: 'Nham + Nguyên Tố: Kết tinh năng lượng tạo lớp Khiên bảo vệ nhân vật.',
    };
  }
  if (existing === 'light' || incoming === 'light') {
    return {
      name: 'THÁNH QUANG PHÁN XÉT',
      multiplier: 1.95,
      color: '#fef08a',
      effect: 'burst',
      description: 'Ánh Sáng + Nguyên Tố: Tia thánh quang thanh tẩy gây x1.95 sát thương chuẩn.',
    };
  }
  if (existing === 'dark' || incoming === 'dark') {
    return {
      name: 'HƯ KHÔNG XÂM THỰC',
      multiplier: 1.95,
      color: '#c084fc',
      effect: 'dot',
      description: 'Bóng Tối + Nguyên Tố: Bóng tối ăn mòn linh hồn gây x1.95 sát thương xuyên giáp.',
    };
  }

  return {
    name: 'CỘNG HƯỞNG NGUYÊN TỐ',
    multiplier: 1.4,
    color: '#93c5fd',
    effect: 'burst',
    description: 'Hai nguyên tố giao thoa tạo xung kích sát thương cộng thêm.',
  };
}
