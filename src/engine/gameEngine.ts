import {
  GRID_COLS,
  GRID_ROWS,
  GRID_X,
  LOGICAL_WIDTH,
  type BossHudState,
  type GameStatus,
  type HatId,
  type LevelConfig,
  type MonsterEntity,
  type ParticleEntity,
  type PlantEntity,
  type PlantType,
  type ProjectileEntity,
  type SaveData,
  type SisterActorState,
  type SistersState,
  type StarEntity,
  type UISnapshot,
} from '../types';
import { getLevelById } from '../levels/levelData';
import {
  cellToWorld,
  createPlant,
  PLANT_CONFIGS,
  PLANT_ORDER,
  triggerPlantSquash,
  updatePlantAnimation,
} from '../entities/plant';
import { createMonster, MONSTER_CONFIGS, updateMonsterVisuals } from '../entities/monster';
import { createProjectile, updateProjectile } from '../entities/projectile';
import {
  beginCollectStar,
  createFireflyStar,
  createRainbowBonusStar,
  createSkyStar,
  createSunflowerStar,
  hitTestStar,
  updateStar,
} from '../entities/star';
import {
  spawnBalloon,
  spawnBubblePop,
  spawnConfettiBurst,
  spawnFeathers,
  spawnFireworkBurst,
  spawnHeart,
  spawnLeafBurst,
  spawnMeteorStreak,
  spawnNoteParticle,
  spawnRainbowDrop,
  spawnShockwave,
  spawnStarSparkles,
  spawnZzz,
  updateParticles,
} from '../entities/particle';
import { SoundManager } from '../audio/soundManager';
import { logicalToGrid } from './inputHandler';

export const RAINBOW_MAX_COOLDOWN = 20;
export const RAINBOW_DURATION = 5.0;

export interface EngineCallbacks {
  onWin: (levelId: number) => void;
  onRetry: (levelId: number) => void;
  onStarGain: () => void;
}

export class GameEngine {
  public level: LevelConfig;
  public saveData: SaveData;
  public status: GameStatus = 'paused';
  public elapsedTime = 0;
  public bgTime = 0;

  public stars = 150;
  public selectedPlant: PlantType | null = null;
  public shovelActive = false;
  public carryingPlant: { row: number; col: number; type: PlantType; hp: number } | null = null;
  public hoverCell: { row: number; col: number } | null = null;

  public plants: PlantEntity[] = [];
  public monsters: MonsterEntity[] = [];
  public projectiles: ProjectileEntity[] = [];
  public starEntities: StarEntity[] = [];
  public particles: ParticleEntity[] = [];

  public plantCooldowns: Record<PlantType, number> = {
    sunflower: 0,
    bubble_shooter: 0,
    pillow_shield: 0,
    sleep_mushroom: 0,
    rainbow_flower: 0,
    lantern_mushroom: 0,
    rocket_flower: 0,
    glass_dome: 0,
  };

  public rainbowCooldown = 14;
  public rainbowActiveTimer = 0;
  public shakeTimer = 0;
  public sisters: SistersState = {
    salma: {
      idlePhase: 0.4,
      blinkTimer: 2.2,
      isBlinking: false,
      cheerTimer: 0,
      cheerDuration: 1.0,
      speechText: '',
    },
    fatimah: {
      idlePhase: 1.7,
      blinkTimer: 1.6,
      isBlinking: false,
      cheerTimer: 0,
      cheerDuration: 1.0,
      speechText: '',
    },
  };

  private waveIndex = 0;
  private skyStarTimer = 2.6;
  private fireflyTimer = 4.2;
  private rainbowDropTimer = 0;
  private partyConfettiTimer = 0;
  private nextEntityId = 1;
  private sound: SoundManager;
  private callbacks: EngineCallbacks;

  constructor(initialSave: SaveData, sound: SoundManager, callbacks: EngineCallbacks) {
    this.saveData = initialSave;
    this.sound = sound;
    this.callbacks = callbacks;
    this.level = getLevelById(1);
    this.resetBackgroundPreview(1);
  }

  public getEquippedHat(): HatId {
    return this.saveData.equippedHat;
  }

  public setSaveData(data: SaveData): void {
    this.saveData = data;
  }

  public resetBackgroundPreview(levelId: number): void {
    this.level = getLevelById(levelId);
    this.status = 'paused';
    this.plants = [
      createPlant(this.nextEntityId++, 'sunflower', 1, 1),
      createPlant(
        this.nextEntityId++,
        this.level.world === 'moon'
          ? 'rocket_flower'
          : this.level.world === 'night'
          ? 'lantern_mushroom'
          : 'bubble_shooter',
        2,
        2
      ),
      createPlant(
        this.nextEntityId++,
        this.level.world === 'moon' ? 'glass_dome' : 'pillow_shield',
        1,
        3
      ),
    ];
    this.monsters = [];
    this.projectiles = [];
    this.starEntities = [];
    this.particles = [];
    this.selectedPlant = null;
    this.shovelActive = false;
    this.carryingPlant = null;
    this.rainbowActiveTimer = 0;
  }

