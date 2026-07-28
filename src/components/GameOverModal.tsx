import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Home, Trophy, Award, Flame } from 'lucide-react';

interface GameOverModalProps {
  score: number;
  distance: number;
  coinsCollected: number;
  highScore: number;
  isNewHighScore: boolean;
  onRestart: () => void;
  onReturnMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  distance,
  coinsCollected,
  highScore,
  isNewHighScore,
  onRestart,
  onReturnMenu,
}) => {
  useEffect(() => {
    if (isNewHighScore) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        onRestart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNewHighScore, onRestart]);

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-30 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl shadow-cyan-950/50 text-center flex flex-col items-center">
        {/* Header Badge */}
        {isNewHighScore ? (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black uppercase tracking-wider mb-3 animate-bounce">
            <Trophy className="w-4 h-4" /> NOVO RECORDE!
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Flame className="w-4 h-4 text-rose-400" /> FIM DE CORRIDA
          </div>
        )}

        <h2 className="text-3xl font-black text-white tracking-tight">Estatísticas da Corrida</h2>

        {/* Stats Grid */}
        <div className="w-full grid grid-cols-2 gap-3 my-6">
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col items-center">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Distância</span>
            <span className="text-2xl font-black text-white mt-1">{distance} m</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col items-center">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Pontuação</span>
            <span className="text-2xl font-black text-indigo-200 mt-1">{score.toLocaleString('pt-BR')}</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col items-center">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Orbes Obtidos</span>
            <span className="text-2xl font-black text-amber-300 mt-1">+{coinsCollected}</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col items-center">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Melhor Marca</span>
            <span className="text-xl font-bold text-slate-200 mt-1">{highScore.toLocaleString('pt-BR')}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row items-center gap-3 mt-2">
          <button
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-base tracking-wide shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            JOGAR NOVAMENTE
          </button>

          <button
            onClick={onReturnMenu}
            className="w-full sm:w-auto p-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold flex items-center justify-center transition-colors border border-slate-700 cursor-pointer"
            title="Menu Principal"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
