import { computeAggregatedAnhHon } from '../data/anhHon';
import type { AggregatedAnhHonBonuses } from '../data/anhHon';
import { CHARACTERS } from '../data/characters';
import { CHARACTER_BREAKTHROUGHS } from '../data/ranks';
import { PILLAR_SYNERGIES, ROLES } from '../data/roles';
import { WEAPONS } from '../data/weapons';
import type {
  OwnedCharacter,
  OwnedWeapon,
  SkillLevels,
  TacticalPillar,
} from '../types/game';

export interface ComputedHeroStats {
  maxHp: number;
  atk: number;
  def: number;
  critRate: number;
  critDmg: number;
  elemMastery: number;
  speed: number;
  powerScore: number;
  weaponAtk: number;
  anhHonBonuses: AggregatedAnhHonBonuses;
  effectiveSkills: SkillLevels;
}

export const MAX_BASE_SKILL_LEVEL = 10;

export interface SkillUpgradeCost {
  gold: number;
  scrolls: number;
  essence: number;
  codex: number;
  requiredBreakthrough: number;
}

export function getSkillUpgradeCost(currentBaseLv: number): SkillUpgradeCost {
  const lv = Math.max(1, currentBaseLv);
  if (lv <= 3) {
    return {
      gold: 400 * lv,
      scrolls: 2 * lv,
      essence: 0,
      codex: 0,
      requiredBreakthrough: 0, // Thường+
    };
  }
  if (lv <= 6) {
    return {
      gold: 1600 * (lv - 2),
      scrolls: 3,
      essence: 2 * (lv - 3),
      codex: 0,
      requiredBreakthrough: 1, // Hiếm+
    };
  }
  if (lv <= 8) {
    return {
      gold: 6500 * (lv - 5),
      scrolls: 0,
      essence: 4 + (lv - 7) * 2,
      codex: lv - 6,
      requiredBreakthrough: 3, // Quân Chủ+
    };
  }
  // Lv.9 -> Lv.10
  return {
    gold: 24000,
    scrolls: 0,
    essence: 6,
    codex: 4,
    requiredBreakthrough: 5, // Đế Quân+
  };
}

export function getEffectiveSkillLevels(owned: OwnedCharacter): SkillLevels {
  const base = owned.skillLevels ?? { normal: 1, skill: 1, burst: 1 };
  const bonuses = computeAggregatedAnhHon(owned.templateId, owned.anhHonLevel ?? 0);
  return {
    normal: base.normal + bonuses.normalLvBonus,
    skill: base.skill + bonuses.skillLvBonus,
    burst: base.burst + bonuses.burstLvBonus,
  };
}

export function getSkillMultiplierScale(effectiveLv: number): number {
  return 1 + Math.max(0, effectiveLv - 1) * 0.12;
}

export function getWeaponAtkAtLevel(weaponId: string, level: number, refinement: number): number {
  const tpl = WEAPONS[weaponId];
  if (!tpl) return 0;
  const rarityGrowth = tpl.rarity === 5 ? 9.5 : tpl.rarity === 4 ? 6.2 : 3.8;
  const refineMult = 1 + (refinement - 1) * 0.12;
  return Math.round((tpl.baseAtk + (level - 1) * rarityGrowth) * refineMult);
}

export function getWeaponEnhanceGoldCost(level: number, rarity: 3 | 4 | 5): number {
  const mult = rarity === 5 ? 1.5 : rarity === 4 ? 1.2 : 1.0;
  return Math.round((120 + level * 85) * mult);
}

export function getLevelUpGoldCost(level: number): number {
  if (level <= 250) {
    return Math.round(90 + level * 28 + Math.pow(level, 1.38) * 2.2);
  }
  // Level 251..500 (Huyền Thoại -> Đế)
  return Math.round(4500 + (level - 250) * 165);
}

export function getDivineAscendCost(currentDivineTier: number): {
  gold: number;
  divineEssence: number;
} {
  return {
    gold: Math.round(250000 * Math.pow(1.38, currentDivineTier - 1)),
    divineEssence: 18 + (currentDivineTier - 1) * 12,
  };
}

