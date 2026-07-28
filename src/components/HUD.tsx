import React from 'react';
import { Pause, Play, Zap, Shield, Magnet, Rocket, Footprints, Flame, Navigation } from 'lucide-react';
import { PowerUpState } from '../types';

interface HUDProps {
  score: number;
  distance: number;
  coins: number;
  combo: number;
  powerUpState: PowerUpState;
  isPaused: boolean;
  onTogglePause: () => void;
  onMobileControl: (action: 'LEFT' | 'RIGHT' | 'JUMP' | 'SLIDE') => void;
  onActivateHoverboard?: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  distance,
  coins,
  combo,
  powerUpState,
  isPaused,
  onTogglePause,
  onMobileControl,
  onActivateHoverboard,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 md:p-6 z-10 select-none">
      {/* Top Header Section */}
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-start justify-between w-full gap-1.5 md:gap-2">
          {/* Distance & Score & Biome */}
          <div className="flex flex-col gap-1.5">
            <div className="bg-slate-900/85 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-2.5 md:p-4 shadow-lg shadow-cyan-950/40">
              <div className="text-[10px] md:text-xs font-semibold text-cyan-400 tracking-wider uppercase">Distância</div>
              <div className="text-xl md:text-3xl font-black text-white tracking-tight">
                {distance} <span className="text-xs font-normal text-cyan-300">m</span>
              </div>

              <div className="mt-1 md:mt-2 text-[10px] md:text-xs font-semibold text-amber-400 tracking-wider uppercase">Pontos</div>
              <div className="text-base md:text-2xl font-extrabold text-amber-200">
                {score.toLocaleString('pt-BR')}
              </div>
            </div>

            {/* Current Map Biome Badge */}
            {powerUpState.biomeName && (
              <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-2.5 py-1 rounded-xl flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-slate-300 shadow-md">
                <Navigation className="w-3 h-3 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span className="truncate max-w-[120px] md:max-w-none">{powerUpState.biomeName}</span>
              </div>
            )}
          </div>

