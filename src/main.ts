import './style.css';
import { SoundManager } from './audio/soundManager';
import { GameEngine } from './engine/gameEngine';
import { computeCanvasTransform, InputHandler, type CanvasTransform } from './engine/inputHandler';
import { MiniGameEngine } from './engine/miniGameEngine';
import { ZenGardenEngine } from './engine/zenGardenEngine';
import { GameRenderer } from './renderer/gameRenderer';
import { MiniGameRenderer } from './renderer/miniGameRenderer';
import { ZenGardenRenderer } from './renderer/zenGardenRenderer';
import {
  addStarBank,
  buyOrEquipRoofColor,
  buyOrToggleHomeExtra,
  loadSaveData,
  recordLevelWin,
  recordMiniGameScore,
  saveProgress,
} from './state/storage';
import type { GameScreen, HatId, HomeExtraId, RoofColorId, SaveData } from './types';
import { HUD } from './ui/hud';
import { Screens } from './ui/screens';

// Block accidental context menu / zoom / dblclick on tablets for toddlers
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hudLayer = document.getElementById('hud-layer') as HTMLElement;
const screenLayer = document.getElementById('screen-layer') as HTMLElement;
const rotateHint = document.getElementById('rotate-hint') as HTMLElement;
const dismissRotateBtn = document.getElementById('dismiss-rotate-btn') as HTMLButtonElement;

// Extra lightweight mode HUD bar for Zen Garden & Mini-Game
const modeHudEl = document.createElement('div');
modeHudEl.className = 'mode-hud-bar hidden';
document.getElementById('app')?.appendChild(modeHudEl);

dismissRotateBtn.addEventListener('click', () => {
  rotateHint.classList.add('dismissed');
});

let saveData: SaveData = loadSaveData();
let currentScreen: GameScreen = 'title';
let transform: CanvasTransform = computeCanvasTransform(window.innerWidth, window.innerHeight);

const sound = new SoundManager(saveData.muted, saveData.voicePackEnabled);
void sound.voices.init();
const renderer = new GameRenderer(canvas);
const zenRenderer = new ZenGardenRenderer(canvas);
const miniGameRenderer = new MiniGameRenderer(canvas);

function resizeCanvas(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  transform = computeCanvasTransform(w, h);
  canvas.width = Math.max(1, Math.round(w * transform.dpr));
  canvas.height = Math.max(1, Math.round(h * transform.dpr));
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));
resizeCanvas();

let hud: HUD;
let screens: Screens;

const engine = new GameEngine(saveData, sound, {
  onWin: (levelId) => {
    const res = recordLevelWin(saveData, levelId);
    saveData = res.save;
    engine.setSaveData(saveData);
    hud.hide();
    screens.showWinModal(levelId, saveData);
  },
  onRetry: (levelId) => {
    hud.hide();
    screens.showRetryModal(levelId);
  },
  onStarGain: () => {
    hud.pulseStarCounter();
  },
});

const zenEngine = new ZenGardenEngine(sound, (amount) => {
  saveData = addStarBank(saveData, amount);
  engine.setSaveData(saveData);
  updateZenHud();
});

const miniGameEngine = new MiniGameEngine(sound, (score, starsEarned) => {
  saveData = recordMiniGameScore(saveData, score, starsEarned);
  engine.setSaveData(saveData);
  modeHudEl.classList.add('hidden');
  screens.showMiniGameResult(score, starsEarned, saveData.miniGameBestScore);
});

