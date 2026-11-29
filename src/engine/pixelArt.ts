import { ELEMENTS } from '../data/elements';
import { MONSTER_RANKS } from '../data/ranks';
import type {
  BiomeId,
  CharacterTemplate,
  ElementId,
  MonsterBodyType,
  WeaponTemplate,
  WeaponTypeId,
} from '../types/game';

/** Helper to draw a crisp pixel at grid coords (gx, gy) relative to origin (ox, oy) with pixel size ps */
function px(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  ps: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(ox + gx * ps), Math.round(oy + gy * ps), Math.ceil(gw * ps), Math.ceil(gh * ps));
}

export function drawElementIcon(
  ctx: CanvasRenderingContext2D,
  elementId: ElementId,
  x: number,
  y: number,
  size: number
) {
  const el = ELEMENTS[elementId];
  const ps = size / 7;
  for (let row = 0; row < 7; row++) {
    const line = el.pixelIcon[row];
    for (let col = 0; col < 7; col++) {
      const ch = line[col];
      if (ch === '.') continue;
      ctx.fillStyle = ch === '2' ? el.glowColor : el.color;
      ctx.fillRect(
        Math.round(x + col * ps),
        Math.round(y + row * ps),
        Math.ceil(ps),
        Math.ceil(ps)
      );
    }
  }
}

export function drawWeaponIcon(
  ctx: CanvasRenderingContext2D,
  weapon: WeaponTemplate,
  x: number,
  y: number,
  size: number,
  time = 0
) {
  const ps = size / 16;
  const c1 = weapon.colorPrimary;
  const c2 = weapon.colorSecondary;
  const glow = weapon.colorGlow;
  const pulse = 0.65 + 0.35 * Math.sin(time * 4);

  // subtle pixel glow backdrop for 4* and 5*
  if (weapon.rarity >= 4) {
    ctx.save();
    ctx.globalAlpha = (weapon.rarity === 5 ? 0.32 : 0.18) * pulse;
    px(ctx, x, y, 2, 2, 12, 12, ps, glow);
    ctx.restore();
  }

  switch (weapon.weaponType) {
    case 'sword':
      for (let i = 0; i < 9; i++) {
        px(ctx, x, y, 12 - i, 2 + i, 2, 2, ps, i % 2 === 0 ? c2 : c1);
      }
      px(ctx, x, y, 13, 1, 2, 2, ps, glow);
      // guard & hilt
      px(ctx, x, y, 3, 9, 5, 2, ps, '#facc15');
      px(ctx, x, y, 2, 12, 2, 2, ps, '#78350f');
      px(ctx, x, y, 1, 13, 2, 2, ps, '#facc15');
      break;

    case 'greatsword':
      for (let i = 0; i < 9; i++) {
        px(ctx, x, y, 11 - i, 1 + i, 4, 3, ps, c1);
        px(ctx, x, y, 12 - i, 2 + i, 2, 1, ps, c2);
      }
      px(ctx, x, y, 13, 1, 2, 2, ps, glow);
      px(ctx, x, y, 2, 9, 6, 2, ps, '#facc15');
      px(ctx, x, y, 1, 12, 3, 3, ps, '#78350f');
      break;

    case 'spear':
      for (let i = 0; i < 11; i++) {
        px(ctx, x, y, 2 + i, 13 - i, 1.5, 1.5, ps, '#92400e');
      }
      px(ctx, x, y, 11, 2, 4, 2, ps, c1);
      px(ctx, x, y, 12, 1, 3, 2, ps, c2);
      px(ctx, x, y, 14, 0, 2, 2, ps, glow);
      px(ctx, x, y, 10, 4, 2, 2, ps, '#facc15');
      break;

    case 'bow':
      px(ctx, x, y, 4, 2, 5, 2, ps, c1);
      px(ctx, x, y, 8, 3, 3, 2, ps, c2);
      px(ctx, x, y, 10, 5, 2, 6, ps, c1);
      px(ctx, x, y, 8, 11, 3, 2, ps, c2);
      px(ctx, x, y, 4, 12, 5, 2, ps, c1);
      // bowstring
      px(ctx, x, y, 4, 4, 1, 8, ps, '#f8fafc');
      // arrow
      px(ctx, x, y, 3, 7, 10, 1.5, ps, glow);
      px(ctx, x, y, 12, 6, 2, 3.5, ps, c2);
      break;

    case 'gun':
      px(ctx, x, y, 2, 5, 12, 3, ps, c1);
      px(ctx, x, y, 4, 4, 9, 2, ps, c2);
      px(ctx, x, y, 13, 5, 2, 2, ps, glow);
      px(ctx, x, y, 3, 8, 3, 5, ps, '#78350f');
      px(ctx, x, y, 6, 8, 2, 2, ps, '#facc15');
      break;

    case 'staff':
    case 'scepter':
      for (let i = 0; i < 10; i++) {
        px(ctx, x, y, 3 + i * 0.7, 13 - i, 2, 2, ps, c1);
      }
      px(ctx, x, y, 9, 1, 5, 5, ps, c2);
      px(ctx, x, y, 10, 2, 3, 3, ps, glow);
      break;

    case 'witch_wand':
      for (let i = 0; i < 10; i++) {
        px(ctx, x, y, 2 + i, 13 - i, 2, 2, ps, c1);
      }
      px(ctx, x, y, 11, 1, 4, 4, ps, glow);
      px(ctx, x, y, 10, 3, 2, 2, ps, c2);
      px(ctx, x, y, 13, 0, 2, 2, ps, '#fef08a');
      break;

    case 'shield':
      px(ctx, x, y, 3, 2, 10, 8, ps, c1);
      px(ctx, x, y, 4, 10, 8, 2, ps, c1);
      px(ctx, x, y, 6, 12, 4, 2, ps, c1);
      px(ctx, x, y, 5, 4, 6, 6, ps, c2);
      px(ctx, x, y, 7, 5, 2, 4, ps, glow);
      px(ctx, x, y, 6, 6, 4, 2, ps, glow);
      break;

    case 'talisman':
      px(ctx, x, y, 4, 1, 8, 14, ps, c1);
      px(ctx, x, y, 5, 2, 6, 12, ps, c2);
      px(ctx, x, y, 7, 4, 2, 8, ps, glow);
      px(ctx, x, y, 6, 6, 4, 2, ps, glow);
      break;

    case 'catalyst':
      px(ctx, x, y, 3, 4, 10, 9, ps, c1);
      px(ctx, x, y, 5, 6, 6, 5, ps, c2);
      px(ctx, x, y, 7, 2, 2, 11, ps, glow);
      px(ctx, x, y, 5, 2, 6, 2, ps, '#facc15');
      break;

    case 'gauntlet':
      px(ctx, x, y, 3, 4, 10, 8, ps, c1);
      px(ctx, x, y, 4, 3, 8, 4, ps, c2);
      px(ctx, x, y, 5, 12, 6, 2, ps, '#facc15');
      px(ctx, x, y, 4, 5, 2, 2, ps, glow);
      px(ctx, x, y, 7, 5, 2, 2, ps, glow);
      px(ctx, x, y, 10, 5, 2, 2, ps, glow);
      break;
  }
}

