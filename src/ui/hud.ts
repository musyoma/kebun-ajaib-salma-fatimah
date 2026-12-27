import { PLANT_CONFIGS, PLANT_ORDER } from '../entities/plant';
import type { PlantType, UISnapshot } from '../types';
import { getPlantIconSvg, getShovelIconSvg, getStarIconSvg } from './icons';

export interface HUDCallbacks {
  onSelectPlant: (type: PlantType) => void;
  onToggleShovel: () => void;
  onTriggerRainbow: () => void;
  onToggleMute: () => void;
  onOpenMenu: () => void;
}

export class HUD {
  private root: HTMLElement;
  private starValueEl!: HTMLElement;
  private starBadgeEl!: HTMLElement;
  private levelLabelEl!: HTMLElement;
  private progressFillEl!: HTMLElement;
  private progressKnobEl!: HTMLElement;
  private muteBtnEl!: HTMLButtonElement;
  private shovelBtnEl!: HTMLButtonElement;
  private rainbowBtnEl!: HTMLButtonElement;
  private rainbowFillEl!: HTMLElement;
  private rainbowTextEl!: HTMLElement;
  private hintBannerEl!: HTMLElement;
  private bossBarWrapEl!: HTMLElement;
  private bossTitleEl!: HTMLElement;
  private bossStatusEl!: HTMLElement;
  private bossFillEl!: HTMLElement;
  private cardEls = new Map<PlantType, HTMLButtonElement>();
  private cardCooldownEls = new Map<PlantType, HTMLElement>();
  private cardLockEls = new Map<PlantType, HTMLElement>();
  private cardIconEls = new Map<PlantType, HTMLElement>();
  private lastGoldenState: boolean | null = null;
  private lastDeckKey = '';

  constructor(root: HTMLElement, callbacks: HUDCallbacks) {
    this.root = root;
    this.build(callbacks);
  }

