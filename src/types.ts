export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export const GRID_ROWS = 4;
export const GRID_COLS = 7;
export const GRID_X = 228;
export const GRID_Y = 200;
export const CELL_W = 128;
export const CELL_H = 112;

export const OUTLINE_COLOR = '#3E2723';

export type WorldId = 'day' | 'night' | 'moon';

export type PlantType =
  | 'sunflower'
  | 'bubble_shooter'
  | 'pillow_shield'
  | 'sleep_mushroom'
  | 'rainbow_flower'
  | 'lantern_mushroom'
  | 'rocket_flower'
  | 'glass_dome';

export type MonsterType =
  | 'sleepy_monster'
  | 'hungry_beetle'
  | 'cake_slime'
  | 'giant_cake_boss'
  | 'pillow_monster'
  | 'pajama_boss'
  | 'jelly_alien'
  | 'mini_ufo'
  | 'moon_alien_boss';

export type HatId =
  | 'none'
  | 'daisy_hat'
  | 'strawberry_hat'
  | 'mushroom_hat'
  | 'rainbow_crown'
  | 'cake_chef_hat'
  | 'boss_cake_crown'
  | 'pajama_hat'
  | 'astronaut_helmet';

export type GameScreen =
  | 'title'
  | 'levels'
  | 'collection'
  | 'decor'
  | 'studio'
  | 'playing'
  | 'zen'
  | 'minigame';

export type VoiceSlotId =
  | 'mulai'
  | 'hujan_pelangi'
  | 'menang'
  | 'tanam'
  | 'bintang'
  | 'kucing';
export type GameStatus = 'playing' | 'paused' | 'won' | 'retry';

export type RoofColorId = 'strawberry' | 'caramel' | 'mint' | 'rainbow';
export type HomeExtraId = 'fairy_lights' | 'birthday_balloons' | 'star_flags' | 'name_sign';

export interface HomeDecorState {
  roofColor: RoofColorId;
  unlockedRoofColors: RoofColorId[];
  extras: HomeExtraId[];
  unlockedExtras: HomeExtraId[];
}

export type ProjectileKind =
  | 'bubble'
  | 'rainbow_bubble'
  | 'sleep_note'
  | 'lantern_orb'
  | 'rocket_star';

export type MonsterState =
  | 'walking'
  | 'nibbling'
  | 'dancing'
  | 'sleeping'
  | 'happy_full'
  | 'done';

export type ParticleKind =
  | 'confetti'
  | 'star'
  | 'bubble_pop'
  | 'zzz'
  | 'note'
  | 'heart'
  | 'leaf'
  | 'rainbow_drop'
  | 'feather'
  | 'shockwave'
  | 'meteor'
  | 'balloon'
  | 'water_drop'
  | 'floating_text';

export interface PlantConfig {
  type: PlantType;
  name: string;
  shortName: string;
  role: string;
  description: string;
  cost: number;
  cooldown: number;
  maxHp: number;
  actionInterval: number;
  firstActionDelay: number;
  damage: number;
  accentColor: string;
  cardBg: string;
}

export interface PlantEntity {
  id: number;
  type: PlantType;
  row: number;
  col: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  actionTimer: number;
  swayPhase: number;
  blinkTimer: number;
  isBlinking: boolean;
  squashX: number;
  squashY: number;
  squashVel: number;
  glowTimer: number;
  hitFlash: number;
}

export interface MonsterConfig {
  type: MonsterType;
  name: string;
  maxHp: number;
  speed: number;
  nibbleDps: number;
  bodyColor: string;
  accentColor: string;
}

export interface MonsterEntity {
  id: number;
  type: MonsterType;
  row: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  nibbleDps: number;
  state: MonsterState;
  stateTimer: number;
  walkPhase: number;
  blinkTimer: number;
  isBlinking: boolean;
  hitReactionTimer: number;
  slowTimer: number;
  lastHitBy: ProjectileKind | null;
  confettiSpawned: boolean;
  zzzTimer: number;
  isBoss: boolean;
  stompTimer: number;
  stompAnimTimer: number;
  stompTriggered: boolean;
  fireworkTimer: number;
  floatOffset: number;
}

