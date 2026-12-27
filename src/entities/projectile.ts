import type { ProjectileEntity, ProjectileKind } from '../types';
import { rowCenterY } from './monster';

const RAINBOW_COLORS = ['#FF8FAB', '#FFD166', '#8CE99A', '#74C0FC', '#C77DFF'];

export function createProjectile(
  id: number,
  kind: ProjectileKind,
  x: number,
  y: number,
  row: number,
  targetRow: number,
  damage: number,
  colorIndex = 0,
  lowGravity = false
): ProjectileEntity {
  const targetY = rowCenterY(targetRow) - 18;
  const color =
    kind === 'bubble'
      ? '#8CE0FF'
      : kind === 'sleep_note'
      ? '#D0A2FF'
      : kind === 'lantern_orb'
      ? '#FFE066'
      : kind === 'rocket_star'
      ? '#FF922B'
      : RAINBOW_COLORS[colorIndex % RAINBOW_COLORS.length];

  const vx =
    kind === 'rocket_star'
      ? 495
      : kind === 'lantern_orb'
      ? 300
      : kind === 'sleep_note'
      ? 310
      : kind === 'rainbow_bubble'
      ? 355
      : 340;

  return {
    id,
    kind,
    x,
    y,
    startY: y,
    targetY,
    vx: lowGravity && kind !== 'rocket_star' ? vx * 0.88 : vx,
    row,
    targetRow,
    damage,
    color,
    radius: kind === 'rocket_star' ? 15 : kind === 'lantern_orb' ? 13 : kind === 'rainbow_bubble' ? 15 : 14,
    age: 0,
    alive: true,
    maxRange: kind === 'lantern_orb' ? 440 : undefined,
    traveled: 0,
    lowGravity,
  };
}

export function updateProjectile(p: ProjectileEntity, dt: number): void {
  p.age += dt;
  const dx = p.vx * dt;
  p.x += dx;
  p.traveled += dx;

  if (p.maxRange !== undefined && p.traveled >= p.maxRange) {
    p.alive = false;
    return;
  }

  // Smooth curve toward target row for 3-way rainbow bubbles
  if (p.startY !== p.targetY) {
    const t = Math.min(1, p.age / (p.lowGravity ? 0.44 : 0.34));
    const eased = 1 - (1 - t) * (1 - t);
    p.y = p.startY + (p.targetY - p.startY) * eased;
    if (t >= 0.65) {
      p.row = p.targetRow;
    }
  } else {
    const bobAmp = p.lowGravity ? 7.5 : 3.5;
    const bobFreq = p.lowGravity ? 6.8 : 9;
    p.y = p.startY + Math.sin(p.age * bobFreq) * bobAmp;
  }
}
