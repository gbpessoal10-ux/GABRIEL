import React from 'react';
import { X, Trophy, CheckCircle, Gift } from 'lucide-react';
import { Achievement } from '../types';

interface AchievementsModalProps {
  achievements: Achievement[];
  onClaimReward: (achievementId: string, reward: number) => void;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  achievements,
  onClaimReward,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-30 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl shadow-amber-950/30">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h2 className="text-2xl font-black text-white">Conquistas</h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto pr-1 my-4 space-y-3">
          {achievements.map((item) => {
            const isCompleted = item.progress >= item.maxProgress;
            const progressPercent = Math.min(100, Math.floor((item.progress / item.maxProgress) * 100));

            return (
              <div
                key={item.id}
                className={`bg-slate-950/80 border p-4 rounded-2xl flex flex-col gap-2 transition-all ${
                  item.unlocked
                    ? 'border-amber-500/50 bg-amber-950/20'
                    : 'border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base">{item.title}</h3>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </div>

                  {item.unlocked ? (
                    <span className="bg-amber-950 border border-amber-500/50 text-amber-300 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Concluído
                    </span>
                  ) : isCompleted ? (
                    <button
                      onClick={() => onClaimReward(item.id, item.reward)}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-lg shadow-amber-500/30 animate-bounce"
                    >
                      <Gift className="w-3.5 h-3.5" /> Resgatar +{item.reward} Orbes
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-amber-400 bg-slate-900 border border-slate-800 px-2 py-1 rounded-lg">
                      +{item.reward} Orbes
                    </span>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="w-full mt-2">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-semibold">
                    <span>Progresso</span>
                    <span>
                      {item.progress}/{item.maxProgress}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