export interface SisterActorState {
  idlePhase: number;
  blinkTimer: number;
  isBlinking: boolean;
  cheerTimer: number;
  cheerDuration: number;
  speechText: string;
}

export interface SistersState {
  salma: SisterActorState;
  fatimah: SisterActorState;
}

export interface ProjectileEntity {
  id: number;
  kind: ProjectileKind;
  x: number;
  y: number;
  startY: number;
  targetY: number;
  vx: number;
  row: number;
  targetRow: number;
  damage: number;
  color: string;
  radius: number;
  age: number;
  alive: boolean;
  maxRange?: number;
  traveled: number;
  lowGravity?: boolean;
}

export interface StarEntity {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  startX: number;
  startY: number;
  value: number;
  golden: boolean;
  source: 'sky' | 'sunflower' | 'rainbow' | 'firefly' | 'meteor';
  state: 'falling' | 'hopping' | 'idle' | 'collecting' | 'done';
  age: number;
  life: number;
  hopProgress: number;
  collectProgress: number;
  collectStartX: number;
  collectStartY: number;
  bobPhase: number;
  pulsePhase: number;
  vx?: number;
  lowGravity?: boolean;
}

export interface ParticleEntity {
  id: number;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  gravity: number;
  text?: string;
}

export interface WaveEvent {
  time: number;
  type: MonsterType;
  row: number;
}

export interface LevelPalette {
  skyTop: string;
  skyBottom: string;
  sunColor: string;
  sunGlow: string;
  hillBack: string;
  hillFront: string;
  grassLight: string;
  grassDark: string;
  borderGrass: string;
  fenceColor: string;
  fencePostColor: string;
  cloudTint: string;
  decorKind: 'daisy' | 'strawberry' | 'mushroom' | 'tulip' | 'sprinkle' | 'lantern' | 'crater';
  hasPermanentRainbow?: boolean;
  hasBunting?: boolean;
  isNight?: boolean;
  isMoon?: boolean;
  windowGlow?: boolean;
}

export interface LevelReward {
  unlockedPlant?: PlantType;
  goldenSunflower?: boolean;
  partyMode?: boolean;
  hat: HatId;
  headline: string;
  plantText: string;
  hatText: string;
}

export interface LevelConfig {
  id: number;
  world: WorldId;
  name: string;
  subtitle: string;
  isBossLevel?: boolean;
  deck: PlantType[];
  durationSec: number;
  startingStars: number;
  palette: LevelPalette;
  waves: WaveEvent[];
  enemies: MonsterType[];
  reward: LevelReward;
}

export interface HatCatalogItem {
  id: HatId;
  name: string;
  description: string;
  unlockLevel: number;
  color: string;
}

export interface SaveData {
  highestUnlockedLevel: number;
  completedLevels: number[];
  unlockedPlants: PlantType[];
  unlockedHats: HatId[];
  equippedHat: HatId;
  goldenSunflowerUnlocked: boolean;
  partyModeUnlocked: boolean;
  muted: boolean;
  starBank: number;
  homeDecor: HomeDecorState;
  miniGameBestScore: number;
  voicePackEnabled: boolean;
}

export interface BossHudState {
  active: boolean;
  type: MonsterType;
  name: string;
  hp: number;
  maxHp: number;
  state: MonsterState;
  stateTimer: number;
}

export interface UISnapshot {
  levelId: number;
  world: WorldId;
  deck: PlantType[];
  levelName: string;
  stars: number;
  progress: number;
  status: GameStatus;
  selectedPlant: PlantType | null;
  shovelActive: boolean;
  carryingPlant: PlantType | null;
  plantCooldowns: Record<PlantType, number>;
  plantMaxCooldowns: Record<PlantType, number>;
  rainbowCooldown: number;
  rainbowMaxCooldown: number;
  rainbowActive: boolean;
  rainbowActiveTimer: number;
  rainbowDuration: number;
  muted: boolean;
  hintText: string;
  boss: BossHudState | null;
  allPlantsAvailable: boolean;
}
