import type { MonsterType, ParticleEntity, SistersState } from '../types';
import {
  spawnConfettiBurst,
  spawnFloatingText,
  spawnHeart,
  spawnStarSparkles,
  updateParticles,
} from '../entities/particle';
import { SoundManager } from '../audio/soundManager';

export const MINIGAME_DURATION = 30;

export interface BushSlot {
  id: number;
  x: number;
  y: number;
  occupant: {
    type: MonsterType;
    peekProgress: number; // 0 hidden -> 1 fully up
    timer: number;
    state: 'rising' | 'waiting' | 'hiding' | 'fed';
    fedTimer: number;
    bobPhase: number;
  } | null;
}

const PEEK_MONSTERS: MonsterType[] = ['sleepy_monster', 'hungry_beetle', 'jelly_alien'];

export class MiniGameEngine {
  public time = 0;
  public timeLeft = MINIGAME_DURATION;
  public score = 0;
  public starsEarned = 0;
  public status: 'running' | 'finished' = 'running';
  public slots: BushSlot[] = [];
  public particles: ParticleEntity[] = [];
  public sisters: SistersState = {
    salma: { idlePhase: 0, blinkTimer: 2.0, isBlinking: false, cheerTimer: 0, cheerDuration: 1.0, speechText: '' },
    fatimah: { idlePhase: 1.2, blinkTimer: 1.8, isBlinking: false, cheerTimer: 0, cheerDuration: 1.0, speechText: '' },
  };

  private spawnTimer = 0.65;
  private sound: SoundManager;
  private onFinish: (score: number, starsEarned: number) => void;

  constructor(sound: SoundManager, onFinish: (score: number, starsEarned: number) => void) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.initSlots();
  }

  private initSlots(): void {
    const xs = [380, 680, 980];
    const ys = [310, 462, 612];
    this.slots = [];
    let id = 1;
    for (const y of ys) {
      for (const x of xs) {
        this.slots.push({ id: id++, x, y, occupant: null });
      }
    }
  }

  public start(): void {
    this.timeLeft = MINIGAME_DURATION;
    this.score = 0;
    this.starsEarned = 0;
    this.status = 'running';
    this.particles = [];
    this.spawnTimer = 0.5;
    this.initSlots();
    this.sound.setBgmActive(true);
    // Spawn 2 hungry cute monsters immediately so kids can tap right away!
    this.spawnMonster();
    this.spawnMonster();
  }

  public stop(): void {
    this.sound.setBgmActive(false);
  }

  private spawnMonster(): void {
    const empty = this.slots.filter((s) => s.occupant === null);
    if (empty.length === 0) return;
    const slot = empty[Math.floor(Math.random() * empty.length)];
    const type = PEEK_MONSTERS[Math.floor(Math.random() * PEEK_MONSTERS.length)];
    slot.occupant = {
      type,
      peekProgress: 0,
      timer: 1.85 + Math.random() * 0.7,
      state: 'rising',
      fedTimer: 0,
      bobPhase: Math.random() * Math.PI * 2,
    };
  }

  public handleTapLogical(lx: number, ly: number): void {
    if (this.status !== 'running') return;

    for (const slot of this.slots) {
      const occ = slot.occupant;
      if (!occ || occ.state === 'fed' || occ.peekProgress < 0.25) continue;
      const dx = lx - slot.x;
      const dy = ly - (slot.y - 42);
      if (dx * dx + dy * dy <= 78 * 78) {
        occ.state = 'fed';
        occ.fedTimer = 0.52;
        this.score += 10;
        this.starsEarned += 5;
        this.sound.playCakeFeed();
        spawnConfettiBurst(this.particles, slot.x, slot.y - 54, 14);
        spawnHeart(this.particles, slot.x, slot.y - 68);
        spawnStarSparkles(this.particles, slot.x, slot.y - 50, 6);
        spawnFloatingText(this.particles, slot.x, slot.y - 92, '+10 · +5⭐');

        if (Math.random() < 0.5) {
          this.sisters.salma.cheerTimer = 0.75;
          this.sisters.salma.speechText = 'Yummy! 🧁';
        } else {
          this.sisters.fatimah.cheerTimer = 0.75;
          this.sisters.fatimah.speechText = 'Kenyang! ❤️';
        }
        return;
      }
    }
  }

  public update(dt: number): void {
    this.time += dt;

    for (const s of [this.sisters.salma, this.sisters.fatimah]) {
      s.idlePhase += dt * (s.cheerTimer > 0 ? 5.0 : 2.5);
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.isBlinking = !s.isBlinking;
        s.blinkTimer = s.isBlinking ? 0.14 : 2.0 + Math.random() * 2.8;
      }
      if (s.cheerTimer > 0) {
        s.cheerTimer = Math.max(0, s.cheerTimer - dt);
        if (s.cheerTimer === 0) s.speechText = '';
      }
    }

    updateParticles(this.particles, dt);

    if (this.status !== 'running') return;

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.status = 'finished';
      this.sound.setBgmActive(false);
      this.sound.playWinFanfare();
      spawnConfettiBurst(this.particles, 440, 260, 20);
      spawnConfettiBurst(this.particles, 840, 260, 20);
      this.onFinish(this.score, this.starsEarned);
      return;
    }

    // Spawn 1-3 monsters at a time for lively co-op tapping!
    const activeCount = this.slots.filter((s) => s.occupant !== null).length;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && activeCount < 3) {
      this.spawnMonster();
      this.spawnTimer = 0.65 + Math.random() * 0.45;
    }

    for (const slot of this.slots) {
      const occ = slot.occupant;
      if (!occ) continue;
      occ.bobPhase += dt * 4.5;

      if (occ.state === 'rising') {
        occ.peekProgress = Math.min(1, occ.peekProgress + dt * 4.2);
        if (occ.peekProgress >= 1) occ.state = 'waiting';
      } else if (occ.state === 'waiting') {
        occ.timer -= dt;
        if (occ.timer <= 0) occ.state = 'hiding';
      } else if (occ.state === 'hiding') {
        occ.peekProgress = Math.max(0, occ.peekProgress - dt * 3.8);
        if (occ.peekProgress <= 0) slot.occupant = null;
      } else if (occ.state === 'fed') {
        occ.fedTimer -= dt;
        if (occ.fedTimer <= 0) slot.occupant = null;
      }
    }
  }
}
