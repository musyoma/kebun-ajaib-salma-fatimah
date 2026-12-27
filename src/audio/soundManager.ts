import type { VoiceSlotId } from '../types';
import { VoicePackManager } from './voicePackManager';

export class SoundManager {
  public readonly voices: VoicePackManager;
  private ctx: AudioContext | null = null;
  private muted: boolean;
  private starCombo = 0;
  private lastStarTime = 0;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmPlaying = false;

  private readonly pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  private readonly bgmMelody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 739.99, 880.0, 659.25,
    523.25, 659.25, 880.0, 783.99,
    659.25, 587.33, 523.25, 0,
  ];
  private readonly bgmBass = [
    261.63, 0, 196.0, 0,
    293.66, 0, 220.0, 0,
    261.63, 0, 220.0, 0,
    196.0, 0, 261.63, 0,
  ];

  constructor(initialMuted = false, initialVoiceEnabled = true) {
    this.muted = initialMuted;
    this.voices = new VoicePackManager(
      () => {
        this.unlock();
        return this.ctx;
      },
      () => this.muted,
      initialVoiceEnabled
    );
  }

  public setVoicePackEnabled(enabled: boolean): void {
    this.voices.setEnabled(enabled);
  }

  public testVoiceSlot(slot: VoiceSlotId): void {
    this.unlock();
    const playedVoice = this.voices.playSlot(slot, true);
    if (playedVoice) return;
    // Fallback to matching cheerful built-in SFX if no voice recorded/static yet
    if (slot === 'mulai') this.playLevelStart(true);
    else if (slot === 'hujan_pelangi') this.playRainbowRain(true);
    else if (slot === 'menang') this.playWinFanfare(true);
    else if (slot === 'tanam') this.playPlant(true);
    else if (slot === 'bintang') this.playStarCollect(true);
    else if (slot === 'kucing') this.playCatPurr(true);
  }

  public playLevelStart(skipVoice = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!skipVoice) this.voices.playSlot('mulai');
    const now = ctx.currentTime;
    this.tone(523.25, 'triangle', now, 0.14, 0.1, 659.25);
    this.tone(783.99, 'sine', now + 0.09, 0.22, 0.1, 1046.5);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopBgmLoop();
    } else if (this.bgmPlaying) {
      this.startBgmLoop();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  public setBgmActive(active: boolean): void {
    this.bgmPlaying = active;
    if (active && !this.muted) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
  }

  private startBgmLoop(): void {
    if (this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.bgmPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const mel = this.bgmMelody[this.bgmStep % this.bgmMelody.length];
      const bass = this.bgmBass[this.bgmStep % this.bgmBass.length];
      if (mel > 0) {
        this.tone(mel, 'sine', now, 0.36, 0.032, mel * 1.003);
      }
      if (bass > 0) {
        this.tone(bass, 'triangle', now, 0.42, 0.025, bass);
      }
      this.bgmStep++;
    }, 390);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private ready(): AudioContext | null {
    if (this.muted) return null;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private tone(
    freqStart: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    volume: number,
    freqEnd?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playButtonClick(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(360, 'triangle', now, 0.08, 0.12, 520);
    this.tone(240, 'sine', now, 0.05, 0.08, 180);
  }

  public playPlant(skipVoice = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!skipVoice) this.voices.playSlot('tanam');
    const now = ctx.currentTime;
    // Warm wooden tap + happy leaf bounce
    this.tone(220, 'triangle', now, 0.09, 0.14, 340);
    this.tone(440, 'sine', now + 0.03, 0.12, 0.09, 587);
  }

  public playShovel(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(320, 'triangle', now, 0.11, 0.1, 190);
    this.tone(480, 'sine', now + 0.05, 0.09, 0.06, 360);
  }

  public playStarCollect(skipVoice = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!skipVoice) this.voices.playSlot('bintang');
    const now = ctx.currentTime;
    if (now - this.lastStarTime < 1.35) {
      this.starCombo = Math.min(this.pentatonic.length - 1, this.starCombo + 1);
    } else {
      this.starCombo = 0;
    }
    this.lastStarTime = now;
    const base = this.pentatonic[this.starCombo];
    this.tone(base, 'sine', now, 0.24, 0.14, base * 1.02);
    this.tone(base * 2, 'triangle', now + 0.03, 0.18, 0.07, base * 2.01);
  }

  public playBubbleShoot(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(280, 'sine', now, 0.09, 0.065, 560);
  }

  public playBubblePop(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(460, 'sine', now, 0.065, 0.075, 920);
    this.tone(720, 'triangle', now + 0.01, 0.04, 0.04, 340);
  }

  public playSleepNote(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(523.25, 'sine', now, 0.2, 0.055, 493.88);
    this.tone(783.99, 'sine', now + 0.05, 0.16, 0.035, 739.99);
  }

  public playRainbowRain(skipVoice = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!skipVoice) this.voices.playSlot('hujan_pelangi');
    const now = ctx.currentTime;
    const arp = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    arp.forEach((freq, i) => {
      this.tone(freq, 'sine', now + i * 0.055, 0.42, 0.11, freq * 1.015);
      this.tone(freq * 1.5, 'triangle', now + i * 0.055 + 0.02, 0.24, 0.04, freq * 1.5);
    });
    // Cheerful bouncy giggle-chime
    const giggle = [784, 988, 880, 1175, 1047];
    giggle.forEach((freq, i) => {
      this.tone(freq, 'sine', now + 0.55 + i * 0.1, 0.13, 0.08, freq * 1.12);
    });
  }

  public playMonsterDefeated(mode: 'sleeping' | 'happy_full'): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (mode === 'sleeping') {
      // Gentle lullaby bell
      this.tone(659.25, 'sine', now, 0.28, 0.075, 659.25);
      this.tone(523.25, 'sine', now + 0.14, 0.35, 0.065, 523.25);
    } else {
      // Happy confetti pop!
      this.tone(523.25, 'triangle', now, 0.1, 0.09, 783.99);
      this.tone(783.99, 'sine', now + 0.06, 0.14, 0.09, 1046.5);
    }
  }

  public playWinFanfare(skipVoice = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!skipVoice) this.voices.playSlot('menang');
    const now = ctx.currentTime;
    const notes = [
      { f: 523.25, t: 0, d: 0.18 },
      { f: 659.25, t: 0.14, d: 0.18 },
      { f: 783.99, t: 0.28, d: 0.18 },
      { f: 1046.5, t: 0.44, d: 0.36 },
      { f: 783.99, t: 0.68, d: 0.16 },
      { f: 1046.5, t: 0.84, d: 0.55 },
    ];
    for (const n of notes) {
      this.tone(n.f, 'triangle', now + n.t, n.d, 0.14, n.f * 1.005);
      this.tone(n.f * 2, 'sine', now + n.t, n.d * 0.8, 0.055, n.f * 2);
    }
  }

  public playRetryGentle(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 523.25, t: 0, d: 0.2 },
      { f: 440.0, t: 0.18, d: 0.2 },
      { f: 392.0, t: 0.36, d: 0.24 },
      { f: 440.0, t: 0.6, d: 0.28 },
    ];
    for (const n of notes) {
      this.tone(n.f, 'sine', now + n.t, n.d, 0.095, n.f * 0.99);
    }
  }

  public playBossAppear(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 261.63, t: 0, d: 0.16 },
      { f: 329.63, t: 0.14, d: 0.16 },
      { f: 392.0, t: 0.28, d: 0.18 },
      { f: 523.25, t: 0.44, d: 0.4 },
    ];
    for (const n of notes) {
      this.tone(n.f, 'triangle', now + n.t, n.d, 0.16, n.f * 1.01);
      this.tone(n.f * 2, 'sine', now + n.t, n.d * 0.7, 0.06, n.f * 2);
    }
  }

  public playBossStomp(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Soft bouncy thump + star sparkle chime
    this.tone(145, 'triangle', now, 0.24, 0.19, 62);
    this.tone(190, 'sine', now + 0.04, 0.18, 0.12, 95);
    this.tone(659.25, 'sine', now + 0.14, 0.22, 0.08, 880);
    this.tone(987.77, 'triangle', now + 0.2, 0.22, 0.06, 1046.5);
  }

  public playFireworkPop(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(240, 'triangle', now, 0.09, 0.12, 680);
    this.tone(783.99, 'sine', now + 0.06, 0.22, 0.08, 1318.5);
    this.tone(1046.5, 'triangle', now + 0.11, 0.2, 0.06, 1567.98);
  }

  public playMeteorShower(): void {
    const ctx = this.ready();
    if (!ctx) return;
    this.voices.playSlot('hujan_pelangi');
    const now = ctx.currentTime;
    const arp = [659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98];
    arp.forEach((f, i) => {
      this.tone(f, 'sine', now + i * 0.06, 0.45, 0.1, f * 0.96);
      this.tone(f * 1.25, 'triangle', now + i * 0.06 + 0.02, 0.26, 0.045, f * 1.22);
    });
    this.tone(392, 'sine', now + 0.4, 0.5, 0.08, 784);
  }

  public playFireflyCollect(): void {
    const ctx = this.ready();
    if (!ctx) return;
    this.voices.playSlot('bintang');
    const now = ctx.currentTime;
    this.tone(880, 'sine', now, 0.22, 0.11, 1174.66);
    this.tone(1318.51, 'sine', now + 0.05, 0.25, 0.08, 1567.98);
  }

  public playRocketShoot(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(320, 'triangle', now, 0.1, 0.09, 780);
    this.tone(980, 'sine', now + 0.04, 0.12, 0.06, 1320);
  }

  public playBossSnore(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Cute gentle comic snore rising & falling softly
    this.tone(130, 'sine', now, 0.36, 0.11, 175);
    this.tone(175, 'triangle', now + 0.34, 0.42, 0.08, 110);
  }

  public playWaterSplash(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(520, 'sine', now, 0.09, 0.08, 760);
    this.tone(680, 'sine', now + 0.05, 0.1, 0.07, 980);
    this.tone(880, 'triangle', now + 0.11, 0.16, 0.08, 1175);
  }

  public playCatPurr(skipVoice = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    if (!skipVoice) this.voices.playSlot('kucing');
    const now = ctx.currentTime;
    // Cozy cute meow + soft happy trill
    this.tone(540, 'sine', now, 0.16, 0.11, 780);
    this.tone(780, 'sine', now + 0.14, 0.22, 0.1, 610);
    this.tone(180, 'triangle', now + 0.08, 0.35, 0.045, 200);
  }

  public playCakeFeed(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.tone(420, 'triangle', now, 0.08, 0.12, 740);
    this.tone(784, 'sine', now + 0.05, 0.14, 0.11, 1046.5);
  }

  public playPurchase(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 'triangle', now + i * 0.055, 0.24, 0.11, f * 1.01);
    });
  }
}