  public startLevel(levelId: number): void {
    this.level = getLevelById(levelId);
    this.status = 'playing';
    this.elapsedTime = 0;
    this.waveIndex = 0;
    this.stars = this.level.startingStars;
    this.selectedPlant = null;
    this.shovelActive = false;
    this.carryingPlant = null;
    this.hoverCell = null;

    this.plants = [];
    this.monsters = [];
    this.projectiles = [];
    this.starEntities = [];
    this.particles = [];

    for (const type of PLANT_ORDER) {
      this.plantCooldowns[type] = 0;
    }

    const isNight = this.level.world === 'night';
    const isMoon = this.level.world === 'moon';

    this.skyStarTimer = isNight ? 5.2 : 2.2;
    this.fireflyTimer = 3.8;
    this.rainbowCooldown = 12;
    this.rainbowActiveTimer = 0;
    this.rainbowDropTimer = 0;
    this.partyConfettiTimer = 1.2;
    this.shakeTimer = 0;

    // Immediate friendly collectible for Fatimah!
    if (isNight) {
      this.starEntities.push(createFireflyStar(this.nextEntityId++));
    } else {
      const starterStar = createSkyStar(
        this.nextEntityId++,
        this.saveData.goldenSunflowerUnlocked,
        isMoon
      );
      starterStar.y = 140;
      starterStar.targetY = 300;
      this.starEntities.push(starterStar);
    }

    this.sound.setBgmActive(true);
    this.sound.playLevelStart();
  }

  public pause(): void {
    this.status = 'paused';
    this.sound.setBgmActive(false);
  }

  public getAvailablePlants(): PlantType[] {
    if (this.level.isBossLevel) {
      return [...this.level.deck];
    }
    const available = new Set<PlantType>(this.saveData.unlockedPlants);
    if (this.level.world === 'night') {
      available.add('lantern_mushroom');
      available.add('sunflower');
      available.add('bubble_shooter');
      available.add('pillow_shield');
      available.add('sleep_mushroom');
    } else if (this.level.world === 'moon') {
      available.add('sunflower');
      available.add('bubble_shooter');
      available.add('sleep_mushroom');
      available.add('rocket_flower');
      if (this.level.id >= 12) available.add('glass_dome');
    }
    return this.level.deck.filter((t) => available.has(t));
  }

  public selectPlantCard(type: PlantType): void {
    if (this.status !== 'playing') return;
    if (!this.getAvailablePlants().includes(type)) return;
    if (this.plantCooldowns[type] > 0) return;
    if (this.stars < PLANT_CONFIGS[type].cost) return;

    this.sound.playButtonClick();
    if (this.selectedPlant === type) {
      this.selectedPlant = null;
    } else {
      this.selectedPlant = type;
      this.shovelActive = false;
      this.carryingPlant = null;
    }
  }

  public toggleShovel(): void {
    if (this.status !== 'playing') return;
    this.sound.playButtonClick();
    if (this.carryingPlant) {
      this.carryingPlant = null;
      this.shovelActive = false;
      return;
    }
    this.shovelActive = !this.shovelActive;
    if (this.shovelActive) {
      this.selectedPlant = null;
    }
  }

  public triggerRainbowRain(): boolean {
    if (this.status !== 'playing') return false;
    if (this.rainbowCooldown > 0 || this.rainbowActiveTimer > 0) return false;

    const isMoon = this.level.world === 'moon';
    this.rainbowActiveTimer = RAINBOW_DURATION;
    this.rainbowCooldown = RAINBOW_MAX_COOLDOWN;
    this.shakeTimer = 0.25;

    if (isMoon) {
      this.sound.playMeteorShower();
    } else {
      this.sound.playRainbowRain();
    }

    // Every active monster (including Boss!) stops walking and dances happily!
    for (const m of this.monsters) {
      if (m.state === 'walking' || m.state === 'nibbling') {
        m.state = 'dancing';
        m.stateTimer = RAINBOW_DURATION;
        m.stompAnimTimer = 0;
        spawnNoteParticle(this.particles, m.x, m.y - (m.isBoss ? 72 : 26));
      }
    }

    // Fatimah jumps joyfully & waves her hands!
    this.cheerSister(
      this.sisters.fatimah,
      RAINBOW_DURATION,
      isMoon ? 'Bintang! ☄️' : 'Yeay! 🌈'
    );
    this.cheerSister(this.sisters.salma, 1.8, isMoon ? 'Melayang!' : 'Ayo menari!');
    spawnHeart(this.particles, 158, 515);
    spawnStarSparkles(this.particles, 158, 520, 7);

    // Bonus stars for Fatimah!
    const bonusSource = isMoon ? 'meteor' : 'rainbow';
    this.starEntities.push(createRainbowBonusStar(this.nextEntityId++, 0, isMoon, bonusSource));
    this.starEntities.push(createRainbowBonusStar(this.nextEntityId++, 1, isMoon, bonusSource));
    if (isMoon) {
      spawnMeteorStreak(this.particles, LOGICAL_WIDTH);
      spawnMeteorStreak(this.particles, LOGICAL_WIDTH);
    }

    spawnConfettiBurst(this.particles, LOGICAL_WIDTH * 0.35, 220, 14);
    spawnConfettiBurst(this.particles, LOGICAL_WIDTH * 0.65, 200, 14);
    return true;
  }

