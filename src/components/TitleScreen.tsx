import React, { useEffect } from 'react';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { Sparkles } from 'lucide-react';

interface TitleScreenProps {
  onStart: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart, soundEnabled, onToggleSound }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleStart = () => {
    soundManager.playStart();
    onStart();
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Background slide 01 (Title: GAME NIGHT with START in ultra high definition) */}
      <div className="relative w-full max-w-[1400px] aspect-[16/9] max-h-full flex items-center justify-center">
        <img
          src="/slide_hq_01.png"
          alt="GAME NIGHT Title Screen"
          className="w-full h-full object-contain pixelated pointer-events-none select-none drop-shadow-2xl"
        />

        {/* Ambient Twinkle Pixel Stars Animation overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[18%] left-[24%] w-3 h-3 bg-amber-300 rounded-full animate-ping opacity-75" />
          <div className="absolute top-[28%] right-[26%] w-2 h-2 bg-cyan-300 rounded-full animate-ping opacity-60 delay-300" />
          <div className="absolute top-[42%] left-[16%] w-2.5 h-2.5 bg-pink-400 rounded-full animate-ping opacity-50 delay-700" />
          <div className="absolute top-[12%] right-[10%] w-2 h-2 bg-yellow-200 rounded-full animate-ping opacity-70 delay-500" />
          <div className="absolute top-[55%] right-[20%] w-1.5 h-1.5 bg-indigo-300 rounded-full animate-ping opacity-40 delay-1000" />
        </div>

        {/* Audio Toggle in top right */}
        <div className="absolute top-4 right-4 z-30">
          <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
        </div>

        {/* Transparent Interactive Click Zone directly over the image's original START button */}
        {/* Positioned exactly over the pixel START button (top ~64.5%, height ~14%, width ~24.5%) */}
        <div
          onClick={handleStart}
          className="group absolute top-[64.5%] left-1/2 -translate-x-1/2 w-[24.5%] h-[13.8%] z-20 cursor-pointer rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center hover:shadow-[0_0_30px_rgba(244,63,94,0.7)]"
          title="クリックしてゲームスタート"
        >
          {/* Subtle glowing frame on hover to emphasize the original button without obscuring it */}
          <div className="w-full h-full rounded-xl border-2 border-transparent group-hover:border-yellow-300/80 transition-all duration-150 relative overflow-hidden">
            {/* Shimmer sweep light effect on hover */}
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
          </div>
        </div>

        {/* Space key / Click prompt below the button */}
        <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <p className="font-pixel text-xs sm:text-sm text-yellow-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] tracking-wider flex items-center justify-center gap-2 bg-slate-950/60 px-4 py-1 rounded-full border border-yellow-500/30 backdrop-blur-xs">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
            <span>STARTボタンをクリック または スペースキー</span>
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
          </p>
        </div>
      </div>
    </div>
  );
};
