import { getLevelById, getLevelsByWorld, STICKER_HATS, WORLDS } from '../levels/levelData';
import { APP_VERSION, CHANGELOG_ENTRIES } from '../levels/changelogData';
import { HOME_EXTRA_CATALOG, ROOF_COLOR_CATALOG } from '../levels/decorData';
import { PLANT_CONFIGS, PLANT_ORDER } from '../entities/plant';
import { drawHomePreview } from '../renderer/backgroundRenderer';
import { MAX_RECORD_MS, VOICE_SLOTS, type VoicePackManager } from '../audio/voicePackManager';
import type { HatId, HomeExtraId, RoofColorId, SaveData, VoiceSlotId, WorldId } from '../types';
import { getHatIconSvg, getPlantIconSvg, getSistersTitleSvg } from './icons';

export interface ScreenCallbacks {
  onStartLevel: (levelId: number) => void;
  onOpenLevels: () => void;
  onOpenCollection: () => void;
  onOpenDecor: () => void;
  onOpenStudio: () => void;
  onOpenZen: () => void;
  onOpenMiniGame: () => void;
  onOpenTitle: () => void;
  onEquipHat: (hat: HatId) => void;
  onSelectRoofColor: (id: RoofColorId) => void;
  onToggleHomeExtra: (id: HomeExtraId) => void;
  onToggleVoicePack: () => void;
  onTestVoiceSlot: (slot: VoiceSlotId) => void;
  onToggleMute: () => void;
  onButtonSound: () => void;
}

export class Screens {
  private root: HTMLElement;
  private cb: ScreenCallbacks;
  private activeWorldTab: WorldId = 'day';
  private previewRocket = false;
  private decorRafId: number | null = null;
  private activeVoiceManager: VoicePackManager | null = null;
  private studioMessage = 'Tekan 🔴 Rekam (maks. 3 detik) untuk merekam suara asli Salma & Fatimah!';
  private studioMessageTone: 'info' | 'warn' | 'ok' = 'info';

  constructor(root: HTMLElement, callbacks: ScreenCallbacks) {
    this.root = root;
    this.cb = callbacks;
  }

  private stopDecorPreviewLoop(): void {
    if (this.decorRafId !== null) {
      cancelAnimationFrame(this.decorRafId);
      this.decorRafId = null;
    }
  }

  private stopActiveRecording(): void {
    if (this.activeVoiceManager?.isRecording()) {
      this.activeVoiceManager.stopRecording();
    }
  }

  public hide(): void {
    this.stopDecorPreviewLoop();
    this.stopActiveRecording();
    this.root.innerHTML = '';
    this.root.classList.add('hidden');
  }

