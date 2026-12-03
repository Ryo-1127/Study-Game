import React, { useEffect } from 'react';
import { SubjectId, UserProgress, CourseLevel } from '../types';
import { SUBJECTS } from '../data/subjects';
import { LEVEL_METADATA, CLEAR_SCORE_THRESHOLD } from '../data/questions';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { ArrowLeft, Play, X, Star, Lock, CheckCircle2 } from 'lucide-react';

interface StagePreviewProps {
  subjectId: SubjectId;
  selectedLevel: CourseLevel;
  onSelectLevel: (level: CourseLevel) => void;
  progress: UserProgress;
  onConfirm: () => void;
  onCancel: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

const LEVELS: CourseLevel[] = [1, 2, 3, 4, 5];

export const StagePreview: React.FC<StagePreviewProps> = ({
  subjectId,
  selectedLevel,
  onSelectLevel,
  progress,
  onConfirm,
  onCancel,
  soundEnabled,
  onToggleSound,
}) => {
  const subject = SUBJECTS[subjectId];
  const subjectProgress = progress.clearedSubjects[subjectId];
  const unlockedLevel: CourseLevel = subjectProgress?.unlockedLevel ?? 1;
  const levelBestScore = subjectProgress?.bestScoresByLevel?.[selectedLevel] ?? 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        handleYes();
      } else if (e.key === 'Escape' || e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleNo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleYes = () => {
    soundManager.playStart();
    onConfirm();
  };

  const handleNo = () => {
    soundManager.playBack();
    onCancel();
  };

  const handleLevelClick = (lvl: CourseLevel) => {
    if (lvl > unlockedLevel) {
      soundManager.playWrong();
      return;
    }
    soundManager.playClick();
    onSelectLevel(lvl);
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Top Header HUD */}
      <div className="absolute top-0 left-0 right-0 z-30 px-4 py-2.5 bg-slate-950/85 backdrop-blur-md border-b-2 border-slate-800 flex items-center justify-between">
        <button
          onClick={handleNo}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded font-pixel text-xs transition cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>科目マップへ戻る</span>
        </button>

        <div className="text-center">
          <div className="font-arcade text-[11px] sm:text-xs text-amber-400">
            STAGE ENTRY & LEVEL SELECT
          </div>
          <div className="font-pixel text-xs text-slate-300">
            {subject.name}ステージ ({subject.englishName}) — 全10問 (解放済み: LV.{unlockedLevel}/5)
          </div>
        </div>

        <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      {/* Main Image Container mirroring Slides 4, 5, 6, 7, 8 */}
      <div className="relative w-full max-w-[1400px] aspect-[16/9] max-h-full flex items-center justify-center mt-6">
        <img
          src={subject.previewSlide}
          alt={`${subject.name} Stage Preview`}
          className="w-full h-full object-contain pixelated pointer-events-none select-none drop-shadow-2xl"
        />

        {/* Course Level Selector Bar (LV.1 to LV.5) */}
        <div className="absolute top-[5%] left-1/2 -translate-x-1/2 z-25 flex flex-col items-center gap-1.5 w-[90%] max-w-[660px]">
          <div className="bg-slate-950/90 border-2 border-amber-400/80 rounded-xl px-3 py-2 shadow-2xl backdrop-blur-md flex flex-col items-center gap-1.5 w-full">
            <div className="flex items-center justify-between w-full px-1">
              <span className="font-pixel text-[11px] sm:text-xs text-amber-300 font-bold">
                コースレベル選択（{CLEAR_SCORE_THRESHOLD}問以上正解で次レベル解放）
              </span>
              {levelBestScore > 0 && (
                <span className="font-pixel text-[11px] text-emerald-300 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  LV.{selectedLevel} 最高: {levelBestScore}/10
                </span>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5 w-full">
              {LEVELS.map((lvl) => {
                const isUnlocked = lvl <= unlockedLevel;
                const isSelected = selectedLevel === lvl;
                const meta = LEVEL_METADATA[lvl];
                const best = subjectProgress?.bestScoresByLevel?.[lvl] ?? 0;
                const isCleared = best >= CLEAR_SCORE_THRESHOLD;

                return (
                  <button
                    key={lvl}
                    onClick={() => handleLevelClick(lvl)}
                    disabled={!isUnlocked}
                    className={`relative py-1.5 px-1 rounded-lg border-2 font-pixel transition-all flex flex-col items-center justify-center ${
                      !isUnlocked
                        ? 'bg-slate-900/70 border-slate-700/70 text-slate-500 cursor-not-allowed opacity-70'
                        : isSelected
                        ? 'bg-gradient-to-b from-yellow-400 to-amber-500 border-yellow-200 text-slate-950 font-bold shadow-[0_0_16px_rgba(245,158,11,0.75)] scale-[1.03] cursor-pointer'
                        : 'bg-slate-900/90 hover:bg-slate-800 border-slate-600 hover:border-amber-400/70 text-slate-200 cursor-pointer active:scale-95'
                    }`}
                    title={
                      isUnlocked
                        ? `${meta.badge} (${meta.label}) PT倍率 ×${meta.pointBonusMultiplier}`
                        : `LV.${lvl - 1}で${CLEAR_SCORE_THRESHOLD}問以上正解すると解放`
                    }
                  >
                    <div className="flex items-center gap-0.5 text-[11px] sm:text-xs font-arcade font-bold">
                      {!isUnlocked ? (
                        <Lock className="w-3 h-3 text-slate-500" />
                      ) : isCleared ? (
                        <CheckCircle2
                          className={`w-3 h-3 ${isSelected ? 'text-emerald-800' : 'text-emerald-400'}`}
                        />
                      ) : null}
                      <span>{meta.badge}</span>
                    </div>
                    <span className="text-[10px] leading-tight">
                      {isUnlocked ? `${meta.label} ×${meta.pointBonusMultiplier}` : '未解放'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive YES Button Overlay */}
        <div className="absolute bottom-[4.5%] left-[32.5%] w-[16.5%] h-[12.5%] min-w-[110px] min-h-[42px] z-20 flex items-center justify-center">
          <button
            onClick={handleYes}
            className="group relative w-full h-full flex items-center justify-center font-arcade text-lg sm:text-2xl font-black text-rose-950 bg-gradient-to-b from-yellow-300 to-amber-400 hover:from-yellow-200 hover:to-amber-300 rounded border-4 border-pink-500 shadow-[0_0_20px_rgba(244,63,94,0.7)] hover:shadow-[0_0_35px_rgba(244,63,94,0.9)] active:scale-95 transition-all cursor-pointer overflow-hidden"
          >
            <span className="flex items-center gap-1.5 tracking-wider">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              YES
            </span>
          </button>
        </div>

        {/* Interactive NO Button Overlay */}
        <div className="absolute bottom-[4.5%] right-[32.5%] w-[16.5%] h-[12.5%] min-w-[110px] min-h-[42px] z-20 flex items-center justify-center">
          <button
            onClick={handleNo}
            className="group relative w-full h-full flex items-center justify-center font-arcade text-lg sm:text-2xl font-black text-yellow-100 bg-gradient-to-b from-purple-800 to-indigo-950 hover:from-purple-700 hover:to-indigo-900 rounded border-4 border-pink-500 shadow-[0_0_20px_rgba(244,63,94,0.5)] hover:shadow-[0_0_35px_rgba(244,63,94,0.8)] active:scale-95 transition-all cursor-pointer overflow-hidden"
          >
            <span className="flex items-center gap-1.5 tracking-wider">
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
              NO
            </span>
          </button>
        </div>
      </div>

      {/* Helper hotkeys reminder */}
      <div className="py-1.5 text-center text-slate-400 font-pixel text-xs z-20">
        レベルを選んで YES（または Enter）で開始 | NO（または Esc）で戻る
      </div>
    </div>
  );
};
