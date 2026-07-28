import { GameStats, AudioSettings, PlayerSkin, UpgradeItem, Achievement, CameraView } from '../types';

const STORAGE_KEYS = {
  STATS: 'parkour_3d_stats',
  COINS: 'parkour_3d_coins',
  SKINS: 'parkour_3d_skins',
  ACTIVE_SKIN: 'parkour_3d_active_skin',
  UPGRADES: 'parkour_3d_upgrades',
  ACHIEVEMENTS: 'parkour_3d_achievements',
  AUDIO: 'parkour_3d_audio',
  CAMERA: 'parkour_3d_camera',
};

export const DEFAULT_SKINS: PlayerSkin[] = [
  {
    id: 'neon_runner',
    name: 'Cyber Neo',
    color: '#00ffcc',
    trailColor: '#00ffcc',
    glowColor: '#00e5ff',
    price: 0,
    unlocked: true,
    description: 'O corredor clássico das metrópoles cyberpunk.',
  },
  {
    id: 'crimson_blade',
    name: 'Crimson Ninja',
    color: '#ff2a5f',
    trailColor: '#ff2a5f',
    glowColor: '#ff0040',
    price: 150,
    unlocked: false,
    description: 'Rápido, silencioso e envolto em energia carmesim.',
  },
  {
    id: 'gold_phantom',
    name: 'Phantom Dourado',
    color: '#ffd700',
    trailColor: '#fff066',
    glowColor: '#ffaa00',
    price: 350,
    unlocked: false,
    description: 'Reluz em ouro reluzente enquanto domina os telhados.',
  },
  {
    id: 'void_walker',
    name: 'Void Walker',
    color: '#a855f7',
    trailColor: '#c084fc',
    glowColor: '#7e22ce',
    price: 600,
    unlocked: false,
    description: 'Manipula a gravidade e deixa um rastro de poeira cósmica.',
  },
  {
    id: 'hyper_laser',
    name: 'Hyper Laser',
    color: '#3b82f6',
    trailColor: '#60a5fa',
    glowColor: '#1d4ed8',
    price: 1000,
    unlocked: false,
    description: 'Construído com tecnologia de fótons pura para máxima velocidade.',
  }
];

export const DEFAULT_UPGRADES: UpgradeItem[] = [
  {
    id: 'jetpack_duration',
    name: 'Mochila Jato',
    description: 'Voe alto sobre os trilhos pegando linhas de moedas no céu!',
    level: 1,
    maxLevel: 5,
    basePrice: 80,
  },
  {
    id: 'hoverboard_boost',
    name: 'Prancha de Skate',
    description: 'Oferece proteção contra acidentes e esquiva ultrarrápida.',
    level: 1,
    maxLevel: 5,
    basePrice: 100,
  },
  {
    id: 'sneakers_duration',
    name: 'Tênis Super Pulo',
    description: 'Permite saltar sobre vagões de trem inteiros!',
    level: 1,
    maxLevel: 5,
    basePrice: 70,
  },
  {
    id: 'magnet_duration',
    name: 'Ímã Duração',
    description: 'Aumenta o tempo do Ímã atrair moedas de longe.',
    level: 1,
    maxLevel: 5,
    basePrice: 50,
  },
  {
    id: 'multiplier_boost',
    name: 'Bônus 2x',
    description: 'Extensão de tempo do multiplicador de pontos.',
    level: 1,
    maxLevel: 5,
    basePrice: 60,
  },
];

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_run',
    title: 'Primeiros Passos',
    description: 'Jogue sua primeira partida de Parkour.',
    unlocked: false,
    reward: 20,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'distance_500',
    title: 'Corredor Urbano',
    description: 'Alcance 500 metros em uma única corrida.',
    unlocked: false,
    reward: 50,
    progress: 0,
    maxProgress: 500,
  },
  {
    id: 'distance_2000',
    title: 'Lenda dos Telhados',
    description: 'Alcance 2.000 metros em uma única corrida.',
    unlocked: false,
    reward: 200,
    progress: 0,
    maxProgress: 2000,
  },
  {
    id: 'coins_100',
    title: 'Coletor De Orbes',
    description: 'Acumule 100 orbes de energia.',
    unlocked: false,
    reward: 50,
    progress: 0,
    maxProgress: 100,
  },
  {
    id: 'wallrunner',
    title: 'Desafiando a Gravidade',
    description: 'Execute 15 corridas na parede.',
    unlocked: false,
    reward: 75,
    progress: 0,
    maxProgress: 15,
  },
  {
    id: 'slide_master',
    title: 'Mestre do Slide',
    description: 'Deslize por baixo de 20 obstáculos.',
    unlocked: false,
    reward: 75,
    progress: 0,
    maxProgress: 20,
  },
];