  public handleMoveLogical(lx: number, ly: number): void {
    if (this.status !== 'playing') {
      this.hoverCell = null;
      return;
    }
    this.hoverCell = logicalToGrid(lx, ly);
  }

  public handleTapLogical(lx: number, ly: number): void {
    if (this.status !== 'playing') return;

    // 1. Stars & Fireflies ALWAYS have priority (multi-touch toddler friendly!)
    for (let i = this.starEntities.length - 1; i >= 0; i--) {
      const s = this.starEntities[i];
      if (hitTestStar(s, lx, ly)) {
        beginCollectStar(s);
        if (s.source === 'firefly') {
          this.sound.playFireflyCollect();
        } else {
          this.sound.playStarCollect();
        }
        spawnStarSparkles(this.particles, s.x, s.y, 9);
        return;
      }
    }

    // 2. Grid interactions for Salma
    const cell = logicalToGrid(lx, ly);
    if (!cell) return;

    const existing = this.getPlantAt(cell.row, cell.col);

    if (this.shovelActive) {
      if (!this.carryingPlant) {
        if (existing) {
          this.carryingPlant = {
            row: existing.row,
            col: existing.col,
            type: existing.type,
            hp: existing.hp,
          };
          this.sound.playShovel();
        } else {
          this.shovelActive = false;
        }
      } else {
        if (cell.row === this.carryingPlant.row && cell.col === this.carryingPlant.col) {
          const idx = this.plants.findIndex(
            (p) => p.row === this.carryingPlant!.row && p.col === this.carryingPlant!.col
          );
          if (idx >= 0) {
            const removed = this.plants[idx];
            const refund = Math.floor(PLANT_CONFIGS[removed.type].cost * 0.5);
            this.stars += refund;
            this.plants.splice(idx, 1);
            spawnLeafBurst(this.particles, removed.x, removed.y, 10);
            this.sound.playShovel();
            this.callbacks.onStarGain();
          }
          this.carryingPlant = null;
          this.shovelActive = false;
        } else if (!existing) {
          const moving = this.getPlantAt(this.carryingPlant.row, this.carryingPlant.col);
          if (moving) {
            moving.row = cell.row;
            moving.col = cell.col;
            const pos = cellToWorld(cell.row, cell.col);
            moving.x = pos.x;
            moving.y = pos.y;
            triggerPlantSquash(moving, 0.26);
            spawnLeafBurst(this.particles, pos.x, pos.y, 8);
            this.sound.playPlant();
          }
          this.carryingPlant = null;
          this.shovelActive = false;
        } else {
          this.carryingPlant = {
            row: existing.row,
            col: existing.col,
            type: existing.type,
            hp: existing.hp,
          };
          this.sound.playShovel();
        }
      }
      return;
    }

    if (this.selectedPlant && !existing) {
      const cfg = PLANT_CONFIGS[this.selectedPlant];
      if (this.stars >= cfg.cost && this.plantCooldowns[this.selectedPlant] <= 0) {
        this.stars -= cfg.cost;
        const plant = createPlant(this.nextEntityId++, this.selectedPlant, cell.row, cell.col);
        this.plants.push(plant);
        this.plantCooldowns[this.selectedPlant] = cfg.cooldown;
        this.selectedPlant = null;
        this.sound.playPlant();
        spawnLeafBurst(this.particles, plant.x, plant.y, 9);
        spawnConfettiBurst(this.particles, plant.x, plant.y - 12, 6);
        this.cheerSister(this.sisters.salma, 1.15, 'Semangat!');
        spawnStarSparkles(this.particles, 78, 492, 5);
      }
    }
  }

