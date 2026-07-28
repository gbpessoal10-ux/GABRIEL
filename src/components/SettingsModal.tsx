import React from 'react';
import { X, Volume2, VolumeX, Eye, Camera } from 'lucide-react';
import { AudioSettings, CameraView } from '../types';

interface SettingsModalProps {
  audioSettings: AudioSettings;
  cameraView: CameraView;
  onUpdateAudio: (settings: AudioSettings) => void;
  onChangeCamera: (view: CameraView) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  audioSettings,
  cameraView,
  onUpdateAudio,
  onChangeCamera,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-30 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl shadow-cyan-950/50">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <h2 className="text-2xl font-black text-white">Configurações</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-6">
          {/* Audio Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-slate-200 text-sm flex items-center gap-2">
                {audioSettings.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                Som & Áudio
              </span>

              <button
                onClick={() => onUpdateAudio({ ...audioSettings, muted: !audioSettings.muted })}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  audioSettings.muted
                    ? 'bg-rose-950 border border-rose-500/50 text-rose-300'
                    : 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                }`}
              >
                {audioSettings.muted ? 'Mutado' : 'Ativo'}
              </button>
            </div>

            <div className="space-y-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              {/* SFX Volume */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1 font-medium">
                  <span>Efeitos Sonoros (SFX)</span>
                  <span>{Math.round(audioSettings.sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audioSettings.sfxVolume}
                  onChange={(e) =>
                    onUpdateAudio({ ...audioSettings, sfxVolume: parseFloat(e.target.value) })
                  }
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Music Volume */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1 font-medium">
                  <span>Música Synthwave</span>
                  <span>{Math.round(audioSettings.musicVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audioSettings.musicVolume}
                  onChange={(e) =>
                    onUpdateAudio({ ...audioSettings, musicVolume: parseFloat(e.target.value) })
                  }
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Camera View Mode */}
          <div>
            <span className="font-bold text-slate-200 text-sm flex items-center gap-2 mb-3">
              <Camera className="w-4 h-4 text-cyan-400" />
              Visão de Câmera
            </span>

            <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
              <button
                onClick={() => onChangeCamera('3RD_CLOSE')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  cameraView === '3RD_CLOSE'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                3ª Pessoa Perto
              </button>

              <button
                onClick={() => onChangeCamera('3RD_FAR')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  cameraView === '3RD_FAR'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                3ª Pessoa Longe
              </button>

              <button
                onClick={() => onChangeCamera('1ST_PERSON')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  cameraView === '1ST_PERSON'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                1ª Pessoa POV
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
