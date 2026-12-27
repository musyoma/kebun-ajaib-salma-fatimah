import {
  CELL_H,
  GRID_Y,
  LOGICAL_WIDTH,
  type MonsterConfig,
  type MonsterEntity,
  type MonsterType,
} from '../types';

export const MONSTER_CONFIGS: Record<MonsterType, MonsterConfig> = {
  sleepy_monster: {
    type: 'sleepy_monster',
    name: 'Monster Mengantuk',
    maxHp: 95,
    speed: 26,
    nibbleDps: 18,
    bodyColor: '#B59EE8',
    accentColor: '#FFD6A5',
  },
  hungry_beetle: {
    type: 'hungry_beetle',
    name: 'Kumbang Lapar',
    maxHp: 80,
    speed: 42,
    nibbleDps: 22,
    bodyColor: '#FF8A80',
    accentColor: '#FFE082',
  },
  cake_slime: {
    type: 'cake_slime',
    name: 'Slime Kue',
    maxHp: 230,
    speed: 21,
    nibbleDps: 24,
    bodyColor: '#FFAFCC',
    accentColor: '#FFF3B0',
  },
  giant_cake_boss: {
    type: 'giant_cake_boss',
    name: 'Raja Monster Kue Raksasa',
    maxHp: 1150,
    speed: 10.5,
    nibbleDps: 30,
    bodyColor: '#FFAFCC',
    accentColor: '#FFE066',
  },
  pillow_monster: {
    type: 'pillow_monster',
    name: 'Monster Bantal Tidur',
    maxHp: 175,
    speed: 19,
    nibbleDps: 20,
    bodyColor: '#91A7FF',
    accentColor: '#E5DBFF',
  },
  pajama_boss: {
    type: 'pajama_boss',
    name: 'Raja Monster Piyama Raksasa',
    maxHp: 1250,
    speed: 10,
    nibbleDps: 28,
    bodyColor: '#9775FA',
    accentColor: '#FFE066',
  },
  jelly_alien: {
    type: 'jelly_alien',
    name: 'Alien Jeli Mengantuk',
    maxHp: 110,
    speed: 25,
    nibbleDps: 20,
    bodyColor: '#8CE99A',
    accentColor: '#D8F5A2',
  },
  mini_ufo: {
    type: 'mini_ufo',
    name: 'Monster UFO Mini',
    maxHp: 135,
    speed: 34,
    nibbleDps: 22,
    bodyColor: '#74C0FC',
    accentColor: '#FFD166',
  },
  moon_alien_boss: {
    type: 'moon_alien_boss',
    name: 'Raja Alien Kue Bulan Raksasa',
    maxHp: 1400,
    speed: 10,
    nibbleDps: 30,
    bodyColor: '#B197FC',
    accentColor: '#FFE066',
  },
};

export function rowCenterY(row: number): number {
  return GRID_Y + row * CELL_H + CELL_H / 2 + 10;
}

export function createMonster(id: number, type: MonsterType, row: number): MonsterEntity {
  const cfg = MONSTER_CONFIGS[type];
  const isBoss =
    type === 'giant_cake_boss' || type === 'pajama_boss' || type === 'moon_alien_boss';
  return {
    id,
    type,
    row,
    x: isBoss ? LOGICAL_WIDTH + 95 : LOGICAL_WIDTH + 60,
    y: isBoss ? rowCenterY(row) + 28 : rowCenterY(row),
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    speed: cfg.speed,
    nibbleDps: cfg.nibbleDps,
    state: 'walking',
    stateTimer: 0,
    walkPhase: Math.random() * Math.PI * 2,
    blinkTimer: 1.5 + Math.random() * 2.5,
    isBlinking: false,
    hitReactionTimer: 0,
    slowTimer: 0,
    lastHitBy: null,
    confettiSpawned: false,
    zzzTimer: 0.2,
    isBoss,
    stompTimer: type === 'moon_alien_boss' ? 8.5 : 7.5,
    stompAnimTimer: 0,
    stompTriggered: false,
    fireworkTimer: 0,
    floatOffset: 0,
  };
}

export function updateMonsterVisuals(monster: MonsterEntity, dt: number): void {
  const speedMul = monster.state === 'dancing' ? 3.0 : monster.slowTimer > 0 ? 0.52 : 1;
  monster.walkPhase += dt * (monster.type === 'hungry_beetle' ? 6.2 : 4.2) * speedMul;

  monster.blinkTimer -= dt;
  if (monster.blinkTimer <= 0) {
    if (monster.isBlinking) {
      monster.isBlinking = false;
      monster.blinkTimer = 2.0 + Math.random() * 3.0;
    } else {
      monster.isBlinking = true;
      monster.blinkTimer = 0.14;
    }
  }

  if (monster.hitReactionTimer > 0) {
    monster.hitReactionTimer = Math.max(0, monster.hitReactionTimer - dt);
  }
  if (monster.slowTimer > 0) {
    monster.slowTimer = Math.max(0, monster.slowTimer - dt);
  }
}