          {/* Center Level Progress Badge */}
          <div className="flex flex-col items-center gap-1 bg-slate-900/90 backdrop-blur-md border border-amber-500/40 rounded-2xl px-3 md:px-4 py-2 shadow-xl shadow-amber-950/30">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] md:text-xs font-black text-amber-400 uppercase tracking-widest bg-amber-500/20 px-2 py-0.5 rounded-lg border border-amber-400/40">
                NÍVEL {powerUpState.level || 1}
              </span>
              <span className="text-[10px] md:text-xs font-bold text-slate-200 truncate max-w-[110px] sm:max-w-none">
                {powerUpState.levelName}
              </span>
            </div>
            {/* Level Progress Bar */}
            <div className="w-24 sm:w-40 md:w-52 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80 p-0.5">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-400 rounded-full transition-all duration-300 shadow-sm"
                style={{ width: `${Math.round((powerUpState.levelProgress || 0) * 100)}%` }}
              />
            </div>
          </div>

          {/* Coins, Hoverboard & Pause Button */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5">
              {/* Hoverboard Activate Quick Button */}
              <button
                onClick={onActivateHoverboard}
                className={`pointer-events-auto border backdrop-blur-md px-2.5 py-1.5 md:px-3 md:py-2 rounded-2xl flex items-center gap-1.5 transition-all shadow-lg active:scale-95 ${
                  powerUpState.hoverboard
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-amber-400'
                }`}
                title="Ativar Prancha de Skate (ou toque duplo)"
              >
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-[10px] md:text-xs font-black uppercase hidden sm:inline">
                  {powerUpState.hoverboard ? 'PRANCHA ATIVA' : 'USAR PRANCHA'}
                </span>
              </button>

              {/* Pause Button */}
              <button
                onClick={onTogglePause}
                className="pointer-events-auto bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-slate-700/60 p-2 md:p-3 rounded-2xl text-slate-200 hover:text-white transition-all shadow-lg active:scale-95"
                title="Pausar Jogo"
              >
                {isPaused ? <Play className="w-5 h-5 md:w-6 md:h-6 text-emerald-400" /> : <Pause className="w-5 h-5 md:w-6 md:h-6 text-cyan-400" />}
              </button>
            </div>

            {/* Gold Coins / Moedas */}
            <div className="bg-slate-900/80 backdrop-blur-md border border-amber-500/40 rounded-2xl px-3 py-1.5 md:px-4 md:py-2 flex items-center gap-2 shadow-lg shadow-amber-950/30">
              <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-100 border border-yellow-200 flex items-center justify-center font-black text-amber-950 text-[10px] md:text-xs shadow-md">
                $
              </div>
              <span className="text-lg md:text-2xl font-black text-amber-300">{coins}</span>
            </div>

            {/* Combo Multiplier Badge */}
            {combo > 1 && (
              <div className="bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white font-black text-[10px] md:text-sm px-2.5 py-0.5 md:px-3.5 md:py-1 rounded-full animate-bounce shadow-lg shadow-pink-500/30 border border-pink-300/40">
                {combo}x COMBO!
              </div>
            )}
          </div>
        </div>

        {/* Level Up Top Banner Toast (Compact, non-intrusive at top edge) */}
        {powerUpState.levelUpAnnouncement && (
          <div className="self-center animate-bounce pointer-events-none z-30 mt-1">
            <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 p-0.5 rounded-2xl shadow-xl shadow-amber-500/30">
              <div className="bg-slate-950/95 backdrop-blur-xl px-4 py-1.5 rounded-[14px] flex items-center gap-2 border border-amber-300/40 text-center">
                <span className="text-sm">✨</span>
                <span className="text-xs md:text-sm font-black text-yellow-200">
                  {powerUpState.levelUpAnnouncement}
                </span>
                <span className="text-[10px] md:text-xs font-bold text-amber-300/90 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-400/30">
                  DIFICULDADE + VELOCIDADE 🔥
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Active Power-ups Floating Bar (Near bottom controls, clean) */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
        {powerUpState.jetpack > 0 && (
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 border border-amber-300 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 text-white shadow-xl animate-pulse">
            <Rocket className="w-5 h-5 text-yellow-200 animate-bounce" />
            <span className="text-xs font-black uppercase">Mochila Jato: {Math.ceil(powerUpState.jetpack)}s</span>
          </div>
        )}

        {powerUpState.superSneakers > 0 && (
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-300 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 text-white shadow-xl animate-pulse">
            <Footprints className="w-5 h-5 text-emerald-200" />
            <span className="text-xs font-black uppercase">Super Pulo: {Math.ceil(powerUpState.superSneakers)}s</span>
          </div>
        )}

        {powerUpState.magnet > 0 && (
          <div className="bg-blue-950/90 border border-blue-400/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-blue-300 shadow-md">
            <Magnet className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold">Ímã: {Math.ceil(powerUpState.magnet)}s</span>
          </div>
        )}

        {powerUpState.shield && (
          <div className="bg-purple-950/90 border border-purple-400/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-purple-300 shadow-md">
            <Shield className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-bold">Escudo Ativo</span>
          </div>
        )}

        {powerUpState.multiplier > 0 && (
          <div className="bg-amber-950/90 border border-amber-400/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-amber-300 shadow-md">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold">2x Pontos: {Math.ceil(powerUpState.multiplier)}s</span>
          </div>
        )}
      </div>

      {/* Touch Screen Virtual D-Pad for Mobile Controls */}
      <div className="pointer-events-auto md:hidden grid grid-cols-3 gap-3 max-w-xs mx-auto pb-4 opacity-75 hover:opacity-100 transition-opacity">
        <button
          onClick={() => onMobileControl('LEFT')}
          className="bg-slate-900/80 active:bg-cyan-600 border border-slate-700 py-3 rounded-xl text-white font-bold text-center text-sm active:scale-95 transition-transform"
        >
          ← ESQ
        </button>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => onMobileControl('JUMP')}
            className="bg-cyan-600/90 active:bg-cyan-500 border border-cyan-400/50 py-3 rounded-xl text-white font-extrabold text-center text-sm shadow-lg shadow-cyan-600/30 active:scale-95 transition-transform"
          >
            SALTAR ↑
          </button>
          <button
            onClick={() => onMobileControl('SLIDE')}
            className="bg-indigo-600/90 active:bg-indigo-500 border border-indigo-400/50 py-3 rounded-xl text-white font-extrabold text-center text-sm shadow-lg shadow-indigo-600/30 active:scale-95 transition-transform"
          >
            DESLIZAR ↓
          </button>
        </div>

        <button
          onClick={() => onMobileControl('RIGHT')}
          className="bg-slate-900/80 active:bg-cyan-600 border border-slate-700 py-3 rounded-xl text-white font-bold text-center text-sm active:scale-95 transition-transform"
        >
          DIR →
        </button>
      </div>
    </div>
  );
};
