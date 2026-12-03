import React from 'react';
import { SubjectId, CourseLevel } from '../types';
import { SUBJECTS } from '../data/subjects';
import { CLEAR_SCORE_THRESHOLD, LEVEL_METADATA, MAX_COURSE_LEVEL } from '../data/questions';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { Award, RotateCcw, MapPin, Ticket, Coins, Sparkles, ArrowUpCircle } from 'lucide-react';

interface ResultScreenProps {
  subjectId: SubjectId;
  courseLevel: CourseLevel;
  unlockedLevel: CourseLevel;
  newlyUnlockedNextLevel: boolean;
  score: number;
  totalQuestions: number;
  pointsEarned: number;
  ticketsAwarded: number;
  onQuit: () => void;
  onRetry: () => void;
  onPlayNextLevel: (nextLevel: CourseLevel) => void;
  onGoToMap: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  subjectId,
  courseLevel,
  unlockedLevel,
  newlyUnlockedNextLevel,
  score,
  totalQuestions,
  pointsEarned,
  ticketsAwarded,
  onQuit,
  onRetry,
  onPlayNextLevel,
  onGoToMap,
  soundEnabled,
  onToggleSound,
}) => {
  const subject = SUBJECTS[subjectId];
  const levelMeta = LEVEL_METADATA[courseLevel];
  const percentage = Math.round((score / totalQuestions) * 100);
  const isPerfect = score === totalQuestions;
  const isCleared = score >= CLEAR_SCORE_THRESHOLD;
  const nextLevel = (courseLevel < MAX_COURSE_LEVEL ? courseLevel + 1 : null) as CourseLevel | null;
  const canPlayNextLevel = nextLevel !== null && unlockedLevel >= nextLevel;

  const handleQuit = () => {
    soundManager.playBack();
    onQuit();
  };

  const handleRetry = () => {
    soundManager.playStart();
    onRetry();
  };

  const handleNextLevel = () => {
    if (!nextLevel) return;
    soundManager.playStart();
    onPlayNextLevel(nextLevel);
  };

  const handleMap = () => {
    soundManager.playClick();
    onGoToMap();
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 z-30 px-4 py-2.5 bg-slate-950/80 backdrop-blur-md border-b-2 border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          <span className="font-pixel text-sm text-yellow-300 font-bold">
            STAGE RESULT：{subject.name} {levelMeta.badge} ({levelMeta.label})
          </span>
        </div>

        <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      {/* Main Slide 14 Container */}
      <div className="relative w-full max-w-[1400px] aspect-[16/9] max-h-full flex items-center justify-center mt-6">
        <img
          src="/slide_hq_14.png"
          alt="Thank You For Playing Screen"
          className="w-full h-full object-contain pixelated pointer-events-none select-none drop-shadow-2xl"
        />

        {/* Results Card Overlay (Center) */}
        <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[74%] max-w-[760px] bg-slate-950/92 border-4 border-amber-500/80 rounded-xl p-4 sm:p-5 shadow-2xl z-20 backdrop-blur-md flex flex-col items-center">
          {/* Header Title */}
          <div className="text-center mb-2.5">
            <span className="font-arcade text-xs text-amber-400 tracking-widest block">
              {subject.name} {levelMeta.badge} MISSION REPORT
            </span>
            <h2 className="font-pixel text-xl sm:text-2xl md:text-3xl font-black text-white flex items-center justify-center gap-2">
              {isPerfect ? (
                <>
                  <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
                  <span className="text-yellow-300">PERFECT CLEAR!!</span>
                  <Sparkles className="w-6 h-6 text-yellow-400 animate-spin" />
                </>
              ) : isCleared ? (
                <span className="text-emerald-400">COURSE CLEAR!</span>
              ) : (
                <span className="text-slate-200">STAGE COMPLETE</span>
              )}
            </h2>
          </div>

          {/* Level Unlock Notification Banner */}
          {newlyUnlockedNextLevel && nextLevel && (
            <div className="mb-3 px-4 py-1.5 bg-gradient-to-r from-amber-500/20 via-yellow-400/25 to-amber-500/20 border-2 border-yellow-400 rounded-full flex items-center gap-2 animate-pulse shadow-[0_0_20px_rgba(250,204,21,0.4)]">
              <ArrowUpCircle className="w-5 h-5 text-yellow-300" />
              <span className="font-pixel text-xs sm:text-sm text-yellow-200 font-bold">
                🎉 クリア達成！ 次回から「LV.{nextLevel} ({LEVEL_METADATA[nextLevel].label})」が選択可能になりました！
              </span>
            </div>
          )}

          {!isCleared && courseLevel === unlockedLevel && courseLevel < MAX_COURSE_LEVEL && (
            <div className="mb-3 px-4 py-1 bg-slate-900/90 border border-slate-700 rounded-full">
              <span className="font-pixel text-xs text-slate-300">
                あと <span className="text-amber-300 font-bold">{CLEAR_SCORE_THRESHOLD - score}問</span> 正解（{CLEAR_SCORE_THRESHOLD}/10以上）で LV.{courseLevel + 1} が解放されます
              </span>
            </div>
          )}

          {/* Stats Grid */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-4 text-center font-pixel">
            <div className="bg-slate-900/90 border border-cyan-500/40 p-2.5 rounded-lg">
              <span className="text-[11px] text-cyan-300 block">正解数</span>
              <span className="font-arcade text-lg sm:text-xl text-white font-bold">
                {score} <span className="text-xs text-slate-400">/ {totalQuestions}</span>
              </span>
            </div>

            <div className="bg-slate-900/90 border border-purple-500/40 p-2.5 rounded-lg">
              <span className="text-[11px] text-purple-300 block">正答率</span>
              <span className="font-arcade text-lg sm:text-xl text-purple-300 font-bold">
                {percentage}%
              </span>
            </div>

            <div className="bg-slate-900/90 border border-amber-500/40 p-2.5 rounded-lg">
              <span className="text-[11px] text-amber-300 flex items-center justify-center gap-1">
                <Coins className="w-3 h-3 text-amber-400" />
                獲得PT
              </span>
              <span className="font-arcade text-lg sm:text-xl text-amber-300 font-bold">
                +{pointsEarned}
              </span>
            </div>

            <div className="bg-slate-900/90 border border-rose-500/40 p-2.5 rounded-lg">
              <span className="text-[11px] text-rose-300 flex items-center justify-center gap-1">
                <Ticket className="w-3 h-3 text-rose-400" />
                ガチャ券
              </span>
              <span className="font-arcade text-lg sm:text-xl text-rose-300 font-bold">
                +{ticketsAwarded}枚
              </span>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {canPlayNextLevel && nextLevel && (
              <button
                onClick={handleNextLevel}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-bold border-2 border-yellow-200 rounded font-pixel text-xs sm:text-sm cursor-pointer active:scale-95 transition shadow-[0_0_15px_rgba(250,204,21,0.6)]"
              >
                <ArrowUpCircle className="w-4 h-4" />
                <span>LV.{nextLevel} ({LEVEL_METADATA[nextLevel].label}) へ挑戦</span>
              </button>
            )}

            <button
              onClick={handleRetry}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded font-pixel text-xs sm:text-sm cursor-pointer active:scale-95 transition"
            >
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              <span>LV.{courseLevel} にもう一度挑戦</span>
            </button>

            <button
              onClick={handleMap}
              className="flex items-center gap-1.5 px-4 py-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500 text-cyan-200 rounded font-pixel text-xs sm:text-sm cursor-pointer active:scale-95 transition"
            >
              <MapPin className="w-4 h-4 text-cyan-300" />
              <span>科目マップへ</span>
            </button>
          </div>
        </div>

        {/* Interactive QUIT Button Overlay */}
        <div className="absolute bottom-[13%] left-1/2 -translate-x-1/2 w-[26%] max-w-[320px] h-[12%] min-h-[44px] max-h-[68px] z-20 flex items-center justify-center">
          <button
            onClick={handleQuit}
            className="group relative w-full h-full flex items-center justify-center font-arcade text-xl sm:text-2xl font-black text-rose-950 bg-gradient-to-b from-yellow-300 to-amber-400 hover:from-yellow-200 hover:to-amber-300 rounded border-4 border-pink-500 shadow-[0_0_20px_rgba(244,63,94,0.7)] hover:shadow-[0_0_35px_rgba(244,63,94,0.9)] active:scale-95 transition-all cursor-pointer overflow-hidden"
          >
            <span className="tracking-widest drop-shadow">QUIT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
