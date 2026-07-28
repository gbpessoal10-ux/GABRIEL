export type GameMode = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type CameraView = '3RD_CLOSE' | '3RD_FAR' | '1ST_PERSON';

export type BiomeType = 'STATION' | 'TUNNEL' | 'VIADUCT';

export interface PowerUpState {
  magnet: number; // remaining duration in seconds
  shield: boolean;
  multiplier: number; // remaining duration in seconds
  slowMo: number; // remaining duration in seconds
  jetpack: number; // remaining duration in seconds
  superSneakers: number; // remaining duration in seconds
  hoverboard: boolean; // active status
  biomeName: string; // Current track biome name
  level: number;
  levelName: string;
  levelProgress: number; // 0 to 1
  levelUpAnnouncement?: string | null;
}

export interface PlayerSkin {
  id: string;
  name: string;
  color: string;
  trailColor: string;
  glowColor: string;
  price: number;
  unlocked: boolean;
  description: string;
}

export interface UpgradeItem {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  basePrice: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  reward: number; // coins
  progress: number;
  maxProgress: number;
}

export interface GameStats {
  highScore: number;
  totalDistance: number;
  totalCoins: number;
  totalJumps: number;
  totalSlides: number;
  totalWallRuns: number;
  gamesPlayed: number;
}

export interface AudioSettings {
  sfxVolume: number;
  musicVolume: number;
  muted: boolean;
}

export type ChunkType = 'FLAT' | 'TRAIN_PARKED' | 'TRAIN_RAMP' | 'TRAIN_MOVING' | 'SUBWAY_TUNNEL' | 'HURDLES' | 'HIGH_BEAMS' | 'WALL_RUN' | 'JUMP_PADS' | 'MIXED';

export interface ParticleEffect {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}