  public showTitle(save: SaveData): void {
    this.stopDecorPreviewLoop();
    this.stopActiveRecording();
    this.root.classList.remove('hidden');
    const continueLevel = Math.min(14, save.highestUnlockedLevel);

    this.root.innerHTML = `
      <div class="screen-overlay screen-title">
        <div class="title-corner-actions">
          <button id="title-studio-btn" class="studio-pill-btn" type="button" aria-label="Studio Suara">
            🎙️ Studio Suara
          </button>
          <button id="title-mute-btn" class="icon-wood-btn" type="button" aria-label="Suara">
            ${save.muted ? '🔇' : '🔊'}
          </button>
        </div>

        <div class="title-card wood-panel">
          <div class="title-top-row">
            <div class="bank-pill">💰 Tabungan: <strong>⭐ ${save.starBank}</strong></div>
          </div>
          <div class="title-sisters-wrap compact">
            ${getSistersTitleSvg(save.equippedHat)}
          </div>
          <h1 class="game-title">Kebun Ajaib<br/><span>Salma &amp; Fatimah</span></h1>
          <p class="game-subtitle">Main bersama di 1 layar tablet · Penuh gelembung, bintang &amp;&nbsp;pelangi!&nbsp;🌈</p>

          <div class="title-actions-grid">
            <button id="btn-play-now" class="wood-btn wood-btn-primary" type="button">
              ▶ Main Level ${continueLevel}!
            </button>
            <button id="btn-open-levels" class="wood-btn wood-btn-secondary" type="button">
              🗺️ Pilih Level (14)
            </button>
            <button id="btn-open-zen" class="wood-btn wood-btn-zen" type="button">
              🌸 Taman Santai
            </button>
            <button id="btn-open-minigame" class="wood-btn wood-btn-game" type="button">
              🧁 Mini-Game
            </button>
            <button id="btn-open-decor" class="wood-btn wood-btn-decor" type="button">
              🏠 Hias Rumah
            </button>
            <button id="btn-open-collection" class="wood-btn wood-btn-accent" type="button">
              🎀 Stiker &amp; Topi (${save.unlockedHats.length}/${STICKER_HATS.length})
            </button>
          </div>
        </div>
        <button id="title-version-btn" class="title-version-btn" type="button" aria-label="Lihat catatan pembaruan">
          ${APP_VERSION} · 📋 Pembaruan
        </button>
      </div>
    `;

    this.root.querySelector('#title-studio-btn')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenStudio();
    });
    this.root.querySelector('#title-mute-btn')?.addEventListener('click', () => {
      this.cb.onToggleMute();
      const btn = this.root.querySelector('#title-mute-btn');
      if (btn) btn.textContent = btn.textContent?.trim() === '🔊' ? '🔇' : '🔊';
    });
    this.root.querySelector('#btn-play-now')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onStartLevel(continueLevel);
    });
    this.root.querySelector('#btn-open-levels')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenLevels();
    });
    this.root.querySelector('#btn-open-zen')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenZen();
    });
    this.root.querySelector('#btn-open-minigame')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenMiniGame();
    });
    this.root.querySelector('#btn-open-decor')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenDecor();
    });
    this.root.querySelector('#btn-open-collection')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenCollection();
    });
    this.root.querySelector('#title-version-btn')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.showChangelog(save);
    });
  }

  public showChangelog(save: SaveData): void {
    this.stopDecorPreviewLoop();
    this.root.classList.remove('hidden');

    const entriesHtml = CHANGELOG_ENTRIES.map(
      (entry, idx) => `
      <div class="changelog-entry ${idx === 0 ? 'is-latest' : ''}">
        <div class="changelog-entry-header">
          <span class="changelog-ver">${entry.version}</span>
          <span class="changelog-title">${entry.title}</span>
          <span class="changelog-date">${entry.date}</span>
        </div>
        <ul class="changelog-list">
          ${entry.items.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    `
    ).join('');

    this.root.innerHTML = `
      <div class="screen-overlay screen-modal">
        <div class="board-panel wood-panel changelog-panel">
          <div class="board-header">
            <button id="btn-close-changelog" class="wood-btn wood-btn-small" type="button">⬅ Tutup</button>
            <h2>📋 Catatan Pembaruan (${APP_VERSION})</h2>
            <span class="bank-pill">Terbaru</span>
          </div>
          <div class="changelog-scroll">
            ${entriesHtml}
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-close-changelog')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.showTitle(save);
    });
  }

  public showLevels(save: SaveData, worldTab?: WorldId): void {
    this.root.classList.remove('hidden');
    if (worldTab) this.activeWorldTab = worldTab;
    const worldLevels = getLevelsByWorld(this.activeWorldTab);

    const tabsHtml = WORLDS.map(
      (w) => `
      <button
        type="button"
        class="world-tab-btn ${w.id === this.activeWorldTab ? 'is-active' : ''} tab-${w.id}"
        data-world-id="${w.id}"
      >
        <span class="tab-icon">${w.icon}</span>
        <span class="tab-label">${w.label}</span>
        <span class="tab-range">${w.range}</span>
      </button>
    `
    ).join('');

    const cardsHtml = worldLevels
      .map((lvl) => {
        const isWorldOpener = lvl.id === 1 || lvl.id === 7 || lvl.id === 11;
        const unlocked =
          lvl.id <= save.highestUnlockedLevel || Boolean(lvl.isBossLevel) || isWorldOpener;
        const done = save.completedLevels.includes(lvl.id);
        return `
        <button
          type="button"
          class="level-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${done ? 'is-done' : ''} ${lvl.isBossLevel ? 'level-card-boss' : ''}"
          data-level-id="${lvl.id}"
          ${unlocked ? '' : 'disabled'}
          style="--lvl-sky: ${lvl.palette.skyTop}; --lvl-grass: ${lvl.palette.grassLight};"
        >
          <div class="level-badge ${lvl.isBossLevel ? 'badge-boss' : ''}">
            ${lvl.isBossLevel ? '👑 BOSS LEVEL' : `Level ${lvl.id}`}
          </div>
          <div class="level-name">${lvl.name}</div>
          <div class="level-sub">${lvl.isBossLevel ? `${lvl.subtitle} · Semua siap!` : lvl.subtitle}</div>
          <div class="level-footer">
            ${
              unlocked
                ? done
                  ? '⭐⭐⭐ Selesai!'
                  : lvl.isBossLevel
                  ? '👑 Lawan Boss!'
                  : '▶ Ayo Main!'
                : '🔒 Selesaikan level sebelumnya'
            }
          </div>
        </button>
      `;
      })
      .join('');

    this.root.innerHTML = `
      <div class="screen-overlay screen-board">
        <div class="board-panel wood-panel">
          <div class="board-header">
            <button id="btn-back-title" class="wood-btn wood-btn-small" type="button">⬅ Kembali</button>
            <h2>🗺️ Pilih Level (14 Level)</h2>
            <button id="btn-go-col" class="wood-btn wood-btn-small wood-btn-accent" type="button">🎀 Koleksi</button>
          </div>
          <div class="world-tabs-row">
            ${tabsHtml}
          </div>
          <div class="levels-grid ${worldLevels.length === 4 ? 'grid-2x2' : ''}">
            ${cardsHtml}
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-back-title')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenTitle();
    });
    this.root.querySelector('#btn-go-col')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenCollection();
    });
    this.root.querySelectorAll<HTMLButtonElement>('.world-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onButtonSound();
        this.showLevels(save, btn.dataset.worldId as WorldId);
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('.level-card.is-unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.levelId);
        this.cb.onButtonSound();
        this.cb.onStartLevel(id);
      });
    });
  }

  public showCollection(save: SaveData): void {
    this.root.classList.remove('hidden');

    const plantsHtml = PLANT_ORDER.map((type) => {
      const cfg = PLANT_CONFIGS[type];
      const unlocked = save.unlockedPlants.includes(type);
      return `
        <div class="collection-item ${unlocked ? 'is-unlocked' : 'is-locked'}">
          <div class="collection-icon">${getPlantIconSvg(type, type === 'sunflower' && save.goldenSunflowerUnlocked)}</div>
          <div class="collection-name">${unlocked ? cfg.name : 'Tanaman Misteri'}</div>
          <div class="collection-desc">${unlocked ? cfg.role : 'Menang level untuk membuka!'}</div>
        </div>
      `;
    }).join('');

    const hatsHtml = STICKER_HATS.map((hat) => {
      const unlocked = save.unlockedHats.includes(hat.id);
      const equipped = save.equippedHat === hat.id;
      return `
        <button
          type="button"
          class="collection-item hat-item ${unlocked ? 'is-unlocked' : 'is-locked'} ${equipped ? 'is-equipped' : ''}"
          data-hat-id="${hat.id}"
          ${unlocked ? '' : 'disabled'}
        >
          <div class="collection-icon">${getHatIconSvg(hat.id)}</div>
          <div class="collection-name">${unlocked ? hat.name : 'Topi Rahasia'}</div>
          <div class="collection-desc">${
            unlocked ? (equipped ? '✅ Sedang Dipakai!' : 'Ketuk untuk pakai!') : `Hadiah Level ${hat.unlockLevel}`
          }</div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="screen-overlay screen-board">
        <div class="board-panel wood-panel collection-panel">
          <div class="board-header">
            <button id="btn-back-title" class="wood-btn wood-btn-small" type="button">⬅ Kembali</button>
            <h2>🎀 Koleksi Stiker, Topi &amp; Tanaman</h2>
            <button id="btn-unequip-hat" class="wood-btn wood-btn-small" type="button">
              ${save.equippedHat === 'none' ? 'Tanpa Topi' : 'Lepas Topi'}
            </button>
          </div>
          <div class="collection-scroll">
            <div class="collection-sisters-preview">
              <div class="preview-svg">${getSistersTitleSvg(save.equippedHat)}</div>
              <div class="preview-caption">
                <strong>Pratinjau Salma &amp; Fatimah</strong>
                <span>Topi yang kamu pilih langsung dipakai oleh Salma, Fatimah &amp; tanaman di kebun!</span>
              </div>
            </div>
            <h3 class="section-heading">🎩 Topi &amp; Stiker Lucu (Ketuk untuk dipakai Salma &amp; Fatimah!)</h3>
            <div class="collection-grid hats-grid">
              ${hatsHtml}
            </div>
            <h3 class="section-heading">🌱 Tanaman Kebun Ajaib</h3>
            <div class="collection-grid">
              ${plantsHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-back-title')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenTitle();
    });
    this.root.querySelector('#btn-unequip-hat')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onEquipHat('none');
    });
    this.root.querySelectorAll<HTMLButtonElement>('.hat-item.is-unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hat = btn.dataset.hatId as HatId;
        this.cb.onButtonSound();
        this.cb.onEquipHat(hat);
      });
    });
  }

  public showDecor(save: SaveData): void {
    this.stopDecorPreviewLoop();
    this.root.classList.remove('hidden');

    const roofsHtml = ROOF_COLOR_CATALOG.map((item) => {
      const owned = save.homeDecor.unlockedRoofColors.includes(item.id);
      const equipped = save.homeDecor.roofColor === item.id;
      const canAfford = save.starBank >= item.cost;
      return `
        <button
          type="button"
          class="decor-card ${equipped ? 'is-equipped' : ''} ${!owned && !canAfford ? 'is-cant-afford' : ''}"
          data-roof-id="${item.id}"
        >
          <div class="decor-swatch" style="background: ${item.swatchCss};"></div>
          <div class="decor-name">${item.name}</div>
          <div class="decor-status">
            ${equipped ? '✅ Dipakai' : owned ? 'Pasang' : `Beli ⭐ ${item.cost}`}
          </div>
        </button>
      `;
    }).join('');

    const extrasHtml = HOME_EXTRA_CATALOG.map((item) => {
      const owned = save.homeDecor.unlockedExtras.includes(item.id);
      const equipped = save.homeDecor.extras.includes(item.id);
      const canAfford = save.starBank >= item.cost;
      return `
        <button
          type="button"
          class="decor-card ${equipped ? 'is-equipped' : ''} ${!owned && !canAfford ? 'is-cant-afford' : ''}"
          data-extra-id="${item.id}"
        >
          <div class="decor-emoji">${item.icon}</div>
          <div class="decor-name">${item.name}</div>
          <div class="decor-status">
            ${equipped ? '✅ Terpasang' : owned ? 'Pasang' : `Beli ⭐ ${item.cost}`}
          </div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="screen-overlay screen-board">
        <div class="board-panel wood-panel decor-panel">
          <div class="board-header">
            <button id="btn-back-title" class="wood-btn wood-btn-small" type="button">⬅ Kembali</button>
            <h2>🏠 Hias Rumah Kue &amp; Roket</h2>
            <div class="bank-pill">⭐ Tabungan: <strong>${save.starBank}</strong></div>
          </div>
          <div class="decor-layout">
            <div class="decor-preview-col">
              <div class="decor-preview-box">
                <canvas id="home-preview-canvas" width="260" height="340"></canvas>
              </div>
              <div class="preview-toggle-row">
                <button id="btn-prev-house" class="wood-btn wood-btn-small ${!this.previewRocket ? 'wood-btn-primary' : ''}" type="button">🏠 Rumah Kue</button>
                <button id="btn-prev-rocket" class="wood-btn wood-btn-small ${this.previewRocket ? 'wood-btn-secondary' : ''}" type="button">🚀 Roket Kue</button>
              </div>
            </div>
            <div class="decor-options-col">
              <h3 class="section-heading">🎨 Warna Atap / Bodi</h3>
              <div class="decor-grid">
                ${roofsHtml}
              </div>
              <h3 class="section-heading">✨ Hiasan Tambahan</h3>
              <div class="decor-grid">
                ${extrasHtml}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-back-title')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenTitle();
    });
    this.root.querySelector('#btn-prev-house')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.previewRocket = false;
      this.showDecor(save);
    });
    this.root.querySelector('#btn-prev-rocket')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.previewRocket = true;
      this.showDecor(save);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-roof-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onSelectRoofColor(btn.dataset.roofId as RoofColorId);
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-extra-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onToggleHomeExtra(btn.dataset.extraId as HomeExtraId);
      });
    });

    const pCanvas = this.root.querySelector('#home-preview-canvas') as HTMLCanvasElement | null;
    if (pCanvas) {
      const pCtx = pCanvas.getContext('2d');
      if (pCtx) {
        const start = performance.now();
        const renderPreview = (now: number) => {
          drawHomePreview(
            pCtx,
            pCanvas.width,
            pCanvas.height,
            save.homeDecor,
            this.previewRocket,
            (now - start) / 1000
          );
          this.decorRafId = requestAnimationFrame(renderPreview);
        };
        this.decorRafId = requestAnimationFrame(renderPreview);
      }
    }
  }

  public showVoiceStudio(save: SaveData, voiceManager: VoicePackManager): void {
    this.stopDecorPreviewLoop();
    this.activeVoiceManager = voiceManager;
    this.root.classList.remove('hidden');

    const recordingSlot = voiceManager.getRecordingSlot();
    const supported = voiceManager.isRecordingSupported();
    const bannerMsg = !supported
      ? 'Browser ini belum mendukung rekaman mikrofon. Anda tetap bisa menaruh file .mp3/.wav di public/audio/voices/.'
      : this.studioMessage;
    const bannerTone = !supported ? 'warn' : this.studioMessageTone;

    const cardsHtml = VOICE_SLOTS.map((slot) => {
      const source = voiceManager.getSlotSource(slot.id);
      const dur = voiceManager.getSlotDurationSec(slot.id);
      const isRec = recordingSlot === slot.id;
      const badge =
        source === 'recorded'
          ? `🎙️ Rekaman Sendiri${dur ? ` (${dur}d)` : ''}`
          : source === 'static'
          ? '📁 File Statis'
          : '🎵 Suara Bawaan';

      return `
        <div class="voice-card ${isRec ? 'is-recording' : ''} src-${source}" data-slot="${slot.id}">
          <div class="voice-card-top">
            <span class="voice-slot-icon">${slot.icon}</span>
            <div class="voice-slot-info">
              <div class="voice-slot-title">${slot.title}</div>
              <div class="voice-slot-prompt">Contoh: ${slot.prompt}</div>
            </div>
          </div>
          <div class="voice-source-badge">${badge}</div>
          <div class="voice-meter-wrap ${isRec ? 'is-visible' : ''}">
            <div class="voice-wave-bars">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
            <div class="voice-timer-track">
              <div class="voice-timer-fill" id="timer-fill-${slot.id}"></div>
            </div>
          </div>
          <div class="voice-card-actions">
            <button
              type="button"
              class="voice-btn ${isRec ? 'voice-btn-stop' : 'voice-btn-record'}"
              data-action="record"
              data-slot="${slot.id}"
            >
              ${isRec ? '⏹️ Stop' : '🔴 Rekam'}
            </button>
            <button
              type="button"
              class="voice-btn voice-btn-test"
              data-action="test"
              data-slot="${slot.id}"
            >
              ▶️ Tes
            </button>
            <button
              type="button"
              class="voice-btn voice-btn-delete"
              data-action="delete"
              data-slot="${slot.id}"
              ${source === 'recorded' ? '' : 'disabled'}
              aria-label="Hapus rekaman ${slot.title}"
            >
              🗑️
            </button>
          </div>
        </div>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="screen-overlay screen-board">
        <div class="board-panel wood-panel studio-panel">
          <div class="board-header">
            <button id="btn-back-title" class="wood-btn wood-btn-small" type="button">⬅ Kembali</button>
            <h2>🎙️ Studio Suara Salma &amp; Fatimah</h2>
            <button
              id="btn-toggle-voicepack"
              class="wood-btn wood-btn-small ${save.voicePackEnabled ? 'wood-btn-primary' : ''}"
              type="button"
            >
              ${save.voicePackEnabled ? '🔊 Suara Asli: AKTIF' : '🔇 Suara Asli: NONAKTIF'}
            </button>
          </div>
          <div class="studio-banner tone-${bannerTone}">
            ${bannerMsg}
          </div>
          <div class="voice-slots-grid">
            ${cardsHtml}
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-back-title')?.addEventListener('click', () => {
      this.stopActiveRecording();
      this.cb.onButtonSound();
      this.cb.onOpenTitle();
    });

    this.root.querySelector('#btn-toggle-voicepack')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onToggleVoicePack();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-action="test"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.slot as VoiceSlotId;
        this.cb.onTestVoiceSlot(slot);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slot = btn.dataset.slot as VoiceSlotId;
        await voiceManager.deleteSlot(slot);
        this.studioMessage = 'Rekaman dihapus! Slot kembali memakai suara bawaan.';
        this.studioMessageTone = 'info';
        this.cb.onButtonSound();
        this.showVoiceStudio(save, voiceManager);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-action="record"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.slot as VoiceSlotId;
        if (voiceManager.getRecordingSlot() === slot) {
          voiceManager.stopRecording();
          return;
        }
        this.studioMessage = 'Sedang merekam... Ayo bersuara ceria! (otomatis berhenti 3 detik)';
        this.studioMessageTone = 'info';

        void voiceManager
          .startRecording(
            slot,
            (elapsedMs, level) => {
              const fill = this.root.querySelector(`#timer-fill-${slot}`) as HTMLElement | null;
              if (fill) fill.style.width = `${Math.min(100, (elapsedMs / MAX_RECORD_MS) * 100)}%`;
              const card = this.root.querySelector(`.voice-card[data-slot="${slot}"]`);
              if (card) {
                card.querySelectorAll<HTMLElement>('.voice-wave-bars span').forEach((bar, i) => {
                  const wobble = 0.55 + Math.abs(Math.sin(elapsedMs * 0.015 + i * 1.1)) * 0.45;
                  const h = Math.max(6, Math.round((8 + level * 20) * wobble));
                  bar.style.height = `${h}px`;
                });
              }
            },
            () => {
              this.studioMessage = 'Yeay! Rekaman suara berhasil disimpan otomatis! Tekan ▶️ Tes untuk mendengar.';
              this.studioMessageTone = 'ok';
              this.showVoiceStudio(save, voiceManager);
            },
            (friendlyMsg) => {
              this.studioMessage = friendlyMsg;
              this.studioMessageTone = 'warn';
              this.showVoiceStudio(save, voiceManager);
            }
          )
          .then(() => {
            if (voiceManager.isRecording()) {
              this.showVoiceStudio(save, voiceManager);
            }
          });
      });
    });
  }

  public showMiniGameResult(score: number, starsEarned: number, bestScore: number): void {
    this.stopDecorPreviewLoop();
    this.root.classList.remove('hidden');
    this.root.innerHTML = `
      <div class="screen-overlay screen-modal">
        <div class="modal-card wood-panel modal-win">
          <div class="modal-stars">🧁🎉⭐</div>
          <h2>Pesta Kue Selesai!</h2>
          <p class="modal-sub">Hebat sekali, Salma &amp; Fatimah! Semua monster pulang kekenyangan!</p>
          <div class="reward-row">
            <div class="reward-box">
              <div class="reward-label">Skor Pesta Kue</div>
              <div class="big-stat">${score}</div>
              <div class="reward-label">Rekor: ${bestScore}</div>
            </div>
            <div class="reward-box">
              <div class="reward-label">Tabungan Bintang</div>
              <div class="big-stat">+${starsEarned} ⭐</div>
              <div class="reward-label">Tersimpan otomatis!</div>
            </div>
          </div>
          <div class="modal-actions">
            <button id="btn-mg-again" class="wood-btn wood-btn-primary" type="button">↻ Main Lagi!</button>
            <button id="btn-mg-decor" class="wood-btn wood-btn-decor" type="button">🏠 Hias Rumah</button>
            <button id="btn-mg-home" class="wood-btn wood-btn-secondary" type="button">⬅ Menu</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-mg-again')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenMiniGame();
    });
    this.root.querySelector('#btn-mg-decor')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenDecor();
    });
    this.root.querySelector('#btn-mg-home')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenTitle();
    });
  }

  public showWinModal(levelId: number, save: SaveData): void {
    this.root.classList.remove('hidden');
    const level = getLevelById(levelId);
    const hasNext = levelId < 14;
    const hatRewardHtml =
      level.reward.hat !== 'none'
        ? `<div class="reward-box">
            <div class="reward-icon">${getHatIconSvg(level.reward.hat)}</div>
            <div class="reward-label">Topi Lucu</div>
            <div class="reward-name">${level.reward.hatText}</div>
          </div>`
        : `<div class="reward-box">
            <div class="reward-icon"><div class="trophy-emoji">⭐</div></div>
            <div class="reward-label">Progres</div>
            <div class="reward-name">${level.reward.hatText}</div>
          </div>`;

    const plantRewardIcon = level.reward.unlockedPlant
      ? getPlantIconSvg(level.reward.unlockedPlant, false)
      : level.reward.goldenSunflower
      ? getPlantIconSvg('sunflower', true)
      : `<div class="trophy-emoji">🏆</div>`;

    this.root.innerHTML = `
      <div class="screen-overlay screen-modal">
        <div class="modal-card wood-panel modal-win">
          <div class="modal-stars">⭐⭐⭐</div>
          <h2>${level.reward.headline}</h2>
          <p class="modal-sub">Hebat sekali, Salma &amp; Fatimah! Bonus <strong>+100 ⭐ Tabungan Bintang</strong>!</p>

          <div class="reward-row">
            <div class="reward-box">
              <div class="reward-icon">${plantRewardIcon}</div>
              <div class="reward-label">Hadiah Kebun</div>
              <div class="reward-name">${level.reward.plantText}</div>
            </div>
            ${hatRewardHtml}
          </div>

          <div class="modal-actions">
            ${
              hasNext
                ? `<button id="btn-next-level" class="wood-btn wood-btn-primary" type="button">
                    ▶ Level ${levelId + 1} Yuk!
                  </button>`
                : `<button id="btn-replay-level" class="wood-btn wood-btn-primary" type="button">
                    🎉 Main Lagi Level ${levelId}!
                  </button>`
            }
            <button id="btn-modal-minigame" class="wood-btn wood-btn-game" type="button">
              🧁 Mini-Game!
            </button>
            <button id="btn-modal-collection" class="wood-btn wood-btn-accent" type="button">
              🎀 Koleksi (${save.unlockedHats.length}/${STICKER_HATS.length})
            </button>
            <button id="btn-modal-home" class="wood-btn wood-btn-secondary" type="button">
              🏠 Menu
            </button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-next-level')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onStartLevel(levelId + 1);
    });
    this.root.querySelector('#btn-replay-level')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onStartLevel(levelId);
    });
    this.root.querySelector('#btn-modal-minigame')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenMiniGame();
    });
    this.root.querySelector('#btn-modal-collection')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenCollection();
    });
    this.root.querySelector('#btn-modal-home')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenTitle();
    });
  }

  public showRetryModal(levelId: number): void {
    this.root.classList.remove('hidden');
    const level = getLevelById(levelId);

    this.root.innerHTML = `
      <div class="screen-overlay screen-modal">
        <div class="modal-card wood-panel modal-retry">
          <div class="modal-stars">🧁🎈</div>
          <h2>Ups! Pesta Kue Duluan!</h2>
          <p class="modal-sub">
            Para Monster sudah sampai depan Rumah Kue di <strong>${level.name}</strong>.<br/>
            Tidak apa-apa! Ayo coba lagi sama-sama yuk!
          </p>
          <div class="modal-actions">
            <button id="btn-retry-now" class="wood-btn wood-btn-primary" type="button">
              ↻ Coba Lagi!
            </button>
            <button id="btn-retry-levels" class="wood-btn wood-btn-secondary" type="button">
              🗺️ Pilih Level
            </button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-retry-now')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onStartLevel(levelId);
    });
    this.root.querySelector('#btn-retry-levels')?.addEventListener('click', () => {
      this.cb.onButtonSound();
      this.cb.onOpenLevels();
    });
  }
}
