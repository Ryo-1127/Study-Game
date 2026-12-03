import React, { useState, useEffect } from 'react';
import { SubjectId, UserProgress } from '../types';
import { SUBJECTS, SUBJECT_ORDER } from '../data/subjects';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { PixelAstronaut } from './PixelAstronaut';
import { ArrowLeft, Star, Sparkles, ChevronRight, Radio } from 'lucide-react';

interface SubjectSelectProps {
  progress: UserProgress;
  onSelectSubject: (subjectId: SubjectId) => void;
  onBackToMenu: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

interface TargetCoord {
  x: number; // percentage
  y: number; // percentage
  direction: 'left' | 'right' | 'idle';
  statusText: string;
  tagColor: string;
}

// Coordinates for astronaut destination when hovering each subject
const ASTRONAUT_TARGETS: Record<SubjectId | 'center', TargetCoord> = {
  center: {
    x: 50.8,
    y: 44.5,
    direction: 'idle',
    statusText: 'CENTRAL HUB',
    tagColor: '#06b6d4',
  },
  social: {
    x: 21.5,
    y: 28.5,
    direction: 'left',
    statusText: '▶ 社会ステーションへ移動！',
    tagColor: '#9333ea',
  },
  science: {
    x: 21.5,
    y: 63.5,
    direction: 'left',
    statusText: '▶ 理科ステーションへ移動！',
    tagColor: '#16a34a',
  },
  english: {
    x: 78.5,
    y: 28.5,
    direction: 'right',
    statusText: '▶ 英語ステーションへ移動！',
    tagColor: '#0284c7',
  },
  math: {
    x: 78.5,
    y: 58.5,
    direction: 'right',
    statusText: '▶ 数学ステーションへ移動！',
    tagColor: '#ea580c',
  },
  japanese: {
    x: 78.5,
    y: 84.5,
    direction: 'right',
    statusText: '▶ 国語ステーションへ移動！',
    tagColor: '#e11d48',
  },
};

export const SubjectSelect: React.FC<SubjectSelectProps> = ({
  progress,
  onSelectSubject,
  onBackToMenu,
  soundEnabled,
  onToggleSound,
}) => {
  const [hoveredSubject, setHoveredSubject] = useState<SubjectId | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  // Astronaut coordinates & state
  const target = hoveredSubject ? ASTRONAUT_TARGETS[hoveredSubject] : ASTRONAUT_TARGETS.center;

  useEffect(() => {
    setIsMoving(true);
    const timer = setTimeout(() => {
      setIsMoving(false);
    }, 650);
    return () => clearTimeout(timer);
  }, [hoveredSubject]);

  const handleSelect = (id: SubjectId) => {
    soundManager.playStart();
    onSelectSubject(id);
  };

  const handleBack = () => {
    soundManager.playBack();
    onBackToMenu();
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 z-40 px-4 py-2.5 bg-slate-950/85 backdrop-blur-md border-b-2 border-slate-800 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded font-pixel text-xs transition cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>メニューへ戻る</span>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h1 className="font-arcade text-sm sm:text-base text-cyan-300 tracking-wider">
              ACADEMIC LEVEL MAP
            </h1>
          </div>
          <p className="font-pixel text-[11px] text-slate-300">
            教科にカーソルを合わせるとクルーが移動します（全5科目・各10問）
          </p>
        </div>

        <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      {/* Main Container mirroring Slide 3 in Ultra High Definition (300 DPI) */}
      <div className="relative w-full max-w-[1400px] aspect-[16/9] max-h-full flex items-center justify-center mt-6">
        {/* Base Background Image (HQ Slide 03) */}
        <img
          src="/slide_hq_03.png"
          alt="Academic Level Map"
          className="w-full h-full object-contain pixelated pointer-events-none select-none drop-shadow-2xl"
        />

        {/* --- DYNAMIC MOTION & ANIMATIONS OVERLAY --- */}

        {/* 1. Animated Twinkling Cosmic Stars in deep space */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Top Left Space Stars */}
          <div className="absolute top-[8%] left-[28%] w-2 h-2 bg-purple-300 rounded-full animate-ping opacity-60" />
          <div className="absolute top-[22%] left-[45%] w-1.5 h-1.5 bg-cyan-300 rounded-full animate-ping opacity-70 delay-300" />
          {/* Top Right Space Stars */}
          <div className="absolute top-[8%] right-[28%] w-2 h-2 bg-blue-300 rounded-full animate-ping opacity-60 delay-500" />
          <div className="absolute top-[32%] right-[44%] w-1.5 h-1.5 bg-yellow-200 rounded-full animate-ping opacity-50 delay-700" />
          {/* Bottom Space Stars */}
          <div className="absolute bottom-[20%] left-[38%] w-2 h-2 bg-pink-400 rounded-full animate-ping opacity-50 delay-1000" />
          <div className="absolute bottom-[10%] right-[32%] w-1.5 h-1.5 bg-emerald-300 rounded-full animate-ping opacity-60 delay-200" />
        </div>

        {/* 2. Flowing Energy Conduit Beams (SVG pulses radiating from center hub) */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {/* Conduit Center: (50.8, 46.5) */}
          {/* Red line -> 社会 (21.5, 30) */}
          <line
            x1="50.8"
            y1="46.5"
            x2="21.5"
            y2="30"
            stroke="#ef4444"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            className="opacity-75 animate-pulse"
          />

          {/* Green line -> 理科 (21.5, 65) */}
          <line
            x1="50.8"
            y1="46.5"
            x2="21.5"
            y2="65"
            stroke="#10b981"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            className="opacity-75 animate-pulse"
          />

          {/* Purple/Blue line -> 英語 (78.5, 30) */}
          <line
            x1="50.8"
            y1="46.5"
            x2="78.5"
            y2="30"
            stroke="#0ea5e9"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            className="opacity-75 animate-pulse"
          />

          {/* Orange/Lava line -> 数学 (78.5, 60) */}
          <line
            x1="50.8"
            y1="46.5"
            x2="78.5"
            y2="60"
            stroke="#f97316"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            className="opacity-75 animate-pulse"
          />

          {/* Cyan line -> 国語 (78.5, 85) */}
          <line
            x1="50.8"
            y1="46.5"
            x2="78.5"
            y2="85"
            stroke="#06b6d4"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            className="opacity-75 animate-pulse"
          />
        </svg>

        {/* 3. Central Teleport Pad Beacon (Covering base image astronaut when departed) */}
        <div className="absolute top-[39.5%] left-[48.5%] w-[4.6%] h-[10.5%] pointer-events-none z-15 flex flex-col items-center justify-center">
          {/* Rotating Holographic Platform Core */}
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Holographic Ring */}
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400/50 bg-cyan-950/60 shadow-[0_0_20px_rgba(6,182,212,0.6)] animate-pulse" />
            {/* Spinning Radar Spokes */}
            <div className="absolute inset-1 rounded-full border border-dashed border-cyan-300/40 animate-spin" />

            {/* When astronaut is away, render active vertical teleport beam */}
            {hoveredSubject && (
              <div className="absolute -top-12 w-6 h-20 bg-gradient-to-t from-cyan-400/60 via-cyan-300/20 to-transparent blur-[1px] animate-pulse flex flex-col items-center justify-start">
                <span className="font-arcade text-[7px] text-cyan-200 mt-1 whitespace-nowrap bg-black/60 px-1 rounded">
                  PORTAL OPEN
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 4. DYNAMIC MOVING ASTRONAUT CHARACTER */}
        {/* Moves smoothly across the map depending on hoveredSubject */}
        <div
          className="absolute z-30 pointer-events-none transition-all duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${target.x}%`,
            top: `${target.y}%`,
          }}
        >
          <PixelAstronaut
            isMoving={isMoving}
            direction={target.direction}
            statusText={target.statusText}
            tagColor={target.tagColor}
          />
        </div>

        {/* --- INTERACTIVE CLICKABLE SUBJECT STATIONS --- */}

        {/* 1. 社会 (Social Studies) - Top Left Node */}
        <div
          onClick={() => handleSelect('social')}
          onMouseEnter={() => {
            setHoveredSubject('social');
            soundManager.playClick();
          }}
          onMouseLeave={() => setHoveredSubject(null)}
          className="group absolute top-[10%] left-[2%] w-[20%] h-[24%] cursor-pointer rounded-2xl border-2 border-transparent hover:border-purple-400/90 hover:bg-purple-500/20 transition-all flex flex-col items-center justify-center z-25 shadow-[0_0_20px_transparent] hover:shadow-[0_0_35px_rgba(168,85,247,0.7)]"
        >
          <div className="bg-slate-950/90 border-2 border-purple-500 px-3 py-1 rounded-md text-center transform group-hover:scale-105 transition shadow-lg">
            <span className="font-pixel text-sm sm:text-base font-bold text-purple-300 block">
              社会 (Social)
            </span>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-purple-200 mt-0.5">
              <span className="font-arcade text-amber-300 bg-purple-900/70 px-1 rounded">
                LV.{progress.clearedSubjects.social?.unlockedLevel ?? 1}/5
              </span>
              {progress.clearedSubjects.social?.completedCount > 0 ? (
                <span className="text-amber-400 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" /> {progress.clearedSubjects.social.bestScore}/10
                </span>
              ) : (
                <span className="text-slate-400">未挑戦</span>
              )}
            </div>
          </div>
        </div>

        {/* 2. 理科 (Science) - Mid-Left Node (OUTPOST SECTOR) */}
        <div
          onClick={() => handleSelect('science')}
          onMouseEnter={() => {
            setHoveredSubject('science');
            soundManager.playClick();
          }}
          onMouseLeave={() => setHoveredSubject(null)}
          className="group absolute top-[43%] left-[2%] w-[20%] h-[24%] cursor-pointer rounded-2xl border-2 border-transparent hover:border-emerald-400/90 hover:bg-emerald-500/20 transition-all flex flex-col items-center justify-center z-25 shadow-[0_0_20px_transparent] hover:shadow-[0_0_35px_rgba(16,185,129,0.7)]"
        >
          <div className="bg-slate-950/90 border-2 border-emerald-500 px-3 py-1 rounded-md text-center transform group-hover:scale-105 transition shadow-lg">
            <span className="font-pixel text-sm sm:text-base font-bold text-emerald-300 block">
              理科 (Science)
            </span>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-emerald-200 mt-0.5">
              <span className="font-arcade text-amber-300 bg-emerald-900/70 px-1 rounded">
                LV.{progress.clearedSubjects.science?.unlockedLevel ?? 1}/5
              </span>
              {progress.clearedSubjects.science?.completedCount > 0 ? (
                <span className="text-amber-400 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" /> {progress.clearedSubjects.science.bestScore}/10
                </span>
              ) : (
                <span className="text-slate-400">未挑戦</span>
              )}
            </div>
          </div>
        </div>

        {/* 3. 英語 (English) - Top Right Node */}
        <div
          onClick={() => handleSelect('english')}
          onMouseEnter={() => {
            setHoveredSubject('english');
            soundManager.playClick();
          }}
          onMouseLeave={() => setHoveredSubject(null)}
          className="group absolute top-[10%] right-[2%] w-[20%] h-[24%] cursor-pointer rounded-2xl border-2 border-transparent hover:border-cyan-400/90 hover:bg-cyan-500/20 transition-all flex flex-col items-center justify-center z-25 shadow-[0_0_20px_transparent] hover:shadow-[0_0_35px_rgba(6,182,212,0.7)]"
        >
          <div className="bg-slate-950/90 border-2 border-cyan-500 px-3 py-1 rounded-md text-center transform group-hover:scale-105 transition shadow-lg">
            <span className="font-pixel text-sm sm:text-base font-bold text-cyan-300 block">
              英語 (English)
            </span>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-cyan-200 mt-0.5">
              <span className="font-arcade text-amber-300 bg-cyan-900/70 px-1 rounded">
                LV.{progress.clearedSubjects.english?.unlockedLevel ?? 1}/5
              </span>
              {progress.clearedSubjects.english?.completedCount > 0 ? (
                <span className="text-amber-400 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" /> {progress.clearedSubjects.english.bestScore}/10
                </span>
              ) : (
                <span className="text-slate-400">未挑戦</span>
              )}
            </div>
          </div>
        </div>

        {/* 4. 数学 (Mathematics) - Mid-Right Node */}
        <div
          onClick={() => handleSelect('math')}
          onMouseEnter={() => {
            setHoveredSubject('math');
            soundManager.playClick();
          }}
          onMouseLeave={() => setHoveredSubject(null)}
          className="group absolute top-[43%] right-[2%] w-[20%] h-[24%] cursor-pointer rounded-2xl border-2 border-transparent hover:border-orange-400/90 hover:bg-orange-500/20 transition-all flex flex-col items-center justify-center z-25 shadow-[0_0_20px_transparent] hover:shadow-[0_0_35px_rgba(249,115,22,0.7)]"
        >
          <div className="bg-slate-950/90 border-2 border-orange-500 px-3 py-1 rounded-md text-center transform group-hover:scale-105 transition shadow-lg">
            <span className="font-pixel text-sm sm:text-base font-bold text-orange-300 block">
              数学 (Math)
            </span>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-orange-200 mt-0.5">
              <span className="font-arcade text-amber-300 bg-orange-900/70 px-1 rounded">
                LV.{progress.clearedSubjects.math?.unlockedLevel ?? 1}/5
              </span>
              {progress.clearedSubjects.math?.completedCount > 0 ? (
                <span className="text-amber-400 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" /> {progress.clearedSubjects.math.bestScore}/10
                </span>
              ) : (
                <span className="text-slate-400">未挑戦</span>
              )}
            </div>
          </div>
        </div>

        {/* 5. 国語 (Japanese) - Bottom-Right Node */}
        <div
          onClick={() => handleSelect('japanese')}
          onMouseEnter={() => {
            setHoveredSubject('japanese');
            soundManager.playClick();
          }}
          onMouseLeave={() => setHoveredSubject(null)}
          className="group absolute bottom-[4%] right-[2%] w-[20%] h-[24%] cursor-pointer rounded-2xl border-2 border-transparent hover:border-rose-400/90 hover:bg-rose-500/20 transition-all flex flex-col items-center justify-center z-25 shadow-[0_0_20px_transparent] hover:shadow-[0_0_35px_rgba(244,63,94,0.7)]"
        >
          <div className="bg-slate-950/90 border-2 border-rose-500 px-3 py-1 rounded-md text-center transform group-hover:scale-105 transition shadow-lg">
            <span className="font-pixel text-sm sm:text-base font-bold text-rose-300 block">
              国語 (Japanese)
            </span>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-rose-200 mt-0.5">
              <span className="font-arcade text-amber-300 bg-rose-900/70 px-1 rounded">
                LV.{progress.clearedSubjects.japanese?.unlockedLevel ?? 1}/5
              </span>
              {progress.clearedSubjects.japanese?.completedCount > 0 ? (
                <span className="text-amber-400 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" /> {progress.clearedSubjects.japanese.bestScore}/10
                </span>
              ) : (
                <span className="text-slate-400">未挑戦</span>
              )}
            </div>
          </div>
        </div>

        {/* Hover Info Card (Center Bottom) */}
        {hoveredSubject && (
          <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2 z-35 pointer-events-none bg-slate-900/95 border-2 border-cyan-400 px-4 py-2 rounded-lg shadow-2xl backdrop-blur-md max-w-[90%] text-center animate-fade-in">
            <div className="font-pixel text-sm text-cyan-300 font-bold flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {SUBJECTS[hoveredSubject].name}：{SUBJECTS[hoveredSubject].tagline}
            </div>
            <div className="font-pixel text-xs text-slate-300 mt-0.5">
              クリックしてステージ突入確認画面へ進みます
            </div>
          </div>
        )}
      </div>

      {/* Accessible Quick Select Bar */}
      <div className="w-full max-w-4xl px-4 py-2 flex flex-wrap items-center justify-center gap-2 z-20">
        {SUBJECT_ORDER.map((id) => {
          const sub = SUBJECTS[id];
          const best = progress.clearedSubjects[id]?.bestScore ?? 0;
          const unlockedLvl = progress.clearedSubjects[id]?.unlockedLevel ?? 1;
          const isCurrentHovered = hoveredSubject === id;
          return (
            <button
              key={id}
              onClick={() => handleSelect(id)}
              onMouseEnter={() => {
                setHoveredSubject(id);
                soundManager.playClick();
              }}
              onMouseLeave={() => setHoveredSubject(null)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-pixel text-xs transition cursor-pointer active:scale-95 shadow ${
                isCurrentHovered
                  ? 'bg-slate-800 scale-105 border-2 shadow-lg'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-2'
              }`}
              style={{ borderColor: sub.themeColor, color: sub.themeColor }}
            >
              <span>{sub.name}</span>
              <span className="font-arcade text-[10px] text-amber-300 bg-slate-950/80 px-1 rounded">
                LV.{unlockedLvl}
              </span>
              {best > 0 ? (
                <span className="text-amber-400 text-[10px]">★{best}/10</span>
              ) : (
                <ChevronRight className="w-3 h-3" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