export const getStats = (): GameStats => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STATS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load stats', e);
  }
  return {
    highScore: 0,
    totalDistance: 0,
    totalCoins: 0,
    totalJumps: 0,
    totalSlides: 0,
    totalWallRuns: 0,
    gamesPlayed: 0,
  };
};

export const saveStats = (stats: GameStats) => {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats', e);
  }
};

export const getCoins = (): number => {
  try {
    const coins = localStorage.getItem(STORAGE_KEYS.COINS);
    if (coins) return parseInt(coins, 10);
  } catch (e) {
    console.error('Failed to load coins', e);
  }
  return 0;
};

export const saveCoins = (coins: number) => {
  try {
    localStorage.setItem(STORAGE_KEYS.COINS, coins.toString());
  } catch (e) {
    console.error('Failed to save coins', e);
  }
};

export const getSkins = (): PlayerSkin[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SKINS);
    if (data) {
      const parsed: PlayerSkin[] = JSON.parse(data);
      // Merge with default skins to ensure new skins exist
      return DEFAULT_SKINS.map((defSkin) => {
        const found = parsed.find((s) => s.id === defSkin.id);
        return found ? { ...defSkin, unlocked: found.unlocked } : defSkin;
      });
    }
  } catch (e) {
    console.error('Failed to load skins', e);
  }
  return DEFAULT_SKINS;
};

export const saveSkins = (skins: PlayerSkin[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SKINS, JSON.stringify(skins));
  } catch (e) {
    console.error('Failed to save skins', e);
  }
};

export const getActiveSkinId = (): string => {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_SKIN) || 'neon_runner';
  } catch (e) {
    return 'neon_runner';
  }
};

export const setActiveSkinId = (id: string) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SKIN, id);
  } catch (e) {
    console.error('Failed to set active skin', e);
  }
};

export const getUpgrades = (): UpgradeItem[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.UPGRADES);
    if (data) {
      const parsed: UpgradeItem[] = JSON.parse(data);
      return DEFAULT_UPGRADES.map((defUp) => {
        const found = parsed.find((u) => u.id === defUp.id);
        return found ? { ...defUp, level: found.level } : defUp;
      });
    }
  } catch (e) {
    console.error('Failed to load upgrades', e);
  }
  return DEFAULT_UPGRADES;
};

export const saveUpgrades = (upgrades: UpgradeItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.UPGRADES, JSON.stringify(upgrades));
  } catch (e) {
    console.error('Failed to save upgrades', e);
  }
};

export const getAchievements = (): Achievement[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
    if (data) {
      const parsed: Achievement[] = JSON.parse(data);
      return DEFAULT_ACHIEVEMENTS.map((defAch) => {
        const found = parsed.find((a) => a.id === defAch.id);
        return found
          ? { ...defAch, unlocked: found.unlocked, progress: found.progress }
          : defAch;
      });
    }
  } catch (e) {
    console.error('Failed to load achievements', e);
  }
  return DEFAULT_ACHIEVEMENTS;
};

export const saveAchievements = (achievements: Achievement[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
  } catch (e) {
    console.error('Failed to save achievements', e);
  }
};

export const getAudioSettings = (): AudioSettings => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.AUDIO);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load audio settings', e);
  }
  return { sfxVolume: 0.8, musicVolume: 0.5, muted: false };
};

export const saveAudioSettings = (settings: AudioSettings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.AUDIO, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save audio settings', e);
  }
};

export const getCameraView = (): CameraView => {
  try {
    const view = localStorage.getItem(STORAGE_KEYS.CAMERA);
    if (view) return view as CameraView;
  } catch (e) {
    console.error('Failed to load camera settings', e);
  }
  return '3RD_CLOSE';
};

export const saveCameraView = (view: CameraView) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CAMERA, view);
  } catch (e) {
    console.error('Failed to save camera view', e);
  }
};
