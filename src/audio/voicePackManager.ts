import type { VoiceSlotId } from '../types';
import {
  deleteRecordedVoice,
  loadAllRecordedVoices,
  saveRecordedVoice,
  type StoredVoice,
} from './voiceStore';

export interface VoiceSlotMeta {
  id: VoiceSlotId;
  title: string;
  prompt: string;
  icon: string;
  cooldownMs: number;
}

export const VOICE_SLOTS: VoiceSlotMeta[] = [
  {
    id: 'mulai',
    title: 'Mulai Main',
    prompt: '"Ayo main!"',
    icon: '🎉',
    cooldownMs: 1000,
  },
  {
    id: 'hujan_pelangi',
    title: 'Hujan Pelangi',
    prompt: '"Hujan Pelangi!"',
    icon: '🌈',
    cooldownMs: 1000,
  },
  {
    id: 'menang',
    title: 'Menang!',
    prompt: '"Yeay, menang!"',
    icon: '🏆',
    cooldownMs: 1000,
  },
  {
    id: 'tanam',
    title: 'Menanam',
    prompt: '"Semangat!"',
    icon: '🌱',
    cooldownMs: 1500,
  },
  {
    id: 'bintang',
    title: 'Tangkap Bintang',
    prompt: '"Hihi! Bintang!"',
    icon: '⭐',
    cooldownMs: 1500,
  },
  {
    id: 'kucing',
    title: 'Elus Kucing',
    prompt: '"Meong!" / tawa lucu',
    icon: '🐱',
    cooldownMs: 1200,
  },
];

export const MAX_RECORD_MS = 3000;

export type VoiceSource = 'recorded' | 'static' | 'default';

interface StaticManifest {
  files?: Partial<Record<VoiceSlotId, string>>;
}

export class VoicePackManager {
  private enabled = true;
  private recorded = new Map<VoiceSlotId, StoredVoice>();
  private staticFiles: Partial<Record<VoiceSlotId, string>> = {};
  private decodedCache = new Map<string, AudioBuffer>();
  private lastPlayedAt = new Map<VoiceSlotId, number>();

  private activeRecorder: MediaRecorder | null = null;
  private activeStream: MediaStream | null = null;
  private activeRecordSlot: VoiceSlotId | null = null;
  private recordTimerId: number | null = null;
  private meterRafId: number | null = null;
  private meterCtx: AudioContext | null = null;
  private chunks: Blob[] = [];
  private recordStartMs = 0;

  private getAudioCtx: () => AudioContext | null;
  private isMuted: () => boolean;

