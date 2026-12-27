import type { HatId, HomeDecorState, HomeExtraId, PlantType, RoofColorId, SaveData } from '../types';
import { getLevelById } from '../levels/levelData';
import { HOME_EXTRA_CATALOG, ROOF_COLOR_CATALOG } from '../levels/decorData';

const STORAGE_KEY = 'kebun_ajaib_salma_fatimah_v1';

export function createDefaultHomeDecor(): HomeDecorState {
  return {
    roofColor: 'strawberry',
    unlockedRoofColors: ['strawberry'],
    extras: [],
    unlockedExtras: [],
  };
}

export function createDefaultSaveData(): SaveData {
  return {
    highestUnlockedLevel: 1,
    completedLevels: [],
    unlockedPlants: ['sunflower', 'bubble_shooter'],
    unlockedHats: [],
    equippedHat: 'none',
    goldenSunflowerUnlocked: false,
    partyModeUnlocked: false,
    muted: false,
    starBank: 100,
    homeDecor: createDefaultHomeDecor(),
    miniGameBestScore: 0,
    voicePackEnabled: true,
  };
}

export function loadSaveData(): SaveData {
  const defaults = createDefaultSaveData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SaveData>;

    const unlockedPlants = new Set<PlantType>([
      'sunflower',
      'bubble_shooter',
      ...(Array.isArray(parsed.unlockedPlants) ? parsed.unlockedPlants : []),
    ]);
    const unlockedHats = Array.isArray(parsed.unlockedHats)
      ? Array.from(new Set(parsed.unlockedHats))
      : [];
    const completedLevels = Array.isArray(parsed.completedLevels)
      ? Array.from(new Set(parsed.completedLevels.filter((n) => n >= 1 && n <= 14)))
      : [];
    const equippedHat: HatId =
      parsed.equippedHat && (parsed.equippedHat === 'none' || unlockedHats.includes(parsed.equippedHat))
        ? parsed.equippedHat
        : 'none';

    const rawDecor = parsed.homeDecor;
    const unlockedRoofColors = Array.from(
      new Set<RoofColorId>([
        'strawberry',
        ...(Array.isArray(rawDecor?.unlockedRoofColors) ? rawDecor.unlockedRoofColors : []),
      ])
    );
    const roofColor: RoofColorId =
      rawDecor?.roofColor && unlockedRoofColors.includes(rawDecor.roofColor)
        ? rawDecor.roofColor
        : 'strawberry';
    const unlockedExtras = Array.isArray(rawDecor?.unlockedExtras)
      ? Array.from(new Set(rawDecor.unlockedExtras))
      : [];
    const extras = Array.isArray(rawDecor?.extras)
      ? Array.from(new Set(rawDecor.extras.filter((id) => unlockedExtras.includes(id))))
      : [];

    return {
      highestUnlockedLevel: Math.min(14, Math.max(1, Number(parsed.highestUnlockedLevel) || 1)),
      completedLevels,
      unlockedPlants: Array.from(unlockedPlants),
      unlockedHats,
      equippedHat,
      goldenSunflowerUnlocked: Boolean(parsed.goldenSunflowerUnlocked),
      partyModeUnlocked: Boolean(parsed.partyModeUnlocked),
      muted: Boolean(parsed.muted),
      starBank: typeof parsed.starBank === 'number' && parsed.starBank >= 0 ? Math.floor(parsed.starBank) : 100,
      homeDecor: {
        roofColor,
        unlockedRoofColors,
        extras,
        unlockedExtras,
      },
      miniGameBestScore:
        typeof parsed.miniGameBestScore === 'number' && parsed.miniGameBestScore >= 0
          ? Math.floor(parsed.miniGameBestScore)
          : 0,
      voicePackEnabled:
        typeof parsed.voicePackEnabled === 'boolean' ? parsed.voicePackEnabled : true,
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export interface WinRecordResult {
  save: SaveData;
  isNewPlant: boolean;
  isNewHat: boolean;
  isNewGolden: boolean;
  isNewParty: boolean;
  bonusBankStars: number;
}

export function recordLevelWin(current: SaveData, levelId: number): WinRecordResult {
  const level = getLevelById(levelId);
  const completed = new Set(current.completedLevels);
  completed.add(levelId);

  const unlockedPlants = new Set<PlantType>(current.unlockedPlants);
  let isNewPlant = false;
  if (level.reward.unlockedPlant && !unlockedPlants.has(level.reward.unlockedPlant)) {
    unlockedPlants.add(level.reward.unlockedPlant);
    isNewPlant = true;
  }

  const unlockedHats = new Set<HatId>(current.unlockedHats);
  let isNewHat = false;
  if (level.reward.hat !== 'none' && !unlockedHats.has(level.reward.hat)) {
    unlockedHats.add(level.reward.hat);
    isNewHat = true;
  }

  const isNewGolden = Boolean(level.reward.goldenSunflower && !current.goldenSunflowerUnlocked);
  const isNewParty = Boolean(level.reward.partyMode && !current.partyModeUnlocked);
  const bonusBankStars = 100;

  const next: SaveData = {
    highestUnlockedLevel: Math.max(current.highestUnlockedLevel, Math.min(14, levelId + 1)),
    completedLevels: Array.from(completed).sort((a, b) => a - b),
    unlockedPlants: Array.from(unlockedPlants),
    unlockedHats: Array.from(unlockedHats),
    equippedHat: current.equippedHat === 'none' && isNewHat ? level.reward.hat : current.equippedHat,
    goldenSunflowerUnlocked: current.goldenSunflowerUnlocked || Boolean(level.reward.goldenSunflower),
    partyModeUnlocked: current.partyModeUnlocked || Boolean(level.reward.partyMode),
    muted: current.muted,
    starBank: current.starBank + bonusBankStars,
    homeDecor: current.homeDecor,
    miniGameBestScore: current.miniGameBestScore,
    voicePackEnabled: current.voicePackEnabled,
  };

  saveProgress(next);
  return { save: next, isNewPlant, isNewHat, isNewGolden, isNewParty, bonusBankStars };
}

export function addStarBank(current: SaveData, amount: number): SaveData {
  const next: SaveData = {
    ...current,
    starBank: Math.max(0, current.starBank + Math.floor(amount)),
  };
  saveProgress(next);
  return next;
}

export function buyOrEquipRoofColor(
  current: SaveData,
  id: RoofColorId
): { save: SaveData; ok: boolean; purchased: boolean } {
  const item = ROOF_COLOR_CATALOG.find((r) => r.id === id);
  if (!item) return { save: current, ok: false, purchased: false };

  const owned = current.homeDecor.unlockedRoofColors.includes(id);
  if (owned) {
    const next: SaveData = {
      ...current,
      homeDecor: { ...current.homeDecor, roofColor: id },
    };
    saveProgress(next);
    return { save: next, ok: true, purchased: false };
  }

  if (current.starBank < item.cost) {
    return { save: current, ok: false, purchased: false };
  }

  const next: SaveData = {
    ...current,
    starBank: current.starBank - item.cost,
    homeDecor: {
      ...current.homeDecor,
      roofColor: id,
      unlockedRoofColors: Array.from(new Set([...current.homeDecor.unlockedRoofColors, id])),
    },
  };
  saveProgress(next);
  return { save: next, ok: true, purchased: true };
}

export function buyOrToggleHomeExtra(
  current: SaveData,
  id: HomeExtraId
): { save: SaveData; ok: boolean; purchased: boolean } {
  const item = HOME_EXTRA_CATALOG.find((e) => e.id === id);
  if (!item) return { save: current, ok: false, purchased: false };

  const owned = current.homeDecor.unlockedExtras.includes(id);
  if (owned) {
    const active = current.homeDecor.extras.includes(id);
    const nextExtras = active
      ? current.homeDecor.extras.filter((x) => x !== id)
      : [...current.homeDecor.extras, id];
    const next: SaveData = {
      ...current,
      homeDecor: { ...current.homeDecor, extras: nextExtras },
    };
    saveProgress(next);
    return { save: next, ok: true, purchased: false };
  }

  if (current.starBank < item.cost) {
    return { save: current, ok: false, purchased: false };
  }

  const next: SaveData = {
    ...current,
    starBank: current.starBank - item.cost,
    homeDecor: {
      ...current.homeDecor,
      unlockedExtras: Array.from(new Set([...current.homeDecor.unlockedExtras, id])),
      extras: Array.from(new Set([...current.homeDecor.extras, id])),
    },
  };
  saveProgress(next);
  return { save: next, ok: true, purchased: true };
}

export function recordMiniGameScore(
  current: SaveData,
  score: number,
  earnedStars: number
): SaveData {
  const next: SaveData = {
    ...current,
    starBank: current.starBank + Math.max(0, Math.floor(earnedStars)),
    miniGameBestScore: Math.max(current.miniGameBestScore, Math.floor(score)),
  };
  saveProgress(next);
  return next;
}
