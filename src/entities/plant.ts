import {
  CELL_H,
  CELL_W,
  GRID_X,
  GRID_Y,
  type PlantConfig,
  type PlantEntity,
  type PlantType,
} from '../types';

export const PLANT_ORDER: PlantType[] = [
  'sunflower',
  'bubble_shooter',
  'pillow_shield',
  'sleep_mushroom',
  'rainbow_flower',
  'lantern_mushroom',
  'rocket_flower',
  'glass_dome',
];

export const PLANT_CONFIGS: Record<PlantType, PlantConfig> = {
  sunflower: {
    type: 'sunflower',
    name: 'Bunga Matahari',
    shortName: 'Matahari',
    role: 'Penghasil Bintang',
    description: 'Menghasilkan bintang hangat untuk energi menanam.',
    cost: 50,
    cooldown: 5,
    maxHp: 100,
    actionInterval: 9.0,
    firstActionDelay: 4.5,
    damage: 0,
    accentColor: '#FFD166',
    cardBg: '#FFF3C4',
  },
  bubble_shooter: {
    type: 'bubble_shooter',
    name: 'Penembak Gelembung',
    shortName: 'Gelembung',
    role: 'Penembak 1 Arah',
    description: 'Meniup gelembung sabun pastel yang bikin monster kaget & kenyang.',
    cost: 100,
    cooldown: 5,
    maxHp: 100,
    actionInterval: 1.6,
    firstActionDelay: 0.7,
    damage: 24,
    accentColor: '#74C0FC',
    cardBg: '#DDF2FF',
  },
  pillow_shield: {
    type: 'pillow_shield',
    name: 'Bantal Pelindung',
    shortName: 'Bantal',
    role: 'Pelindung Empuk',
    description: 'Bantal awan super empuk yang menahan monster dengan pelukan lembut.',
    cost: 50,
    cooldown: 10,
    maxHp: 480,
    actionInterval: 99,
    firstActionDelay: 99,
    damage: 0,
    accentColor: '#FFAFCC',
    cardBg: '#FFE8F0',
  },
  sleep_mushroom: {
    type: 'sleep_mushroom',
    name: 'Jamur Pengantar Tidur',
    shortName: 'Jamur Tidur',
    role: 'Pelambat Mengantuk',
    description: 'Menembak not musik lullaby yang membuat monster jalan pelan & tertidur pulas.',
    cost: 125,
    cooldown: 7,
    maxHp: 110,
    actionInterval: 1.85,
    firstActionDelay: 0.85,
    damage: 18,
    accentColor: '#C77DFF',
    cardBg: '#EFE3FF',
  },
  rainbow_flower: {
    type: 'rainbow_flower',
    name: 'Bunga Pelangi',
    shortName: 'Pelangi 3x',
    role: 'Penembak 3 Arah',
    description: 'Menembak gelembung pelangi ke 3 jalur sekaligus (atas, tengah, bawah).',
    cost: 175,
    cooldown: 8,
    maxHp: 110,
    actionInterval: 1.8,
    firstActionDelay: 0.85,
    damage: 22,
    accentColor: '#FF8FAB',
    cardBg: '#FFF0F3',
  },
  lantern_mushroom: {
    type: 'lantern_mushroom',
    name: 'Jamur Lentera',
    shortName: 'Lentera',
    role: 'Penembak Cahaya Dekat',
    description: 'Sangat murah (25 ⭐)! Menembakkan bola cahaya hangat jarak dekat-menengah di malam hari.',
    cost: 25,
    cooldown: 4,
    maxHp: 95,
    actionInterval: 1.5,
    firstActionDelay: 0.65,
    damage: 20,
    accentColor: '#FFE066',
    cardBg: '#FFF3BF',
  },
  rocket_flower: {
    type: 'rocket_flower',
    name: 'Bunga Roket',
    shortName: 'Roket',
    role: 'Bintang Cepat',
    description: 'Menembakkan bintang kosmik super cepat untuk melawan alien di Bulan!',
    cost: 150,
    cooldown: 6.5,
    maxHp: 110,
    actionInterval: 1.25,
    firstActionDelay: 0.65,
    damage: 28,
    accentColor: '#FF922B',
    cardBg: '#FFE3E3',
  },
  glass_dome: {
    type: 'glass_dome',
    name: 'Kubah Kaca',
    shortName: 'Kubah',
    role: 'Pelindung Bulan',
    description: 'Kubah kaca transparan super kokoh pengganti bantal di permukaan Bulan.',
    cost: 60,
    cooldown: 9.5,
    maxHp: 540,
    actionInterval: 99,
    firstActionDelay: 99,
    damage: 0,
    accentColor: '#74C0FC',
    cardBg: '#E3FAFC',
  },
};

export function cellToWorld(row: number, col: number): { x: number; y: number } {
  return {
    x: GRID_X + col * CELL_W + CELL_W / 2,
    y: GRID_Y + row * CELL_H + CELL_H / 2 + 8,
  };
}

export function createPlant(id: number, type: PlantType, row: number, col: number): PlantEntity {
  const cfg = PLANT_CONFIGS[type];
  const pos = cellToWorld(row, col);
  return {
    id,
    type,
    row,
    col,
    x: pos.x,
    y: pos.y,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    actionTimer: cfg.firstActionDelay,
    swayPhase: Math.random() * Math.PI * 2,
    blinkTimer: 1.8 + Math.random() * 2.8,
    isBlinking: false,
    squashX: 1.24,
    squashY: 0.78,
    squashVel: 0,
    glowTimer: 0,
    hitFlash: 0,
  };
}

export function triggerPlantSquash(plant: PlantEntity, amount = 0.24): void {
  plant.squashX = 1 + amount;
  plant.squashY = 1 - amount * 0.82;
  plant.squashVel = 0;
}

export function updatePlantAnimation(plant: PlantEntity, dt: number): void {
  plant.swayPhase += dt * 2.7;

  // Blinking
  plant.blinkTimer -= dt;
  if (plant.blinkTimer <= 0) {
    if (plant.isBlinking) {
      plant.isBlinking = false;
      plant.blinkTimer = 2.0 + Math.random() * 3.4;
    } else {
      plant.isBlinking = true;
      plant.blinkTimer = 0.14;
    }
  }

  // Spring back squash & stretch
  const k = 110;
  const damping = 12;
  const disp = 1 - plant.squashX;
  plant.squashVel += (disp * k - plant.squashVel * damping) * dt;
  plant.squashX += plant.squashVel * dt;
  plant.squashY = 1 + (1 - plant.squashX) * 0.85;

  if (plant.glowTimer > 0) plant.glowTimer = Math.max(0, plant.glowTimer - dt);
  if (plant.hitFlash > 0) plant.hitFlash = Math.max(0, plant.hitFlash - dt);
}
