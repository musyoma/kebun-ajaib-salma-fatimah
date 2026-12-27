import type { ParticleEntity, ParticleKind } from '../types';

const CONFETTI_COLORS = ['#FF8FAB', '#FFD166', '#8CE99A', '#74C0FC', '#C77DFF', '#FFB703'];

let nextParticleId = 1;

function spawn(
  list: ParticleEntity[],
  kind: ParticleKind,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  color: string,
  maxLife: number,
  gravity = 0,
  text?: string
): void {
  list.push({
    id: nextParticleId++,
    kind,
    x,
    y,
    vx,
    vy,
    size,
    color,
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 6,
    life: maxLife,
    maxLife,
    gravity,
    text,
  });
}

export function spawnConfettiBurst(list: ParticleEntity[], x: number, y: number, count = 16): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 90 + Math.random() * 145;
    const col = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    spawn(
      list,
      i % 4 === 0 ? 'star' : 'confetti',
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - 90,
      7 + Math.random() * 7,
      col,
      0.85 + Math.random() * 0.45,
      260
    );
  }
}

export function spawnBubblePop(list: ParticleEntity[], x: number, y: number, color: string): void {
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.3;
    const speed = 45 + Math.random() * 60;
    spawn(
      list,
      'bubble_pop',
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      5 + Math.random() * 4,
      color,
      0.34 + Math.random() * 0.14,
      20
    );
  }
}

export function spawnLeafBurst(list: ParticleEntity[], x: number, y: number, count = 7): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.PI + (Math.random() - 0.5) * 2.2;
    const speed = 50 + Math.random() * 75;
    spawn(
      list,
      'leaf',
      x,
      y + 18,
      Math.cos(angle) * speed,
      -55 - Math.random() * 55,
      8 + Math.random() * 4,
      i % 2 === 0 ? '#95D95E' : '#74C054',
      0.55 + Math.random() * 0.25,
      220
    );
  }
}

export function spawnStarSparkles(list: ParticleEntity[], x: number, y: number, count = 8): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 60 + Math.random() * 65;
    spawn(
      list,
      'star',
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      7 + Math.random() * 5,
      i % 2 === 0 ? '#FFE066' : '#FFF4C2',
      0.55 + Math.random() * 0.2,
      40
    );
  }
}

export function spawnZzz(list: ParticleEntity[], x: number, y: number): void {
  spawn(
    list,
    'zzz',
    x + (Math.random() - 0.5) * 14,
    y - 26,
    18 + Math.random() * 14,
    -38 - Math.random() * 16,
    18 + Math.random() * 6,
    '#748FFC',
    1.15,
    0,
    'Z'
  );
}

export function spawnHeart(list: ParticleEntity[], x: number, y: number): void {
  spawn(
    list,
    'heart',
    x + (Math.random() - 0.5) * 24,
    y - 18,
    (Math.random() - 0.5) * 26,
    -58 - Math.random() * 24,
    11 + Math.random() * 4,
    '#FF758F',
    0.85,
    0
  );
}

export function spawnRainbowDrop(list: ParticleEntity[], width: number): void {
  const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  spawn(
    list,
    'rainbow_drop',
    Math.random() * (width + 120) - 60,
    -20,
    -40 + Math.random() * 25,
    380 + Math.random() * 150,
    8 + Math.random() * 6,
    color,
    2.2,
    0
  );
}

export function spawnNoteParticle(list: ParticleEntity[], x: number, y: number): void {
  spawn(
    list,
    'note',
    x + (Math.random() - 0.5) * 16,
    y - 22,
    (Math.random() - 0.5) * 32,
    -50 - Math.random() * 25,
    16,
    CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    0.9,
    0,
    '♪'
  );
}

export function spawnFeathers(list: ParticleEntity[], x: number, y: number): void {
  for (let i = 0; i < 6; i++) {
    spawn(
      list,
      'feather',
      x + (Math.random() - 0.5) * 24,
      y - 10,
      (Math.random() - 0.5) * 70,
      -50 - Math.random() * 35,
      8,
      '#FFFFFF',
      0.75,
      65
    );
  }
}

export function spawnShockwave(list: ParticleEntity[], x: number, y: number): void {
  spawn(list, 'shockwave', x, y, 0, 0, 36, '#FFD166', 0.65, 0);
}

export function spawnFireworkBurst(list: ParticleEntity[], x: number, y: number): void {
  const baseColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  const count = 22;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
    const speed = 115 + Math.random() * 145;
    const col = i % 3 === 0 ? '#FFF3B0' : i % 2 === 0 ? baseColor : CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    spawn(
      list,
      i % 2 === 0 ? 'star' : 'confetti',
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - 35,
      8 + Math.random() * 7,
      col,
      0.95 + Math.random() * 0.45,
      190
    );
  }
}

export function spawnMeteorStreak(list: ParticleEntity[], width: number): void {
  const col = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  spawn(
    list,
    'meteor',
    120 + Math.random() * (width + 180),
    -24,
    -240 - Math.random() * 110,
    380 + Math.random() * 120,
    12 + Math.random() * 6,
    Math.random() < 0.5 ? '#FFE066' : col,
    1.7,
    0
  );
}

export function spawnBalloon(list: ParticleEntity[], x: number, y: number): void {
  const col = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  spawn(
    list,
    'balloon',
    x + (Math.random() - 0.5) * 70,
    y,
    (Math.random() - 0.5) * 26,
    -110 - Math.random() * 55,
    16 + Math.random() * 6,
    col,
    3.0,
    -12
  );
}

export function spawnWaterSplash(list: ParticleEntity[], x: number, y: number, count = 12): void {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
    const speed = 70 + Math.random() * 90;
    spawn(
      list,
      'water_drop',
      x + (Math.random() - 0.5) * 28,
      y - 38 + (Math.random() - 0.5) * 14,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      5 + Math.random() * 4,
      i % 2 === 0 ? '#74C0FC' : '#A5D8FF',
      0.55 + Math.random() * 0.2,
      260
    );
  }
}

export function spawnFloatingText(
  list: ParticleEntity[],
  x: number,
  y: number,
  text: string,
  color = '#FFE066'
): void {
  spawn(list, 'floating_text', x, y, 0, -56, 20, color, 0.95, 0, text);
}

export function updateParticles(list: ParticleEntity[], dt: number): void {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rotation += p.vRot * dt;
  }
}