export interface DrawHeroOptions {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  animTime?: number;
  isMoving?: boolean;
  attackProgress?: number; // 0..1
  breakthrough?: number;
  weapon?: WeaponTemplate | null;
  hurtFlash?: boolean;
  shieldActive?: boolean;
}

/**
 * Draws a crisp 2D pixel art hero centered horizontally on (x) with feet near (y).
 */
export function drawPixelHero(
  ctx: CanvasRenderingContext2D,
  hero: CharacterTemplate,
  opts: DrawHeroOptions
) {
  const {
    x,
    y,
    scale = 3,
    facing = 1,
    animTime = 0,
    isMoving = false,
    attackProgress = 0,
    breakthrough = 0,
    weapon = null,
    hurtFlash = false,
    shieldActive = false,
  } = opts;

  const ps = scale;
  const app = hero.appearance;
  const el = ELEMENTS[hero.element];
  const bob = isMoving ? Math.sin(animTime * 14) * 1.2 : Math.sin(animTime * 4) * 0.6;
  const legSwing = isMoving ? Math.sin(animTime * 14) * 1.5 : 0;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(Math.round(-6 * ps), Math.round(-1 * ps), Math.round(12 * ps), Math.round(3 * ps));

  // Divine / Mythic Aura behind hero!
  if (breakthrough >= 8) {
    const isDivine = breakthrough >= 11;
    const pulse = 0.7 + 0.3 * Math.sin(animTime * 6);
    ctx.save();
    ctx.globalAlpha = (isDivine ? 0.5 : 0.3) * pulse;
    const auraColor = isDivine ? '#f472b6' : '#facc15';
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = Math.max(2, ps * 0.75);
    ctx.beginPath();
    ctx.ellipse(0, -10 * ps, 10 * ps, 12 * ps, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (isDivine) {
      // Celestial pixel halo above head + floating wing pixels
      px(ctx, 0, -23 * ps + bob * ps, -4, 0, 8, 1, ps, '#fef08a');
      px(ctx, 0, -24 * ps + bob * ps, -2, 0, 4, 1, ps, '#ffffff');
      const wingFlap = Math.sin(animTime * 5) * 1.5;
      px(ctx, 0, -14 * ps + wingFlap * ps, -12, 0, 5, 2, ps, '#fef08a');
      px(ctx, 0, -12 * ps + wingFlap * ps, -10, 0, 4, 2, ps, '#f472b6');
      px(ctx, 0, -14 * ps + wingFlap * ps, 7, 0, 5, 2, ps, '#fef08a');
      px(ctx, 0, -12 * ps + wingFlap * ps, 6, 0, 4, 2, ps, '#f472b6');
    }
    ctx.restore();
  }

  ctx.scale(facing, 1);

  const ox = -8 * ps;
  const oy = (-19 + bob) * ps;

  // Cape (behind torso)
  if (app.cape) {
    const flutter = Math.round(Math.sin(animTime * 8) * 1);
    px(ctx, ox, oy, 2 - flutter, 7, 4, 9, ps, app.cape);
    px(ctx, ox, oy, 1 - flutter, 10, 3, 6, ps, app.cape);
  }

  // Legs & Boots
  px(ctx, ox, oy, 5, 14 + legSwing * 0.5, 2, 5, ps, '#1e293b');
  px(ctx, ox, oy, 9, 14 - legSwing * 0.5, 2, 5, ps, '#1e293b');
  px(ctx, ox, oy, 5, 17 + legSwing * 0.5, 3, 2, ps, app.secondary);
  px(ctx, ox, oy, 9, 17 - legSwing * 0.5, 3, 2, ps, app.secondary);

  // Body / Armor
  px(ctx, ox, oy, 4, 8, 8, 7, ps, hurtFlash ? '#ffffff' : app.primary);
  // Armor trim & elemental core gem
  px(ctx, ox, oy, 4, 8, 8, 1.5, ps, app.secondary);
  px(ctx, ox, oy, 4, 13, 8, 1.5, ps, app.secondary);
  px(ctx, ox, oy, 7, 10, 2, 2, ps, el.color);

  // Left arm (back)
  px(ctx, ox, oy, 3, 9, 2, 4, ps, app.primary);
  px(ctx, ox, oy, 3, 12, 2, 1.5, ps, app.skin);

  // Head
  px(ctx, ox, oy, 4, 2, 8, 6, ps, hurtFlash ? '#ffffff' : app.skin);

  // Eyes (facing right)
  px(ctx, ox, oy, 7, 4, 1.5, 2, ps, '#0f172a');
  px(ctx, ox, oy, 10, 4, 1.5, 2, ps, '#0f172a');
  px(ctx, ox, oy, 7.5, 4.5, 1, 1, ps, app.eyeColor);
  px(ctx, ox, oy, 10.5, 4.5, 1, 1, ps, app.eyeColor);

  // Hair styles
  switch (app.hairStyle) {
    case 'ponytail':
      px(ctx, ox, oy, 3, 1, 10, 3, ps, app.hair);
      px(ctx, ox, oy, 3, 3, 2, 4, ps, app.hair);
      px(ctx, ox, oy, 1, 3, 2, 6, ps, app.hair);
      px(ctx, ox, oy, 2, 2, 2, 1, ps, app.accent);
      break;
    case 'long':
      px(ctx, ox, oy, 3, 1, 10, 3, ps, app.hair);
      px(ctx, ox, oy, 2, 3, 3, 9, ps, app.hair);
      px(ctx, ox, oy, 11, 3, 2, 6, ps, app.hair);
      break;
    case 'spiky':
      px(ctx, ox, oy, 3, 1, 10, 3, ps, app.hair);
      px(ctx, ox, oy, 4, -1, 2, 2, ps, app.hair);
      px(ctx, ox, oy, 7, -1, 2, 2, ps, app.hair);
      px(ctx, ox, oy, 10, 0, 2, 2, ps, app.hair);
      px(ctx, ox, oy, 3, 3, 2, 3, ps, app.hair);
      break;
    case 'bob':
      px(ctx, ox, oy, 3, 1, 10, 3, ps, app.hair);
      px(ctx, ox, oy, 3, 3, 2, 5, ps, app.hair);
      px(ctx, ox, oy, 11, 3, 2, 4, ps, app.hair);
      break;
    case 'twin':
      px(ctx, ox, oy, 3, 1, 10, 3, ps, app.hair);
      px(ctx, ox, oy, 1, 2, 2, 8, ps, app.hair);
      px(ctx, ox, oy, 12, 2, 2, 7, ps, app.hair);
      px(ctx, ox, oy, 2, 2, 1, 1, ps, app.accent);
      break;
    case 'crown':
      px(ctx, ox, oy, 3, 1, 10, 3, ps, app.hair);
      px(ctx, ox, oy, 3, 3, 2, 6, ps, app.hair);
      px(ctx, ox, oy, 4, -1, 8, 2, ps, '#facc15');
      px(ctx, ox, oy, 4, -2, 2, 1, ps, '#fef08a');
      px(ctx, ox, oy, 7, -2, 2, 1, ps, el.color);
      px(ctx, ox, oy, 10, -2, 2, 1, ps, '#fef08a');
      break;
    case 'hood':
      px(ctx, ox, oy, 2, 0, 11, 4, ps, app.primary);
      px(ctx, ox, oy, 2, 3, 3, 5, ps, app.primary);
      px(ctx, ox, oy, 4, 2, 8, 1.5, ps, app.hair);
      break;
    case 'witch_hat':
      px(ctx, ox, oy, 3, 2, 10, 2, ps, app.hair);
      px(ctx, ox, oy, 2, 3, 2, 6, ps, app.hair);
      // Wide brim + pointy witch hat!
      px(ctx, ox, oy, 0, 1, 16, 2, ps, app.primary);
      px(ctx, ox, oy, 3, -1, 10, 2, ps, app.primary);
      px(ctx, ox, oy, 5, -3, 6, 2, ps, app.primary);
      px(ctx, ox, oy, 6, -5, 3, 2, ps, app.primary);
      px(ctx, ox, oy, 3, 0, 10, 1, ps, app.secondary);
      break;
  }

  // Front arm + Equipped Pixel Weapon!
  const swingAngle = attackProgress > 0 ? Math.sin(attackProgress * Math.PI) * 1.15 - 0.35 : 0;
  ctx.save();
  ctx.translate(ox + 11 * ps, oy + 10 * ps);
  ctx.rotate(swingAngle);

  // Hand
  px(ctx, 0, 0, -1, -1, 2.5, 3, ps, app.primary);
  px(ctx, 0, 0, 0, 1.5, 2, 2, ps, app.skin);

  const wType: WeaponTypeId = weapon?.weaponType ?? hero.weaponType;
  const wC1 = weapon?.colorPrimary ?? '#cbd5e1';
  const wC2 = weapon?.colorSecondary ?? '#f8fafc';
  const wGlow = weapon?.colorGlow ?? el.color;

  switch (wType) {
    case 'sword':
      px(ctx, 0, 0, 0, -1, 4, 1.5, ps, '#facc15');
      px(ctx, 0, 0, 1, -10, 2, 9, ps, wC1);
      px(ctx, 0, 0, 2, -10, 1, 8, ps, wC2);
      px(ctx, 0, 0, 1, -11, 2, 1.5, ps, wGlow);
      break;
    case 'greatsword':
      px(ctx, 0, 0, -1, -1, 6, 2, ps, '#facc15');
      px(ctx, 0, 0, 0, -13, 4, 12, ps, wC1);
      px(ctx, 0, 0, 1.5, -13, 1.5, 11, ps, wC2);
      px(ctx, 0, 0, 1, -14, 2, 2, ps, wGlow);
      break;
    case 'spear':
      px(ctx, 0, 0, 0, -6, 1.5, 13, ps, '#92400e');
      px(ctx, 0, 0, -0.5, -13, 2.5, 7, ps, wC1);
      px(ctx, 0, 0, 0.5, -14, 1.5, 4, ps, wGlow);
      break;
    case 'bow':
      px(ctx, 0, 0, 2, -7, 2, 12, ps, wC1);
      px(ctx, 0, 0, 1, -8, 2, 2, ps, wC2);
      px(ctx, 0, 0, 1, 4, 2, 2, ps, wC2);
      px(ctx, 0, 0, 0.5, -6, 1, 10, ps, '#f8fafc');
      break;
    case 'gun':
      px(ctx, 0, 0, 0, -2, 8, 3, ps, wC1);
      px(ctx, 0, 0, 2, -3, 6, 1.5, ps, wC2);
      px(ctx, 0, 0, 7, -2, 2, 2, ps, wGlow);
      break;
    case 'staff':
    case 'scepter':
    case 'witch_wand':
      px(ctx, 0, 0, 0.5, -9, 1.8, 14, ps, wC1);
      px(ctx, 0, 0, -0.5, -12, 4, 4, ps, wC2);
      px(ctx, 0, 0, 0.5, -11, 2, 2, ps, wGlow);
      break;
    case 'shield':
      px(ctx, 0, 0, 0, -4, 6, 9, ps, wC1);
      px(ctx, 0, 0, 1, -3, 4, 7, ps, wC2);
      px(ctx, 0, 0, 2, -1, 2, 3, ps, wGlow);
      break;
    case 'talisman':
    case 'catalyst':
      px(ctx, 0, 0, 2, -7, 4, 6, ps, wC1);
      px(ctx, 0, 0, 3, -6, 2, 4, ps, wGlow);
      break;
    case 'gauntlet':
      px(ctx, 0, 0, 0, -1, 4.5, 4.5, ps, wC1);
      px(ctx, 0, 0, 2, -1, 2.5, 3, ps, wGlow);
      break;
  }

  ctx.restore();
  ctx.restore();

  // Active Shield Bubble
  if (shieldActive) {
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 9 * ps, 11 * ps, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export interface DrawMonsterOptions {
  x: number;
  y: number;
  bodyType: MonsterBodyType;
  primaryColor: string;
  accentColor: string;
  rankIndex: number;
  element: ElementId;
  scale?: number;
  facing?: 1 | -1;
  animTime?: number;
  hurtFlash?: boolean;
  frozen?: boolean;
}

export function drawPixelMonster(ctx: CanvasRenderingContext2D, opts: DrawMonsterOptions) {
  const {
    x,
    y,
    bodyType,
    primaryColor,
    accentColor,
    rankIndex,
    scale = 3,
    facing = -1,
    animTime = 0,
    hurtFlash = false,
    frozen = false,
  } = opts;

  const rank = MONSTER_RANKS[Math.min(Math.max(rankIndex, 0), MONSTER_RANKS.length - 1)];
  const ps = scale * (0.85 + Math.min(rank.scale, 1.75) * 0.28);
  const bob = Math.sin(animTime * 6) * 1.1;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(Math.round(-7 * ps), Math.round(-1 * ps), Math.round(14 * ps), Math.round(3 * ps));

  // High-rank Aura (Tinh Anh+ glow, Quân Chủ+ ring, Huyền Thoại+ flames, Thần prismatic!)
  if (rankIndex >= 3) {
    const pulse = 0.65 + 0.35 * Math.sin(animTime * 7);
    ctx.save();
    ctx.globalAlpha = 0.45 * pulse;
    ctx.strokeStyle = rank.color;
    ctx.lineWidth = Math.max(2, ps * 0.8);
    ctx.beginPath();
    ctx.ellipse(0, -8 * ps, 9.5 * ps, 10 * ps, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (rankIndex >= 10) {
      ctx.strokeStyle = rankIndex === 13 ? '#fef08a' : rank.borderColor;
      ctx.beginPath();
      ctx.ellipse(0, -9 * ps, 12.5 * ps, 13 * ps, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.scale(facing, 1);

  const c1 = hurtFlash ? '#ffffff' : frozen ? '#67e8f9' : primaryColor;
  const c2 = hurtFlash ? '#ffffff' : frozen ? '#cffafe' : accentColor;
  const ox = -8 * ps;
  const oy = (-16 + bob) * ps;

  switch (bodyType) {
    case 'slime': {
      const squash = Math.sin(animTime * 7) * 0.8;
      px(ctx, ox, oy, 2, 8 + squash, 12, 8 - squash, ps, c1);
      px(ctx, ox, oy, 4, 6 + squash, 8, 3, ps, c1);
      px(ctx, ox, oy, 4, 8 + squash, 3, 2, ps, c2);
      // Eyes
      px(ctx, ox, oy, 9, 10 + squash, 2, 2, ps, '#0f172a');
      px(ctx, ox, oy, 12, 10 + squash, 2, 2, ps, '#0f172a');
      break;
    }
    case 'goblin': {
      px(ctx, ox, oy, 5, 13, 2, 4, ps, '#3f3f46');
      px(ctx, ox, oy, 9, 13, 2, 4, ps, '#3f3f46');
      px(ctx, ox, oy, 4, 8, 8, 6, ps, '#78350f');
      px(ctx, ox, oy, 4, 3, 8, 5, ps, c1);
      // Pointy ears
      px(ctx, ox, oy, 1, 4, 3, 2, ps, c1);
      px(ctx, ox, oy, 12, 4, 3, 2, ps, c1);
      // Red eyes
      px(ctx, ox, oy, 8, 5, 1.5, 1.5, ps, '#ef4444');
      px(ctx, ox, oy, 11, 5, 1.5, 1.5, ps, '#ef4444');
      // Club
      px(ctx, ox, oy, 12, 6, 2, 7, ps, c2);
      break;
    }
    case 'wolf': {
      px(ctx, ox, oy, 2, 9, 11, 5, ps, c1);
      px(ctx, ox, oy, 3, 14, 2, 3, ps, c1);
      px(ctx, ox, oy, 10, 14, 2, 3, ps, c1);
      px(ctx, ox, oy, 10, 6, 5, 4, ps, c1);
      px(ctx, ox, oy, 11, 4, 2, 2, ps, c2);
      px(ctx, ox, oy, 13, 7, 1.5, 1.5, ps, '#f43f5e');
      px(ctx, ox, oy, 0, 8, 3, 2, ps, c2);
      break;
    }
    case 'orc': {
      px(ctx, ox, oy, 4, 13, 3, 4, ps, '#27272a');
      px(ctx, ox, oy, 9, 13, 3, 4, ps, '#27272a');
      px(ctx, ox, oy, 2, 6, 12, 8, ps, c1);
      px(ctx, ox, oy, 4, 2, 8, 5, ps, c1);
      px(ctx, ox, oy, 5, 6, 2, 2, ps, '#ffffff');
      px(ctx, ox, oy, 10, 6, 2, 2, ps, '#ffffff');
      px(ctx, ox, oy, 8, 4, 1.5, 1.5, ps, c2);
      px(ctx, ox, oy, 11, 4, 1.5, 1.5, ps, c2);
      px(ctx, ox, oy, 13, 3, 3, 9, ps, c2);
      break;
    }
    case 'skeleton': {
      px(ctx, ox, oy, 5, 12, 2, 5, ps, c1);
      px(ctx, ox, oy, 9, 12, 2, 5, ps, c1);
      px(ctx, ox, oy, 4, 7, 8, 5, ps, c1);
      px(ctx, ox, oy, 5, 8, 6, 1, ps, '#1e293b');
      px(ctx, ox, oy, 5, 10, 6, 1, ps, '#1e293b');
      px(ctx, ox, oy, 4, 1, 8, 6, ps, c1);
      px(ctx, ox, oy, 7, 3, 2, 2, ps, c2);
      px(ctx, ox, oy, 10, 3, 2, 2, ps, c2);
      px(ctx, ox, oy, 13, 4, 2, 9, ps, c2);
      break;
    }
    case 'golem': {
      px(ctx, ox, oy, 3, 13, 4, 4, ps, c1);
      px(ctx, ox, oy, 9, 13, 4, 4, ps, c1);
      px(ctx, ox, oy, 1, 4, 14, 10, ps, c1);
      px(ctx, ox, oy, 4, 1, 8, 4, ps, c1);
      px(ctx, ox, oy, 6, 7, 4, 3, ps, c2);
      px(ctx, ox, oy, 7, 2, 2, 2, ps, c2);
      px(ctx, ox, oy, 10, 2, 2, 2, ps, c2);
      break;
    }
    case 'mage': {
      px(ctx, ox, oy, 3, 7, 10, 10, ps, c1);
      px(ctx, ox, oy, 4, 1, 8, 6, ps, c1);
      px(ctx, ox, oy, 6, 3, 5, 3, ps, '#0f172a');
      px(ctx, ox, oy, 7, 4, 1.5, 1.5, ps, c2);
      px(ctx, ox, oy, 10, 4, 1.5, 1.5, ps, c2);
      px(ctx, ox, oy, 13, 2, 2, 13, ps, c2);
      px(ctx, ox, oy, 12, 0, 4, 3, ps, '#fef08a');
      break;
    }
    case 'wyvern': {
      const flap = Math.sin(animTime * 9) * 2;
      // Wings
      px(ctx, ox, oy, -3, 2 + flap, 7, 5, ps, c2);
      px(ctx, ox, oy, 10, 1 + flap, 7, 5, ps, c2);
      // Body & head
      px(ctx, ox, oy, 3, 6, 10, 8, ps, c1);
      px(ctx, ox, oy, 9, 2, 6, 5, ps, c1);
      px(ctx, ox, oy, 12, 3, 2, 2, ps, '#fef08a');
      px(ctx, ox, oy, 1, 11, 4, 3, ps, c1);
      break;
    }
    case 'knight': {
      px(ctx, ox, oy, 4, 12, 3, 5, ps, '#1e293b');
      px(ctx, ox, oy, 9, 12, 3, 5, ps, '#1e293b');
      px(ctx, ox, oy, 3, 6, 10, 7, ps, c1);
      px(ctx, ox, oy, 4, 1, 8, 5, ps, c1);
      px(ctx, ox, oy, 6, 3, 6, 1.5, ps, c2);
      px(ctx, ox, oy, 5, -2, 4, 3, ps, c2); // helmet plume
      px(ctx, ox, oy, 13, 1, 2, 12, ps, c2); // blade
      break;
    }
    case 'demon': {
      px(ctx, ox, oy, 4, 12, 3, 5, ps, c1);
      px(ctx, ox, oy, 9, 12, 3, 5, ps, c1);
      px(ctx, ox, oy, 2, 5, 12, 8, ps, c1);
      px(ctx, ox, oy, 4, 1, 8, 5, ps, c1);
      // Horns
      px(ctx, ox, oy, 2, -2, 2, 4, ps, c2);
      px(ctx, ox, oy, 12, -2, 2, 4, ps, c2);
      // Glowing eyes & wings
      px(ctx, ox, oy, 7, 3, 2, 1.5, ps, '#fef08a');
      px(ctx, ox, oy, 10, 3, 2, 1.5, ps, '#fef08a');
      px(ctx, ox, oy, -2, 4, 4, 7, ps, c2);
      px(ctx, ox, oy, 14, 4, 4, 7, ps, c2);
      break;
    }
    case 'titan': {
      px(ctx, ox, oy, 2, 12, 5, 5, ps, c1);
      px(ctx, ox, oy, 9, 12, 5, 5, ps, c1);
      px(ctx, ox, oy, 0, 3, 16, 10, ps, c1);
      px(ctx, ox, oy, 3, -1, 10, 5, ps, c1);
      px(ctx, ox, oy, 5, 5, 6, 4, ps, c2);
      px(ctx, ox, oy, 6, 1, 2, 2, ps, '#fef08a');
      px(ctx, ox, oy, 10, 1, 2, 2, ps, '#fef08a');
      px(ctx, ox, oy, 2, -3, 12, 2, ps, '#facc15');
      break;
    }
    case 'seraph': {
      const wing = Math.sin(animTime * 6) * 1.5;
      // 6 divine wings!
      px(ctx, ox, oy, -5, 1 + wing, 8, 3, ps, c2);
      px(ctx, ox, oy, -4, 6 - wing, 7, 3, ps, '#ffffff');
      px(ctx, ox, oy, 13, 1 + wing, 8, 3, ps, c2);
      px(ctx, ox, oy, 13, 6 - wing, 7, 3, ps, '#ffffff');
      // Robe & Halo
      px(ctx, ox, oy, 3, 5, 10, 11, ps, c1);
      px(ctx, ox, oy, 5, 6, 6, 9, ps, c2);
      px(ctx, ox, oy, 5, 1, 6, 4, ps, '#fff7ed');
      px(ctx, ox, oy, 3, -3, 10, 1.5, ps, '#fef08a');
      px(ctx, ox, oy, 7, 2, 1.5, 1.5, ps, '#ec4899');
      px(ctx, ox, oy, 9.5, 2, 1.5, 1.5, ps, '#ec4899');
      break;
    }
  }

  // Crown for Quân Chủ (8)+ monsters
  if (rankIndex >= 8) {
    px(ctx, ox, oy, 4, -4, 8, 2, ps, rank.color);
    px(ctx, ox, oy, 4, -6, 2, 2, ps, '#ffffff');
    px(ctx, ox, oy, 7, -6, 2, 2, ps, rank.borderColor);
    px(ctx, ox, oy, 10, -6, 2, 2, ps, '#ffffff');
  }

  ctx.restore();
}

/**
 * Draws a rich procedural 2D Pixel Art battlefield background for each biome.
 */
export function drawPixelBiomeBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  biome: BiomeId,
  time: number
) {
  const palettes: Record<
    BiomeId,
    { skyTop: string; skyBot: string; ground1: string; ground2: string; accent: string; horizon: string }
  > = {
    meadow: {
      skyTop: '#0f172a',
      skyBot: '#1e3a5f',
      horizon: '#14532d',
      ground1: '#15803d',
      ground2: '#166534',
      accent: '#4ade80',
    },
    forest: {
      skyTop: '#071318',
      skyBot: '#132a2e',
      horizon: '#052e16',
      ground1: '#14532d',
      ground2: '#0f3d21',
      accent: '#a3e635',
    },
    volcano: {
      skyTop: '#1c0a0a',
      skyBot: '#451212',
      horizon: '#7c2d12',
      ground1: '#3b1d1d',
      ground2: '#291515',
      accent: '#f97316',
    },
    glacier: {
      skyTop: '#081b2d',
      skyBot: '#164e63',
      horizon: '#0e7490',
      ground1: '#1e3a5f',
      ground2: '#172e4c',
      accent: '#67e8f9',
    },
    thunder_spire: {
      skyTop: '#110826',
      skyBot: '#2e1065',
      horizon: '#4c1d95',
      ground1: '#1e1b4b',
      ground2: '#17153b',
      accent: '#facc15',
    },
    astral_void: {
      skyTop: '#050314',
      skyBot: '#1e1042',
      horizon: '#3b0764',
      ground1: '#130b2e',
      ground2: '#0d0720',
      accent: '#c084fc',
    },
    pantheon: {
      skyTop: '#1a0b2e',
      skyBot: '#4a1d4f',
      horizon: '#854d0e',
      ground1: '#2e1a36',
      ground2: '#23132b',
      accent: '#fef08a',
    },
  };

  const p = palettes[biome];
  const horizonY = Math.round(height * 0.28);

  // Pixelated sky bands
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    ctx.fillStyle = t < 0.5 ? p.skyTop : p.skyBot;
    ctx.globalAlpha = 1;
    ctx.fillRect(0, Math.round((horizonY / bands) * i), width, Math.ceil(horizonY / bands) + 1);
  }

  // Twinkling pixel stars
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 97 + 19) % width);
    const sy = ((i * 53 + 11) % (horizonY - 12));
    const twinkle = Math.sin(time * 3 + i) > 0.2 ? 1 : 0.35;
    ctx.fillStyle = biome === 'volcano' ? '#fb923c' : '#fef08a';
    ctx.globalAlpha = twinkle;
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;

  // Pixel mountain / temple silhouette on horizon
  ctx.fillStyle = p.horizon;
  for (let x = 0; x < width; x += 48) {
    const mh = 18 + ((x * 7) % 28);
    ctx.fillRect(x, horizonY - mh, 48, mh);
    ctx.fillRect(x + 8, horizonY - mh - 8, 32, 8);
    ctx.fillRect(x + 16, horizonY - mh - 14, 16, 6);
  }

  // Ground checkerboard pixel tiles
  const tile = 32;
  for (let ty = horizonY; ty < height; ty += tile) {
    for (let tx = 0; tx < width; tx += tile) {
      const checker = ((Math.floor(tx / tile) + Math.floor(ty / tile)) % 2) === 0;
      ctx.fillStyle = checker ? p.ground1 : p.ground2;
      ctx.fillRect(tx, ty, tile, tile);

      // Decorative pixel detail every few tiles
      const hash = (tx * 13 + ty * 7) % 19;
      if (hash === 0) {
        ctx.fillStyle = p.accent;
        ctx.globalAlpha = biome === 'volcano' ? 0.45 + 0.25 * Math.sin(time * 4 + tx) : 0.32;
        ctx.fillRect(tx + 8, ty + 10, 6, 4);
        ctx.fillRect(tx + 12, ty + 6, 4, 4);
        ctx.globalAlpha = 1;
      } else if (hash === 5) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(tx + 4, ty + 20, 12, 4);
      }
    }
  }

  // Top arena border trim
  ctx.fillStyle = p.accent;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, horizonY - 2, width, 4);
  ctx.globalAlpha = 1;
}
