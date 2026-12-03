/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { SubjectId, ScreenType, UserProgress, CourseLevel, SubjectProgress } from './types';
import { SUBJECTS } from './data/subjects';
import {
  getQuestionsForCourse,
  CLEAR_SCORE_THRESHOLD,
  MAX_COURSE_LEVEL,
} from './data/questions';
import { soundManager } from './utils/audio';

import { TitleScreen } from './components/TitleScreen';
import { MainMenu } from './components/MainMenu';
import { SubjectSelect } from './components/SubjectSelect';
import { StagePreview } from './components/StagePreview';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { GachaScreen } from './components/GachaScreen';
import { CollectionScreen } from './components/CollectionScreen';

const STORAGE_KEY = 'gamenight_progress_v1';

const defaultSubjectProgress = (): SubjectProgress => ({
  completedCount: 0,
  bestScore: 0,
  unlockedLevel: 1,
  bestScoresByLevel: {},
});

const defaultProgress: UserProgress = {
  points: 200,
  tickets: 2,
  clearedSubjects: {
    japanese: defaultSubjectProgress(),
    math: defaultSubjectProgress(),
    english: defaultSubjectProgress(),
    social: defaultSubjectProgress(),
    science: defaultSubjectProgress(),
  },
  inventory: {
    r_01: 1, // Starter item: 万年筆
  },
  rainbowCustomization: {},
  soundEnabled: true,
};

