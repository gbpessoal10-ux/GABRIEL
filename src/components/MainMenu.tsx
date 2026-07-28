import React from 'react';
import { Play, ShoppingBag, Trophy, Settings, Flame, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Zap } from 'lucide-react';
import { GameStats, PlayerSkin } from '../types';

interface MainMenuProps {
  stats: GameStats;
  coins: number;
  activeSkin: PlayerSkin;
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  stats,
  coins,
  activeSkin,
  onStartGame,
  onOpenShop,
  onOpenAchievements,
  onOpenSettings,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-between p-6 z-20 overflow-y-auto">
      {/* Top Bar with Coins & Settings */}
      <div className="w-full max-w-4xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 border border-amber-500/40 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg shadow-amber-950/50">
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center font-bold text-slate-950 text-xs shadow-md">
              O
            </div>
            <span className="font-bold text-amber-300 text-lg">{coins}</span>
          </div>

          <div className="bg-slate-900 border border-slate-700/60 rounded-full px-4 py-1.5 flex items-center gap-2 text-slate-300 text-sm">
            <span className="text-slate-400">Skin:</span>
            <span className="font-semibold text-cyan-400" style={{ color: activeSkin.color }}>
              {activeSkin.name}
            </span>
          </div>
        </div>

        <button
          onClick={onOpenSettings}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-700/80 p-3 rounded-full text-slate-300 hover:text-white transition-colors shadow-lg"
          title="Configurações"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Main Title Banner */}
      <div className="flex flex-col items-center text-center my-auto py-6 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-4 animate-pulse">
          <Flame className="w-4 h-4 text-cyan-400" /> Subway Surfers Tracks
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-cyan-400 to-indigo-500 tracking-tight leading-none drop-shadow-lg">
          SUBWAY RUNNER
        </h1>
        
        <p className="text-slate-300 text-sm sm:text-base mt-3 font-medium max-w-xl leading-relaxed">
          O clássico corredor 3D de alta velocidade nos trilhos do metrô! Desvie de trens velozes, salte por barreiras e supere seus limites.
        </p>

        {/* Detailed Game Feature Guide Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 w-full max-w-2xl text-left">
          <div className="bg-slate-900/90 border border-cyan-500/30 p-3.5 rounded-xl flex items-start gap-3 shadow-md">
            <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 font-bold shrink-0">
              ⚡
            </div>
            <div>
              <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wide">Mochila a Jato</h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                Pegue a Mochila para voar bem alto nos céus e liberar as trilhas aéreas de moedas de ouro!
              </p>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-amber-500/30 p-3.5 rounded-xl flex items-start gap-3 shadow-md">
            <div className="p-2 rounded-lg bg-amber-950 text-amber-400 font-bold shrink-0">
              🛹
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wide">Prancha de Skate</h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                Pressione <span className="text-amber-400 font-mono font-bold">ESPAÇO</span> a qualquer momento para ativar a prancha e ter imunidade contra batidas.
              </p>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-indigo-500/30 p-3.5 rounded-xl flex items-start gap-3 shadow-md">
            <div className="p-2 rounded-lg bg-indigo-950 text-indigo-400 font-bold shrink-0">
              🚇
            </div>
            <div>
              <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wide">Trilhos Hiper-Realistas</h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                Corredores fechados de metrô com luzes, vigas metálicas, sinais brilhantes e rampas de trem.
              </p>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-emerald-500/30 p-3.5 rounded-xl flex items-start gap-3 shadow-md">
            <div className="p-2 rounded-lg bg-emerald-950 text-emerald-400 font-bold shrink-0">
              🧲
            </div>
            <div>
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wide">Power-Ups Supremos</h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                Use Ímã de Moedas, Escudo, Multiplicador 2x e Tênis Mágicos para alcançar pontuações astronômicas.
              </p>
            </div>
          </div>
        </div>

        {/* High Score Banner */}
        <div className="mt-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 px-6 py-2.5 rounded-2xl flex items-center gap-4 shadow-xl shadow-indigo-950/50">
          <Trophy className="w-7 h-7 text-amber-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">Recorde Pessoal</div>
            <div className="text-xl font-black text-white">
              {stats.highScore.toLocaleString('pt-BR')} <span className="text-xs text-indigo-300 font-normal">pts</span>
            </div>
          </div>
        </div>

        {/* Start Play Button */}
        <button
          onClick={onStartGame}
          className="mt-8 group relative inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xl tracking-wide shadow-2xl shadow-cyan-500/40 hover:shadow-cyan-400/60 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Play className="w-7 h-7 fill-white group-hover:translate-x-1 transition-transform" />
          INICIAR CORRIDA
        </button>
      </div>

      {/* Bottom Menu Buttons & Controls Quick Reference */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Navigation Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenShop}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 px-5 py-3 rounded-2xl text-cyan-300 hover:text-white font-bold transition-all shadow-lg hover:shadow-cyan-950/50 active:scale-95"
          >
            <ShoppingBag className="w-5 h-5 text-cyan-400" />
            Loja & Skins
          </button>

          <button
            onClick={onOpenAchievements}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-amber-500/40 px-5 py-3 rounded-2xl text-amber-300 hover:text-white font-bold transition-all shadow-lg hover:shadow-amber-950/50 active:scale-95"
          >
            <Trophy className="w-5 h-5 text-amber-400" />
            Conquistas
          </button>
        </div>

        {/* Controls Card */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl text-xs text-slate-300 flex items-center gap-4 shadow-md">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
              <span className="bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded font-mono text-cyan-400"><ArrowLeft className="w-3 h-3 inline" /> <ArrowRight className="w-3 h-3 inline" /> / A D</span>
              <span className="text-slate-400">Trocar Trilho</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded font-mono text-cyan-400"><ArrowUp className="w-3 h-3 inline" /> / W</span>
              <span className="text-slate-400">Saltar Trens</span>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
              <span className="bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded font-mono text-cyan-400"><ArrowDown className="w-3 h-3 inline" /> / S</span>
              <span className="text-slate-400">Deslizar</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded font-mono text-amber-400">ESPAÇO</span>
              <span className="text-slate-400">Ativar Prancha</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