  private cheerSister(sister: SisterActorState, duration: number, speech: string): void {
    sister.cheerTimer = duration;
    sister.cheerDuration = duration;
    sister.speechText = speech;
  }

  private updateSister(sister: SisterActorState, dt: number): void {
    sister.idlePhase += dt * (sister.cheerTimer > 0 ? 5.2 : 2.5);
    sister.blinkTimer -= dt;
    if (sister.blinkTimer <= 0) {
      if (sister.isBlinking) {
        sister.isBlinking = false;
        sister.blinkTimer = 2.0 + Math.random() * 3.0;
      } else {
        sister.isBlinking = true;
        sister.blinkTimer = 0.14;
      }
    }
    if (sister.cheerTimer > 0) {
      sister.cheerTimer = Math.max(0, sister.cheerTimer - dt);
      if (sister.cheerTimer === 0) sister.speechText = '';
    }
  }

  public getPlantAt(row: number, col: number): PlantEntity | undefined {
    return this.plants.find((p) => p.row === row && p.col === col);
  }

  public update(dt: number): void {
    this.bgTime += dt;
    this.updateSister(this.sisters.salma, dt);
    this.updateSister(this.sisters.fatimah, dt);

    if (this.status !== 'playing') {
      for (const p of this.plants) updatePlantAnimation(p, dt);
      updateParticles(this.particles, dt);
      return;
    }

    this.elapsedTime += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    for (const type of PLANT_ORDER) {
      if (this.plantCooldowns[type] > 0) {
        this.plantCooldowns[type] = Math.max(0, this.plantCooldowns[type] - dt);
      }
    }

    const isNight = this.level.world === 'night';
    const isMoon = this.level.world === 'moon';

    // Rainbow Rain / Meteor Shower active timer
    if (this.rainbowActiveTimer > 0) {
      this.rainbowActiveTimer = Math.max(0, this.rainbowActiveTimer - dt);
      this.rainbowDropTimer -= dt;
      if (this.rainbowDropTimer <= 0) {
        if (isMoon) {
          this.rainbowDropTimer = 0.16;
          spawnMeteorStreak(this.particles, LOGICAL_WIDTH);
        } else {
          this.rainbowDropTimer = 0.045;
          spawnRainbowDrop(this.particles, LOGICAL_WIDTH);
        }
      }
    } else if (this.rainbowCooldown > 0) {
      this.rainbowCooldown = Math.max(0, this.rainbowCooldown - dt);
    }

    // Subtle festive confetti in Level 5 or after unlocking party mode
    if (this.level.id === 5 || this.saveData.partyModeUnlocked) {
      this.partyConfettiTimer -= dt;
      if (this.partyConfettiTimer <= 0) {
        this.partyConfettiTimer = 3.2;
        spawnConfettiBurst(
          this.particles,
          GRID_X + Math.random() * (GRID_COLS * 120),
          140 + Math.random() * 80,
          5
        );
      }
    }

    // Sky stars (rarer at night, floatier on moon)
    this.skyStarTimer -= dt;
    if (this.skyStarTimer <= 0) {
      this.skyStarTimer = isNight ? 8.6 : 5.4;
      this.starEntities.push(
        createSkyStar(this.nextEntityId++, this.saveData.goldenSunflowerUnlocked, isMoon)
      );
    }

    // Bonus Fireflies at Night for Fatimah to tap!
    if (isNight) {
      this.fireflyTimer -= dt;
      if (this.fireflyTimer <= 0) {
        this.fireflyTimer = 5.4;
        this.starEntities.push(createFireflyStar(this.nextEntityId++));
      }
    }

    // Spawn waves
    while (this.waveIndex < this.level.waves.length) {
      const w = this.level.waves[this.waveIndex];
      if (this.elapsedTime < w.time) break;
      const m = createMonster(this.nextEntityId++, w.type, w.row);
      if (m.isBoss) {
        this.sound.playBossAppear();
        this.shakeTimer = 0.3;
        spawnConfettiBurst(this.particles, LOGICAL_WIDTH - 120, m.y - 60, 18);
      }
      if (this.rainbowActiveTimer > 0) {
        m.state = 'dancing';
        m.stateTimer = this.rainbowActiveTimer;
      }
      this.monsters.push(m);
      this.waveIndex++;
    }

    this.updatePlants(dt, isMoon);
    this.updateProjectiles(dt);
    this.updateMonsters(dt, isMoon);

    for (let i = this.starEntities.length - 1; i >= 0; i--) {
      const s = this.starEntities[i];
      const collected = updateStar(s, dt);
      if (collected) {
        this.stars += s.value;
        this.callbacks.onStarGain();
      }
      if (s.state === 'done') this.starEntities.splice(i, 1);
    }

    updateParticles(this.particles, dt);

    if (this.waveIndex >= this.level.waves.length && this.monsters.length === 0) {
      this.status = 'won';
      this.sound.setBgmActive(false);
      this.sound.playWinFanfare();
      this.cheerSister(this.sisters.salma, 4.0, 'Hore! 🎉');
      this.cheerSister(this.sisters.fatimah, 4.0, 'Yeay! ⭐');
      spawnConfettiBurst(this.particles, LOGICAL_WIDTH * 0.3, 250, 22);
      spawnConfettiBurst(this.particles, LOGICAL_WIDTH * 0.7, 250, 22);
      this.callbacks.onWin(this.level.id);
    }
  }

