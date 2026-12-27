import { LOGICAL_WIDTH, type ParticleEntity, type PlantType, type SistersState, type StarEntity } from '../types';
import { beginCollectStar, createSunflowerStar, hitTestStar, updateStar } from '../entities/star';
import {
  spawnConfettiBurst,
  spawnFloatingText,
  spawnHeart,
  spawnStarSparkles,
  spawnWaterSplash,
  updateParticles,
} from '../entities/particle';
import { SoundManager } from '../audio/soundManager';

export interface ZenPot {
  id: number;
  x: number;
  y: number;
  plantType: PlantType;
  swayPhase: number;
  blinkTimer: number;
  isBlinking: boolean;
  bloomTimer: number;
  waterAnimTimer: number;
  squashX: number;
  squashY: number;
  squashVel: number;
}

export interface ZenCat {
  active: boolean;
  x: number;
  y: number;
  dir: 1 | -1;
  walkPhase: number;
  purrTimer: number;
  petCooldown: number;
}

const ZEN_POT_PLANTS: PlantType[] = [
  'sunflower',
  'bubble_shooter',
  'pillow_shield',
  'rainbow_flower',
  'sleep_mushroom',
  'lantern_mushroom',
  'rocket_flower',
  'glass_dome',
];

export class ZenGardenEngine {
  public time = 0;
  public wateringCanActive = true;
  public pots: ZenPot[] = [];
  public stars: StarEntity[] = [];
  public particles: ParticleEntity[] = [];
  public cat: ZenCat = {
    active: false,
    x: LOGICAL_WIDTH + 90,
    y: 632,
    dir: -1,
    walkPhase: 0,
    purrTimer: 0,
    petCooldown: 0,
  };
  public sisters: SistersState = {
    salma: { idlePhase: 0, blinkTimer: 2.0, isBlinking: false, cheerTimer: 0, cheerDuration: 1.0, speechText: '' },
    fatimah: { idlePhase: 1.5, blinkTimer: 1.8, isBlinking: false, cheerTimer: 0, cheerDuration: 1.0, speechText: '' },
  };

  private catSpawnTimer = 2.6;
  private nextStarId = 5000;
  private sound: SoundManager;
  private onStarEarned: (amount: number) => void;

  constructor(sound: SoundManager, onStarEarned: (amount: number) => void) {
    this.sound = sound;
    this.onStarEarned = onStarEarned;
    this.initPots();
  }

  private initPots(): void {
    const xs = [375, 585, 795, 1005];
    const ys = [368, 540];
    this.pots = [];
    let idx = 0;
    for (const y of ys) {
      for (const x of xs) {
        this.pots.push({
          id: idx + 1,
          x,
          y,
          plantType: ZEN_POT_PLANTS[idx % ZEN_POT_PLANTS.length],
          swayPhase: idx * 0.9,
          blinkTimer: 1.8 + Math.random() * 2.5,
          isBlinking: false,
          bloomTimer: 0,
          waterAnimTimer: 0,
          squashX: 1,
          squashY: 1,
          squashVel: 0,
        });
        idx++;
      }
    }
  }

  public start(): void {
    this.wateringCanActive = true;
    this.stars = [];
    this.particles = [];
    this.cat.active = false;
    this.catSpawnTimer = 2.5;
    this.initPots();
  }

  public toggleWateringCan(): void {
    this.sound.playButtonClick();
    this.wateringCanActive = !this.wateringCanActive;
  }

  public handleTapLogical(lx: number, ly: number): void {
    // 1. Collect stars first (generous toddler hitbox!)
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const s = this.stars[i];
      if (hitTestStar(s, lx, ly)) {
        beginCollectStar(s);
        this.sound.playStarCollect();
        spawnStarSparkles(this.particles, s.x, s.y, 8);
        return;
      }
    }

    // 2. Pet the cute wandering village cat!
    if (this.cat.active) {
      const dx = lx - this.cat.x;
      const dy = ly - (this.cat.y - 24);
      if (dx * dx + dy * dy <= 76 * 76) {
        this.cat.purrTimer = 2.0;
        this.sound.playCatPurr();
        spawnHeart(this.particles, this.cat.x, this.cat.y - 52);
        spawnHeart(this.particles, this.cat.x - 18, this.cat.y - 40);
        spawnHeart(this.particles, this.cat.x + 18, this.cat.y - 44);
        this.sisters.fatimah.cheerTimer = 1.6;
        this.sisters.fatimah.speechText = 'Meong! ❤️';

        if (this.cat.petCooldown <= 0) {
          this.cat.petCooldown = 3.0;
          spawnFloatingText(this.particles, this.cat.x, this.cat.y - 68, '+30 ⭐');
          for (let k = 0; k < 2; k++) {
            const st = createSunflowerStar(this.nextStarId++, this.cat.x + (k === 0 ? -18 : 18), this.cat.y - 28, true);
            st.value = 15;
            this.stars.push(st);
          }
        }
        return;
      }
    }

