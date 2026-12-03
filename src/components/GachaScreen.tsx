import React, { useState } from 'react';
import { UserProgress, Collectible, Rarity } from '../types';
import { COLLECTIBLES } from '../data/collectibles';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import {
  ArrowLeft,
  Sparkles,
  Ticket,
  Coins,
  Star,
  Zap,
  Flame,
  Crown,
  Eye,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface GachaScreenProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onBackToMenu: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

interface PullCardResult {
  card: Collectible;
  prevQuantity: number;
  newQuantity: number;
  prevStars: number;
  newStars: number;
  isNew: boolean;
  didLevelUp: boolean;
  reachedMaxStars: boolean;
}

export const GachaScreen: React.FC<GachaScreenProps> = ({
  progress,
  onUpdateProgress,
  onBackToMenu,
  soundEnabled,
  onToggleSound,
}) => {
  const [isPulling, setIsPulling] = useState(false);
  const [pullResults, setPullResults] = useState<PullCardResult[]>([]);
  const [showResultModal, setShowResultModal] = useState(false);

  // Big Cinematic Cutscene State for SSR & UR
  const [epicCutscene, setEpicCutscene] = useState<{
    active: boolean;
    rarity: 'UR' | 'SSR';
    cards: Collectible[];
    step: 'charging' | 'blast' | 'reveal';
  } | null>(null);

  // Probability rates specified by user:
  // UR: 0.3%
  // SSR: 3.0%
  // SR: 7.5%
  // R: 89.65%
  const pickCard = (): Collectible => {
    const totalWeight = 0.3 + 3.0 + 7.5 + 89.65; // 100.45
    const rand = Math.random() * totalWeight;

    let targetRarity: Rarity = 'R';
    if (rand < 0.3) {
      targetRarity = 'UR';
    } else if (rand < 0.3 + 3.0) {
      targetRarity = 'SSR';
    } else if (rand < 0.3 + 3.0 + 7.5) {
      targetRarity = 'SR';
    } else {
      targetRarity = 'R';
    }

    const pool = COLLECTIBLES.filter((c) => c.rarity === targetRarity);
    if (pool.length === 0) return COLLECTIBLES[0];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const handlePull = (count: 1 | 10, useTicket: boolean) => {
    if (isPulling) return;

    if (useTicket) {
      if (progress.tickets < count) {
        soundManager.playWrong();
        return;
      }
    } else {
      const cost = count === 1 ? 100 : 900;
      if (progress.points < cost) {
        soundManager.playWrong();
        return;
      }
    }

    setIsPulling(true);
    soundManager.playGachaRoll();

    setTimeout(() => {
      const results: PullCardResult[] = [];
      const tempInventory = { ...progress.inventory };
      const tempRainbow = { ...(progress.rainbowCustomization || {}) };

      for (let i = 0; i < count; i++) {
        const card = pickCard();
        const prevQuantity = tempInventory[card.id] || 0;
        const newQuantity = prevQuantity + 1;
        tempInventory[card.id] = newQuantity;

        const prevStars = Math.min(prevQuantity, 10);
        const newStars = Math.min(newQuantity, 10);
        const isNew = prevQuantity === 0;
        const didLevelUp = !isNew && newStars > prevStars;
        const reachedMaxStars = newStars === 10 && prevStars < 10;

        // Auto-enable rainbow on reaching max stars
        if (newStars >= 10 && tempRainbow[card.id] === undefined) {
          tempRainbow[card.id] = true;
        }

        results.push({
          card,
          prevQuantity,
          newQuantity,
          prevStars,
          newStars,
          isNew,
          didLevelUp,
          reachedMaxStars,
        });
      }

      const updatedProgress: UserProgress = {
        ...progress,
        tickets: useTicket ? progress.tickets - count : progress.tickets,
        points: useTicket ? progress.points : progress.points - (count === 1 ? 100 : 900),
        inventory: tempInventory,
        rainbowCustomization: tempRainbow,
      };

      onUpdateProgress(updatedProgress);
      setPullResults(results);
      setIsPulling(false);

      // Check for big SSR or UR cutscene
      const urCards = results.filter((r) => r.card.rarity === 'UR').map((r) => r.card);
      const ssrCards = results.filter((r) => r.card.rarity === 'SSR').map((r) => r.card);

      if (urCards.length > 0) {
        startEpicCutscene('UR', urCards);
      } else if (ssrCards.length > 0) {
        startEpicCutscene('SSR', ssrCards);
      } else {
        soundManager.playReveal(results.some((r) => r.card.rarity === 'SR') ? 'SR' : 'R');
        setShowResultModal(true);
      }
    }, 1200);
  };

  const startEpicCutscene = (rarity: 'UR' | 'SSR', cards: Collectible[]) => {
    setEpicCutscene({
      active: true,
      rarity,
      cards,
      step: 'charging',
    });

    if (rarity === 'UR') {
      soundManager.playURFanfare();
    } else {
      soundManager.playSSRFanfare();
    }

    // Progression of cutscene steps
    setTimeout(() => {
      setEpicCutscene((prev) => (prev ? { ...prev, step: 'blast' } : null));
    }, 1100);

    setTimeout(() => {
      setEpicCutscene((prev) => (prev ? { ...prev, step: 'reveal' } : null));
    }, 2400);
  };

  const finishCutscene = () => {
    soundManager.playClick();
    setEpicCutscene(null);
    setShowResultModal(true);
  };

  // Toggle rainbow styling for max star cards
  const toggleRainbow = (cardId: string) => {
    soundManager.playClick();
    const current = progress.rainbowCustomization?.[cardId] ?? true;
    onUpdateProgress({
      ...progress,
      rainbowCustomization: {
        ...(progress.rainbowCustomization || {}),
        [cardId]: !current,
      },
    });
  };

  const getRarityBadgeStyle = (rarity: Rarity, isRainbow: boolean) => {
    if (isRainbow) {
      return 'rainbow-badge text-white font-black border-2 border-white shadow-[0_0_15px_rgba(255,255,255,0.8)]';
    }
    switch (rarity) {
      case 'UR':
        return 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black border-2 border-yellow-200 shadow-[0_0_15px_rgba(245,158,11,0.8)]';
      case 'SSR':
        return 'bg-gradient-to-r from-slate-200 via-gray-100 to-slate-300 text-slate-900 font-black border-2 border-slate-300 shadow-[0_0_15px_rgba(203,213,225,0.7)]';
      case 'SR':
        return 'bg-cyan-900/90 text-cyan-200 border-2 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.5)]';
      case 'R':
      default:
        return 'bg-purple-900/90 text-purple-200 border-2 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)]';
    }
  };

  const getCardBorderStyle = (rarity: Rarity, isRainbow: boolean) => {
    if (isRainbow) {
      return 'rainbow-border bg-slate-900/95';
    }
    switch (rarity) {
      case 'UR':
        return 'border-3 border-amber-400 bg-gradient-to-b from-amber-950/60 via-slate-900 to-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.5)]';
      case 'SSR':
        return 'border-3 border-slate-300 bg-gradient-to-b from-slate-800/80 via-slate-900 to-slate-950 shadow-[0_0_20px_rgba(226,232,240,0.4)]';
      case 'SR':
        return 'border-2 border-cyan-400 bg-slate-900/90 shadow-[0_0_12px_rgba(6,182,212,0.3)]';
      case 'R':
      default:
        return 'border-2 border-purple-500 bg-slate-900/90 shadow-[0_0_10px_rgba(168,85,247,0.3)]';
    }
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-between overflow-y-auto select-none p-4">
      {/* Top HUD */}
      <div className="w-full max-w-5xl flex items-center justify-between py-2 border-b-2 border-slate-800 z-20">
        <button
          onClick={() => {
            soundManager.playBack();
            onBackToMenu();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded font-pixel text-xs transition cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>メニューへ戻る</span>
        </button>

        <div className="flex items-center gap-4 font-pixel text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-950/60 border border-amber-500/50 rounded text-amber-300">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-arcade">{progress.points}</span> PT
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-cyan-950/60 border border-cyan-500/50 rounded text-cyan-300">
            <Ticket className="w-4 h-4 text-cyan-400" />
            <span className="font-arcade">{progress.tickets}</span> 枚
          </div>
        </div>

        <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      {/* Main Gacha Machine Display */}
      <div className="my-auto w-full max-w-4xl flex flex-col items-center justify-center text-center py-2">
        <div className="relative w-full max-w-lg aspect-[4/3] bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 border-4 border-amber-500/70 rounded-2xl p-5 shadow-[0_0_40px_rgba(245,158,11,0.3)] flex flex-col items-center justify-center overflow-hidden">
          {/* Cosmic background effects */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.25),transparent_70%)] pointer-events-none" />

          {/* Gacha Ticket/Chest Icon */}
          <div className="relative mb-4 z-10">
            <div
              className={`text-6xl sm:text-7xl transition-transform duration-500 ${
                isPulling ? 'animate-spin scale-125' : 'animate-bounce'
              }`}
            >
              🎫
            </div>
            {isPulling && (
              <div className="absolute -inset-8 bg-amber-400/30 rounded-full animate-ping pointer-events-none" />
            )}
          </div>

          <h2 className="font-arcade text-lg sm:text-2xl text-amber-300 tracking-wider font-bold mb-1 z-10 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400 animate-spin" />
            ACADEMIC GACHA
            <Sparkles className="w-5 h-5 text-yellow-400 animate-spin" />
          </h2>
          <p className="font-pixel text-xs sm:text-sm text-slate-300 max-w-sm mb-3 z-10">
            全100種類の歴史・学問コレクションを召喚！
            <br />
            被るたびに星（★1〜★10）が増加し、最大★10で虹色表記が解禁！
          </p>

          {/* Probability & Rarity Specification Badge */}
          <div className="w-full max-w-md grid grid-cols-4 gap-1 text-[10px] sm:text-xs font-pixel z-10 mt-1">
            <div className="bg-amber-950/80 border border-amber-400/80 rounded py-1 px-1 text-amber-300">
              <span className="font-arcade font-bold block text-amber-200">UR: 0.3%</span>
              <span className="text-[9px] text-amber-300/80">金色 (10種)</span>
            </div>
            <div className="bg-slate-800/80 border border-slate-300/80 rounded py-1 px-1 text-slate-200">
              <span className="font-arcade font-bold block text-white">SSR: 3.0%</span>
              <span className="text-[9px] text-slate-300">銀色 (15種)</span>
            </div>
            <div className="bg-cyan-950/80 border border-cyan-400/80 rounded py-1 px-1 text-cyan-300">
              <span className="font-arcade font-bold block text-cyan-200">SR: 7.5%</span>
              <span className="text-[9px] text-cyan-300/80">水色 (25種)</span>
            </div>
            <div className="bg-purple-950/80 border border-purple-400/80 rounded py-1 px-1 text-purple-300">
              <span className="font-arcade font-bold block text-purple-200">R: 89.65%</span>
              <span className="text-[9px] text-purple-300/80">紫色 (50種)</span>
            </div>
          </div>
        </div>

        {/* Pull Buttons Grid */}
        <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
          {/* Single Pull */}
          <div className="bg-slate-900/80 border-2 border-slate-700 rounded-xl p-3 flex flex-col gap-2">
            <span className="font-pixel text-xs text-slate-300">1回召喚 (Single Pull)</span>
            <div className="flex gap-2">
              <button
                disabled={isPulling || progress.tickets < 1}
                onClick={() => handlePull(1, true)}
                className="flex-1 py-2.5 px-3 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 disabled:hover:bg-cyan-700 text-white font-pixel text-xs sm:text-sm rounded border-2 border-cyan-400 cursor-pointer active:scale-95 transition flex items-center justify-center gap-1.5 shadow"
              >
                <Ticket className="w-4 h-4 text-cyan-300" />
                <span>チケット1枚</span>
              </button>
              <button
                disabled={isPulling || progress.points < 100}
                onClick={() => handlePull(1, false)}
                className="flex-1 py-2.5 px-3 bg-amber-700 hover:bg-amber-600 disabled:opacity-40 disabled:hover:bg-amber-700 text-white font-pixel text-xs sm:text-sm rounded border-2 border-amber-400 cursor-pointer active:scale-95 transition flex items-center justify-center gap-1.5 shadow"
              >
                <Coins className="w-4 h-4 text-amber-300" />
                <span>100 PT</span>
              </button>
            </div>
          </div>

          {/* 10-Pull Buttons */}
          <div className="bg-slate-900/80 border-2 border-amber-500/60 rounded-xl p-3 flex flex-col gap-2 relative">
            <div className="absolute -top-3 right-3 bg-amber-500 text-slate-950 font-pixel text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
              お得！
            </div>
            <span className="font-pixel text-xs text-amber-300">10連召喚 (10x Pull)</span>
            <div className="flex gap-2">
              <button
                disabled={isPulling || progress.tickets < 10}
                onClick={() => handlePull(10, true)}
                className="flex-1 py-2.5 px-3 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 disabled:hover:bg-cyan-700 text-white font-pixel text-xs sm:text-sm rounded border-2 border-cyan-400 cursor-pointer active:scale-95 transition flex items-center justify-center gap-1.5 shadow"
              >
                <Ticket className="w-4 h-4 text-cyan-300" />
                <span>チケット10枚</span>
              </button>
              <button
                disabled={isPulling || progress.points < 900}
                onClick={() => handlePull(10, false)}
                className="flex-1 py-2.5 px-3 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 disabled:opacity-40 text-slate-950 font-pixel font-bold text-xs sm:text-sm rounded border-2 border-yellow-300 cursor-pointer active:scale-95 transition flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(234,179,8,0.5)]"
              >
                <Coins className="w-4 h-4 text-slate-950" />
                <span>900 PT</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* EPIC SSR / UR CINEMATIC CUTSCENE OVERLAY */}
      {/* ============================================================== */}
      {epicCutscene?.active && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 overflow-hidden select-none animate-fade-in">
          {/* Background Lightning & Starburst Particles */}
          <div className="absolute inset-0 pointer-events-none">
            {epicCutscene.rarity === 'UR' ? (
              <>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.3),transparent_70%)] animate-pulse" />
                {/* Golden Laser Beams */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-[120vw] h-12 bg-amber-400/40 rotate-45 blur-md animate-ping" />
                  <div className="w-[120vw] h-12 bg-yellow-300/40 -rotate-45 blur-md animate-ping delay-150" />
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(226,232,240,0.35),transparent_70%)] animate-pulse" />
                {/* Silver Beams */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-[120vw] h-8 bg-slate-100/50 rotate-12 blur-sm animate-pulse" />
                  <div className="w-[120vw] h-8 bg-slate-200/50 -rotate-12 blur-sm animate-pulse delay-200" />
                </div>
              </>
            )}
          </div>

          {/* Cutscene Stage 1: Charging Energy */}
          {epicCutscene.step === 'charging' && (
            <div className="relative z-10 flex flex-col items-center animate-bounce">
              <div className="text-8xl mb-4 animate-spin">
                {epicCutscene.rarity === 'UR' ? '⚡' : '✨'}
              </div>
              <h2 className="font-arcade text-xl sm:text-3xl text-yellow-300 tracking-widest drop-shadow-[0_0_20px_rgba(234,179,8,1)]">
                {epicCutscene.rarity === 'UR'
                  ? '⚡ ANCIENT POWER DETECTED! ⚡'
                  : '✨ SILVER MIRACLE DETECTED! ✨'}
              </h2>
              <p className="font-pixel text-sm sm:text-base text-slate-200 mt-2 animate-pulse">
                時空の裂け目から強力な波動を感知…！！
              </p>
            </div>
          )}

          {/* Cutscene Stage 2: Energy Blast / Explosion */}
          {epicCutscene.step === 'blast' && (
            <div className="relative z-10 flex flex-col items-center">
              <div
                className={`w-64 h-64 rounded-full flex items-center justify-center animate-ping ${
                  epicCutscene.rarity === 'UR' ? 'bg-amber-400/50' : 'bg-slate-200/50'
                }`}
              >
                <div
                  className={`text-8xl ${
                    epicCutscene.rarity === 'UR' ? 'text-amber-300' : 'text-slate-100'
                  }`}
                >
                  {epicCutscene.rarity === 'UR' ? '👑' : '💎'}
                </div>
              </div>
              <div className="mt-8 font-arcade text-3xl sm:text-5xl font-black tracking-widest drop-shadow-[0_0_30px_rgba(255,255,255,1)]">
                {epicCutscene.rarity === 'UR' ? (
                  <span className="text-yellow-300 animate-pulse">GOD TIER / UR!!</span>
                ) : (
                  <span className="text-slate-100 animate-pulse">SSR SUMMONED!!</span>
                )}
              </div>
            </div>
          )}

          {/* Cutscene Stage 3: Card Spotlight Reveal */}
          {epicCutscene.step === 'reveal' && (
            <div className="relative z-10 flex flex-col items-center max-w-xl w-full">
              <div className="mb-4 text-center">
                <span
                  className={`font-arcade text-xs sm:text-sm px-4 py-1 rounded-full font-black tracking-widest ${
                    epicCutscene.rarity === 'UR'
                      ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,1)]'
                      : 'bg-slate-200 text-slate-950 shadow-[0_0_20px_rgba(226,232,240,1)]'
                  }`}
                >
                  ★ {epicCutscene.rarity} REVEALED ★
                </span>
              </div>

              {/* Spotlighted Card Showcase */}
              <div className="w-full flex flex-col items-center gap-4">
                {epicCutscene.cards.map((card) => {
                  const currentStars = Math.min(progress.inventory[card.id] || 1, 10);
                  const isMax = currentStars >= 10;
                  return (
                    <div
                      key={card.id}
                      className={`w-full p-6 rounded-2xl flex flex-col items-center text-center ${
                        epicCutscene.rarity === 'UR'
                          ? 'border-4 border-amber-400 bg-gradient-to-b from-amber-950 via-slate-900 to-black shadow-[0_0_40px_rgba(245,158,11,0.8)]'
                          : 'border-4 border-slate-300 bg-gradient-to-b from-slate-800 via-slate-900 to-black shadow-[0_0_40px_rgba(226,232,240,0.8)]'
                      }`}
                    >
                      <div className="text-7xl mb-3 animate-bounce">{card.avatarEmoji}</div>

                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-arcade text-xs text-amber-300">
                          [{card.categoryLabel}]
                        </span>
                      </div>

                      <h3 className="font-pixel text-2xl sm:text-3xl font-black text-white mb-1">
                        {card.name}
                      </h3>
                      <span className="font-arcade text-xs text-slate-400 mb-2">
                        {card.nameEn}
                      </span>

                      {/* Stars count */}
                      <div className="flex items-center gap-1 mb-3">
                        {Array.from({ length: 10 }).map((_, sIdx) => (
                          <Star
                            key={sIdx}
                            className={`w-4 h-4 ${
                              sIdx < currentStars
                                ? isMax
                                  ? 'text-pink-400 fill-pink-400 animate-spin'
                                  : 'text-amber-400 fill-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                        <span className="font-arcade text-xs ml-1 text-amber-300 font-bold">
                          ★{currentStars}/10
                        </span>
                      </div>

                      <div className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-3 mb-3">
                        <p className="font-pixel text-xs sm:text-sm text-amber-200 italic">
                          「{card.quote}」
                        </p>
                      </div>

                      <p className="font-pixel text-xs text-slate-300 max-w-md">
                        {card.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={finishCutscene}
                className="mt-6 px-8 py-3 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:from-yellow-300 hover:to-amber-300 text-slate-950 font-arcade text-sm font-black rounded-xl border-2 border-white shadow-[0_0_25px_rgba(245,158,11,1)] cursor-pointer active:scale-95 transition"
              >
                TAP TO CONTINUE ▶
              </button>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* PULL RESULTS MODAL */}
      {/* ============================================================== */}
      {showResultModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-4 border-amber-500 rounded-2xl p-5 sm:p-6 max-w-4xl w-full max-h-[92vh] overflow-y-auto flex flex-col items-center shadow-2xl">
            <div className="text-center mb-4">
              <span className="font-arcade text-xs text-amber-400 tracking-widest block">
                SUMMON REPORT
              </span>
              <h3 className="font-pixel text-xl sm:text-2xl text-white font-bold flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                召喚結果一覧
                <Sparkles className="w-5 h-5 text-yellow-400" />
              </h3>
              <p className="font-pixel text-xs text-slate-400 mt-1">
                重複入手で星（★）がアップ！ ★10到達で虹色表記が選べます
              </p>
            </div>

            {/* Grid of Drawn Cards */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 mb-5">
              {pullResults.map((res, idx) => {
                const card = res.card;
                const isMaxStars = res.newStars >= 10;
                const isRainbowActive =
                  isMaxStars && (progress.rainbowCustomization?.[card.id] ?? true);

                return (
                  <div
                    key={`${card.id}-${idx}`}
                    className={`p-3.5 rounded-xl flex flex-col items-center text-center relative ${getCardBorderStyle(
                      card.rarity,
                      isRainbowActive
                    )}`}
                  >
                    {/* Top Row: Rarity Badge and New / Level-Up Tag */}
                    <div className="w-full flex items-center justify-between mb-1.5">
                      <span
                        className={`font-arcade text-[10px] font-black px-2 py-0.5 rounded ${getRarityBadgeStyle(
                          card.rarity,
                          isRainbowActive
                        )}`}
                      >
                        {isRainbowActive ? '★MAX RAINBOW' : card.rarity}
                      </span>

                      {/* Status pill: NEW / STAR UP / MAX */}
                      {res.isNew ? (
                        <span className="font-pixel text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
                          NEW!
                        </span>
                      ) : res.reachedMaxStars ? (
                        <span className="font-pixel text-[10px] rainbow-badge text-white px-1.5 py-0.5 rounded font-black animate-pulse">
                          ★MAX達成!
                        </span>
                      ) : res.didLevelUp ? (
                        <span className="font-pixel text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded font-bold animate-pulse">
                          ★UP! ({res.newStars})
                        </span>
                      ) : (
                        <span className="font-pixel text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                          重複所持
                        </span>
                      )}
                    </div>

                    {/* Emoji Avatar */}
                    <div className="text-4xl my-1.5">{card.avatarEmoji}</div>

                    {/* Category Label */}
                    <span className="font-pixel text-[10px] text-slate-400 mb-0.5">
                      [{card.categoryLabel}]
                    </span>

                    {/* Name (With Rainbow styling if applicable) */}
                    <h4
                      className={`font-pixel text-base font-bold mb-0.5 ${
                        isRainbowActive ? 'rainbow-text' : 'text-white'
                      }`}
                    >
                      {card.name}
                    </h4>

                    {/* Star Level Meter (1 to 10) */}
                    <div className="w-full flex items-center justify-center gap-0.5 my-1.5 bg-black/40 py-1 px-2 rounded-md">
                      {Array.from({ length: 10 }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className={`w-3 h-3 ${
                            sIdx < res.newStars
                              ? isMaxStars
                                ? 'text-pink-400 fill-pink-400'
                                : 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                      <span className="font-arcade text-[10px] text-amber-300 ml-1 font-bold">
                        ★{res.newStars}
                      </span>
                    </div>

                    {/* Rainbow Toggle Button if ★10 */}
                    {isMaxStars && (
                      <button
                        onClick={() => toggleRainbow(card.id)}
                        className={`mt-1 font-pixel text-[10px] px-2 py-0.5 rounded border transition cursor-pointer active:scale-95 ${
                          isRainbowActive
                            ? 'bg-gradient-to-r from-red-500 via-green-500 to-blue-500 text-white border-white font-bold shadow'
                            : 'bg-slate-800 text-slate-300 border-slate-600'
                        }`}
                      >
                        {isRainbowActive ? '🌈 虹色表記: ON' : '虹色表記: OFF'}
                      </button>
                    )}

                    <p className="font-pixel text-[11px] text-slate-300 italic mt-1 line-clamp-2">
                      「{card.quote}」
                    </p>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => {
                soundManager.playClick();
                setShowResultModal(false);
              }}
              className="px-8 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-pixel text-sm font-bold rounded-lg border-2 border-yellow-200 shadow-[0_0_20px_rgba(245,158,11,0.6)] cursor-pointer active:scale-95 transition"
            >
              結果を閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
