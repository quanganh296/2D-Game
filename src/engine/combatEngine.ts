import { CHARACTERS } from '../data/characters';
import { ELEMENTS, resolveElementalReaction } from '../data/elements';
import { MONSTER_RANKS } from '../data/ranks';
import { ROLES, WEAPON_TYPES } from '../data/roles';
import { WEAPONS } from '../data/weapons';
import type {
  CharacterTemplate,
  DungeonStage,
  ElementId,
  MonsterSpec,
  OwnedCharacter,
  OwnedWeapon,
  WeaponTemplate,
} from '../types/game';
import { audio } from './audio';
import {
  drawElementIcon,
  drawPixelBiomeBackground,
  drawPixelHero,
  drawPixelMonster,
} from './pixelArt';
import { computeHeroStats, getActivePartySynergies, getSkillMultiplierScale } from './stats';
import type { ComputedHeroStats } from './stats';

export interface CombatMemberState {
  templateId: string;
  template: CharacterTemplate;
  owned: OwnedCharacter;
  weapon: WeaponTemplate | null;
  stats: ComputedHeroStats;
  hp: number;
  maxHp: number;
  energy: number; // 0..100
  skillCd: number;
  burstCd: number;
}

export interface CombatEnemy {
  uid: string;
  spec: MonsterSpec;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  facing: 1 | -1;
  attackTimer: number;
  specialTimer: number;
  telegraphTimer: number;
  telegraphX: number;
  telegraphY: number;
  telegraphRadius: number;
  appliedElement: ElementId | null;
  elementTimer: number;
  freezeTimer: number;
  curseTimer: number;
  hurtFlash: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  glow: string;
  fromPlayer: boolean;
  damage: number;
  isCrit: boolean;
  element: ElementId | null;
  pierce: number;
  hitIds: Set<string>;
  life: number;
  kind: 'arrow' | 'bullet' | 'orb' | 'slash' | 'enemy_bolt';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

interface VfxRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  fill?: boolean;
  kind: 'ring' | 'meteor' | 'beam' | 'slash_arc';
  angle?: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface EnergyOrb {
  x: number;
  y: number;
  color: string;
  amount: number;
}

export interface CombatHudSnapshot {
  members: Array<{
    templateId: string;
    name: string;
    element: ElementId;
    hp: number;
    maxHp: number;
    energy: number;
    skillCd: number;
    skillMaxCd: number;
    burstCd: number;
    alive: boolean;
  }>;
  activeIndex: number;
  shieldHp: number;
  waveIndex: number;
  totalWaves: number;
  enemiesRemaining: number;
  boss: {
    name: string;
    rankIndex: number;
    element: ElementId;
    hp: number;
    maxHp: number;
    appliedElement: ElementId | null;
  } | null;
  reactionsTriggered: number;
  monstersKilled: number;
  bossKills: number;
  elapsedSeconds: number;
  status: 'fighting' | 'victory' | 'defeat';
}

export interface CombatResult {
  victory: boolean;
  monstersKilled: number;
  bossKills: number;
  reactionsTriggered: number;
  elapsedSeconds: number;
}

export const ARENA_WIDTH = 880;
export const ARENA_HEIGHT = 460;
const ARENA_TOP = 138;
const ARENA_BOTTOM = 432;
const ARENA_LEFT = 34;
const ARENA_RIGHT = ARENA_WIDTH - 34;

export class PixelCombatEngine {
  public stage: DungeonStage;
  public members: CombatMemberState[] = [];
  public activeIndex = 0;

  public playerX = 180;
  public playerY = 295;
  public facing: 1 | -1 = 1;
  public shieldHp = 0;
  public atkBuffTimer = 0;
  public atkBuffMult = 1.0;

  public dashCd = 0;
  public dashTimer = 0;
  public dashDx = 0;
  public dashDy = 0;
  public invulnTimer = 0;
  public playerHurtFlash = 0;

  public attackCd = 0;
  public attackAnim = 0;
  public comboCount = 0;

