import React, { useState } from 'react';
import { X, Check, Lock, Sparkles, Shield, Magnet, Zap, Rocket, Flame, Footprints } from 'lucide-react';
import { PlayerSkin, UpgradeItem } from '../types';

interface ShopModalProps {
  coins: number;
  skins: PlayerSkin[];
  activeSkinId: string;
  upgrades: UpgradeItem[];
  onSelectSkin: (skinId: string) => void;
  onBuySkin: (skinId: string, price: number) => void;
  onBuyUpgrade: (upgradeId: string, price: number) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  skins,
  activeSkinId,
  upgrades,
  onSelectSkin,
  onBuySkin,
  onBuyUpgrade,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'SKINS' | 'UPGRADES'>('SKINS');

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-30 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl shadow-cyan-950/50">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-white">Loja Cyberpunk</h2>
            <div className="bg-slate-950 border border-amber-500/40 rounded-full px-3 py-1 flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center font-bold text-slate-950 text-[10px]">
                O
              </div>
              <span className="font-bold text-amber-300 text-sm">{coins}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-2 my-4 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('SKINS')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'SKINS'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Visual & Skins
          </button>

          <button
            onClick={() => setActiveTab('UPGRADES')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'UPGRADES'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Melhorias Power-Up
          </button>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto pr-1 my-2 space-y-3">
          {activeTab === 'SKINS' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {skins.map((skin) => {
                const isActive = skin.id === activeSkinId;
                const canAfford = coins >= skin.price;

                return (
                  <div
                    key={skin.id}
                    className={`bg-slate-950/80 border p-4 rounded-2xl flex flex-col justify-between transition-all ${
                      isActive
                        ? 'border-cyan-500 ring-2 ring-cyan-500/30 bg-slate-900/90'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full shadow-md"
                            style={{ backgroundColor: skin.color, boxShadow: `0 0 10px ${skin.glowColor}` }}
                          />
                          <span className="font-bold text-white text-base">{skin.name}</span>
                        </div>

                        {isActive && (
                          <span className="bg-cyan-950 border border-cyan-500/50 text-cyan-300 text-xs px-2 py-0.5 rounded-full font-bold">
                            EQUIPADO
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-400 line-clamp-2">{skin.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      {skin.unlocked ? (
                        <button
                          onClick={() => onSelectSkin(skin.id)}
                          disabled={isActive}
                          className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                            isActive
                              ? 'bg-slate-800 text-slate-500 cursor-default'
                              : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/30'
                          }`}
                        >
                          {isActive ? <Check className="w-3.5 h-3.5" /> : 'Equipar'}
                        </button>
                      ) : (
                        <button
                          onClick={() => onBuySkin(skin.id, skin.price)}
                          disabled={!canAfford}
                          className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                            canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5" /> Comprar ({skin.price} Orbes)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {upgrades.map((upgrade) => {
                const currentPrice = upgrade.basePrice * upgrade.level;
                const isMax = upgrade.level >= upgrade.maxLevel;
                const canAfford = coins >= currentPrice && !isMax;

                let icon = <Zap className="w-5 h-5 text-amber-400" />;
                if (upgrade.id === 'jetpack_duration') icon = <Rocket className="w-5 h-5 text-amber-500" />;
                if (upgrade.id === 'hoverboard_boost') icon = <Flame className="w-5 h-5 text-cyan-400" />;
                if (upgrade.id === 'sneakers_duration') icon = <Footprints className="w-5 h-5 text-emerald-400" />;
                if (upgrade.id === 'magnet_duration') icon = <Magnet className="w-5 h-5 text-blue-400" />;

                return (
                  <div
                    key={upgrade.id}
                    className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">{icon}</div>
                      <div>
                        <div className="font-bold text-white text-sm flex items-center gap-2">
                          {upgrade.name}
                          <span className="text-xs font-normal text-cyan-400">
                            Nível {upgrade.level}/{upgrade.maxLevel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{upgrade.description}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => onBuyUpgrade(upgrade.id, currentPrice)}
                      disabled={!canAfford || isMax}
                      className={`px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all ${
                        isMax
                          ? 'bg-slate-800 text-slate-500 cursor-default'
                          : canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isMax ? 'MÁXIMO' : `Evoluir (${currentPrice} Orbes)`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
