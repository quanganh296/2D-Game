import {
  CHARACTERS,
  FIVE_STAR_CHARACTERS,
  FOUR_STAR_CHARACTERS,
} from '../data/characters';
import {
  FIVE_STAR_WEAPONS,
  FOUR_STAR_WEAPONS,
  THREE_STAR_WEAPONS,
  WEAPONS,
} from '../data/weapons';
import type {
  BannerPityState,
  GachaBanner,
  PullRecord,
  Rarity,
} from '../types/game';

/**
 * Hệ Thống Gacha Chuẩn Genshin Impact:
 * - 1 Lần = 160 Tinh Ấn | 10 Lần = 1600 Tinh Ấn
 * - Nhân vật 5★: Tỉ lệ cơ bản 0.6%, Soft Pity từ lượt 74 (+6%/lượt), Hard Pity tại lượt 90 (100%)
 * - Cơ chế 50/50 + Bảo Hiểm (nếu lệch rate ở 5★ trước, 5★ tiếp theo CHẮC CHẮN là nhân vật Banner!)
 * - Vũ khí 5★: Tỉ lệ cơ bản 0.7%, Soft Pity từ lượt 63, Hard Pity tại lượt 80
 * - Bảo hiểm 4★: Mỗi 10 lượt CHẮC CHẮN tối thiểu 1 vật phẩm 4★ trở lên!
 */

export const SINGLE_PULL_COST = 160;
export const TEN_PULL_COST = 1600;

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface SinglePullOutcome {
  record: PullRecord;
  nextPity: BannerPityState;
}