export function computeHeroStats(
  owned: OwnedCharacter,
  weaponsMap: Record<string, OwnedWeapon>,
  partySynergies: TacticalPillar[] = []
): ComputedHeroStats {
  const tpl = CHARACTERS[owned.templateId];
  const role = ROLES[tpl.role];
  const bt = CHARACTER_BREAKTHROUGHS[owned.breakthrough] ?? CHARACTER_BREAKTHROUGHS[0];
  const anhHonLv = owned.anhHonLevel ?? owned.constellation ?? 0;
  const anhHonBonuses = computeAggregatedAnhHon(owned.templateId, anhHonLv);
  const effectiveSkills = getEffectiveSkillLevels(owned);

  // Level scaling: smooth from 1 -> 250 -> 500, and huge divine boost at Thần Minh!
  const effectiveLevel = bt.isDivine ? 500 : owned.level;
  const levelFactor = 1 + (effectiveLevel - 1) * 0.055;
  const divineMult = bt.isDivine ? 1 + (owned.divineTier - 1) * 0.32 : 1;

  const totalScale = levelFactor * bt.statMultiplier * divineMult;

  let weaponAtk = 0;
  let wHpPct = 0;
  let wAtkPct = 0;
  let wDefPct = 0;
  let wCritRate = 0;
  let wCritDmg = 0;
  let wElemMastery = 0;

  if (owned.weaponInstanceId && weaponsMap[owned.weaponInstanceId]) {
    const ownedW = weaponsMap[owned.weaponInstanceId];
    const wTpl = WEAPONS[ownedW.templateId];
    if (wTpl) {
      weaponAtk = getWeaponAtkAtLevel(ownedW.templateId, ownedW.level, ownedW.refinement);
      const subVal = wTpl.subStatValue * (1 + (ownedW.refinement - 1) * 0.15);
      if (wTpl.subStatType === 'hp_pct') wHpPct += subVal;
      if (wTpl.subStatType === 'atk_pct') wAtkPct += subVal;
      if (wTpl.subStatType === 'def_pct') wDefPct += subVal;
      if (wTpl.subStatType === 'crit_rate') wCritRate += subVal;
      if (wTpl.subStatType === 'crit_dmg') wCritDmg += subVal;
      if (wTpl.subStatType === 'elem_mastery') wElemMastery += subVal;
    }
  }

  const synHp = partySynergies.includes('vanguard') ? 0.15 : 0;
  const synDef = partySynergies.includes('vanguard') ? 0.15 : 0;
  const synAtk = partySynergies.includes('dps') ? 0.15 : 0;
  const synCrit = partySynergies.includes('dps') ? 0.08 : 0;
  const synEm = partySynergies.includes('arcane') ? 0.25 : 0;

  const maxHp = Math.round(
    tpl.baseHp * totalScale * (1 + role.bonusHpPct + wHpPct + synHp + anhHonBonuses.hpPct)
  );
  const atk = Math.round(
    (tpl.baseAtk * totalScale + weaponAtk * bt.statMultiplier * 0.9) *
      (1 + role.bonusAtkPct + wAtkPct + synAtk + anhHonBonuses.atkPct)
  );
  const def = Math.round(
    tpl.baseDef * totalScale * (1 + role.bonusDefPct + wDefPct + synDef + anhHonBonuses.defPct)
  );
  const critRate = Math.min(
    0.95,
    tpl.baseCritRate + role.bonusCritRate + wCritRate + synCrit + anhHonBonuses.critRate
  );
  const critDmg = tpl.baseCritDmg + wCritDmg + anhHonBonuses.critDmg;
  const elemMastery = Math.round((wElemMastery + synEm) * 100) + anhHonBonuses.elemMastery;
  const speed = tpl.baseSpeed;

  const skillBonusPower =
    (effectiveSkills.normal + effectiveSkills.skill + effectiveSkills.burst - 3) * 85;
  const powerScore = Math.round(
    atk * 3.2 +
      maxHp * 0.35 +
      def * 1.8 +
      critRate * 900 +
      critDmg * 400 +
      elemMastery * 8 +
      skillBonusPower * bt.statMultiplier
  );

  return {
    maxHp,
    atk,
    def,
    critRate,
    critDmg,
    elemMastery,
    speed,
    powerScore,
    weaponAtk,
    anhHonBonuses,
    effectiveSkills,
  };
}

export function getActivePartySynergies(partyIds: string[]): TacticalPillar[] {
  const counts: Record<TacticalPillar, number> = {
    vanguard: 0,
    dps: 0,
    arcane: 0,
    support: 0,
  };

  for (const id of partyIds) {
    const c = CHARACTERS[id];
    if (!c) continue;
    const role = ROLES[c.role];
    counts[role.pillar] += 1;
  }

  const active: TacticalPillar[] = [];
  (Object.keys(counts) as TacticalPillar[]).forEach((pillar) => {
    if (counts[pillar] >= 2) {
      active.push(pillar);
    }
  });

  const distinctPillars = Object.values(counts).filter((n) => n > 0).length;
  if (distinctPillars >= 3 && active.length === 0) {
    active.push('vanguard', 'dps');
  }

  return active;
}

export function getSynergyDescriptions(partyIds: string[]) {
  return getActivePartySynergies(partyIds).map((p) => PILLAR_SYNERGIES[p]);
}