  public waveIndex = 0;
  public enemies: CombatEnemy[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private rings: VfxRing[] = [];
  private texts: FloatingText[] = [];
  private orbs: EnergyOrb[] = [];

  public keys = new Set<string>();
  public autoBattle = false;
  public speedMult = 1;
  public paused = false;

  public animTime = 0;
  public elapsedSeconds = 0;
  public screenShake = 0;
  public burstFlashTimer = 0;
  public burstFlashColor = '#fde047';
  public burstTitle = '';

  public status: 'fighting' | 'victory' | 'defeat' = 'fighting';
  public monstersKilled = 0;
  public bossKills = 0;
  public reactionsTriggered = 0;

  private autoSwitchCd = 0;
  private supportBonus = false;
  private arcaneBonus = false;
  private onFinish?: (res: CombatResult) => void;
  private finishedEmitted = false;

  constructor(
    stage: DungeonStage,
    partyIds: string[],
    charactersMap: Record<string, OwnedCharacter>,
    weaponsMap: Record<string, OwnedWeapon>,
    onFinish?: (res: CombatResult) => void
  ) {
    this.stage = stage;
    this.onFinish = onFinish;

    const validParty = partyIds.filter((id) => charactersMap[id] && CHARACTERS[id]);
    const synergies = getActivePartySynergies(validParty);
    this.supportBonus = synergies.includes('support') || validParty.some((id) => CHARACTERS[id]?.role === 'support');
    this.arcaneBonus = synergies.includes('arcane');

    this.members = validParty.map((id) => {
      const owned = charactersMap[id];
      const tpl = CHARACTERS[id];
      const ownedW = owned.weaponInstanceId ? weaponsMap[owned.weaponInstanceId] : null;
      const wTpl = ownedW ? WEAPONS[ownedW.templateId] ?? null : null;
      const stats = computeHeroStats(owned, weaponsMap, synergies);
      return {
        templateId: id,
        template: tpl,
        owned,
        weapon: wTpl,
        stats,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        energy: Math.min(100, 40 + stats.anhHonBonuses.startingEnergy), // +Ảnh Hồn Nộ đầu trận!
        skillCd: 0,
        burstCd: 0,
      };
    });

    // Tank passive: starting shield!
    if (this.members.some((m) => m.template.role === 'tank')) {
      this.shieldHp = Math.round(this.members[0].maxHp * 0.35);
    }

    this.spawnWave(0);
  }

  private get active(): CombatMemberState {
    return this.members[this.activeIndex] ?? this.members[0];
  }

  private spawnWave(index: number) {
    this.waveIndex = index;
    const waveSpecs = this.stage.waves[index] ?? [];
    this.enemies = waveSpecs.map((spec, idx) => {
      const rank = MONSTER_RANKS[Math.min(Math.max(spec.rankIndex, 0), MONSTER_RANKS.length - 1)];
      const levelScale = 1 + (spec.level - 1) * 0.052;
      const bossMult = spec.isBoss ? 1.85 : 1.0;
      const maxHp = Math.round(420 * levelScale * rank.hpMult * bossMult);
      const atk = Math.round(42 * levelScale * rank.atkMult * (spec.isBoss ? 1.25 : 1.0));
      const def = Math.round(18 * levelScale * Math.sqrt(rank.hpMult));
      const spreadY = waveSpecs.length === 1 ? 285 : 190 + (idx * 170) / Math.max(1, waveSpecs.length - 1);
      return {
        uid: `${index}_${idx}_${spec.id}`,
        spec,
        x: ARENA_WIDTH - 130 - (idx % 2) * 58,
        y: Math.min(ARENA_BOTTOM - 20, Math.max(ARENA_TOP + 20, spreadY)),
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        atk,
        def,
        speed: spec.isBoss ? 68 : 82,
        facing: -1,
        attackTimer: 1.0 + idx * 0.4,
        specialTimer: 3.5 + idx * 0.6,
        telegraphTimer: 0,
        telegraphX: 0,
        telegraphY: 0,
        telegraphRadius: 75,
        appliedElement: null,
        elementTimer: 0,
        freezeTimer: 0,
        curseTimer: 0,
        hurtFlash: 0,
      };
    });

    this.addFloatingText(
      ARENA_WIDTH / 2,
      115,
      index === this.stage.waves.length - 1 ? '⚠ BOSS XUẤT HIỆN!' : `ĐỢT ${index + 1} / ${this.stage.waves.length}`,
      '#fde047',
      20
    );
  }

  public switchCharacter(index: number) {
    if (this.status !== 'fighting') return;
    if (index < 0 || index >= this.members.length) return;
    if (index === this.activeIndex) return;
    if (this.members[index].hp <= 0) return;

    this.activeIndex = index;
    const el = ELEMENTS[this.active.template.element];
    this.rings.push({
      x: this.playerX,
      y: this.playerY - 24,
      radius: 8,
      maxRadius: 54,
      color: el.color,
      life: 0.35,
      maxLife: 0.35,
      kind: 'ring',
    });
    this.addFloatingText(this.playerX, this.playerY - 64, `${this.active.template.name}!`, el.color, 14);
    audio.playClick();
  }

  public triggerDash() {
    if (this.status !== 'fighting' || this.dashCd > 0) return;
    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
    if (dx === 0 && dy === 0) dx = this.facing;
    const len = Math.hypot(dx, dy) || 1;
    this.dashDx = dx / len;
    this.dashDy = dy / len;
    this.dashTimer = 0.18;
    this.invulnTimer = 0.34;
    this.dashCd = 1.1;
    this.spawnParticles(this.playerX, this.playerY - 18, ELEMENTS[this.active.template.element].color, 10);
    audio.playSlash();
  }

  private findNearestEnemy(): CombatEnemy | null {
    let best: CombatEnemy | null = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - this.playerX, e.y - this.playerY);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  public triggerNormalAttack() {
    if (this.status !== 'fighting' || this.attackCd > 0) return;
    const m = this.active;
    const role = ROLES[m.template.role];
    const wInfo = WEAPON_TYPES[m.weapon?.weaponType ?? m.template.weaponType];
    const el = ELEMENTS[m.template.element];

    this.attackCd = 1 / role.attackSpeed;
    this.attackAnim = 1;
    this.comboCount = (this.comboCount + 1) % 3;

    const target = this.findNearestEnemy();
    let angle = this.facing === 1 ? 0 : Math.PI;
    if (target) {
      angle = Math.atan2(target.y - this.playerY, target.x - this.playerX);
      this.facing = target.x >= this.playerX ? 1 : -1;
    }

    const isCrit = Math.random() < m.stats.critRate;
    const normalScale = getSkillMultiplierScale(m.stats.effectiveSkills.normal);
    const baseMult = (this.comboCount === 2 ? 1.32 : 1.0) * normalScale;
    const dmg = Math.round(
      m.stats.atk * baseMult * this.atkBuffMult * (isCrit ? m.stats.critDmg : 1)
    );

    // Mages, Warlocks, Witches, Healers, Supports apply element on every hit; physicals on 3rd combo hit!
    const applyEl: ElementId | null =
      ['mage', 'warlock', 'witch', 'healer', 'support'].includes(m.template.role) ||
      this.comboCount === 2
        ? m.template.element
        : null;

    const style = wInfo.attackStyle;
    if (
      style === 'melee_slash' ||
      style === 'melee_heavy' ||
      style === 'melee_thrust' ||
      style === 'shield_bash'
    ) {
      audio.playSlash();
      const range = role.attackRange + (style === 'melee_heavy' ? 28 : style === 'melee_thrust' ? 32 : 16);
      this.rings.push({
        x: this.playerX + Math.cos(angle) * 28,
        y: this.playerY - 22 + Math.sin(angle) * 20,
        radius: 14,
        maxRadius: range * 0.65,
        color: applyEl ? el.color : '#f8fafc',
        life: 0.18,
        maxLife: 0.18,
        kind: 'slash_arc',
        angle,
      });

      let hitAny = false;
      for (const enemy of this.enemies) {
        if (enemy.hp <= 0) continue;
        const dist = Math.hypot(enemy.x - this.playerX, enemy.y - this.playerY);
        if (dist <= range + 28) {
          this.damageEnemy(enemy, dmg, isCrit, applyEl, m);
          hitAny = true;
          if (m.template.role === 'fighter') {
            m.hp = Math.min(m.maxHp, m.hp + Math.round(dmg * 0.03));
          }
        }
      }
      if (hitAny) {
        m.energy = Math.min(100, m.energy + (this.supportBonus ? 11 : 8));
      }
    } else {
      // Ranged / Magic projectiles
      const isBullet = style === 'ranged_bullet';
      const isArrow = style === 'ranged_arrow';
      if (isBullet || isArrow) audio.playShoot();
      else audio.playMagic();

      const speed = isBullet ? 540 : isArrow ? 470 : 360;
      this.projectiles.push({
        x: this.playerX + Math.cos(angle) * 20,
        y: this.playerY - 24 + Math.sin(angle) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: isBullet ? 6 : isArrow ? 7 : 10,
        color: el.color,
        glow: el.glowColor,
        fromPlayer: true,
        damage: dmg,
        isCrit,
        element: applyEl,
        pierce: isArrow ? 2 : 1,
        hitIds: new Set(),
        life: 1.1,
        kind: isBullet ? 'bullet' : isArrow ? 'arrow' : 'orb',
      });
    }
  }

  public triggerSkill() {
    if (this.status !== 'fighting') return;
    const m = this.active;
    if (m.skillCd > 0) return;
    const cdMult = Math.max(0.55, 1 - m.stats.anhHonBonuses.skillCdReducePct);
    m.skillCd = Number((m.template.skill.cooldown * cdMult).toFixed(2));
    this.attackAnim = 1;
    audio.playSkill();
    this.executeSkillEffect(m, false);
  }

  public triggerBurst() {
    if (this.status !== 'fighting') return;
    const m = this.active;
    if (m.energy < 100 || m.burstCd > 0) return;
    m.energy = m.stats.anhHonBonuses.burstDoubleHit ? 30 : 0; // Ảnh Hồn 6 hoàn trả 30% Nộ!
    m.burstCd = m.template.burst.cooldown;
    this.attackAnim = 1;
    this.invulnTimer = Math.max(this.invulnTimer, 0.75);
    this.screenShake = 12;
    this.burstFlashTimer = 0.65;
    this.burstFlashColor = ELEMENTS[m.template.element].color;
    this.burstTitle = `${m.template.name.toUpperCase()} · ${m.template.burst.name.toUpperCase()}!`;
    audio.playBurst();
    this.executeSkillEffect(m, true);

    // Ảnh Hồn 6: Dư Chấn Nộ thứ 2 (+45% uy lực diện rộng)!
    if (m.stats.anhHonBonuses.burstDoubleHit) {
      const target = this.findNearestEnemy();
      const ex = target ? target.x : this.playerX + this.facing * 120;
      const ey = target ? target.y : this.playerY;
      const burstScale = getSkillMultiplierScale(m.stats.effectiveSkills.burst);
      const echoDmg = Math.round(
        m.stats.atk * m.template.burst.multiplier * burstScale * 0.45 * this.atkBuffMult * m.stats.critDmg
      );
      this.rings.push({
        x: ex,
        y: ey - 16,
        radius: 22,
        maxRadius: m.template.burst.radius + 35,
        color: '#fef08a',
        life: 0.65,
        maxLife: 0.65,
        fill: true,
        kind: 'ring',
      });
      this.addFloatingText(this.playerX, this.playerY - 82, '✦ ẢNH HỒN 6: DƯ CHẤN NỘ!', '#fef08a', 15);
      for (const enemy of this.enemies) {
        if (enemy.hp > 0 && Math.hypot(enemy.x - ex, enemy.y - ey) <= m.template.burst.radius + 55) {
          this.damageEnemy(enemy, echoDmg, true, m.template.element, m);
        }
      }
    }
  }

  private executeSkillEffect(m: CombatMemberState, isBurst: boolean) {
    const skill = isBurst ? m.template.burst : m.template.skill;
    const el = ELEMENTS[m.template.element];
    const target = this.findNearestEnemy();
    const cx = target ? target.x : this.playerX + this.facing * 110;
    const cy = target ? target.y : this.playerY;

    const skillLv = isBurst ? m.stats.effectiveSkills.burst : m.stats.effectiveSkills.skill;
    const skillLvScale = getSkillMultiplierScale(skillLv);
    const healShieldScale =
      (1 + (skillLv - 1) * 0.06) * (1 + m.stats.anhHonBonuses.healBoostPct);

    const isCrit = Math.random() < m.stats.critRate + (isBurst ? 0.15 : 0.05);
    const roleSkillMult = m.template.role === 'mage' ? 1.22 : 1.0;
    const dmg = Math.round(
      m.stats.atk *
        skill.multiplier *
        skillLvScale *
        roleSkillMult *
        this.atkBuffMult *
        (isCrit ? m.stats.critDmg : 1)
    );

    if (!isBurst) {
      this.addFloatingText(this.playerX, this.playerY - 68, skill.name, el.glowColor, 14);
    }

    // Role-specific Utility Effects
    if (skill.kind === 'heal_aura' || m.template.role === 'healer') {
      const healPct = isBurst ? 0.52 : 0.3;
      for (const ally of this.members) {
        if (ally.hp > 0) {
          const healAmt = Math.round(
            ally.maxHp * healPct * healShieldScale * (this.supportBonus ? 1.2 : 1)
          );
          ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        }
      }
      this.addFloatingText(this.playerX, this.playerY - 50, `+HỒI MÁU TOÀN ĐỘI!`, '#4ade80', 16);
      audio.playHeal();
    } else if (m.template.role === 'fighter') {
      const selfHeal = Math.round(m.maxHp * (isBurst ? 0.2 : 0.12) * healShieldScale);
      m.hp = Math.min(m.maxHp, m.hp + selfHeal);
      this.addFloatingText(this.playerX, this.playerY - 46, `+${selfHeal} HP`, '#4ade80', 13);
    }

    if (skill.kind === 'shield_dome' || m.template.role === 'tank') {
      const shieldAdd = Math.round(m.maxHp * (isBurst ? 0.55 : 0.35) * healShieldScale);
      this.shieldHp = Math.min(m.maxHp * 1.4, this.shieldHp + shieldAdd);
      this.addFloatingText(this.playerX, this.playerY - 52, `+KHIÊN ${shieldAdd}`, '#facc15', 14);
    }

    if (skill.kind === 'buff_field' || m.template.role === 'support') {
      this.atkBuffMult = (isBurst ? 1.38 : 1.24) + (skillLv - 1) * 0.02;
      this.atkBuffTimer = 9;
      for (const ally of this.members) {
        ally.energy = Math.min(100, ally.energy + (isBurst ? 35 : 20));
      }
      this.addFloatingText(this.playerX, this.playerY - 54, `+TĂNG CÔNG & NẠP NỘ!`, '#fde047', 14);
    }

    // Visual & Damage delivery
    if (skill.kind === 'projectile_barrage') {
      const count = isBurst ? 9 : 5;
      const baseAngle = Math.atan2(cy - this.playerY, cx - this.playerX);
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 0.14;
        this.projectiles.push({
          x: this.playerX,
          y: this.playerY - 22,
          vx: Math.cos(baseAngle + offset) * 440,
          vy: Math.sin(baseAngle + offset) * 440,
          radius: isBurst ? 12 : 9,
          color: el.color,
          glow: el.glowColor,
          fromPlayer: true,
          damage: Math.round(dmg * 0.45),
          isCrit,
          element: m.template.element,
          pierce: 3,
          hitIds: new Set(),
          life: 1.0,
          kind: 'orb',
        });
      }
    } else if (skill.kind === 'beam') {
      const angle = Math.atan2(cy - this.playerY, cx - this.playerX);
      this.rings.push({
        x: this.playerX,
        y: this.playerY - 24,
        radius: 10,
        maxRadius: skill.radius + 70,
        color: el.color,
        life: 0.42,
        maxLife: 0.42,
        kind: 'beam',
        angle,
      });
      for (const enemy of this.enemies) {
        if (enemy.hp <= 0) continue;
        const dx = enemy.x - this.playerX;
        const dy = enemy.y - this.playerY;
        const proj = dx * Math.cos(angle) + dy * Math.sin(angle);
        const perp = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle));
        if (proj > -20 && proj <= skill.radius + 95 && perp <= 62) {
          this.damageEnemy(enemy, dmg, isCrit, m.template.element, m);
        }
      }
    } else {
      const originX =
        skill.kind === 'meteor' || skill.kind === 'curse_zone' ? cx : this.playerX;
      const originY =
        skill.kind === 'meteor' || skill.kind === 'curse_zone' ? cy : this.playerY;

      this.rings.push({
        x: originX,
        y: originY - 12,
        radius: 16,
        maxRadius: skill.radius,
        color: el.color,
        life: isBurst ? 0.55 : 0.38,
        maxLife: isBurst ? 0.55 : 0.38,
        fill: true,
        kind: skill.kind === 'meteor' ? 'meteor' : 'ring',
      });
      this.spawnParticles(originX, originY - 16, el.color, isBurst ? 32 : 16);

      for (const enemy of this.enemies) {
        if (enemy.hp <= 0) continue;
        const dist = Math.hypot(enemy.x - originX, enemy.y - originY);
        if (dist <= skill.radius + 26) {
          if (skill.kind === 'curse_zone' || m.template.role === 'witch') {
            enemy.curseTimer = 7;
          }
          this.damageEnemy(enemy, dmg, isCrit, m.template.element, m);
        }
      }
    }