  private updatePlants(dt: number, lowGravity: boolean): void {
    for (const p of this.plants) {
      updatePlantAnimation(p, dt);
      const cfg = PLANT_CONFIGS[p.type];

      if (p.type === 'sunflower') {
        p.actionTimer -= dt;
        if (p.actionTimer <= 0) {
          p.actionTimer = cfg.actionInterval;
          p.glowTimer = 0.85;
          triggerPlantSquash(p, 0.28);
          this.starEntities.push(
            createSunflowerStar(
              this.nextEntityId++,
              p.x,
              p.y,
              this.saveData.goldenSunflowerUnlocked,
              lowGravity
            )
          );
          spawnStarSparkles(this.particles, p.x, p.y - 26, 6);
        }
      } else if (
        p.type === 'bubble_shooter' ||
        p.type === 'sleep_mushroom' ||
        p.type === 'lantern_mushroom' ||
        p.type === 'rocket_flower'
      ) {
        const rangeLimit = p.type === 'lantern_mushroom' ? 440 : 1600;
        const hasTargetInRow = this.monsters.some((m) => {
          if (m.x <= p.x - 10 || m.x >= LOGICAL_WIDTH + 60) return false;
          if (m.x - p.x > rangeLimit) return false;
          if (m.state !== 'walking' && m.state !== 'nibbling' && m.state !== 'dancing') return false;
          return m.isBoss ? Math.abs(m.row - p.row) <= 1 : m.row === p.row;
        });
        if (hasTargetInRow) {
          p.actionTimer -= dt;
          if (p.actionTimer <= 0) {
            p.actionTimer = cfg.actionInterval;
            triggerPlantSquash(p, 0.24);
            const kind =
              p.type === 'sleep_mushroom'
                ? 'sleep_note'
                : p.type === 'lantern_mushroom'
                ? 'lantern_orb'
                : p.type === 'rocket_flower'
                ? 'rocket_star'
                : 'bubble';
            this.projectiles.push(
              createProjectile(
                this.nextEntityId++,
                kind,
                p.x + 34,
                p.y - 16,
                p.row,
                p.row,
                cfg.damage,
                0,
                lowGravity
              )
            );
            if (kind === 'sleep_note') this.sound.playSleepNote();
            else if (kind === 'rocket_star') this.sound.playRocketShoot();
            else this.sound.playBubbleShoot();
          }
        } else {
          p.actionTimer = Math.min(p.actionTimer, 0.35);
        }
      } else if (p.type === 'rainbow_flower') {
        const rows = [p.row - 1, p.row, p.row + 1].filter((r) => r >= 0 && r < GRID_ROWS);
        const hasTarget = this.monsters.some((m) => {
          if (m.x <= p.x - 10 || m.x >= LOGICAL_WIDTH + 60) return false;
          if (m.state !== 'walking' && m.state !== 'nibbling' && m.state !== 'dancing') return false;
          return m.isBoss ? rows.some((r) => Math.abs(m.row - r) <= 1) : rows.includes(m.row);
        });
        if (hasTarget) {
          p.actionTimer -= dt;
          if (p.actionTimer <= 0) {
            p.actionTimer = cfg.actionInterval;
            triggerPlantSquash(p, 0.3);
            rows.forEach((tr, idx) => {
              this.projectiles.push(
                createProjectile(
                  this.nextEntityId++,
                  'rainbow_bubble',
                  p.x + 36,
                  p.y - 16,
                  p.row,
                  tr,
                  cfg.damage,
                  idx + Math.floor(this.elapsedTime),
                  lowGravity
                )
              );
            });
            this.sound.playBubbleShoot();
          }
        } else {
          p.actionTimer = Math.min(p.actionTimer, 0.35);
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      updateProjectile(pr, dt);

      if (!pr.alive || pr.x > LOGICAL_WIDTH + 50) {
        this.projectiles.splice(i, 1);
        continue;
      }

      for (const m of this.monsters) {
        if (m.state !== 'walking' && m.state !== 'nibbling' && m.state !== 'dancing') continue;
        const rowMatch = m.isBoss ? Math.abs(m.row - pr.row) <= 1 : m.row === pr.row;
        if (!rowMatch) continue;
        const hitX = m.isBoss ? 88 : 38;
        const hitY = m.isBoss ? 115 : 52;
        if (Math.abs(m.x - pr.x) < hitX && Math.abs(m.y - (m.isBoss ? 24 : 14) - pr.y) < hitY) {
          m.hp -= pr.damage;
          m.hitReactionTimer = 0.32;
          m.lastHitBy = pr.kind;
          if (pr.kind === 'sleep_note') m.slowTimer = m.isBoss ? 2.5 : 4.5;
          spawnBubblePop(this.particles, pr.x, pr.y, pr.color);
          this.sound.playBubblePop();
          pr.alive = false;

          if (m.hp <= 0) {
            if (m.isBoss) {
              m.hp = 0;
              m.state = 'happy_full';
              m.stateTimer = m.type === 'moon_alien_boss' ? 3.6 : 3.4;
              m.fireworkTimer = 0.08;
              m.stompAnimTimer = 0;
              if (m.type === 'pajama_boss') {
                this.sound.playBossSnore();
              } else {
                this.sound.playWinFanfare();
              }
              this.cheerSister(this.sisters.salma, 3.6, 'Hore! 🎉');
              this.cheerSister(
                this.sisters.fatimah,
                3.6,
                m.type === 'moon_alien_boss' ? 'Dadah! 🎈' : 'Yeay! 🎆'
              );
              spawnConfettiBurst(this.particles, m.x, m.y - 30, 24);
              if (m.type === 'moon_alien_boss') {
                for (let b = 0; b < 5; b++) spawnBalloon(this.particles, m.x, m.y - 60);
              }
              for (const other of this.monsters) {
                if (!other.isBoss && other.state !== 'sleeping' && other.state !== 'done') {
                  other.state = 'sleeping';
                  other.stateTimer = 1.1;
                }
              }
            } else {
              const isSleep =
                pr.kind === 'sleep_note' || m.type === 'sleepy_monster' || m.type === 'pillow_monster';
              m.state = isSleep ? 'sleeping' : 'happy_full';
              m.stateTimer = 1.05;
              this.sound.playMonsterDefeated(m.state);
              if (isSleep) spawnZzz(this.particles, m.x, m.y);
              else spawnHeart(this.particles, m.x, m.y);
            }
          }
          break;
        }
      }

      if (!pr.alive) this.projectiles.splice(i, 1);
    }
  }

  private updateMonsters(dt: number, isMoon: boolean): void {
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      updateMonsterVisuals(m, dt);

      if (m.state === 'sleeping' || m.state === 'happy_full') {
        m.stateTimer -= dt;
        m.zzzTimer -= dt;

        if (m.isBoss) {
          if (m.type === 'moon_alien_boss') {
            // Laughing & floating happily home on colorful balloons!
            m.floatOffset += 118 * dt;
            if (m.zzzTimer <= 0) {
              m.zzzTimer = 0.35;
              spawnHeart(this.particles, m.x + (Math.random() - 0.5) * 70, m.y - m.floatOffset);
              spawnBalloon(this.particles, m.x, m.y - m.floatOffset - 50);
            }
            m.fireworkTimer -= dt;
            if (m.fireworkTimer <= 0) {
              m.fireworkTimer = 0.45;
              spawnFireworkBurst(
                this.particles,
                Math.max(220, Math.min(LOGICAL_WIDTH - 120, m.x + (Math.random() - 0.5) * 300)),
                140 + Math.random() * 200
              );
              this.sound.playFireworkPop();
            }
          } else if (m.type === 'pajama_boss') {
            // Immediately snoring fast asleep with star fireworks!
            if (m.zzzTimer <= 0) {
              m.zzzTimer = 0.45;
              spawnZzz(this.particles, m.x + 28, m.y - 76);
              if (Math.random() < 0.4) this.sound.playBossSnore();
            }
            m.fireworkTimer -= dt;
            if (m.fireworkTimer <= 0) {
              m.fireworkTimer = 0.44;
              spawnFireworkBurst(
                this.particles,
                Math.max(220, Math.min(LOGICAL_WIDTH - 120, m.x + (Math.random() - 0.5) * 300)),
                150 + Math.random() * 200
              );
              this.sound.playFireworkPop();
            }
          } else {
            // Cake Boss: laugh full -> fall asleep with fireworks
            if (m.stateTimer > 1.8) {
              if (m.zzzTimer <= 0) {
                m.zzzTimer = 0.32;
                spawnHeart(this.particles, m.x + (Math.random() - 0.5) * 80, m.y - 40);
              }
            } else {
              if (m.zzzTimer <= 0) {
                m.zzzTimer = 0.36;
                spawnZzz(this.particles, m.x + 25, m.y - 68);
              }
              m.fireworkTimer -= dt;
              if (m.fireworkTimer <= 0) {
                m.fireworkTimer = 0.42;
                spawnFireworkBurst(
                  this.particles,
                  Math.max(220, Math.min(LOGICAL_WIDTH - 120, m.x + (Math.random() - 0.5) * 320)),
                  150 + Math.random() * 200
                );
                this.sound.playFireworkPop();
              }
            }
          }

          if (m.stateTimer <= 0 && !m.confettiSpawned) {
            m.confettiSpawned = true;
            spawnFireworkBurst(this.particles, m.x, m.y - 40 - m.floatOffset * 0.3);
            spawnConfettiBurst(this.particles, m.x, m.y - 10, 24);
            m.state = 'done';
          }
        } else {
          if (m.zzzTimer <= 0) {
            m.zzzTimer = 0.34;
            if (m.state === 'sleeping') spawnZzz(this.particles, m.x, m.y);
            else spawnHeart(this.particles, m.x, m.y);
          }
          if (m.stateTimer <= 0 && !m.confettiSpawned) {
            m.confettiSpawned = true;
            spawnConfettiBurst(this.particles, m.x, m.y - 12, 18);
            m.state = 'done';
          }
        }

        if (m.state === 'done') this.monsters.splice(i, 1);
        continue;
      }

      if (m.state === 'dancing') {
        m.stateTimer -= dt;
        m.zzzTimer -= dt;
        if (m.zzzTimer <= 0) {
          m.zzzTimer = 0.65;
          spawnNoteParticle(this.particles, m.x, m.y - (m.isBoss ? 72 : 26));
        }
        if (m.stateTimer <= 0 && this.rainbowActiveTimer <= 0) {
          m.state = 'walking';
        }
        continue;
      }

      // Boss stomp / bonus star shower mechanic
      if (m.isBoss && m.x < LOGICAL_WIDTH - 40) {
        if (m.stompAnimTimer > 0) {
          m.stompAnimTimer -= dt;
          if (m.stompAnimTimer <= 0.55 && !m.stompTriggered) {
            m.stompTriggered = true;
            this.shakeTimer = 0.36;
            this.sound.playBossStomp();
            spawnShockwave(this.particles, m.x, m.y + 52);

            // Summon 1-2 cute minions appropriate to each boss
            const minionCount = Math.random() < 0.5 ? 1 : 2;
            for (let k = 0; k < minionCount; k++) {
              const row = Math.floor(Math.random() * GRID_ROWS);
              const kind =
                m.type === 'moon_alien_boss'
                  ? k % 2 === 0
                    ? 'jelly_alien'
                    : 'mini_ufo'
                  : m.type === 'pajama_boss'
                  ? k % 2 === 0
                    ? 'sleepy_monster'
                    : 'pillow_monster'
                  : k % 2 === 0
                  ? 'sleepy_monster'
                  : 'hungry_beetle';
              const mini = createMonster(this.nextEntityId++, kind, row);
              mini.x = Math.min(LOGICAL_WIDTH + 20, m.x + 62 + k * 34);
              this.monsters.push(mini);
            }

            // Bonus stars / fireflies for Fatimah!
            const starCount = m.type === 'moon_alien_boss' ? 4 : 3;
            for (let s = 0; s < starCount; s++) {
              if (m.type === 'pajama_boss' && s === 0) {
                this.starEntities.push(createFireflyStar(this.nextEntityId++));
              } else {
                const star = createSkyStar(this.nextEntityId++, s === 0, isMoon);
                star.y = 60 + Math.random() * 80;
                this.starEntities.push(star);
              }
            }
          }
          continue;
        } else {
          m.stompTimer -= dt;
          if (m.stompTimer <= 0) {
            m.stompTimer = m.type === 'moon_alien_boss' ? 8.5 : 9.5;
            m.stompAnimTimer = 1.1;
            m.stompTriggered = false;
          }
        }
      }

      // Check collision with a plant
      let blockingPlant: PlantEntity | undefined;
      for (const p of this.plants) {
        const rowMatch = m.isBoss ? Math.abs(m.row - p.row) <= 1 : p.row === m.row;
        const reach = m.isBoss ? 92 : 56;
        if (rowMatch && m.x - p.x < reach && m.x - p.x > -24) {
          blockingPlant = p;
          break;
        }
      }

      if (blockingPlant) {
        m.state = 'nibbling';
        blockingPlant.hp -= m.nibbleDps * dt;
        blockingPlant.hitFlash = 0.14;
        if (
          (blockingPlant.type === 'pillow_shield' || blockingPlant.type === 'glass_dome') &&
          Math.random() < dt * 2.2
        ) {
          spawnFeathers(this.particles, blockingPlant.x, blockingPlant.y);
        }
        if (blockingPlant.hp <= 0) {
          const pIdx = this.plants.indexOf(blockingPlant);
          if (pIdx >= 0) {
            spawnLeafBurst(this.particles, blockingPlant.x, blockingPlant.y, 10);
            if (
              this.carryingPlant &&
              this.carryingPlant.row === blockingPlant.row &&
              this.carryingPlant.col === blockingPlant.col
            ) {
              this.carryingPlant = null;
              this.shovelActive = false;
            }
            this.plants.splice(pIdx, 1);
          }
          m.state = 'walking';
        }
      } else {
        m.state = 'walking';
        const slowMul = m.slowTimer > 0 ? 0.5 : 1;
        m.x -= m.speed * slowMul * dt;
      }

      if (m.x < GRID_X - 35) {
        this.status = 'retry';
        this.sound.setBgmActive(false);
        this.sound.playRetryGentle();
        this.callbacks.onRetry(this.level.id);
        return;
      }
    }
  }

  public getProgress(): number {
    if (this.level.waves.length === 0) return 1;
    const lastWaveTime = this.level.waves[this.level.waves.length - 1].time;
    const timeRatio = Math.min(1, this.elapsedTime / Math.max(1, lastWaveTime));
    const waveRatio = this.waveIndex / this.level.waves.length;
    return Math.min(1, Math.max(waveRatio * 0.65, timeRatio * 0.92));
  }

  public getHintText(): string {
    if (this.carryingPlant) {
      return 'Ketuk petak kosong untuk memindahkan, atau ketuk petak asal untuk menghapus (+50% ⭐)';
    }
    if (this.shovelActive) {
      return 'Sekop aktif: ketuk tanaman yang ingin dipindahkan atau dihapus!';
    }
    if (this.selectedPlant) {
      return `Ketuk petak rumput untuk menanam ${PLANT_CONFIGS[this.selectedPlant].name}!`;
    }
    if (this.rainbowActiveTimer > 0) {
      return this.level.world === 'moon'
        ? '☄️ Hujan Bintang Jatuh! Semua alien menari melayang!'
        : '🌈 Hujan Pelangi! Semua monster menari ceria!';
    }
    return '';
  }

  public getSnapshot(): UISnapshot {
    const maxCooldowns: Record<PlantType, number> = {
      sunflower: PLANT_CONFIGS.sunflower.cooldown,
      bubble_shooter: PLANT_CONFIGS.bubble_shooter.cooldown,
      pillow_shield: PLANT_CONFIGS.pillow_shield.cooldown,
      sleep_mushroom: PLANT_CONFIGS.sleep_mushroom.cooldown,
      rainbow_flower: PLANT_CONFIGS.rainbow_flower.cooldown,
      lantern_mushroom: PLANT_CONFIGS.lantern_mushroom.cooldown,
      rocket_flower: PLANT_CONFIGS.rocket_flower.cooldown,
      glass_dome: PLANT_CONFIGS.glass_dome.cooldown,
    };

    return {
      levelId: this.level.id,
      world: this.level.world,
      deck: this.level.deck,
      levelName: this.level.name,
      stars: this.stars,
      progress: this.getProgress(),
      status: this.status,
      selectedPlant: this.selectedPlant,
      shovelActive: this.shovelActive,
      carryingPlant: this.carryingPlant ? this.carryingPlant.type : null,
      plantCooldowns: { ...this.plantCooldowns },
      plantMaxCooldowns: maxCooldowns,
      rainbowCooldown: this.rainbowCooldown,
      rainbowMaxCooldown: RAINBOW_MAX_COOLDOWN,
      rainbowActive: this.rainbowActiveTimer > 0,
      rainbowActiveTimer: this.rainbowActiveTimer,
      rainbowDuration: RAINBOW_DURATION,
      muted: this.sound.isMuted(),
      hintText: this.getHintText(),
      boss: this.getBossHudState(),
      allPlantsAvailable: Boolean(this.level.isBossLevel),
    };
  }

  private getBossHudState(): BossHudState | null {
    const boss = this.monsters.find((m) => m.isBoss);
    if (!boss) return null;
    return {
      active: true,
      type: boss.type,
      name: MONSTER_CONFIGS[boss.type].name,
      hp: Math.max(0, Math.round(boss.hp)),
      maxHp: boss.maxHp,
      state: boss.state,
      stateTimer: boss.stateTimer,
    };
  }
}
