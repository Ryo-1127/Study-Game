import React, { useState } from 'react';
import { UserProgress, Collectible, Rarity, SubjectId } from '../types';
import { COLLECTIBLES } from '../data/collectibles';
import { SUBJECTS } from '../data/subjects';
import { soundManager } from '../utils/audio';
import { AudioToggle } from './AudioToggle';
import { ArrowLeft, Sparkles, Layers, Lock, X, Star, Palette } from 'lucide-react';

interface CollectionScreenProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onBackToMenu: () => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
}

export const CollectionScreen: React.FC<CollectionScreenProps> = ({
  progress,
  onUpdateProgress,
  onBackToMenu,
  soundEnabled,
  onToggleSound,
}) => {
  const [filterRarity, setFilterRarity] = useState<string>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [selectedCard, setSelectedCard] = useState<Collectible | null>(null);

  const totalCards = COLLECTIBLES.length; // 100
  const unlockedCards = COLLECTIBLES.filter(
    (c) => (progress.inventory[c.id] || 0) > 0
  );
  const completionRate = Math.round((unlockedCards.length / totalCards) * 100);

  // Filter cards by rarity and subject
  const filteredCards = COLLECTIBLES.filter((card) => {
    if (filterRarity !== 'all' && card.rarity !== filterRarity) return false;
    if (filterSubject !== 'all' && card.subjectId !== filterSubject) return false;
    return true;
  });

  const handleOpenCard = (card: Collectible) => {
    const isUnlocked = (progress.inventory[card.id] || 0) > 0;
    if (isUnlocked) {
      soundManager.playClick();
      setSelectedCard(card);
    } else {
      soundManager.playWrong();
    }
  };

  const handleToggleRainbow = (cardId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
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

  const getRarityBadge = (rarity: Rarity, isRainbow: boolean) => {
    if (isRainbow) {
      return 'rainbow-badge text-white font-black border-2 border-white shadow-[0_0_12px_rgba(255,255,255,0.8)]';
    }
    switch (rarity) {
      case 'UR':
        return 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black border-2 border-yellow-200 shadow-[0_0_12px_rgba(245,158,11,0.8)]';
      case 'SSR':
        return 'bg-gradient-to-r from-slate-200 via-gray-100 to-slate-300 text-slate-900 font-black border-2 border-slate-300 shadow-[0_0_12px_rgba(203,213,225,0.7)]';
      case 'SR':
        return 'bg-cyan-950 text-cyan-200 border-2 border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]';
      case 'R':
      default:
        return 'bg-purple-950 text-purple-200 border-2 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.4)]';
    }
  };

  const getCardBorder = (rarity: Rarity, isRainbow: boolean, isUnlocked: boolean) => {
    if (!isUnlocked) {
      return 'bg-slate-950/70 border-slate-800 opacity-60';
    }
    if (isRainbow) {
      return 'rainbow-border bg-slate-900/95 hover:scale-[1.03] shadow-2xl';
    }
    switch (rarity) {
      case 'UR':
        return 'border-3 border-amber-400 bg-gradient-to-b from-amber-950/50 via-slate-900 to-slate-950 hover:border-amber-300 hover:scale-[1.03] shadow-[0_0_20px_rgba(245,158,11,0.4)]';
      case 'SSR':
        return 'border-3 border-slate-300 bg-gradient-to-b from-slate-800/60 via-slate-900 to-slate-950 hover:border-white hover:scale-[1.03] shadow-[0_0_20px_rgba(226,232,240,0.35)]';
      case 'SR':
        return 'border-2 border-cyan-400 bg-slate-900/90 hover:border-cyan-300 hover:scale-[1.03] shadow-[0_0_15px_rgba(6,182,212,0.25)]';
      case 'R':
      default:
        return 'border-2 border-purple-500 bg-slate-900/90 hover:border-purple-400 hover:scale-[1.03] shadow-[0_0_12px_rgba(168,85,247,0.25)]';
    }
  };

  return (
    <div className="relative w-full h-screen max-h-screen bg-slate-950 flex flex-col items-center justify-between overflow-y-auto select-none p-3 sm:p-4">
      {/* Top HUD */}
      <div className="w-full max-w-6xl flex items-center justify-between py-2 border-b-2 border-slate-800 z-20">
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

        <div className="text-center font-pixel">
          <h2 className="text-sm sm:text-base text-purple-300 font-bold flex items-center justify-center gap-1.5">
            <Layers className="w-4 h-4 text-purple-400" />
            コレクションゾーン (全100種)
          </h2>
          <span className="text-[11px] text-slate-300">
            収集率: <span className="font-arcade text-amber-300 font-bold">{unlockedCards.length}</span> / {totalCards} ({completionRate}%)
          </span>
        </div>

        <AudioToggle soundEnabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      {/* Filter Tabs by Rarity & Subject */}
      <div className="w-full max-w-6xl flex flex-col items-center gap-2 py-2 z-10">
        {/* Rarity Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="font-pixel text-[11px] text-slate-400 mr-1">ランク:</span>
          {[
            { key: 'all', label: 'ALL (100)', color: 'border-slate-600' },
            { key: 'UR', label: 'UR 金色 (10)', color: 'border-amber-400 text-amber-300' },
            { key: 'SSR', label: 'SSR 銀色 (15)', color: 'border-slate-300 text-slate-200' },
            { key: 'SR', label: 'SR 水色 (25)', color: 'border-cyan-400 text-cyan-300' },
            { key: 'R', label: 'R 紫色 (50)', color: 'border-purple-400 text-purple-300' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                soundManager.playClick();
                setFilterRarity(tab.key);
              }}
              className={`px-2.5 py-1 rounded font-pixel text-xs transition cursor-pointer ${
                filterRarity === tab.key
                  ? 'bg-slate-800 text-white border-2 ' + tab.color + ' shadow'
                  : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Subject Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="font-pixel text-[11px] text-slate-400 mr-1">教科:</span>
          <button
            onClick={() => {
              soundManager.playClick();
              setFilterSubject('all');
            }}
            className={`px-2 py-0.5 rounded font-pixel text-xs transition cursor-pointer ${
              filterSubject === 'all'
                ? 'bg-purple-700 text-white border border-purple-300'
                : 'bg-slate-900 text-slate-400 border border-slate-700'
            }`}
          >
            全教科
          </button>
          {Object.keys(SUBJECTS).map((subKey) => {
            const sub = SUBJECTS[subKey as SubjectId];
            return (
              <button
                key={subKey}
                onClick={() => {
                  soundManager.playClick();
                  setFilterSubject(subKey);
                }}
                className={`px-2 py-0.5 rounded font-pixel text-xs transition cursor-pointer ${
                  filterSubject === subKey
                    ? 'bg-purple-700 text-white border border-purple-300'
                    : 'bg-slate-900 text-slate-400 border border-slate-700'
                }`}
              >
                {sub.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="my-auto w-full max-w-6xl grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 py-3 z-10">
        {filteredCards.map((card) => {
          const qty = progress.inventory[card.id] || 0;
          const isUnlocked = qty > 0;
          const stars = Math.min(qty, 10);
          const isMaxStars = stars >= 10;
          const isRainbowActive =
            isMaxStars && (progress.rainbowCustomization?.[card.id] ?? true);

          return (
            <div
              key={card.id}
              onClick={() => handleOpenCard(card)}
              className={`relative rounded-xl p-3 flex flex-col items-center text-center transition-all cursor-pointer ${getCardBorder(
                card.rarity,
                isRainbowActive,
                isUnlocked
              )}`}
            >
              {/* Top Row: Rarity and Star Counter */}
              <div className="w-full flex items-center justify-between mb-1.5">
                <span
                  className={`font-arcade text-[9px] font-black px-1.5 py-0.5 rounded ${getRarityBadge(
                    card.rarity,
                    isRainbowActive
                  )}`}
                >
                  {isRainbowActive ? '★MAX 虹' : card.rarity}
                </span>

                {isUnlocked && (
                  <span className="font-arcade text-[10px] text-amber-300 bg-black/60 px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5">
                    <Star
                      className={`w-3 h-3 ${
                        isMaxStars ? 'text-pink-400 fill-pink-400' : 'text-amber-400 fill-amber-400'
                      }`}
                    />
                    {stars}/10
                  </span>
                )}
              </div>

              {/* Avatar Icon */}
              <div className="text-3xl sm:text-4xl my-1 flex items-center justify-center">
                {isUnlocked ? (
                  card.avatarEmoji
                ) : (
                  <Lock className="w-7 h-7 text-slate-600" />
                )}
              </div>

              {/* Category */}
              <span className="font-pixel text-[9px] text-slate-400 mb-0.5">
                {isUnlocked ? `[${card.categoryLabel}]` : '????'}
              </span>

              {/* Name (Rainbow styling if active) */}
              <h4
                className={`font-pixel text-xs sm:text-sm font-bold truncate w-full mb-1 ${
                  !isUnlocked
                    ? 'text-slate-600'
                    : isRainbowActive
                    ? 'rainbow-text'
                    : 'text-white'
                }`}
              >
                {isUnlocked ? card.name : '？？？？'}
              </h4>

              {/* Star bar or lock info */}
              {isUnlocked ? (
                <div className="w-full flex items-center justify-center gap-0.5">
                  {Array.from({ length: 10 }).map((_, sIdx) => (
                    <span
                      key={sIdx}
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        sIdx < stars
                          ? isMaxStars
                            ? 'bg-pink-400 animate-pulse'
                            : 'bg-amber-400'
                          : 'bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              ) : (
                <span className="font-pixel text-[9px] text-slate-500">ガチャで召喚</span>
              )}

              {/* Rainbow Toggle for Max Star Cards */}
              {isMaxStars && (
                <button
                  onClick={(e) => handleToggleRainbow(card.id, e)}
                  className={`mt-2 font-pixel text-[9px] px-2 py-0.5 rounded transition cursor-pointer active:scale-95 ${
                    isRainbowActive
                      ? 'bg-gradient-to-r from-red-500 via-green-500 to-blue-500 text-white font-bold'
                      : 'bg-slate-800 text-slate-300 border border-slate-600'
                  }`}
                  title="虹色表記の切り替え"
                >
                  {isRainbowActive ? '🌈 虹色: ON' : '虹色: OFF'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Card Details Modal */}
      {selectedCard && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-4 border-amber-500 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => {
                soundManager.playClick();
                setSelectedCard(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {(() => {
              const qty = progress.inventory[selectedCard.id] || 0;
              const stars = Math.min(qty, 10);
              const isMaxStars = stars >= 10;
              const isRainbowActive =
                isMaxStars && (progress.rainbowCustomization?.[selectedCard.id] ?? true);

              return (
                <div className="flex flex-col items-center text-center">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`font-arcade text-xs font-black px-3 py-1 rounded border ${getRarityBadge(
                        selectedCard.rarity,
                        isRainbowActive
                      )}`}
                    >
                      {selectedCard.rarity} 【{selectedCard.categoryLabel}】
                    </span>
                  </div>

                  <div className="text-6xl my-2">{selectedCard.avatarEmoji}</div>

                  <h3
                    className={`font-pixel text-xl sm:text-2xl font-bold mb-0.5 ${
                      isRainbowActive ? 'rainbow-text' : 'text-white'
                    }`}
                  >
                    {selectedCard.name}
                  </h3>
                  <span className="font-arcade text-[10px] text-slate-400 mb-2">
                    {selectedCard.nameEn}
                  </span>

                  {/* Star Meter in Modal */}
                  <div className="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-2.5 mb-3 flex flex-col items-center gap-1.5">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 10 }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className={`w-4 h-4 ${
                            sIdx < stars
                              ? isMaxStars
                                ? 'text-pink-400 fill-pink-400'
                                : 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between w-full px-2 text-xs font-pixel">
                      <span className="text-slate-300">
                        所持数: <span className="font-arcade text-amber-300 font-bold">{qty}</span>個
                      </span>
                      <span className="text-slate-300">
                        星レベル: <span className="font-arcade text-amber-300 font-bold">★{stars} / 10</span>
                      </span>
                    </div>

                    {/* Rainbow switch button when ★10 */}
                    {isMaxStars && (
                      <button
                        onClick={() => handleToggleRainbow(selectedCard.id)}
                        className={`mt-1 font-pixel text-xs px-3 py-1 rounded border flex items-center gap-1.5 cursor-pointer active:scale-95 transition ${
                          isRainbowActive
                            ? 'bg-gradient-to-r from-red-500 via-green-500 to-blue-500 text-white font-bold border-white shadow'
                            : 'bg-slate-800 text-slate-300 border-slate-600'
                        }`}
                      >
                        <Palette className="w-3.5 h-3.5" />
                        <span>{isRainbowActive ? '虹色表記: ON (クリックで解除)' : '虹色表記: OFF (クリックで有効化)'}</span>
                      </button>
                    )}
                  </div>

                  {/* Quote Box */}
                  <div className="w-full bg-slate-950/80 border border-amber-500/40 rounded-xl p-3 mb-3 text-center">
                    <p className="font-pixel text-xs sm:text-sm text-amber-100 italic">
                      「{selectedCard.quote}」
                    </p>
                  </div>

                  {/* Lore Description */}
                  <div className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-left">
                    <p className="font-pixel text-xs text-slate-300 leading-relaxed">
                      {selectedCard.description}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
