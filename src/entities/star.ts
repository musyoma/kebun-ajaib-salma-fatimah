import { CELL_H, CELL_W, GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, LOGICAL_WIDTH, type StarEntity } from '../types';

export const STAR_DRAW_RADIUS = 36;
export const STAR_HIT_RADIUS = 62; // Extra generous hitbox for toddlers
export const STAR_TARGET_HUD_X = 76;
export const STAR_TARGET_HUD_Y = 58;

export function createSkyStar(id: number, golden = false, lowGravity = false): StarEntity {
  const minX = GRID_X + 44;
  const maxX = GRID_X + GRID_COLS * CELL_W - 84;
  const x = minX + Math.random() * (maxX - minX);
  const targetY = GRID_Y + 46 + Math.random() * (GRID_ROWS * CELL_H - 96);
  return {
    id,
    x,
    y: -48,
    startX: x,
    startY: -48,
    targetX: x,
    targetY,
    value: golden ? 35 : 25,
    golden,
    source: 'sky',
    state: 'falling',
    age: 0,
    life: 16,
    hopProgress: 0,
    collectProgress: 0,
    collectStartX: x,
    collectStartY: targetY,
    bobPhase: Math.random() * Math.PI * 2,
    pulsePhase: Math.random() * Math.PI * 2,
    lowGravity,
  };
}

export function createFireflyStar(id: number): StarEntity {
  const fromLeft = Math.random() < 0.3;
  const startX = fromLeft ? GRID_X - 20 : LOGICAL_WIDTH + 20;
  const y = GRID_Y + 60 + Math.random() * (GRID_ROWS * CELL_H - 110);
  return {
    id,
    x: startX,
    y,
    startX,
    startY: y,
    targetX: fromLeft ? LOGICAL_WIDTH + 60 : GRID_X - 60,
    targetY: y,
    value: 35,
    golden: true,
    source: 'firefly',
    state: 'idle',
    age: 0,
    life: 18,
    hopProgress: 0,
    collectProgress: 0,
    collectStartX: startX,
    collectStartY: y,
    bobPhase: Math.random() * Math.PI * 2,
    pulsePhase: Math.random() * Math.PI * 2,
    vx: fromLeft ? 54 : -54,
  };
}

export function createSunflowerStar(
  id: number,
  fromX: number,
  fromY: number,
  golden = false,
  lowGravity = false
): StarEntity {
  const offsetX = (Math.random() - 0.5) * 64;
  const targetX = Math.max(GRID_X + 40, Math.min(GRID_X + GRID_COLS * CELL_W - 40, fromX + offsetX));
  const targetY = fromY + 12 + (Math.random() - 0.5) * 18;
  return {
    id,
    x: fromX,
    y: fromY - 24,
    startX: fromX,
    startY: fromY - 24,
    targetX,
    targetY,
    value: golden ? 35 : 25,
    golden,
    source: 'sunflower',
    state: 'hopping',
    age: 0,
    life: 17,
    hopProgress: 0,
    collectProgress: 0,
    collectStartX: fromX,
    collectStartY: fromY,
    bobPhase: Math.random() * Math.PI * 2,
    pulsePhase: Math.random() * Math.PI * 2,
    lowGravity,
  };
}

export function createRainbowBonusStar(
  id: number,
  index: number,
  lowGravity = false,
  source: 'rainbow' | 'meteor' = 'rainbow'
): StarEntity {
  const x = GRID_X + 200 + index * 300 + (Math.random() - 0.5) * 90;
  const targetY = GRID_Y + 110 + Math.random() * 220;
  return {
    id,
    x,
    y: -50 - index * 40,
    startX: x,
    startY: -50 - index * 40,
    targetX: x,
    targetY,
    value: 35,
    golden: true,
    source,
    state: 'falling',
    age: 0,
    life: 18,
    hopProgress: 0,
    collectProgress: 0,
    collectStartX: x,
    collectStartY: targetY,
    bobPhase: Math.random() * Math.PI * 2,
    pulsePhase: Math.random() * Math.PI * 2,
    lowGravity,
  };
}

export function hitTestStar(star: StarEntity, lx: number, ly: number): boolean {
  if (star.state === 'collecting' || star.state === 'done') return false;
  const dx = lx - star.x;
  const dy = ly - star.y;
  return dx * dx + dy * dy <= STAR_HIT_RADIUS * STAR_HIT_RADIUS;
}

export function beginCollectStar(star: StarEntity): void {
  if (star.state === 'collecting' || star.state === 'done') return;
  star.state = 'collecting';
  star.collectProgress = 0;
  star.collectStartX = star.x;
  star.collectStartY = star.y;
}

export function updateStar(star: StarEntity, dt: number): boolean {
  star.age += dt;
  star.bobPhase += dt * (star.lowGravity ? 2.4 : 3.1);
  star.pulsePhase += dt * 4.2;

  if (star.source === 'firefly' && star.state === 'idle') {
    star.x += (star.vx ?? -52) * dt;
    star.y = star.targetY + Math.sin(star.bobPhase * 1.4) * 26;
    if (star.age > star.life || star.x < GRID_X - 80 || star.x > LOGICAL_WIDTH + 80) {
      star.state = 'done';
    }
    return false;
  }

  if (star.state === 'falling') {
    const fallSpeed = star.lowGravity ? 38 : 58;
    star.y += fallSpeed * dt;
    star.x = star.startX + Math.sin(star.age * 1.6 + star.bobPhase) * (star.lowGravity ? 20 : 14);
    if (star.y >= star.targetY) {
      star.y = star.targetY;
      star.state = 'idle';
      star.targetX = star.x;
    }
  } else if (star.state === 'hopping') {
    const hopRate = star.lowGravity ? 0.95 : 1.45;
    star.hopProgress = Math.min(1, star.hopProgress + dt * hopRate);
    const t = star.hopProgress;
    star.x = star.startX + (star.targetX - star.startX) * t;
    star.y =
      star.startY +
      (star.targetY - star.startY) * t -
      Math.sin(t * Math.PI) * (star.lowGravity ? 88 : 66);
    if (t >= 1) {
      star.state = 'idle';
    }
  } else if (star.state === 'idle') {
    star.y = star.targetY + Math.sin(star.bobPhase) * (star.lowGravity ? 10 : 5);
    if (star.age > star.life) {
      star.state = 'done';
    }
  } else if (star.state === 'collecting') {
    star.collectProgress = Math.min(1, star.collectProgress + dt * 2.35);
    const t = star.collectProgress;
    const ease = 1 - Math.pow(1 - t, 3);
    star.x = star.collectStartX + (STAR_TARGET_HUD_X - star.collectStartX) * ease;
    star.y =
      star.collectStartY +
      (STAR_TARGET_HUD_Y - star.collectStartY) * ease -
      Math.sin(t * Math.PI) * 48;
    if (t >= 1) {
      star.state = 'done';
      return true;
    }
  }
  return false;
}
