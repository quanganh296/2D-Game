import React, { useEffect, useRef } from 'react';
import { CHARACTERS } from '../data/characters';
import { WEAPONS } from '../data/weapons';
import {
  drawElementIcon,
  drawPixelHero,
  drawPixelMonster,
  drawWeaponIcon,
} from '../engine/pixelArt';
import type { ElementId, MonsterBodyType } from '../types/game';

interface HeroSpriteProps {
  charId: string;
  size?: number;
  weaponId?: string | null;
  breakthrough?: number;
  animate?: boolean;
  className?: string;
}

export const PixelHeroSprite: React.FC<HeroSpriteProps> = ({
  charId,
  size = 96,
  weaponId,
  breakthrough = 0,
  animate = true,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const hero = CHARACTERS[charId];
    if (!hero) return;
    const weapon = weaponId ? WEAPONS[weaponId] ?? null : null;

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = animate ? (now - start) / 1000 : 0;
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingEnabled = false;
      drawPixelHero(ctx, hero, {
        x: size / 2,
        y: size * 0.84,
        scale: size / 28,
        facing: 1,
        animTime: t,
        isMoving: false,
        breakthrough,
        weapon,
      });
      if (animate) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [charId, size, weaponId, breakthrough, animate]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`pixel-canvas ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

interface MonsterSpriteProps {
  bodyType: MonsterBodyType;
  primaryColor: string;
  accentColor: string;
  rankIndex: number;
  element: ElementId;
  size?: number;
  animate?: boolean;
  className?: string;
}

export const PixelMonsterSprite: React.FC<MonsterSpriteProps> = ({
  bodyType,
  primaryColor,
  accentColor,
  rankIndex,
  element,
  size = 84,
  animate = true,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = animate ? (now - start) / 1000 : 0;
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingEnabled = false;
      drawPixelMonster(ctx, {
        x: size / 2,
        y: size * 0.84,
        bodyType,
        primaryColor,
        accentColor,
        rankIndex,
        element,
        scale: size / 34,
        facing: -1,
        animTime: t,
      });
      if (animate) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [bodyType, primaryColor, accentColor, rankIndex, element, size, animate]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`pixel-canvas ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

export const PixelWeaponSprite: React.FC<{
  weaponId: string;
  size?: number;
  className?: string;
}> = ({ weaponId, size = 56, className = '' }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = WEAPONS[weaponId];
    if (!w) return;
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;
    drawWeaponIcon(ctx, w, 0, 0, size, 1.2);
  }, [weaponId, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`pixel-canvas ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

export const PixelElementBadge: React.FC<{
  element: ElementId;
  size?: number;
}> = ({ element, size = 18 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;
    drawElementIcon(ctx, element, 0, 0, size);
  }, [element, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className="pixel-canvas inline-block shrink-0"
      style={{ width: size, height: size }}
    />
  );
};
