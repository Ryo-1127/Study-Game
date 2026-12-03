import React from 'react';
import { UserProgress, ScreenType } from '../types';
import { COLLECTIBLES } from '../data/collectibles';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { ArrowLeft, Sparkles, BookOpen, Layers, Coins, Ticket } from 'lucide-react';

interface MainMenuProps {
  progress: UserProgress;
  onNavigate: (screen: ScreenType) => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  progress,
  onNavigate,
  soundEnabled,
  onToggleSound,
}) => {
  const totalCards = COLLECTIBLES.length;
  const unlockedCardsCount = Object.keys(progress.inventory).filter(
    (id) => progress.inventory[id] > 0
  ).length;

  const handleSelectOption = (screen: ScreenType) => {
    soundManager.playStart();
    onNavigate(screen);
  };

  const handleBackToTitle = () => {
    soundManager.playBack();
    onNavigate('title');
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Top HUD Header */}
      <div className="absolute top-0 left-0 right-0 z-30 px-4 py-3 bg-slate-950/80 backdrop-blur-md border-b-2 border-slate-800 flex items-center justify-between">
        <button
          onClick={handleBackToTitle}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded font-pixel text-xs transition cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>タイトルへ</span>
        </button>

        {/* Resources Bar */}
        <div className="flex items-center gap-4 sm:gap-6 font-pixel text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-950/60 border border-amber-500/50 rounded-md text-amber-300 shadow">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-arcade">{progress.points}</span>
            <span className="text-[10px] text-amber-400/80">PT</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 bg-cyan-950/60 border border-cyan-500/50 rounded-md text-cyan-300 shadow">
            <Ticket className="w-4 h-4 text-cyan-400" />
            <span className="font-arcade">{progress.tickets}</span>
            <span className="text-[10px] text-cyan-400/80">枚</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-purple-950/60 border border-purple-500/50 rounded-md text-purple-300 shadow">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>図鑑: {unlockedCardsCount}/{totalCards}</span>
          </div>
        </div>

        <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      {/* Main Container mirroring Slide 2 */}
      <div className="relative w-full max-w-[1400px] aspect-[16/9] max-h-full flex items-center justify-center mt-6">
        <img
          src="/slide_hq_02.png"
          alt="Main Menu Screen"
          className="w-full h-full object-contain pixelated pointer-events-none select-none drop-shadow-2xl"
        />

        {/* Interactive Overlay Zone for the 3 Menu Buttons */}
        {/* Buttons: Left (Gacha), Center (Stage Select), Right (Collection Zone) */}

        {/* 1. GACHA (Left Frame) */}
        <div
          onClick={() => handleSelectOption('gacha')}
          onMouseEnter={() => soundManager.playClick()}
          className="group absolute top-[36%] left-[12%] w-[23.5%] h-[28.5%] cursor-pointer rounded-lg border-4 border-transparent hover:border-amber-400/90 hover:bg-amber-500/10 transition-all flex flex-col items-center justify-end pb-3 z-20 shadow-[0_0_20px_transparent] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]"
        >
          <div className="translate-y-2 group-hover:translate-y-0 transition-transform bg-slate-900/90 border-2 border-amber-400 px-3 py-1 rounded text-center shadow-lg">
            <span className="font-pixel text-sm sm:text-base text-amber-300 flex items-center gap-1 justify-center font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              ガチャ
            </span>
            <span className="text-[10px] text-amber-200/80 block font-pixel">チケット・PTで偉人を召喚</span>
          </div>
        </div>

        {/* 2. STAGE SELECT (Middle Frame) - The Main Quiz Route */}
        <div
          onClick={() => handleSelectOption('subject_select')}
          onMouseEnter={() => soundManager.playClick()}
          className="group absolute top-[36%] left-[38.2%] w-[23.5%] h-[28.5%] cursor-pointer rounded-lg border-4 border-transparent hover:border-cyan-400/90 hover:bg-cyan-500/10 transition-all flex flex-col items-center justify-end pb-3 z-20 shadow-[0_0_20px_transparent] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
        >
          <div className="translate-y-2 group-hover:translate-y-0 transition-transform bg-slate-900/90 border-2 border-cyan-400 px-3 py-1 rounded text-center shadow-lg">
            <span className="font-pixel text-sm sm:text-base text-cyan-300 flex items-center gap-1 justify-center font-bold">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              ステージ選択
            </span>
            <span className="text-[10px] text-cyan-200/80 block font-pixel">5教科の勉強四択に挑戦</span>
          </div>
        </div>

        {/* 3. COLLECTION ZONE (Right Frame) */}
        <div
          onClick={() => handleSelectOption('collection')}
          onMouseEnter={() => soundManager.playClick()}
          className="group absolute top-[36%] left-[64.5%] w-[23.5%] h-[28.5%] cursor-pointer rounded-lg border-4 border-transparent hover:border-purple-400/90 hover:bg-purple-500/10 transition-all flex flex-col items-center justify-end pb-3 z-20 shadow-[0_0_20px_transparent] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
        >
          <div className="translate-y-2 group-hover:translate-y-0 transition-transform bg-slate-900/90 border-2 border-purple-400 px-3 py-1 rounded text-center shadow-lg">
            <span className="font-pixel text-sm sm:text-base text-purple-300 flex items-center gap-1 justify-center font-bold">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              コレクション
            </span>
            <span className="text-[10px] text-purple-200/80 block font-pixel">獲得したカードを閲覧</span>
          </div>
        </div>

        {/* Bottom helper prompt */}
        <div className="absolute bottom-[16%] left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <p className="font-pixel text-xs sm:text-sm text-yellow-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] bg-slate-950/80 px-4 py-1.5 rounded-full border border-yellow-500/40">
            アイコンをクリックして進んでください
          </p>
        </div>
      </div>
    </div>
  );
};