    // 3. Water / tap flower pots!
    for (const pot of this.pots) {
      const dx = lx - pot.x;
      const dy = ly - (pot.y - 34);
      if (Math.abs(dx) <= 68 && Math.abs(dy) <= 78) {
        pot.squashX = 1.28;
        pot.squashY = 0.76;
        pot.squashVel = 0;
        pot.bloomTimer = 3.2;
        if (this.wateringCanActive) {
          pot.waterAnimTimer = 0.9;
          this.sound.playWaterSplash();
          spawnWaterSplash(this.particles, pot.x, pot.y - 22, 12);
          spawnConfettiBurst(this.particles, pot.x, pot.y - 44, 7);
          this.sisters.salma.cheerTimer = 1.1;
          this.sisters.salma.speechText = 'Mekar! 🌸';
          for (let k = 0; k < 2; k++) {
            const st = createSunflowerStar(this.nextStarId++, pot.x + (k === 0 ? -16 : 16), pot.y - 44, k === 0);
            st.value = 10;
            this.stars.push(st);
          }
        } else {
          this.sound.playPlant();
          spawnHeart(this.particles, pot.x, pot.y - 52);
        }
        return;
      }
    }
  }

  public update(dt: number): void {
    this.time += dt;

    // Sisters idle & blinking
    for (const s of [this.sisters.salma, this.sisters.fatimah]) {
      s.idlePhase += dt * (s.cheerTimer > 0 ? 4.8 : 2.3);
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.isBlinking = !s.isBlinking;
        s.blinkTimer = s.isBlinking ? 0.14 : 2.2 + Math.random() * 2.8;
      }
      if (s.cheerTimer > 0) {
        s.cheerTimer = Math.max(0, s.cheerTimer - dt);
        if (s.cheerTimer === 0) s.speechText = '';
      }
    }

    // Pots
    for (const pot of this.pots) {
      pot.swayPhase += dt * (pot.bloomTimer > 0 ? 4.2 : 2.4);
      pot.blinkTimer -= dt;
      if (pot.blinkTimer <= 0) {
        pot.isBlinking = !pot.isBlinking;
        pot.blinkTimer = pot.isBlinking ? 0.14 : 2.0 + Math.random() * 3.0;
      }
      if (pot.bloomTimer > 0) pot.bloomTimer = Math.max(0, pot.bloomTimer - dt);
      if (pot.waterAnimTimer > 0) pot.waterAnimTimer = Math.max(0, pot.waterAnimTimer - dt);

      const disp = 1 - pot.squashX;
      pot.squashVel += (disp * 110 - pot.squashVel * 12) * dt;
      pot.squashX += pot.squashVel * dt;
      pot.squashY = 1 + (1 - pot.squashX) * 0.85;
    }

    // Friendly village cat visits every ~8-11s
    if (!this.cat.active) {
      this.catSpawnTimer -= dt;
      if (this.catSpawnTimer <= 0) {
        this.cat.active = true;
        this.cat.dir = Math.random() < 0.5 ? -1 : 1;
        this.cat.x = this.cat.dir === -1 ? LOGICAL_WIDTH + 60 : 210;
        this.cat.y = 638;
        this.cat.purrTimer = 0;
        this.cat.petCooldown = 0;
      }
    } else {
      if (this.cat.petCooldown > 0) this.cat.petCooldown = Math.max(0, this.cat.petCooldown - dt);
      if (this.cat.purrTimer > 0) {
        this.cat.purrTimer = Math.max(0, this.cat.purrTimer - dt);
      } else {
        this.cat.walkPhase += dt * 5.2;
        this.cat.x += this.cat.dir * 68 * dt;
      }
      if ((this.cat.dir === -1 && this.cat.x < 190) || (this.cat.dir === 1 && this.cat.x > LOGICAL_WIDTH + 75)) {
        this.cat.active = false;
        this.catSpawnTimer = 7.5 + Math.random() * 3.5;
      }
    }

    // Update collectible stars (added directly to Star Bank!)
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const st = this.stars[i];
      const collected = updateStar(st, dt);
      if (collected) {
        this.onStarEarned(st.value);
      }
      if (st.state === 'done') this.stars.splice(i, 1);
    }

    updateParticles(this.particles, dt);
  }
}
