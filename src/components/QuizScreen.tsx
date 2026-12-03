import React, { useState, useEffect, useCallback } from 'react';
import { SubjectId, Question, CourseLevel } from '../types';
import { LEVEL_METADATA } from '../data/questions';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { Sparkles, X, ChevronRight, AlertCircle, Check, RotateCcw, HelpCircle } from 'lucide-react';

interface QuizScreenProps {
  subjectId: SubjectId;
  subjectName: string;
  courseLevel: CourseLevel;
  questions: Question[];
  onComplete: (score: number, pointsEarned: number, correctAnswers: boolean[]) => void;
  onQuit: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

// Exact coordinates matching Slides 9-13 (6000x3375 aspect 16:9)
const CHOICE_SLOTS = [
  'top-[37.2%] left-[20.6%] w-[26.8%] h-[12.7%]',
  'top-[37.2%] left-[51.7%] w-[26.8%] h-[12.7%]',
  'top-[55.6%] left-[20.6%] w-[26.8%] h-[12.7%]',
  'top-[55.6%] left-[51.7%] w-[26.8%] h-[12.7%]',
];

export const QuizScreen: React.FC<QuizScreenProps> = ({
  subjectId: _subjectId,
  subjectName,
  courseLevel,
  questions,
  onComplete,
  onQuit,
  soundEnabled,
  onToggleSound,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const levelMeta = LEVEL_METADATA[courseLevel];

  // Prepare questions: keep jp_1_01 exact order matching slide 9, shuffle others
  const [shuffledQuestions] = useState<Question[]>(() => {
    return questions.map((q) => {
      if (q.id === 'jp_1_01') {
        return q;
      }
      const originalCorrectChoice = q.choices[q.correctIndex];
      const indices = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
      const newChoices = indices.map((i) => q.choices[i]) as [string, string, string, string];
      const newCorrectIndex = newChoices.indexOf(originalCorrectChoice);

      return {
        ...q,
        choices: newChoices,
        correctIndex: newCorrectIndex,
      };
    });
  });

  const currentQ = shuffledQuestions[currentIndex];

  useEffect(() => {
    setSelectedIndex(null);
    setIsConfirming(false);
    setIsAnswered(false);
  }, [currentIndex]);

  // Step 1: Select choice -> highlight in yellow ("Your Select") & display confirmation log
  const handleSelectChoice = (index: number) => {
    if (isAnswered) return;
    setSelectedIndex(index);
    setIsConfirming(true);
    soundManager.playSelect();
  };

  // Step 2a: Cancel choice -> let user choose again
  const handleCancelChoice = useCallback(() => {
    if (isAnswered) return;
    soundManager.playBack();
    setSelectedIndex(null);
    setIsConfirming(false);
  }, [isAnswered]);

  // Step 2b: Confirm choice -> grade answer
  const handleConfirmChoice = useCallback(() => {
    if (isAnswered || selectedIndex === null) return;

    const isCorrect = selectedIndex === currentQ.correctIndex;
    setIsConfirming(false);
    setIsAnswered(true);

    if (isCorrect) {
      soundManager.playCorrect();
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      const baseAndStreak = 100 + (streak + 1) * 20;
      const points = Math.round(baseAndStreak * levelMeta.pointBonusMultiplier);
      setPointsEarned((p) => p + points);
      setResults((prev) => [...prev, true]);
    } else {
      soundManager.playWrong();
      setStreak(0);
      setResults((prev) => [...prev, false]);
    }
  }, [isAnswered, selectedIndex, currentQ.correctIndex, streak, levelMeta.pointBonusMultiplier]);

  const handleNext = useCallback(() => {
    soundManager.playClick();
    if (currentIndex + 1 < shuffledQuestions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      onComplete(score, pointsEarned, results);
    }
  }, [currentIndex, shuffledQuestions.length, onComplete, score, pointsEarned, results]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showExitConfirm) return;
      if (isConfirming && selectedIndex !== null) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleConfirmChoice();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          handleCancelChoice();
        }
      } else if (isAnswered && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showExitConfirm, isConfirming, isAnswered, selectedIndex, handleConfirmChoice, handleCancelChoice, handleNext]);

  const handleQuitPrompt = () => {
    soundManager.playBack();
    setShowExitConfirm(true);
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 z-30 px-4 py-2 bg-slate-950/85 backdrop-blur-md border-b-2 border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="font-pixel text-xs sm:text-sm text-yellow-300 font-bold bg-slate-900 border border-yellow-500/50 px-2.5 py-1 rounded">
            {subjectName} {levelMeta.badge} ({levelMeta.label})
          </span>
          <div className="font-arcade text-xs text-cyan-300">
            Q {currentIndex + 1} / {shuffledQuestions.length}
          </div>
        </div>

        {/* Progress & Points */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="font-pixel text-xs text-amber-300 bg-amber-950/50 border border-amber-500/40 px-2.5 py-1 rounded">
            獲得PT: <span className="font-arcade font-bold">{pointsEarned}</span>
          </div>
          <div className="font-pixel text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-500/40 px-2.5 py-1 rounded">
            正解: <span className="font-arcade font-bold">{score}</span>
          </div>
          {streak > 1 && (
            <div className="hidden sm:flex items-center gap-1 font-pixel text-xs text-orange-400 bg-orange-950/50 border border-orange-500/40 px-2 py-1 rounded animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{streak}連続正解!</span>
            </div>
          )}
          <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
        </div>
      </div>

      {/* Main Cave & Clean Wooden Board Area */}
      <div className="relative w-full max-w-[1400px] aspect-[16/9] max-h-full flex items-center justify-center mt-6">
        {/* Clean crystal cave background (example question & choices removed) */}
        <img
          src="/quiz_bg_clean.png"
          alt="Quiz Stage Background"
          className="w-full h-full object-contain pixelated pointer-events-none select-none drop-shadow-2xl"
        />

        {/* Question Banner (aligned inside the wooden top header bar of quiz_bg_clean.png) */}
        <div className="absolute top-[17.5%] left-[16.6%] w-[67.3%] h-[10.6%] flex items-center justify-between px-4 sm:px-7 z-20">
          <h2 className="font-pixel text-xs sm:text-base md:text-lg lg:text-xl text-[#fffbeb] font-bold tracking-wide leading-snug line-clamp-2 pr-3 [text-shadow:0_2px_0_#3a1606,0_0_6px_rgba(0,0,0,0.65)]">
            {currentQ.questionText}
          </h2>
          <button
            onClick={handleQuitPrompt}
            className="text-[#1a0802] hover:text-black p-1.5 hover:bg-black/15 rounded-none transition cursor-pointer active:scale-95 shrink-0"
            title="ステージを中断する"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.75]" />
          </button>
        </div>

        {/* 4 Choice Buttons (positioned at the exact wooden box coordinates of Slides 9-13) */}
        {currentQ.choices.map((choiceText, index) => {
          const isSelected = selectedIndex === index;
          const isCorrectAnswer = index === currentQ.correctIndex;

          // Match the pixel wooden palette of Slides 9-13 seamlessly
          let btnClass =
            'bg-[#4d2816]/95 hover:bg-[#61341e] border-[3px] border-[#0e0502] text-[#fef3c7] hover:border-[#f59e0b]';

          if (isSelected && !isAnswered) {
            // Slide 10 / 12: Yellow highlight
            btnClass =
              'bg-[#eab308] text-[#1a0802] border-[3px] border-[#fef08a] font-bold shadow-[0_0_18px_rgba(234,179,8,0.65)]';
          } else if (isAnswered) {
            if (isSelected && isCorrectAnswer) {
              // Slide 11: Green highlight
              btnClass =
                'bg-[#16a34a] text-white border-[3px] border-[#86efac] font-bold shadow-[0_0_20px_rgba(34,197,94,0.75)]';
            } else if (isSelected && !isCorrectAnswer) {
              // Wrong choice selected
              btnClass =
                'bg-[#991b1b] text-rose-100 border-[3px] border-rose-400 font-bold shadow-[0_0_18px_rgba(225,29,72,0.65)]';
            } else if (!isSelected && isCorrectAnswer) {
              // Slide 13: Show correct option
              btnClass =
                'bg-[#15803d] text-white border-[3px] border-[#4ade80] font-bold shadow-[0_0_16px_rgba(34,197,94,0.6)]';
            } else {
              // Unselected options dim naturally into the wooden board
              btnClass =
                'bg-[#381c0e]/75 border-[3px] border-[#0e0502]/70 text-[#fef3c7]/35';
            }
          }

          return (
            <div key={index} className={`absolute ${CHOICE_SLOTS[index]} z-20`}>
              {/* "Your Select" label matching Slides 10 & 12 */}
              {isSelected && (
                <div className="absolute -top-5 sm:-top-6 left-0.5 font-pixel text-[11px] sm:text-sm text-[#fde047] font-bold [text-shadow:0_2px_0_#1a0802] flex items-center gap-1 z-30 animate-bounce pointer-events-none">
                  <span>Your Select</span>
                </div>
              )}

              <button
                onClick={() => handleSelectChoice(index)}
                disabled={isAnswered}
                className={`w-full h-full px-2.5 sm:px-4 rounded-none font-pixel text-xs sm:text-sm md:text-base lg:text-lg transition-all duration-150 cursor-pointer flex items-center justify-center text-center leading-tight active:scale-[0.98] ${btnClass}`}
              >
                <span className="tracking-wide break-words line-clamp-2">{choiceText}</span>
              </button>
            </div>
          );
        })}

        {/* Step 2: Confirmation Log inside the lower wooden board area */}
        {isConfirming && selectedIndex !== null && !isAnswered && (
          <div className="absolute top-[70.2%] left-[17.5%] w-[65%] z-30">
            <div className="bg-[#2b1409]/95 border-[3px] border-[#eab308] px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.85)] flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-center sm:text-left min-w-0">
                <HelpCircle className="w-5 h-5 text-[#fde047] shrink-0 animate-pulse" />
                <p className="font-pixel text-xs sm:text-sm text-[#fef3c7] truncate">
                  「<span className="text-[#fde047] font-bold">{currentQ.choices[selectedIndex]}</span>」で本当に回答しますか？
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCancelChoice}
                  className="px-3 py-1.5 bg-[#452110] hover:bg-[#5c2c16] text-amber-100 font-pixel text-xs border-2 border-[#1a0a03] flex items-center gap-1 cursor-pointer active:scale-95 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>選び直す</span>
                </button>
                <button
                  onClick={handleConfirmChoice}
                  className="px-4 py-1.5 bg-[#eab308] hover:bg-[#facc15] text-[#1a0802] font-pixel font-bold text-xs border-2 border-[#fef08a] flex items-center gap-1 cursor-pointer active:scale-95 transition shadow"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>この回答で決定！</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: "Point Get!" & Explanation inside the lower wooden board area */}
        {isAnswered && (
          <div className="absolute top-[69%] left-[16.8%] w-[66.4%] z-30 flex flex-col items-center">
            {selectedIndex === currentQ.correctIndex ? (
              <div className="font-arcade text-lg sm:text-2xl md:text-3xl text-[#fde047] font-black [text-shadow:0_3px_0_#1e1b4b,0_0_12px_rgba(250,204,21,0.7)] tracking-widest flex items-center justify-center gap-2 animate-bounce">
                <Sparkles className="w-5 h-5 text-yellow-300 animate-spin" />
                <span>Point Get!</span>
                <Sparkles className="w-5 h-5 text-yellow-300 animate-spin" />
              </div>
            ) : (
              <div className="font-pixel text-xs sm:text-sm text-rose-100 font-bold bg-[#4c0519]/95 border-2 border-rose-500 px-3 py-1 flex items-center gap-1.5 shadow">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>ざんねん！ 正解は「{currentQ.choices[currentQ.correctIndex]}」</span>
              </div>
            )}

            <div className="mt-1.5 w-full bg-[#241007]/95 border-2 border-[#92400e] px-3 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-xl">
              <p className="font-pixel text-[11px] sm:text-xs text-[#fef3c7] text-center sm:text-left flex-1 line-clamp-2">
                💡 <span className="text-[#fde047] font-bold">解説:</span> {currentQ.explanation}
              </p>
              <button
                onClick={handleNext}
                className="px-4 py-1.5 bg-[#eab308] hover:bg-[#facc15] text-[#1a0802] font-pixel font-bold text-xs border-2 border-[#fef08a] flex items-center gap-1 cursor-pointer active:scale-95 transition whitespace-nowrap shrink-0"
              >
                <span>{currentIndex + 1 < shuffledQuestions.length ? '次の問題へ' : '結果を見る'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Exit confirmation modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-4 border-rose-500/80 rounded-xl p-6 max-w-md w-full shadow-2xl text-center">
            <h3 className="font-pixel text-base sm:text-lg text-rose-300 font-bold mb-2">
              ステージを中断しますか？
            </h3>
            <p className="font-pixel text-xs text-slate-300 mb-6">
              現在進行中のスコアは保存されずに科目マップへ戻ります。
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  soundManager.playBack();
                  onQuit();
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-pixel text-xs rounded border-2 border-rose-400 cursor-pointer active:scale-95"
              >
                はい（終了する）
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowExitConfirm(false);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-pixel text-xs rounded border border-slate-600 cursor-pointer active:scale-95"
              >
                いいえ（続ける）
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