  private bindTap(el: HTMLElement, handler: () => void): void {
    let lastPointerDownAt = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      lastPointerDownAt = performance.now();
      handler();
    });
    el.addEventListener('click', (e) => {
      // Allow keyboard activation (Enter/Space) while preventing double-fire after pointerdown
      if (e.detail === 0 && performance.now() - lastPointerDownAt > 500) {
        handler();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    });
  }

  private build(cb: HUDCallbacks): void {
    this.root.innerHTML = '';

    // Top cozy wooden bar
    const topBar = document.createElement('div');
    topBar.className = 'hud-top-bar';

    // Star energy counter
    this.starBadgeEl = document.createElement('div');
    this.starBadgeEl.className = 'star-badge wood-panel';
    this.starBadgeEl.innerHTML = `
      <div class="star-badge-icon">${getStarIconSvg()}</div>
      <div class="star-badge-value">150</div>
    `;
    this.starValueEl = this.starBadgeEl.querySelector('.star-badge-value') as HTMLElement;
    topBar.appendChild(this.starBadgeEl);

    // Plant cards tray
    const cardsTray = document.createElement('div');
    cardsTray.className = 'plant-cards-tray';

    for (const type of PLANT_ORDER) {
      const cfg = PLANT_CONFIGS[type];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'plant-card';
      card.style.setProperty('--card-bg', cfg.cardBg);
      card.setAttribute('aria-label', `${cfg.name} (${cfg.cost} bintang)`);

      const iconWrap = document.createElement('div');
      iconWrap.className = 'plant-card-icon';
      iconWrap.innerHTML = getPlantIconSvg(type, false);

      const label = document.createElement('div');
      label.className = 'plant-card-name';
      label.textContent = cfg.shortName;

      const cost = document.createElement('div');
      cost.className = 'plant-card-cost';
      cost.textContent = `⭐ ${cfg.cost}`;

      const cooldown = document.createElement('div');
      cooldown.className = 'plant-card-cooldown';

      const lock = document.createElement('div');
      lock.className = 'plant-card-lock';
      lock.textContent = '🔒';

      card.append(iconWrap, label, cost, cooldown, lock);
      this.bindTap(card, () => cb.onSelectPlant(type));

      this.cardEls.set(type, card);
      this.cardCooldownEls.set(type, cooldown);
      this.cardLockEls.set(type, lock);
      this.cardIconEls.set(type, iconWrap);
      cardsTray.appendChild(card);
    }

    // Shovel button right beside plant cards
    this.shovelBtnEl = document.createElement('button');
    this.shovelBtnEl.type = 'button';
    this.shovelBtnEl.className = 'shovel-btn';
    this.shovelBtnEl.setAttribute('aria-label', 'Sekop pindahkan atau hapus tanaman');
    this.shovelBtnEl.innerHTML = `
      <div class="shovel-icon">${getShovelIconSvg()}</div>
      <div class="shovel-label">Sekop</div>
    `;
    this.bindTap(this.shovelBtnEl, () => cb.onToggleShovel());
    cardsTray.appendChild(this.shovelBtnEl);

    topBar.appendChild(cardsTray);

    // Right cluster: level progress & quick controls
    const rightCluster = document.createElement('div');
    rightCluster.className = 'hud-right-cluster';

    const progressBox = document.createElement('div');
    progressBox.className = 'progress-box wood-panel';
    this.levelLabelEl = document.createElement('div');
    this.levelLabelEl.className = 'progress-level-label';
    this.levelLabelEl.textContent = 'Lv. 1';

    const track = document.createElement('div');
    track.className = 'progress-track';
    this.progressFillEl = document.createElement('div');
    this.progressFillEl.className = 'progress-fill';
    this.progressKnobEl = document.createElement('div');
    this.progressKnobEl.className = 'progress-knob';
    this.progressKnobEl.textContent = '👾';
    track.append(this.progressFillEl, this.progressKnobEl);
    progressBox.append(this.levelLabelEl, track);
    rightCluster.appendChild(progressBox);

    this.muteBtnEl = document.createElement('button');
    this.muteBtnEl.type = 'button';
    this.muteBtnEl.className = 'icon-wood-btn';
    this.muteBtnEl.setAttribute('aria-label', 'Matikan atau nyalakan suara');
    this.muteBtnEl.textContent = '🔊';
    this.bindTap(this.muteBtnEl, () => cb.onToggleMute());
    rightCluster.appendChild(this.muteBtnEl);

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'icon-wood-btn';
    menuBtn.setAttribute('aria-label', 'Kembali ke menu');
    menuBtn.textContent = '🏠';
    this.bindTap(menuBtn, () => cb.onOpenMenu());
    rightCluster.appendChild(menuBtn);

    topBar.appendChild(rightCluster);
    this.root.appendChild(topBar);

    // Boss HP Bar (shown during Level 6 Boss fight!)
    this.bossBarWrapEl = document.createElement('div');
    this.bossBarWrapEl.className = 'boss-hp-wrap wood-panel hidden';
    this.bossBarWrapEl.innerHTML = `
      <div class="boss-hp-header">
        <span class="boss-hp-title">👑 Raja Monster Kue Raksasa</span>
        <span class="boss-hp-status">1150 / 1150</span>
      </div>
      <div class="boss-hp-track">
        <div class="boss-hp-fill"></div>
      </div>
    `;
    this.bossTitleEl = this.bossBarWrapEl.querySelector('.boss-hp-title') as HTMLElement;
    this.bossStatusEl = this.bossBarWrapEl.querySelector('.boss-hp-status') as HTMLElement;
    this.bossFillEl = this.bossBarWrapEl.querySelector('.boss-hp-fill') as HTMLElement;
    this.root.appendChild(this.bossBarWrapEl);

    // Friendly contextual hint pill (only visible when planting / shoveling / rainbow active)
    this.hintBannerEl = document.createElement('div');
    this.hintBannerEl.className = 'hud-hint hidden';
    this.root.appendChild(this.hintBannerEl);

    // Giant Fatimah Action Button: 🌈 Hujan Pelangi (bottom-right corner!)
    this.rainbowBtnEl = document.createElement('button');
    this.rainbowBtnEl.type = 'button';
    this.rainbowBtnEl.className = 'rainbow-btn';
    this.rainbowBtnEl.setAttribute('aria-label', 'Hujan Pelangi');
    this.rainbowFillEl = document.createElement('div');
    this.rainbowFillEl.className = 'rainbow-btn-cooldown';
    this.rainbowTextEl = document.createElement('div');
    this.rainbowTextEl.className = 'rainbow-btn-content';
    this.rainbowTextEl.innerHTML = `<div class="rainbow-main-row"><span class="rainbow-emoji">🌈</span><span class="rainbow-title">Hujan Pelangi</span></div><span class="rainbow-sub">Ketuk!</span>`;
    this.rainbowBtnEl.append(this.rainbowFillEl, this.rainbowTextEl);
    this.bindTap(this.rainbowBtnEl, () => cb.onTriggerRainbow());
    this.root.appendChild(this.rainbowBtnEl);
  }

  public show(): void {
    this.root.classList.remove('hidden');
  }

  public hide(): void {
    this.root.classList.add('hidden');
  }

  public pulseStarCounter(): void {
    this.starBadgeEl.classList.remove('star-pop');
    void this.starBadgeEl.offsetWidth;
    this.starBadgeEl.classList.add('star-pop');
  }

  public update(
    snap: UISnapshot,
    unlockedPlants: PlantType[],
    goldenSunflower: boolean
  ): void {
    this.starValueEl.textContent = String(snap.stars);
    this.levelLabelEl.textContent = `Lv.${snap.levelId} · ${snap.levelName}`;

    const pct = Math.round(snap.progress * 100);
    this.progressFillEl.style.width = `${pct}%`;
    this.progressKnobEl.style.left = `calc(${pct}% - 12px)`;

    this.muteBtnEl.textContent = snap.muted ? '🔇' : '🔊';

    if (this.lastGoldenState !== goldenSunflower) {
      const sunIcon = this.cardIconEls.get('sunflower');
      if (sunIcon) sunIcon.innerHTML = getPlantIconSvg('sunflower', goldenSunflower);
      this.lastGoldenState = goldenSunflower;
    }

    for (const type of PLANT_ORDER) {
      const card = this.cardEls.get(type)!;
      const cdEl = this.cardCooldownEls.get(type)!;
      const lockEl = this.cardLockEls.get(type)!;
      const inDeck = snap.deck.includes(type);
      card.style.display = inDeck ? 'flex' : 'none';
      if (!inDeck) continue;

      const unlocked = unlockedPlants.includes(type);
      const cd = snap.plantCooldowns[type];
      const maxCd = snap.plantMaxCooldowns[type];
      const affordable = snap.stars >= PLANT_CONFIGS[type].cost;
      const selected = snap.selectedPlant === type;

      lockEl.style.display = unlocked ? 'none' : 'flex';
      card.classList.toggle('is-locked', !unlocked);
      card.classList.toggle('is-selected', selected);
      card.classList.toggle('is-poor', unlocked && !affordable && cd <= 0);
      card.classList.toggle('is-cooling', unlocked && cd > 0);

      if (unlocked && cd > 0) {
        cdEl.style.height = `${Math.min(100, (cd / maxCd) * 100)}%`;
      } else {
        cdEl.style.height = '0%';
      }
    }

    const deckKey = snap.deck.join(',');
    if (deckKey !== this.lastDeckKey) {
      this.lastDeckKey = deckKey;
      const tray = this.shovelBtnEl.parentElement;
      if (tray) {
        snap.deck.forEach((type) => {
          const el = this.cardEls.get(type);
          if (el) tray.insertBefore(el, this.shovelBtnEl);
        });
      }
    }

    this.shovelBtnEl.classList.toggle('is-selected', snap.shovelActive);

    // Special Action Button (🌈 Hujan Pelangi / ☄️ Hujan Bintang Jatuh on Moon!)
    const isMoon = snap.world === 'moon';
    const ready = !snap.rainbowActive && snap.rainbowCooldown <= 0;
    this.rainbowBtnEl.classList.toggle('is-moon', isMoon);
    this.rainbowBtnEl.classList.toggle('is-ready', ready);
    this.rainbowBtnEl.classList.toggle('is-active', snap.rainbowActive);
    this.rainbowBtnEl.classList.toggle('is-cooling', !ready && !snap.rainbowActive);

    if (snap.rainbowActive) {
      this.rainbowFillEl.style.width = '0%';
      this.rainbowTextEl.innerHTML = isMoon
        ? `<div class="rainbow-main-row"><span class="rainbow-emoji">🛸</span><span class="rainbow-title">Melayang Ceria!</span></div><span class="rainbow-sub">${Math.ceil(snap.rainbowActiveTimer)} detik</span>`
        : `<div class="rainbow-main-row"><span class="rainbow-emoji">💃</span><span class="rainbow-title">Menari Ceria!</span></div><span class="rainbow-sub">${Math.ceil(snap.rainbowActiveTimer)} detik</span>`;
    } else if (snap.rainbowCooldown > 0) {
      const ratio = Math.min(100, (snap.rainbowCooldown / snap.rainbowMaxCooldown) * 100);
      this.rainbowFillEl.style.width = `${ratio}%`;
      this.rainbowTextEl.innerHTML = isMoon
        ? `<div class="rainbow-main-row"><span class="rainbow-emoji">☄️</span><span class="rainbow-title">Hujan Bintang</span></div><span class="rainbow-sub">Siap ${Math.ceil(snap.rainbowCooldown)}d</span>`
        : `<div class="rainbow-main-row"><span class="rainbow-emoji">🌈</span><span class="rainbow-title">Hujan Pelangi</span></div><span class="rainbow-sub">Siap ${Math.ceil(snap.rainbowCooldown)}d</span>`;
    } else {
      this.rainbowFillEl.style.width = '0%';
      this.rainbowTextEl.innerHTML = isMoon
        ? `<div class="rainbow-main-row"><span class="rainbow-emoji">☄️</span><span class="rainbow-title">Hujan Bintang Jatuh</span></div><span class="rainbow-sub">Ketuk!</span>`
        : `<div class="rainbow-main-row"><span class="rainbow-emoji">🌈</span><span class="rainbow-title">Hujan Pelangi</span></div><span class="rainbow-sub">Ketuk!</span>`;
    }

    // Boss HP Bar update
    const bossActive = Boolean(snap.boss && snap.boss.active);
    if (snap.boss && snap.boss.active) {
      this.bossBarWrapEl.classList.remove('hidden');
      this.bossTitleEl.textContent = `👑 ${snap.boss.name}`;
      const bossPct = Math.max(0, Math.min(100, (snap.boss.hp / Math.max(1, snap.boss.maxHp)) * 100));
      this.bossFillEl.style.width = `${bossPct}%`;
      if (snap.boss.state === 'happy_full') {
        if (snap.boss.type === 'moon_alien_boss') {
          this.bossStatusEl.textContent = '🎈 Pulang Naik Balon!';
        } else if (snap.boss.type === 'pajama_boss') {
          this.bossStatusEl.textContent = '😴 Mendengkur Pulas!';
        } else {
          this.bossStatusEl.textContent =
            snap.boss.stateTimer > 1.8 ? '😄 Kekenyangan!' : '😴 Tidur Pulas!';
        }
      } else if (snap.boss.state === 'dancing') {
        this.bossStatusEl.textContent = isMoon ? '🛸 Melayang Ceria!' : '💃 Joget Ceria!';
      } else {
        this.bossStatusEl.textContent = `${snap.boss.hp} / ${snap.boss.maxHp}`;
      }
    } else {
      this.bossBarWrapEl.classList.add('hidden');
    }

    // Hint banner
    this.hintBannerEl.classList.toggle('below-boss', bossActive);
    if (snap.hintText) {
      this.hintBannerEl.textContent = snap.hintText;
      this.hintBannerEl.classList.remove('hidden');
    } else {
      this.hintBannerEl.classList.add('hidden');
    }
  }
}
