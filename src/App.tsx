import React, { useState, useEffect, useCallback } from 'react';
import {
  GameMode,
  GameStats,
  PlayerSkin,
  UpgradeItem,
  Achievement,
  AudioSettings,
  CameraView,
  PowerUpState,
} from './types';
import {
  getStats,
  saveStats,
  getCoins,
  saveCoins,
  getSkins,
  saveSkins,
  getActiveSkinId,
  setActiveSkinId,
  getUpgrades,
  saveUpgrades,
  getAchievements,
  saveAchievements,
  getAudioSettings,
  saveAudioSettings,
  getCameraView,
  saveCameraView,
} from './utils/storage';
import { sound } from './utils/audio';

import { ParkourCanvas } from './components/ParkourCanvas';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { GameOverModal } from './components/GameOverModal';
import { ShopModal } from './components/ShopModal';
import { AchievementsModal } from './components/AchievementsModal';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [gameMode, setGameMode] = useState<GameMode>('MENU');
  const [stats, setStats] = useState<GameStats>(getStats);
  const [coins, setCoins] = useState<number>(getCoins);
  const [skins, setSkins] = useState<PlayerSkin[]>(getSkins);
  const [activeSkinId, setActiveSkinIdState] = useState<string>(getActiveSkinId);
  const [upgrades, setUpgrades] = useState<UpgradeItem[]>(getUpgrades);
  const [achievements, setAchievements] = useState<Achievement[]>(getAchievements);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(getAudioSettings);
  const [cameraView, setCameraView] = useState<CameraView>(getCameraView);

  // Live Run State
  const [score, setScore] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [coinsInRun, setCoinsInRun] = useState<number>(0);
  const [combo, setCombo] = useState<number>(1);
  const [powerUpState, setPowerUpState] = useState<PowerUpState>({
    magnet: 0,
    shield: false,
    multiplier: 0,
    slowMo: 0,
    jetpack: 0,
    superSneakers: 0,
    hoverboard: false,
    biomeName: 'Estação de Trem',
    level: 1,
    levelName: 'Nível 1: Estação de Origem 🚉',
    levelProgress: 0,
    levelUpAnnouncement: null,
  });

  // Modals
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);

  // Sync Audio Settings
  useEffect(() => {
    sound.setVolumes(audioSettings.sfxVolume, audioSettings.musicVolume, audioSettings.muted);
  }, [audioSettings]);

  // Active Skin Object
  const activeSkin = skins.find((s) => s.id === activeSkinId) || skins[0];

  const [gameKey, setGameKey] = useState(0);

  // Upgrades levels
  const magnetLevel = upgrades.find((u) => u.id === 'magnet_duration')?.level || 1;
  const shieldLevel = upgrades.find((u) => u.id === 'shield_boost')?.level || 1;
  const multiplierLevel = upgrades.find((u) => u.id === 'multiplier_boost')?.level || 1;
  const slowMoLevel = upgrades.find((u) => u.id === 'slowmo_duration')?.level || 1;

  // Key Event for Pause (ESC / P)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (gameMode === 'PLAYING') {
          setGameMode('PAUSED');
          sound.stopMusic();
        } else if (gameMode === 'PAUSED') {
          setGameMode('PLAYING');
          sound.startMusic();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [gameMode]);

  const handleStartGame = () => {
    setGameKey((prev) => prev + 1);
    setScore(0);
    setDistance(0);
    setCoinsInRun(0);
    setCombo(1);
    setIsNewHighScore(false);
    setGameMode('PLAYING');
    sound.startMusic();

    // Increment games played stat
    const newStats = { ...stats, gamesPlayed: stats.gamesPlayed + 1 };
    setStats(newStats);
    saveStats(newStats);

    // Achievement check: first run
    updateAchievementProgress('first_run', 1);
  };

  const handleTogglePause = () => {
    if (gameMode === 'PLAYING') {
      setGameMode('PAUSED');
      sound.stopMusic();
    } else if (gameMode === 'PAUSED') {
      setGameMode('PLAYING');
      sound.startMusic();
    }
  };

  const handleScoreUpdate = useCallback((newScore: number, newDistance: number, newCombo: number) => {
    setScore(newScore);
    setDistance(newDistance);
    setCombo(newCombo);

    // Achievements progress for distance
    if (newDistance >= 500) updateAchievementProgress('distance_500', newDistance);
    if (newDistance >= 2000) updateAchievementProgress('distance_2000', newDistance);
  }, []);

  const handleCoinCollect = useCallback((totalInRun: number) => {
    setCoinsInRun(totalInRun);
  }, []);

  const handleActionTriggered = useCallback((action: 'jump' | 'slide' | 'wallrun') => {
    if (action === 'jump') {
      setStats((prev) => {
        const updated = { ...prev, totalJumps: prev.totalJumps + 1 };
        saveStats(updated);
        return updated;
      });
    } else if (action === 'slide') {
      setStats((prev) => {
        const updated = { ...prev, totalSlides: prev.totalSlides + 1 };
        saveStats(updated);
        return updated;
      });
      updateAchievementProgress('slide_master', 1, true);
    } else if (action === 'wallrun') {
      setStats((prev) => {
        const updated = { ...prev, totalWallRuns: prev.totalWallRuns + 1 };
        saveStats(updated);
        return updated;
      });
      updateAchievementProgress('wallrunner', 1, true);
    }
  }, []);

  const handleGameOver = useCallback(
    (finalScore: number, finalDistance: number, runCoins: number) => {
      sound.stopMusic();
      setGameMode('GAMEOVER');

      let newRecord = false;
      if (finalScore > stats.highScore) {
        newRecord = true;
        setIsNewHighScore(true);
      }

      // Update Coins and Stats
      const totalNewCoins = coins + runCoins;
      setCoins(totalNewCoins);
      saveCoins(totalNewCoins);

      const updatedStats: GameStats = {
        ...stats,
        highScore: Math.max(stats.highScore, finalScore),
        totalDistance: stats.totalDistance + finalDistance,
        totalCoins: stats.totalCoins + runCoins,
      };
      setStats(updatedStats);
      saveStats(updatedStats);

      // Achievements
      updateAchievementProgress('coins_100', runCoins, true);
    },
    [coins, stats]
  );

  const updateAchievementProgress = (id: string, amount: number, isIncremental = false) => {
    setAchievements((prev) => {
      const updated = prev.map((ach) => {
        if (ach.id === id && !ach.unlocked) {
          const newProgress = isIncremental ? ach.progress + amount : Math.max(ach.progress, amount);
          return { ...ach, progress: newProgress };
        }
        return ach;
      });
      saveAchievements(updated);
      return updated;
    });
  };

  const handleSelectSkin = (skinId: string) => {
    setActiveSkinIdState(skinId);
    setActiveSkinId(skinId);
  };

  const handleBuySkin = (skinId: string, price: number) => {
    if (coins >= price) {
      const newCoins = coins - price;
      setCoins(newCoins);
      saveCoins(newCoins);

      const updatedSkins = skins.map((s) => (s.id === skinId ? { ...s, unlocked: true } : s));
      setSkins(updatedSkins);
      saveSkins(updatedSkins);

      handleSelectSkin(skinId);
    }
  };

  const handleBuyUpgrade = (upgradeId: string, price: number) => {
    if (coins >= price) {
      const newCoins = coins - price;
      setCoins(newCoins);
      saveCoins(newCoins);

      const updatedUpgrades = upgrades.map((u) => (u.id === upgradeId ? { ...u, level: u.level + 1 } : u));
      setUpgrades(updatedUpgrades);
      saveUpgrades(updatedUpgrades);
    }
  };

  const handleClaimReward = (achievementId: string, reward: number) => {
    const newCoins = coins + reward;
    setCoins(newCoins);
    saveCoins(newCoins);

    const updatedAch = achievements.map((a) => (a.id === achievementId ? { ...a, unlocked: true } : a));
    setAchievements(updatedAch);
    saveAchievements(updatedAch);
  };

  const handleUpdateAudio = (newSettings: AudioSettings) => {
    setAudioSettings(newSettings);
    saveAudioSettings(newSettings);
  };

  const handleChangeCamera = (view: CameraView) => {
    setCameraView(view);
    saveCameraView(view);
  };

  const handleMobileControl = (action: 'LEFT' | 'RIGHT' | 'JUMP' | 'SLIDE') => {
    const keyMap: Record<string, string> = {
      LEFT: 'ArrowLeft',
      RIGHT: 'ArrowRight',
      JUMP: 'ArrowUp',
      SLIDE: 'ArrowDown',
    };
    window.dispatchEvent(new KeyboardEvent('keydown', { key: keyMap[action] }));
  };

  const handleActivateHoverboard = useCallback(() => {
    window.dispatchEvent(new CustomEvent('ACTIVATE_HOVERBOARD'));
  }, []);

  return (
    <div className="w-screen h-screen relative bg-slate-950 font-sans select-none overflow-hidden text-white">
      {/* 3D Canvas Runner */}
      <ParkourCanvas
        key={gameKey}
        isPaused={gameMode === 'PAUSED'}
        isPlaying={gameMode === 'PLAYING' || gameMode === 'PAUSED'}
        cameraView={cameraView}
        activeSkin={activeSkin}
        magnetLevel={magnetLevel}
        shieldLevel={shieldLevel}
        multiplierLevel={multiplierLevel}
        slowMoLevel={slowMoLevel}
        onScoreUpdate={handleScoreUpdate}
        onCoinCollect={handleCoinCollect}
        onPowerUpStateChange={setPowerUpState}
        onGameOver={handleGameOver}
        onActionTriggered={handleActionTriggered}
      />

      {/* In-Game HUD */}
      {(gameMode === 'PLAYING' || gameMode === 'PAUSED') && (
        <HUD
          score={score}
          distance={distance}
          coins={coinsInRun}
          combo={combo}
          powerUpState={powerUpState}
          isPaused={gameMode === 'PAUSED'}
          onTogglePause={handleTogglePause}
          onMobileControl={handleMobileControl}
          onActivateHoverboard={handleActivateHoverboard}
        />
      )}

      {/* Main Menu */}
      {gameMode === 'MENU' && (
        <MainMenu
          stats={stats}
          coins={coins}
          activeSkin={activeSkin}
          onStartGame={handleStartGame}
          onOpenShop={() => setShowShop(true)}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Pause Overlay */}
      {gameMode === 'PAUSED' && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center max-w-sm w-full shadow-2xl">
            <h2 className="text-3xl font-black text-white mb-2">Jogo Pausado</h2>
            <p className="text-slate-400 text-sm mb-6">Pressione ESC para retornar à corrida.</p>

            <div className="space-y-3">
              <button
                onClick={handleTogglePause}
                className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 font-bold rounded-xl text-white shadow-lg shadow-cyan-600/30"
              >
                Continuar
              </button>

              <button
                onClick={() => {
                  sound.stopMusic();
                  setGameMode('MENU');
                }}
                className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 font-bold rounded-xl text-slate-300"
              >
                Voltar ao Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameMode === 'GAMEOVER' && (
        <GameOverModal
          score={score}
          distance={distance}
          coinsCollected={coinsInRun}
          highScore={stats.highScore}
          isNewHighScore={isNewHighScore}
          onRestart={handleStartGame}
          onReturnMenu={() => setGameMode('MENU')}
        />
      )}

      {/* Modals */}
      {showShop && (
        <ShopModal
          coins={coins}
          skins={skins}
          activeSkinId={activeSkinId}
          upgrades={upgrades}
          onSelectSkin={handleSelectSkin}
          onBuySkin={handleBuySkin}
          onBuyUpgrade={handleBuyUpgrade}
          onClose={() => setShowShop(false)}
        />
      )}

      {showAchievements && (
        <AchievementsModal
          achievements={achievements}
          onClaimReward={handleClaimReward}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          audioSettings={audioSettings}
          cameraView={cameraView}
          onUpdateAudio={handleUpdateAudio}
          onChangeCamera={handleChangeCamera}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
