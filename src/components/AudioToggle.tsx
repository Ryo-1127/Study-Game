import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface AudioToggleProps {
  soundEnabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export const AudioToggle: React.FC<AudioToggleProps> = ({ soundEnabled, onToggle }) => {
  const toggle = () => {
    const next = !soundEnabled;
    soundManager.setEnabled(next);
    onToggle(next);
    if (next) {
      soundManager.playClick();
    }
  };

  return (
    <button
      onClick={toggle}
      className="p-2.5 bg-slate-900/80 hover:bg-slate-800 text-amber-300 hover:text-amber-200 border-2 border-amber-500/50 rounded transition-all shadow-lg flex items-center gap-1.5 font-pixel text-xs backdrop-blur-sm cursor-pointer active:scale-95"
      title={soundEnabled ? 'サウンドをミュート' : 'サウンドをオン'}
    >
      {soundEnabled ? (
        <>
          <Volume2 className="w-4 h-4 animate-pulse" />
          <span className="hidden sm:inline">BGM/SE ON</span>
        </>
      ) : (
        <>
          <VolumeX className="w-4 h-4 text-slate-400" />
          <span className="hidden sm:inline text-slate-400">BGM/SE OFF</span>
        </>
      )}
    </button>
  );
};