  constructor(
    getAudioCtx: () => AudioContext | null,
    isMuted: () => boolean,
    initialEnabled = true
  ) {
    this.getAudioCtx = getAudioCtx;
    this.isMuted = isMuted;
    this.enabled = initialEnabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isRecording(): boolean {
    return this.activeRecorder !== null;
  }

  public getRecordingSlot(): VoiceSlotId | null {
    return this.activeRecordSlot;
  }

  public isRecordingSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') &&
      typeof MediaRecorder !== 'undefined'
    );
  }

  public async init(): Promise<void> {
    // 1. Load custom recordings from IndexedDB
    this.recorded = await loadAllRecordedVoices();

    // 2. Load auto-generated static manifest (never throws 404s!)
    try {
      const res = await fetch('./audio/voices/manifest.json', { cache: 'no-cache' });
      if (res.ok) {
        const data = (await res.json()) as StaticManifest;
        if (data && data.files) {
          this.staticFiles = data.files;
        }
      }
    } catch {
      this.staticFiles = {};
    }
  }

  public getSlotSource(slot: VoiceSlotId): VoiceSource {
    if (this.recorded.has(slot)) return 'recorded';
    if (this.staticFiles[slot]) return 'static';
    return 'default';
  }

  public getSlotDurationSec(slot: VoiceSlotId): number | null {
    const rec = this.recorded.get(slot);
    if (!rec) return null;
    return Math.max(0.1, Math.round(rec.durationMs / 100) / 10);
  }

  public playSlot(slot: VoiceSlotId, force = false): boolean {
    if (!force && (!this.enabled || this.isMuted())) return false;
    if (force && this.isMuted()) return false;

    const meta = VOICE_SLOTS.find((s) => s.id === slot);
    const cooldown = meta?.cooldownMs ?? 1200;
    const now = performance.now();
    const last = this.lastPlayedAt.get(slot) ?? -99999;
    if (!force && now - last < cooldown) return false;

    const source = this.getSlotSource(slot);
    if (source === 'default') return false;

    this.lastPlayedAt.set(slot, now);

    if (source === 'recorded') {
      const rec = this.recorded.get(slot);
      if (rec) {
        void this.playBlob(`rec:${slot}:${rec.updatedAt}`, rec.blob);
        return true;
      }
    } else if (source === 'static') {
      const file = this.staticFiles[slot];
      if (file) {
        void this.playStaticUrl(`static:${file}`, `./audio/voices/${file}`);
        return true;
      }
    }

    return false;
  }

  private async playBlob(cacheKey: string, blob: Blob): Promise<void> {
    const ctx = this.getAudioCtx();
    if (ctx && ctx.state === 'running') {
      try {
        let buffer = this.decodedCache.get(cacheKey);
        if (!buffer) {
          const arr = await blob.arrayBuffer();
          buffer = await ctx.decodeAudioData(arr.slice(0));
          this.decodedCache.set(cacheKey, buffer);
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.value = 0.95;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    try {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.volume = 0.95;
      audio.onended = () => URL.revokeObjectURL(url);
      audio.onerror = () => URL.revokeObjectURL(url);
      await audio.play();
    } catch {
      // Ignore autoplay blocks gracefully
    }
  }

  private async playStaticUrl(cacheKey: string, url: string): Promise<void> {
    const ctx = this.getAudioCtx();
    if (ctx && ctx.state === 'running') {
      try {
        let buffer = this.decodedCache.get(cacheKey);
        if (!buffer) {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          buffer = await ctx.decodeAudioData(arr.slice(0));
          this.decodedCache.set(cacheKey, buffer);
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.value = 0.95;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        return;
      } catch {
        // Fallback below
      }
    }

    try {
      const audio = new Audio(url);
      audio.volume = 0.95;
      await audio.play();
    } catch {
      // Ignore missing/blocked playback gracefully
    }
  }

  public async deleteSlot(slot: VoiceSlotId): Promise<void> {
    this.recorded.delete(slot);
    for (const key of Array.from(this.decodedCache.keys())) {
      if (key.startsWith(`rec:${slot}:`)) {
        this.decodedCache.delete(key);
      }
    }
    await deleteRecordedVoice(slot);
  }

  public async startRecording(
    slot: VoiceSlotId,
    onTick: (elapsedMs: number, level: number) => void,
    onDone: (saved: StoredVoice) => void,
    onError: (friendlyMessage: string) => void
  ): Promise<void> {
    this.stopRecording();

    if (!this.isRecordingSupported()) {
      onError('Browser ini belum mendukung rekaman mikrofon. Gunakan Chrome/Safari terbaru atau taruh file .mp3 di folder public/audio/voices/.');
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        onError('Izin mikrofon belum diberikan 😊. Silakan klik "Izinkan / Allow" pada browser untuk merekam suara Salma & Fatimah.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        onError('Mikrofon tidak terdeteksi di perangkat ini. Anda tetap bisa menaruh file .mp3/.wav manual di folder public/audio/voices/.');
      } else {
        onError('Mikrofon sedang tidak bisa dipakai. Coba lagi sebentar ya!');
      }
      return;
    }

    this.activeStream = stream;
    this.activeRecordSlot = slot;
    this.chunks = [];

    const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    let chosenMime = '';
    for (const mime of preferredTypes) {
      if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime)) {
        chosenMime = mime;
        break;
      }
    }

    let recorder: MediaRecorder;
    try {
      recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);
    } catch {
      this.cleanupRecordingResources();
      onError('Format rekaman mikrofon tidak didukung di browser ini.');
      return;
    }

    this.activeRecorder = recorder;
    this.recordStartMs = performance.now();

    // Live audio wave meter
    let analyser: AnalyserNode | null = null;
    let freqData: Uint8Array<ArrayBuffer> | null = null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.meterCtx = new AudioCtx();
        const src = this.meterCtx.createMediaStreamSource(stream);
        analyser = this.meterCtx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      }
    } catch {
      analyser = null;
    }

    const updateMeter = () => {
      if (!this.activeRecorder) return;
      const elapsed = Math.min(MAX_RECORD_MS, performance.now() - this.recordStartMs);
      let level = 0.2;
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        level = Math.min(1, sum / (freqData.length * 140));
      }
      onTick(elapsed, level);
      this.meterRafId = requestAnimationFrame(updateMeter);
    };
    this.meterRafId = requestAnimationFrame(updateMeter);

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) this.chunks.push(ev.data);
    };

    recorder.onstop = async () => {
      const durationMs = Math.max(200, Math.min(MAX_RECORD_MS, performance.now() - this.recordStartMs));
      const mimeType = recorder.mimeType || chosenMime || 'audio/webm';
      const blob = new Blob(this.chunks, { type: mimeType });
      this.cleanupRecordingResources();

      if (blob.size < 100) {
        onError('Suara terlalu singkat, yuk coba rekam lagi!');
        return;
      }

      try {
        // Clear stale cache for this slot
        for (const key of Array.from(this.decodedCache.keys())) {
          if (key.startsWith(`rec:${slot}:`)) this.decodedCache.delete(key);
        }
        const saved = await saveRecordedVoice(slot, blob, durationMs);
        this.recorded.set(slot, saved);
        onDone(saved);
      } catch {
        onError('Gagal menyimpan rekaman suara ke perangkat.');
      }
    };

    recorder.start();
    this.recordTimerId = window.setTimeout(() => {
      this.stopRecording();
    }, MAX_RECORD_MS);
  }

  public stopRecording(): void {
    if (this.recordTimerId !== null) {
      window.clearTimeout(this.recordTimerId);
      this.recordTimerId = null;
    }
    if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
      try {
        this.activeRecorder.stop();
      } catch {
        this.cleanupRecordingResources();
      }
    } else {
      this.cleanupRecordingResources();
    }
  }

  private cleanupRecordingResources(): void {
    if (this.meterRafId !== null) {
      cancelAnimationFrame(this.meterRafId);
      this.meterRafId = null;
    }
    if (this.recordTimerId !== null) {
      window.clearTimeout(this.recordTimerId);
      this.recordTimerId = null;
    }
    if (this.activeStream) {
      this.activeStream.getTracks().forEach((t) => t.stop());
      this.activeStream = null;
    }
    if (this.meterCtx) {
      void this.meterCtx.close().catch(() => undefined);
      this.meterCtx = null;
    }
    this.activeRecorder = null;
    this.activeRecordSlot = null;
  }
}