export function executeSinglePull(
  banner: GachaBanner,
  currentPity: BannerPityState,
  ownedCharIds: Set<string>,
  ownedWeaponTemplateIds: Set<string>
): SinglePullOutcome {
  const nextPity: BannerPityState = { ...currentPity };
  nextPity.pity5 += 1;
  nextPity.pity4 += 1;

  const isWeaponBanner = banner.kind === 'weapon_event';
  const softPity5 = isWeaponBanner ? 63 : 74;
  const hardPity5 = isWeaponBanner ? 80 : 90;

  let prob5 = isWeaponBanner ? 0.007 : 0.006;
  if (nextPity.pity5 >= hardPity5) {
    prob5 = 1.0;
  } else if (nextPity.pity5 >= softPity5) {
    prob5 += (nextPity.pity5 - softPity5 + 1) * 0.06;
  }

  let prob4 = 0.051;
  if (nextPity.pity4 >= 10) {
    prob4 = 1.0;
  } else if (nextPity.pity4 === 9) {
    prob4 = 0.561;
  }

  const roll = Math.random();
  let rarity: Rarity = 3;

  if (roll < prob5) {
    rarity = 5;
    nextPity.pity5 = 0;
  } else if (roll < prob5 + prob4) {
    rarity = 4;
    nextPity.pity4 = 0;
  } else {
    rarity = 3;
  }

  let itemType: 'character' | 'weapon' = 'weapon';
  let itemId = '';
  let itemName = '';
  let isFeatured = false;

  if (rarity === 5) {
    if (banner.kind === 'character_event') {
      itemType = 'character';
      const winFeatured = nextPity.guaranteedFeatured5 || Math.random() < 0.5;
      if (winFeatured) {
        itemId = pickRandom(banner.featured5StarIds);
        isFeatured = true;
        nextPity.guaranteedFeatured5 = false;
      } else {
        const offPool = FIVE_STAR_CHARACTERS.filter(
          (c) => !banner.featured5StarIds.includes(c.id)
        );
        itemId = pickRandom(offPool.length > 0 ? offPool : FIVE_STAR_CHARACTERS).id;
        isFeatured = false;
        nextPity.guaranteedFeatured5 = true;
      }
      itemName = CHARACTERS[itemId].name;
    } else if (banner.kind === 'weapon_event') {
      itemType = 'weapon';
      const winFeatured = nextPity.guaranteedFeatured5 || Math.random() < 0.75;
      if (winFeatured) {
        itemId = pickRandom(banner.featured5StarIds);
        isFeatured = true;
        nextPity.guaranteedFeatured5 = false;
      } else {
        const offPool = FIVE_STAR_WEAPONS.filter(
          (w) => !banner.featured5StarIds.includes(w.id)
        );
        itemId = pickRandom(offPool.length > 0 ? offPool : FIVE_STAR_WEAPONS).id;
        isFeatured = false;
        nextPity.guaranteedFeatured5 = true;
      }
      itemName = WEAPONS[itemId].name;
    } else {
      // Standard banner: 55% 5* character, 45% 5* weapon
      if (Math.random() < 0.55) {
        itemType = 'character';
        itemId = pickRandom(FIVE_STAR_CHARACTERS).id;
        itemName = CHARACTERS[itemId].name;
      } else {
        itemType = 'weapon';
        itemId = pickRandom(FIVE_STAR_WEAPONS).id;
        itemName = WEAPONS[itemId].name;
      }
    }
  } else if (rarity === 4) {
    if (banner.kind === 'character_event') {
      const winFeatured = nextPity.guaranteedFeatured4 || Math.random() < 0.5;
      if (winFeatured) {
        itemType = 'character';
        itemId = pickRandom(banner.featured4StarIds);
        itemName = CHARACTERS[itemId].name;
        isFeatured = true;
        nextPity.guaranteedFeatured4 = false;
      } else {
        nextPity.guaranteedFeatured4 = true;
        if (Math.random() < 0.6) {
          itemType = 'character';
          itemId = pickRandom(FOUR_STAR_CHARACTERS).id;
          itemName = CHARACTERS[itemId].name;
        } else {
          itemType = 'weapon';
          itemId = pickRandom(FOUR_STAR_WEAPONS).id;
          itemName = WEAPONS[itemId].name;
        }
      }
    } else if (banner.kind === 'weapon_event') {
      const winFeatured = nextPity.guaranteedFeatured4 || Math.random() < 0.75;
      if (winFeatured) {
        itemType = 'weapon';
        itemId = pickRandom(banner.featured4StarIds);
        itemName = WEAPONS[itemId].name;
        isFeatured = true;
        nextPity.guaranteedFeatured4 = false;
      } else {
        nextPity.guaranteedFeatured4 = true;
        if (Math.random() < 0.65) {
          itemType = 'weapon';
          itemId = pickRandom(FOUR_STAR_WEAPONS).id;
          itemName = WEAPONS[itemId].name;
        } else {
          itemType = 'character';
          itemId = pickRandom(FOUR_STAR_CHARACTERS).id;
          itemName = CHARACTERS[itemId].name;
        }
      }
    } else {
      if (Math.random() < 0.55) {
        itemType = 'character';
        itemId = pickRandom(FOUR_STAR_CHARACTERS).id;
        itemName = CHARACTERS[itemId].name;
      } else {
        itemType = 'weapon';
        itemId = pickRandom(FOUR_STAR_WEAPONS).id;
        itemName = WEAPONS[itemId].name;
      }
    }
  } else {
    // 3* Weapon
    itemType = 'weapon';
    itemId = pickRandom(THREE_STAR_WEAPONS).id;
    itemName = WEAPONS[itemId].name;
  }

  const isNew =
    itemType === 'character'
      ? !ownedCharIds.has(itemId)
      : !ownedWeaponTemplateIds.has(itemId);

  const stardustGained =
    rarity === 5 ? (isNew ? 10 : 25) : rarity === 4 ? (isNew ? 2 : 5) : 1;

  return {
    record: {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
      bannerId: banner.id,
      bannerName: banner.name,
      itemType,
      itemId,
      itemName,
      rarity,
      isFeatured,
      isNew,
      stardustGained,
    },
    nextPity,
  };
}