function normalizeSubjectProgress(sp?: Partial<SubjectProgress>): SubjectProgress {
  const base = defaultSubjectProgress();
  if (!sp) return base;
  const rawLevel = sp.unlockedLevel ?? 1;
  const clampedLevel = Math.min(Math.max(1, rawLevel), MAX_COURSE_LEVEL) as CourseLevel;
  return {
    completedCount: sp.completedCount ?? 0,
    bestScore: sp.bestScore ?? 0,
    unlockedLevel: clampedLevel,
    bestScoresByLevel: sp.bestScoresByLevel ?? {},
  };
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('title');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('japanese');
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel>(1);
  const [quizRunKey, setQuizRunKey] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Result screen tracking
  const [lastScore, setLastScore] = useState<number>(0);
  const [lastPointsEarned, setLastPointsEarned] = useState<number>(0);
  const [lastTicketsAwarded, setLastTicketsAwarded] = useState<number>(0);
  const [newlyUnlockedNextLevel, setNewlyUnlockedNextLevel] = useState<boolean>(false);

  // Load progress from localStorage with backward-compatible normalization
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultProgress,
          ...parsed,
          clearedSubjects: {
            japanese: normalizeSubjectProgress(parsed.clearedSubjects?.japanese),
            math: normalizeSubjectProgress(parsed.clearedSubjects?.math),
            english: normalizeSubjectProgress(parsed.clearedSubjects?.english),
            social: normalizeSubjectProgress(parsed.clearedSubjects?.social),
            science: normalizeSubjectProgress(parsed.clearedSubjects?.science),
          },
          inventory: {
            ...defaultProgress.inventory,
            ...(parsed.inventory || {}),
          },
          rainbowCustomization: {
            ...(parsed.rainbowCustomization || {}),
          },
        };
      }
    } catch {
      // fallback to default
    }
    return defaultProgress;
  });

  // Save progress
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage error
    }
  }, [progress]);

  // Sync sound manager enabled state
  const handleToggleSound = (enabled: boolean) => {
    setSoundEnabled(enabled);
    soundManager.setEnabled(enabled);
    setProgress((p) => ({ ...p, soundEnabled: enabled }));
  };

  // Navigations
  const handleStartTitle = () => {
    setCurrentScreen('menu');
  };

  const handleSelectSubject = (subjectId: SubjectId) => {
    setSelectedSubject(subjectId);
    const unlocked = progress.clearedSubjects[subjectId]?.unlockedLevel ?? 1;
    // Default to the highest unlocked level when opening the stage preview
    setSelectedLevel(unlocked);
    setCurrentScreen('stage_preview');
  };

  const handleConfirmStage = () => {
    setQuizRunKey((k) => k + 1);
    setCurrentScreen('quiz');
  };

  const handleCancelStage = () => {
    setCurrentScreen('subject_select');
  };

  const handleQuizComplete = (score: number, pointsEarned: number, _results: boolean[]) => {
    const courseQuestions = getQuestionsForCourse(selectedSubject, selectedLevel);
    const totalQ = courseQuestions.length;

    // Tickets: 1 base ticket, +1 bonus if perfect, +1 bonus for clearing higher levels (LV.3+)
    let ticketsEarned = 1;
    if (score === totalQ) {
      ticketsEarned += 1;
    }
    if (score >= CLEAR_SCORE_THRESHOLD && selectedLevel >= 3) {
      ticketsEarned += 1;
    }

    const currentStats = normalizeSubjectProgress(progress.clearedSubjects[selectedSubject]);
    const isCourseCleared = score >= CLEAR_SCORE_THRESHOLD;
    const shouldUnlockNext =
      isCourseCleared &&
      selectedLevel === currentStats.unlockedLevel &&
      currentStats.unlockedLevel < MAX_COURSE_LEVEL;

    const nextUnlockedLevel = (
      shouldUnlockNext ? currentStats.unlockedLevel + 1 : currentStats.unlockedLevel
    ) as CourseLevel;

    setLastScore(score);
    setLastPointsEarned(pointsEarned);
    setLastTicketsAwarded(ticketsEarned);
    setNewlyUnlockedNextLevel(shouldUnlockNext);

    setProgress((prev) => {
      const prevStats = normalizeSubjectProgress(prev.clearedSubjects[selectedSubject]);
      const prevLevelBest = prevStats.bestScoresByLevel[selectedLevel] ?? 0;

      return {
        ...prev,
        points: prev.points + pointsEarned,
        tickets: prev.tickets + ticketsEarned,
        clearedSubjects: {
          ...prev.clearedSubjects,
          [selectedSubject]: {
            completedCount: prevStats.completedCount + 1,
            bestScore: Math.max(prevStats.bestScore, score),
            unlockedLevel: nextUnlockedLevel,
            bestScoresByLevel: {
              ...prevStats.bestScoresByLevel,
              [selectedLevel]: Math.max(prevLevelBest, score),
            },
          },
        },
      };
    });

    setCurrentScreen('result');
  };

  const handleQuizQuit = () => {
    setCurrentScreen('subject_select');
  };

  const activeQuestions = getQuestionsForCourse(selectedSubject, selectedLevel);
  const currentSubjectUnlockedLevel =
    progress.clearedSubjects[selectedSubject]?.unlockedLevel ?? 1;

  return (
    <main className="w-full h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center overflow-hidden">
      {/* 1. Title Screen (Slide 1) */}
      {currentScreen === 'title' && (
        <TitleScreen
          onStart={handleStartTitle}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 2. Main Menu (Slide 2: Gacha, Stage Select, Collection Zone) */}
      {currentScreen === 'menu' && (
        <MainMenu
          progress={progress}
          onNavigate={(screen) => setCurrentScreen(screen)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 3. Subject Select (Slide 3: Academic Level Map) */}
      {currentScreen === 'subject_select' && (
        <SubjectSelect
          progress={progress}
          onSelectSubject={handleSelectSubject}
          onBackToMenu={() => setCurrentScreen('menu')}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 4. Stage Entry Confirmation & Level Select (Slides 4-8) */}
      {currentScreen === 'stage_preview' && (
        <StagePreview
          subjectId={selectedSubject}
          selectedLevel={selectedLevel}
          onSelectLevel={(lvl) => setSelectedLevel(lvl)}
          progress={progress}
          onConfirm={handleConfirmStage}
          onCancel={handleCancelStage}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 5. In-Game 4-Choice Quiz (Slides 9-13) */}
      {currentScreen === 'quiz' && (
        <QuizScreen
          key={`${selectedSubject}-${selectedLevel}-${quizRunKey}`}
          subjectId={selectedSubject}
          subjectName={SUBJECTS[selectedSubject].name}
          courseLevel={selectedLevel}
          questions={activeQuestions}
          onComplete={handleQuizComplete}
          onQuit={handleQuizQuit}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 6. Result & Thank You for Playing Screen (Slide 14) */}
      {currentScreen === 'result' && (
        <ResultScreen
          subjectId={selectedSubject}
          courseLevel={selectedLevel}
          unlockedLevel={currentSubjectUnlockedLevel}
          newlyUnlockedNextLevel={newlyUnlockedNextLevel}
          score={lastScore}
          totalQuestions={activeQuestions.length}
          pointsEarned={lastPointsEarned}
          ticketsAwarded={lastTicketsAwarded}
          onQuit={() => setCurrentScreen('menu')}
          onRetry={() => {
            setQuizRunKey((k) => k + 1);
            setCurrentScreen('quiz');
          }}
          onPlayNextLevel={(nextLvl) => {
            setSelectedLevel(nextLvl);
            setQuizRunKey((k) => k + 1);
            setCurrentScreen('quiz');
          }}
          onGoToMap={() => setCurrentScreen('subject_select')}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 7. Gacha Screen */}
      {currentScreen === 'gacha' && (
        <GachaScreen
          progress={progress}
          onUpdateProgress={(newProg) => setProgress(newProg)}
          onBackToMenu={() => setCurrentScreen('menu')}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 8. Collection Zone Screen */}
      {currentScreen === 'collection' && (
        <CollectionScreen
          progress={progress}
          onUpdateProgress={(newProg) => setProgress(newProg)}
          onBackToMenu={() => setCurrentScreen('menu')}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}
    </main>
  );
}