    // Spawn Elemental Energy Particles!
    if (!isBurst) {
      for (let i = 0; i < 3; i++) {
        this.orbs.push({
          x: cx + (Math.random() - 0.5) * 45,
          y: cy - 20 + (Math.random() - 0.5) * 35,
          color: el.color,
          amount: this.supportBonus ? 13 : 10,
        });
      }
    }
  }

  private damageEnemy(
    enemy: CombatEnemy,
    rawDmg: number,
    isCrit: boolean,
    incomingEl: ElementId | null,
    attacker: CombatMemberState
  ) {
    if (enemy.hp <= 0) return;

    const baseDef = enemy.curseTimer > 0 ? enemy.def * 0.72 : enemy.def;
    const effectiveDef = baseDef * Math.max(0.15, 1 - attacker.stats.anhHonBonuses.defIgnorePct);
    const mitigation = 100 / (100 + Math.max(0, effectiveDef * 0.22));
    let finalDmg = Math.max(1, Math.round(rawDmg * mitigation));

    // Check Elemental Reaction!
    if (incomingEl) {
      const reaction = resolveElementalReaction(enemy.appliedElement, incomingEl);
      if (reaction) {
        this.reactionsTriggered += 1;
        const emBonus =
          1 +
          attacker.stats.elemMastery / 220 +
          attacker.stats.anhHonBonuses.reactionDmgPct +
          (attacker.template.role === 'warlock' ? 0.3 : 0) +
          (this.arcaneBonus ? 0.25 : 0);
        finalDmg = Math.round(finalDmg * reaction.multiplier * emBonus);
        enemy.appliedElement = null;
        enemy.elementTimer = 0;

        this.addFloatingText(enemy.x, enemy.y - 68, `${reaction.name}!`, reaction.color, 15);
        this.rings.push({
          x: enemy.x,
          y: enemy.y - 20,
          radius: 12,
          maxRadius: reaction.effect === 'eclipse' ? 140 : 95,
          color: reaction.color,
          life: 0.35,
          maxLife: 0.35,
          kind: 'ring',
        });
        this.spawnParticles(enemy.x, enemy.y - 20, reaction.color, 18);
        this.screenShake = Math.max(this.screenShake, reaction.effect === 'eclipse' ? 9 : 4);
        audio.playReaction();

        if (reaction.effect === 'freeze') {
          enemy.freezeTimer = 1.9;
        } else if (reaction.effect === 'shield') {
          this.shieldHp = Math.min(
            attacker.maxHp,
            this.shieldHp + Math.round(attacker.maxHp * 0.16)
          );
        } else if (
          reaction.effect === 'eclipse' ||
          reaction.effect === 'swirl' ||
          reaction.effect === 'bloom' ||
          reaction.effect === 'shock'
        ) {
          // Splash damage to nearby enemies!
          const splashDmg = Math.round(finalDmg * 0.45);
          for (const other of this.enemies) {
            if (other.uid !== enemy.uid && other.hp > 0) {
              if (Math.hypot(other.x - enemy.x, other.y - enemy.y) <= 135) {
                other.hp = Math.max(0, other.hp - splashDmg);
                other.hurtFlash = 0.14;
                this.addFloatingText(other.x, other.y - 40, `${splashDmg}`, reaction.color, 13);
              }
            }
          }
        }
      } else {
        enemy.appliedElement = incomingEl;
        enemy.elementTimer = 7.5;
      }
    }

    enemy.hp = Math.max(0, enemy.hp - finalDmg);
    enemy.hurtFlash = 0.14;
    if (attacker.stats.anhHonBonuses.lifestealPct > 0 && attacker.hp > 0) {
      const steal = Math.max(1, Math.round(finalDmg * attacker.stats.anhHonBonuses.lifestealPct));
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + steal);
    }
    const textColor = isCrit
      ? '#fde047'
      : incomingEl
        ? ELEMENTS[incomingEl].color
        : '#f8fafc';
    this.addFloatingText(
      enemy.x + (Math.random() - 0.5) * 26,
      enemy.y - 38,
      isCrit ? `${finalDmg}!` : `${finalDmg}`,
      textColor,
      isCrit ? 18 : 14
    );
    this.spawnParticles(enemy.x, enemy.y - 18, textColor, isCrit ? 9 : 5);
    audio.playHit();

    if (enemy.hp <= 0) {
      this.handleEnemyKilled(enemy);
    }
  }

  private handleEnemyKilled(enemy: CombatEnemy) {
    this.monstersKilled += 1;
    if (enemy.spec.isBoss) {
      this.bossKills += 1;
    }
    this.spawnParticles(enemy.x, enemy.y - 20, ELEMENTS[enemy.spec.element].color, 22);
    this.orbs.push({
      x: enemy.x,
      y: enemy.y - 16,
      color: '#fde047',
      amount: 16,
    });
  }

  private damagePlayer(rawDmg: number, element: ElementId) {
    if (this.invulnTimer > 0 || this.status !== 'fighting') return;
    const m = this.active;
    const mit = 100 / (100 + m.stats.def * 0.35);
    let dmg = Math.max(1, Math.round(rawDmg * mit));

    if (this.shieldHp > 0) {
      const absorbed = Math.min(this.shieldHp, dmg);
      this.shieldHp -= absorbed;
      dmg -= absorbed;
      if (dmg <= 0) {
        this.addFloatingText(this.playerX, this.playerY - 46, 'KHIÊN ĐỠ!', '#facc15', 13);
        return;
      }
    }

    m.hp = Math.max(0, m.hp - dmg);
    this.playerHurtFlash = 0.16;
    this.invulnTimer = 0.25;
    this.screenShake = Math.max(this.screenShake, 4);
    this.addFloatingText(this.playerX, this.playerY - 48, `-${dmg}`, '#fb7185', 15);
    this.spawnParticles(this.playerX, this.playerY - 18, ELEMENTS[element].color, 8);
    audio.playHit();

    if (m.hp <= 0) {
      const nextAlive = this.members.findIndex((ally) => ally.hp > 0);
      if (nextAlive === -1) {
        this.status = 'defeat';
        audio.playDefeat();
        this.emitFinish(false);
      } else {
        this.activeIndex = nextAlive;
        this.invulnTimer = 0.8;
        this.addFloatingText(
          this.playerX,
          this.playerY - 66,
          `${this.active.template.name} RA TRẬN!`,
          '#fde047',
          15
        );
      }
    }
  }

  private emitFinish(victory: boolean) {
    if (this.finishedEmitted) return;
    this.finishedEmitted = true;
    this.onFinish?.({
      victory,
      monstersKilled: this.monstersKilled,
      bossKills: this.bossKills,
      reactionsTriggered: this.reactionsTriggered,
      elapsedSeconds: this.elapsedSeconds,
    });
  }

  private spawnParticles(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        size: 3 + Math.floor(Math.random() * 4),
        color,
        life: 0.3 + Math.random() * 0.28,
        maxLife: 0.58,
        gravity: 160,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, size: number) {
    this.texts.push({
      x,
      y,
      vy: -42,
      text,
      color,
      size,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  public update(rawDt: number) {
    if (this.paused || this.status !== 'fighting') {
      this.animTime += Math.min(rawDt, 0.05);
      return;
    }

    const dt = Math.min(rawDt, 0.05) * this.speedMult;
    this.animTime += dt;
    this.elapsedSeconds += dt;

    // Cooldowns
    for (const m of this.members) {
      if (m.skillCd > 0) m.skillCd = Math.max(0, m.skillCd - dt);
      if (m.burstCd > 0) m.burstCd = Math.max(0, m.burstCd - dt);
    }
    if (this.attackCd > 0) this.attackCd = Math.max(0, this.attackCd - dt);
    if (this.attackAnim > 0) this.attackAnim = Math.max(0, this.attackAnim - dt * 4.5);
    if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.playerHurtFlash > 0) this.playerHurtFlash = Math.max(0, this.playerHurtFlash - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 28);
    if (this.burstFlashTimer > 0) this.burstFlashTimer = Math.max(0, this.burstFlashTimer - dt);
    if (this.autoSwitchCd > 0) this.autoSwitchCd = Math.max(0, this.autoSwitchCd - dt);
    if (this.atkBuffTimer > 0) {
      this.atkBuffTimer -= dt;
      if (this.atkBuffTimer <= 0) this.atkBuffMult = 1.0;
    }

    // Player Movement (Manual or Auto-Battle AI)
    const active = this.active;
    const role = ROLES[active.template.role];
    let moveX = 0;
    let moveY = 0;

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.playerX += this.dashDx * 460 * dt;
      this.playerY += this.dashDy * 460 * dt;
    } else {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveY -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveY += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

      if (this.autoBattle && moveX === 0 && moveY === 0) {
        this.runAutoBattleAI(dt);
      } else if (moveX !== 0 || moveY !== 0) {
        const len = Math.hypot(moveX, moveY) || 1;
        this.playerX += (moveX / len) * active.stats.speed * dt;
        this.playerY += (moveY / len) * active.stats.speed * dt;
        if (moveX !== 0) this.facing = moveX > 0 ? 1 : -1;
      }

      if (this.keys.has('Space') || this.keys.has('KeyJ')) {
        this.triggerNormalAttack();
      }
    }

    this.playerX = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.playerX));
    this.playerY = Math.max(ARENA_TOP, Math.min(ARENA_BOTTOM, this.playerY));

    // Update Enemies
    let aliveCount = 0;
    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) continue;
      aliveCount += 1;
      if (enemy.hurtFlash > 0) enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt);
      if (enemy.elementTimer > 0) {
        enemy.elementTimer -= dt;
        if (enemy.elementTimer <= 0) enemy.appliedElement = null;
      }
      if (enemy.curseTimer > 0) enemy.curseTimer -= dt;
      if (enemy.freezeTimer > 0) {
        enemy.freezeTimer -= dt;
        continue;
      }

      // Boss Telegraphed AoE attack!
      if (enemy.telegraphTimer > 0) {
        enemy.telegraphTimer -= dt;
        if (enemy.telegraphTimer <= 0) {
          this.rings.push({
            x: enemy.telegraphX,
            y: enemy.telegraphY,
            radius: 12,
            maxRadius: enemy.telegraphRadius,
            color: ELEMENTS[enemy.spec.element].color,
            life: 0.35,
            maxLife: 0.35,
            fill: true,
            kind: 'ring',
          });
          this.spawnParticles(enemy.telegraphX, enemy.telegraphY, ELEMENTS[enemy.spec.element].color, 18);
          if (
            Math.hypot(this.playerX - enemy.telegraphX, this.playerY - enemy.telegraphY) <=
            enemy.telegraphRadius
          ) {
            this.damagePlayer(Math.round(enemy.atk * 1.65), enemy.spec.element);
          }
        }
        continue;
      }

      const dx = this.playerX - enemy.x;
      const dy = this.playerY - enemy.y;
      const dist = Math.hypot(dx, dy) || 1;
      enemy.facing = dx >= 0 ? 1 : -1;

      const desiredRange =
        enemy.spec.bodyType === 'mage' || enemy.spec.bodyType === 'seraph' ? 185 : 52;

      if (dist > desiredRange) {
        enemy.x += (dx / dist) * enemy.speed * dt;
        enemy.y += (dy / dist) * enemy.speed * dt;
      }

      enemy.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, enemy.x));
      enemy.y = Math.max(ARENA_TOP, Math.min(ARENA_BOTTOM, enemy.y));

      enemy.attackTimer -= dt;
      if (enemy.attackTimer <= 0) {
        if (enemy.spec.bodyType === 'mage' || enemy.spec.bodyType === 'seraph' || enemy.spec.bodyType === 'wyvern') {
          enemy.attackTimer = enemy.spec.isBoss ? 1.85 : 2.3;
          const el = ELEMENTS[enemy.spec.element];
          this.projectiles.push({
            x: enemy.x,
            y: enemy.y - 22,
            vx: (dx / dist) * 240,
            vy: (dy / dist) * 240,
            radius: 8,
            color: el.color,
            glow: el.glowColor,
            fromPlayer: false,
            damage: enemy.atk,
            isCrit: false,
            element: enemy.spec.element,
            pierce: 1,
            hitIds: new Set(),
            life: 2.2,
            kind: 'enemy_bolt',
          });
        } else if (dist <= desiredRange + 22) {
          enemy.attackTimer = enemy.spec.isBoss ? 1.35 : 1.7;
          this.damagePlayer(enemy.atk, enemy.spec.element);
        }
      }

      // Boss / High-Rank Telegraphed Special
      if (enemy.spec.isBoss || enemy.spec.rankIndex >= 5) {
        enemy.specialTimer -= dt;
        if (enemy.specialTimer <= 0) {
          enemy.specialTimer = enemy.spec.isBoss ? 4.4 : 6.0;
          enemy.telegraphTimer = 0.95;
          enemy.telegraphX = this.playerX;
          enemy.telegraphY = this.playerY;
          enemy.telegraphRadius = enemy.spec.isBoss ? 86 : 68;
          this.addFloatingText(enemy.x, enemy.y - 60, '⚠ NGUY HIỂM!', '#fb7185', 14);
        }
      }
    }

    // Check Wave / Victory
    if (aliveCount === 0 && this.status === 'fighting') {
      if (this.waveIndex + 1 < this.stage.waves.length) {
        this.spawnWave(this.waveIndex + 1);
      } else {
        this.status = 'victory';
        audio.playVictory();
        this.emitFinish(true);
      }
    }

    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < -30 || p.x > ARENA_WIDTH + 30 || p.y < 0 || p.y > ARENA_HEIGHT + 30) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.fromPlayer) {
        for (const enemy of this.enemies) {
          if (enemy.hp <= 0 || p.hitIds.has(enemy.uid)) continue;
          if (Math.hypot(enemy.x - p.x, enemy.y - 20 - p.y) <= p.radius + 24) {
            p.hitIds.add(enemy.uid);
            this.damageEnemy(enemy, p.damage, p.isCrit, p.element, active);
            active.energy = Math.min(100, active.energy + 6);
            p.pierce -= 1;
            if (p.pierce <= 0) {
              this.projectiles.splice(i, 1);
              break;
            }
          }
        }
      } else {
        if (Math.hypot(this.playerX - p.x, this.playerY - 20 - p.y) <= p.radius + 16) {
          this.damagePlayer(p.damage, p.element ?? 'dark');
          this.projectiles.splice(i, 1);
        }
      }
    }

    // Update Energy Orbs
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      const dx = this.playerX - orb.x;
      const dy = this.playerY - 22 - orb.y;
      const dist = Math.hypot(dx, dy) || 1;
      orb.x += (dx / dist) * 320 * dt;
      orb.y += (dy / dist) * 320 * dt;
      if (dist < 22) {
        for (let mIdx = 0; mIdx < this.members.length; mIdx++) {
          const mult = mIdx === this.activeIndex ? 1.0 : 0.6;
          this.members[mIdx].energy = Math.min(100, this.members[mIdx].energy + orb.amount * mult);
        }
        this.orbs.splice(i, 1);
      }
    }

    // Update VFX Rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].life -= dt;
      if (this.rings[i].life <= 0) this.rings.splice(i, 1);
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.gravity) pt.vy += pt.gravity * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // Update Floating Texts
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.y += t.vy * dt;
      t.life -= dt;
      if (t.life <= 0) this.texts.splice(i, 1);
    }

    // Keep unused variable warning away
    void role;
  }

  private runAutoBattleAI(dt: number) {
    const active = this.active;
    const role = ROLES[active.template.role];

    // Dodge red telegraphed danger circles automatically!
    for (const enemy of this.enemies) {
      if (enemy.hp > 0 && enemy.telegraphTimer > 0) {
        const distToZone = Math.hypot(this.playerX - enemy.telegraphX, this.playerY - enemy.telegraphY);
        if (distToZone < enemy.telegraphRadius + 16) {
          const outX = this.playerX - enemy.telegraphX || -1;
          const outY = this.playerY - enemy.telegraphY || 0;
          const len = Math.hypot(outX, outY) || 1;
          this.playerX += (outX / len) * active.stats.speed * 1.15 * dt;
          this.playerY += (outY / len) * active.stats.speed * 1.15 * dt;
          if (this.dashCd <= 0 && enemy.telegraphTimer < 0.45) {
            this.dashDx = outX / len;
            this.dashDy = outY / len;
            this.dashTimer = 0.16;
            this.invulnTimer = 0.32;
            this.dashCd = 1.2;
          }
          return;
        }
      }
    }

    // Smart Party Switching for Heals & Elemental Reactions!
    if (this.autoSwitchCd <= 0 && this.members.length > 1) {
      const lowHp = active.hp / active.maxHp < 0.62;
      if (lowHp) {
        const healerIdx = this.members.findIndex(
          (m, idx) => idx !== this.activeIndex && m.hp > 0 && m.template.role === 'healer' && (m.skillCd <= 0 || m.energy >= 100)
        );
        if (healerIdx !== -1) {
          this.switchCharacter(healerIdx);
          this.autoSwitchCd = 2.6;
          return;
        }
      }

      // Switch to an ally whose skill or burst is ready with a different element to trigger reactions!
      const readyAlly = this.members.findIndex(
        (m, idx) =>
          idx !== this.activeIndex &&
          m.hp > 0 &&
          (m.energy >= 100 || (active.skillCd > 1.2 && m.skillCd <= 0))
      );
      if (readyAlly !== -1) {
        this.switchCharacter(readyAlly);
        this.autoSwitchCd = 2.4;
        return;
      }
    }

    const target = this.findNearestEnemy();
    if (!target) return;

    const dx = target.x - this.playerX;
    const dy = target.y - this.playerY;
    const dist = Math.hypot(dx, dy) || 1;
    this.facing = dx >= 0 ? 1 : -1;

    const idealDist = Math.max(46, role.attackRange * 0.8);
    if (dist > idealDist) {
      this.playerX += (dx / dist) * active.stats.speed * dt;
      this.playerY += (dy / dist) * active.stats.speed * dt;
    } else if (role.attackRange > 150 && dist < 95) {
      // Ranged kite back slightly
      this.playerX -= (dx / dist) * active.stats.speed * 0.65 * dt;
      this.playerY -= (dy / dist) * active.stats.speed * 0.65 * dt;
    }

    if (active.energy >= 100 && active.burstCd <= 0 && dist <= 260) {
      this.triggerBurst();
    } else if (active.skillCd <= 0 && dist <= Math.max(role.attackRange + 65, 165)) {
      this.triggerSkill();
    } else if (dist <= role.attackRange + 30) {
      this.triggerNormalAttack();
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    ctx.imageSmoothingEnabled = false;
    ctx.save();

    if (this.screenShake > 0) {
      const sx = (Math.random() - 0.5) * this.screenShake;
      const sy = (Math.random() - 0.5) * this.screenShake;
      ctx.translate(Math.round(sx), Math.round(sy));
    }

    // 1. Pixel Biome Background
    drawPixelBiomeBackground(ctx, ARENA_WIDTH, ARENA_HEIGHT, this.stage.biome, this.animTime);

    // 2. Telegraphed Boss Danger Zones on Ground
    for (const enemy of this.enemies) {
      if (enemy.hp > 0 && enemy.telegraphTimer > 0) {
        const progress = 1 - enemy.telegraphTimer / 0.95;
        ctx.save();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(enemy.telegraphX, enemy.telegraphY, enemy.telegraphRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.beginPath();
        ctx.arc(
          enemy.telegraphX,
          enemy.telegraphY,
          enemy.telegraphRadius * progress,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. Y-sorted Entities (Hero + Monsters) for authentic 2.5D top-down pixel depth
    type RenderItem = { y: number; draw: () => void };
    const queue: RenderItem[] = [];

    const active = this.active;
    queue.push({
      y: this.playerY,
      draw: () => {
        drawPixelHero(ctx, active.template, {
          x: this.playerX,
          y: this.playerY,
          scale: 3,
          facing: this.facing,
          animTime: this.animTime,
          isMoving:
            this.keys.has('KeyW') ||
            this.keys.has('KeyA') ||
            this.keys.has('KeyS') ||
            this.keys.has('KeyD') ||
            this.autoBattle,
          attackProgress: this.attackAnim,
          breakthrough: active.owned.breakthrough,
          weapon: active.weapon,
          hurtFlash: this.playerHurtFlash > 0,
          shieldActive: this.shieldHp > 0,
        });
      },
    });

    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) continue;
      queue.push({
        y: enemy.y,
        draw: () => {
          drawPixelMonster(ctx, {
            x: enemy.x,
            y: enemy.y,
            bodyType: enemy.spec.bodyType,
            primaryColor: enemy.spec.primaryColor,
            accentColor: enemy.spec.accentColor,
            rankIndex: enemy.spec.rankIndex,
            element: enemy.spec.element,
            scale: enemy.spec.isBoss ? 3.4 : 2.7,
            facing: enemy.facing,
            animTime: this.animTime,
            hurtFlash: enemy.hurtFlash > 0,
            frozen: enemy.freezeTimer > 0,
          });

          // Enemy Rank + HP bar above head
          const rank = MONSTER_RANKS[enemy.spec.rankIndex] ?? MONSTER_RANKS[0];
          const barW = enemy.spec.isBoss ? 72 : 48;
          const barX = Math.round(enemy.x - barW / 2);
          const barY = Math.round(enemy.y - (enemy.spec.isBoss ? 76 : 58));

          ctx.fillStyle = 'rgba(9, 13, 28, 0.85)';
          ctx.fillRect(barX - 1, barY - 1, barW + 2, 8);
          ctx.fillStyle = enemy.spec.isBoss ? '#f43f5e' : '#ef4444';
          ctx.fillRect(barX, barY, Math.round(barW * (enemy.hp / enemy.maxHp)), 6);

          // Monster Rank tag
          ctx.font = '700 10px "Chakra Petch", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = rank.color;
          ctx.fillText(`[${rank.badge}]`, enemy.x, barY - 4);

          // Applied Elemental Aura Icon!
          if (enemy.appliedElement) {
            drawElementIcon(ctx, enemy.appliedElement, enemy.x + barW / 2 + 4, barY - 4, 14);
          }
        },
      });
    }

    queue.sort((a, b) => a.y - b.y);
    queue.forEach((item) => item.draw());

    // 4. VFX Rings, Meteors, Beams, Slash Arcs
    for (const r of this.rings) {
      const progress = 1 - r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress);
      if (r.kind === 'slash_arc' && r.angle !== undefined) {
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.maxRadius, r.angle - 0.9, r.angle + 0.9);
        ctx.stroke();
      } else if (r.kind === 'beam' && r.angle !== undefined) {
        ctx.translate(r.x, r.y);
        ctx.rotate(r.angle);
        ctx.fillStyle = r.color;
        ctx.fillRect(0, -16 * (1 - progress * 0.5), r.maxRadius, 32 * (1 - progress * 0.5));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, -6, r.maxRadius, 12);
      } else if (r.kind === 'meteor') {
        const curR = r.radius + (r.maxRadius - r.radius) * progress;
        // Sky beam dropping down!
        ctx.fillStyle = r.color;
        ctx.globalAlpha = 0.55 * (1 - progress);
        ctx.fillRect(r.x - 26 * (1 - progress * 0.4), 0, 52 * (1 - progress * 0.4), r.y);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const curR = r.radius + (r.maxRadius - r.radius) * progress;
        if (r.fill) {
          ctx.fillStyle = r.color;
          ctx.globalAlpha = 0.25 * (1 - progress);
          ctx.beginPath();
          ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.9 * (1 - progress);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Projectiles
    for (const p of this.projectiles) {
      ctx.save();
      ctx.fillStyle = p.glow;
      ctx.fillRect(Math.round(p.x - p.radius), Math.round(p.y - p.radius), p.radius * 2, p.radius * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(
        Math.round(p.x - p.radius * 0.65),
        Math.round(p.y - p.radius * 0.65),
        Math.ceil(p.radius * 1.3),
        Math.ceil(p.radius * 1.3)
      );
      ctx.restore();
    }

    // 6. Energy Orbs
    for (const orb of this.orbs) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(orb.x - 4), Math.round(orb.y - 4), 8, 8);
      ctx.fillStyle = orb.color;
      ctx.fillRect(Math.round(orb.x - 3), Math.round(orb.y - 3), 6, 6);
    }

    // 7. Particles
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      ctx.restore();
    }

    // 8. Floating Pixel Damage & Reaction Numbers
    for (const t of this.texts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.life / 0.25);
      ctx.font = `800 ${t.size}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090d1c';
      ctx.fillText(t.text, Math.round(t.x) + 2, Math.round(t.y) + 2);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
      ctx.restore();
    }

    // 9. Ultimate Burst Dramatic Flash Banner
    if (this.burstFlashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.45, this.burstFlashTimer * 0.7);
      ctx.fillStyle = this.burstFlashColor;
      ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
      ctx.globalAlpha = Math.min(1, this.burstFlashTimer * 2);
      ctx.fillStyle = 'rgba(9, 13, 28, 0.86)';
      ctx.fillRect(0, 74, ARENA_WIDTH, 42);
      ctx.font = '800 20px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(this.burstTitle, ARENA_WIDTH / 2, 102);
      ctx.restore();
    }

    ctx.restore();
  }

  public getHudSnapshot(): CombatHudSnapshot {
    const aliveBoss = this.enemies.find((e) => e.hp > 0 && e.spec.isBoss) ?? null;
    return {
      members: this.members.map((m) => ({
        templateId: m.templateId,
        name: m.template.name,
        element: m.template.element,
        hp: m.hp,
        maxHp: m.maxHp,
        energy: m.energy,
        skillCd: m.skillCd,
        skillMaxCd: m.template.skill.cooldown,
        burstCd: m.burstCd,
        alive: m.hp > 0,
      })),
      activeIndex: this.activeIndex,
      shieldHp: Math.round(this.shieldHp),
      waveIndex: this.waveIndex,
      totalWaves: this.stage.waves.length,
      enemiesRemaining: this.enemies.filter((e) => e.hp > 0).length,
      boss: aliveBoss
        ? {
            name: aliveBoss.spec.name,
            rankIndex: aliveBoss.spec.rankIndex,
            element: aliveBoss.spec.element,
            hp: aliveBoss.hp,
            maxHp: aliveBoss.maxHp,
            appliedElement: aliveBoss.appliedElement,
          }
        : null,
      reactionsTriggered: this.reactionsTriggered,
      monstersKilled: this.monstersKilled,
      bossKills: this.bossKills,
      elapsedSeconds: this.elapsedSeconds,
      status: this.status,
    };
  }
}