function bindModeBtn(el: Element | null, fn: () => void): void {
  if (!el) return;
  let lastPointerDownAt = 0;
  el.addEventListener('pointerdown', (e) => {
    const pe = e as PointerEvent;
    if (pe.pointerType === 'mouse' && pe.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    lastPointerDownAt = performance.now();
    sound.unlock();
    fn();
  });
  el.addEventListener('click', (e) => {
    const me = e as MouseEvent;
    if (me.detail === 0 && performance.now() - lastPointerDownAt > 500) {
      sound.unlock();
      fn();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  });
}

function buildZenHud(): void {
  modeHudEl.classList.remove('hidden');
  modeHudEl.innerHTML = `
    <div class="mode-hud-group">
      <div class="mode-stat-pill" id="zen-bank-pill">💰 ⭐ ${saveData.starBank}</div>
      <button id="zen-water-btn" class="mode-tool-btn ${zenEngine.wateringCanActive ? 'is-active' : ''}" type="button">
        🚿 Alat Penyiram
      </button>
      <div class="mode-stat-pill">🌸 Taman Santai · Tap pot &amp; kucing!</div>
    </div>
    <div class="mode-hud-group">
      <button id="mode-mute-btn" class="icon-wood-btn" type="button" aria-label="Suara">${saveData.muted ? '🔇' : '🔊'}</button>
      <button id="mode-home-btn" class="icon-wood-btn" type="button" aria-label="Menu">🏠</button>
    </div>
  `;
  bindModeBtn(modeHudEl.querySelector('#zen-water-btn'), () => {
    zenEngine.toggleWateringCan();
    updateZenHud();
  });
  bindModeBtn(modeHudEl.querySelector('#mode-mute-btn'), () => {
    toggleMute();
    updateZenHud();
  });
  bindModeBtn(modeHudEl.querySelector('#mode-home-btn'), () => {
    sound.playButtonClick();
    navigateTo('title');
  });
}

function updateZenHud(): void {
  const bank = modeHudEl.querySelector('#zen-bank-pill');
  if (bank) bank.textContent = `💰 ⭐ ${saveData.starBank}`;
  const water = modeHudEl.querySelector('#zen-water-btn');
  if (water) water.classList.toggle('is-active', zenEngine.wateringCanActive);
  const mute = modeHudEl.querySelector('#mode-mute-btn');
  if (mute) mute.textContent = saveData.muted ? '🔇' : '🔊';
}

function buildMiniGameHud(): void {
  modeHudEl.classList.remove('hidden');
  modeHudEl.innerHTML = `
    <div class="mode-hud-group">
      <div class="mode-stat-pill" id="mg-time-pill">⏱️ 30d</div>
      <div class="mode-stat-pill" id="mg-score-pill">🧁 Skor: 0</div>
      <div class="mode-stat-pill" id="mg-star-pill">⭐ +0</div>
    </div>
    <div class="mode-hud-group">
      <button id="mode-mute-btn" class="icon-wood-btn" type="button" aria-label="Suara">${saveData.muted ? '🔇' : '🔊'}</button>
      <button id="mode-home-btn" class="icon-wood-btn" type="button" aria-label="Menu">🏠</button>
    </div>
  `;
  bindModeBtn(modeHudEl.querySelector('#mode-mute-btn'), () => {
    toggleMute();
    updateMiniGameHud();
  });
  bindModeBtn(modeHudEl.querySelector('#mode-home-btn'), () => {
    sound.playButtonClick();
    miniGameEngine.stop();
    navigateTo('title');
  });
}

function updateMiniGameHud(): void {
  const t = modeHudEl.querySelector('#mg-time-pill');
  if (t) t.textContent = `⏱️ ${Math.ceil(miniGameEngine.timeLeft)}d`;
  const sc = modeHudEl.querySelector('#mg-score-pill');
  if (sc) sc.textContent = `🧁 Skor: ${miniGameEngine.score}`;
  const st = modeHudEl.querySelector('#mg-star-pill');
  if (st) st.textContent = `⭐ +${miniGameEngine.starsEarned}`;
  const mute = modeHudEl.querySelector('#mode-mute-btn');
  if (mute) mute.textContent = saveData.muted ? '🔇' : '🔊';
}

function navigateTo(screen: GameScreen): void {
  currentScreen = screen;
  modeHudEl.classList.add('hidden');
  miniGameEngine.stop();

  if (screen === 'title') {
    engine.pause();
    engine.resetBackgroundPreview(Math.min(14, saveData.highestUnlockedLevel));
    hud.hide();
    screens.showTitle(saveData);
  } else if (screen === 'levels') {
    engine.pause();
    hud.hide();
    screens.showLevels(saveData);
  } else if (screen === 'collection') {
    engine.pause();
    hud.hide();
    screens.showCollection(saveData);
  } else if (screen === 'decor') {
    engine.pause();
    hud.hide();
    screens.showDecor(saveData);
  } else if (screen === 'studio') {
    engine.pause();
    hud.hide();
    screens.showVoiceStudio(saveData, sound.voices);
  } else if (screen === 'zen') {
    engine.pause();
    hud.hide();
    screens.hide();
    zenEngine.start();
    buildZenHud();
  } else if (screen === 'minigame') {
    engine.pause();
    hud.hide();
    screens.hide();
    miniGameEngine.start();
    buildMiniGameHud();
  } else {
    screens.hide();
    hud.show();
  }
}

function toggleMute(): void {
  const muted = sound.toggleMute();
  saveData = { ...saveData, muted };
  saveProgress(saveData);
  engine.setSaveData(saveData);
}

function equipHat(hat: HatId): void {
  saveData = { ...saveData, equippedHat: hat };
  saveProgress(saveData);
  engine.setSaveData(saveData);
  if (currentScreen === 'collection') {
    screens.showCollection(saveData);
  }
}

function handleRoofColor(id: RoofColorId): void {
  const res = buyOrEquipRoofColor(saveData, id);
  if (res.ok) {
    saveData = res.save;
    engine.setSaveData(saveData);
    if (res.purchased) sound.playPurchase();
    else sound.playButtonClick();
    screens.showDecor(saveData);
  } else {
    sound.playRetryGentle();
  }
}

function handleHomeExtra(id: HomeExtraId): void {
  const res = buyOrToggleHomeExtra(saveData, id);
  if (res.ok) {
    saveData = res.save;
    engine.setSaveData(saveData);
    if (res.purchased) sound.playPurchase();
    else sound.playButtonClick();
    screens.showDecor(saveData);
  } else {
    sound.playRetryGentle();
  }
}

function handleToggleVoicePack(): void {
  const nextEnabled = !saveData.voicePackEnabled;
  saveData = { ...saveData, voicePackEnabled: nextEnabled };
  saveProgress(saveData);
  sound.setVoicePackEnabled(nextEnabled);
  if (currentScreen === 'studio') {
    screens.showVoiceStudio(saveData, sound.voices);
  }
}

hud = new HUD(hudLayer, {
  onSelectPlant: (type) => {
    sound.unlock();
    engine.selectPlantCard(type);
  },
  onToggleShovel: () => {
    sound.unlock();
    engine.toggleShovel();
  },
  onTriggerRainbow: () => {
    sound.unlock();
    engine.triggerRainbowRain();
  },
  onToggleMute: () => {
    sound.unlock();
    toggleMute();
  },
  onOpenMenu: () => {
    sound.unlock();
    sound.playButtonClick();
    navigateTo('title');
  },
});

screens = new Screens(screenLayer, {
  onStartLevel: (levelId) => {
    sound.unlock();
    engine.startLevel(levelId);
    navigateTo('playing');
  },
  onOpenLevels: () => navigateTo('levels'),
  onOpenCollection: () => navigateTo('collection'),
  onOpenDecor: () => navigateTo('decor'),
  onOpenStudio: () => navigateTo('studio'),
  onOpenZen: () => navigateTo('zen'),
  onOpenMiniGame: () => navigateTo('minigame'),
  onOpenTitle: () => navigateTo('title'),
  onEquipHat: (hat) => equipHat(hat),
  onSelectRoofColor: (id) => handleRoofColor(id),
  onToggleHomeExtra: (id) => handleHomeExtra(id),
  onToggleVoicePack: () => handleToggleVoicePack(),
  onTestVoiceSlot: (slot) => sound.testVoiceSlot(slot),
  onToggleMute: () => {
    sound.unlock();
    toggleMute();
  },
  onButtonSound: () => {
    sound.unlock();
    sound.playButtonClick();
  },
});

// Multi-touch input routed to the active mode!
new InputHandler(canvas, () => transform, {
  onFirstInteraction: () => sound.unlock(),
  onTapLogical: (x, y) => {
    if (currentScreen === 'playing') {
      engine.handleTapLogical(x, y);
    } else if (currentScreen === 'zen') {
      zenEngine.handleTapLogical(x, y);
    } else if (currentScreen === 'minigame') {
      miniGameEngine.handleTapLogical(x, y);
    }
  },
  onMoveLogical: (x, y) => {
    if (currentScreen === 'playing') {
      engine.handleMoveLogical(x, y);
    }
  },
});

navigateTo('title');

// 60 FPS Main Loop
let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  if (currentScreen === 'zen') {
    zenEngine.update(dt);
    zenRenderer.render(zenEngine, transform, saveData.homeDecor, saveData.equippedHat);
  } else if (currentScreen === 'minigame') {
    miniGameEngine.update(dt);
    miniGameRenderer.render(miniGameEngine, transform, saveData.homeDecor, saveData.equippedHat);
    if (miniGameEngine.status === 'running') updateMiniGameHud();
  } else {
    engine.update(dt);
    renderer.render(engine, transform);
    if (currentScreen === 'playing') {
      hud.update(
        engine.getSnapshot(),
        engine.getAvailablePlants(),
        saveData.goldenSunflowerUnlocked
      );
    }
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure on unsupported local origins
    });
  });
}
