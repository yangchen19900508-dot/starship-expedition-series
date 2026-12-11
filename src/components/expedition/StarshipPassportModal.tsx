import React, { useEffect, useState } from 'react';
import { X, Award, Star, BookOpen, Lock, CheckCircle2 } from 'lucide-react';
import { EP1_KNOWLEDGE_CARDS, PASSPORT_PLANETS } from '../../data/episode1Data';
import { EP2_KNOWLEDGE_CARDS } from '../../data/episode2Data';
import { PassportState, passportStore } from '../../utils/passportStore';
import { audioEngine } from '../../utils/audioEngine';
import { speechEngine } from '../../utils/speechEngine';
import { SpeakButton } from './SpeakButton';

interface StarshipPassportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * 跨集《小舰长星际护照》双集抽屉弹窗
 * 展示：4 颗星球徽章 + 8 颗金色荣誉星 + 20 张硬核航天知识卡（第 1 集月球 10 张 + 第 2 集火星 10 张）
 */
export const StarshipPassportModal: React.FC<StarshipPassportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [passport, setPassport] = useState<PassportState>(passportStore.getState());
  const [tab, setTab] = useState<'ep1' | 'ep2'>('ep2');

  useEffect(() => {
    return passportStore.subscribe(setPassport);
  }, []);

  if (!isOpen) return null;

  const totalStars = 8;
  const totalCards = EP1_KNOWLEDGE_CARDS.length + EP2_KNOWLEDGE_CARDS.length;
  const activeCards = tab === 'ep1' ? EP1_KNOWLEDGE_CARDS : EP2_KNOWLEDGE_CARDS;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6"
      onClick={() => {
        speechEngine.stop();
        onClose();
      }}
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] glass-panel rounded-3xl border-2 border-amber-400/55 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部护照抬头 */}
        <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-slate-950 via-blue-950/90 to-slate-950 border-b border-slate-700/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3.5">
            <img
              src="./assets/expedition/youyou_hero.jpg"
              alt="呦呦舰长"
              className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400 shadow-lg shrink-0"
            />
            <div>
              <div className="text-sm font-bold text-amber-300 tracking-wide">
                STARSHIP CAPTAIN PASSPORT · 官方星际档案
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                📘 小舰长呦呦的星际护照
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              speechEngine.stop();
              onClose();
            }}
            aria-label="关闭星际护照"
            className="w-11 h-11 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white flex items-center justify-center cursor-pointer active:scale-95 shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 护照内容区 */}
        <div className="p-5 sm:p-7 overflow-y-auto hud-scroll space-y-6">
          {/* 核心荣誉指标 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-2xl bg-amber-500/15 border border-amber-400/45 p-4 flex items-center gap-3.5">
              <Award className="w-9 h-9 text-amber-300 shrink-0" />
              <div>
                <div className="text-sm text-amber-200 font-semibold">星球征服徽章</div>
                <div className="text-2xl font-mono font-extrabold text-white">
                  {passport.unlockedPlanets.length} / {PASSPORT_PLANETS.length} 颗
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-yellow-500/15 border border-yellow-400/45 p-4 flex items-center gap-3.5">
              <Star className="w-9 h-9 text-yellow-300 fill-yellow-300 shrink-0" />
              <div>
                <div className="text-sm text-yellow-200 font-semibold">高阶思维金色荣誉星</div>
                <div className="text-2xl font-mono font-extrabold text-white">
                  {passport.earnedBonusStarIds.length} / {totalStars} 颗
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-purple-500/15 border border-purple-400/45 p-4 flex items-center gap-3.5">
              <BookOpen className="w-9 h-9 text-purple-300 shrink-0" />
              <div>
                <div className="text-sm text-purple-200 font-semibold">已收录硬核知识卡</div>
                <div className="text-2xl font-mono font-extrabold text-white">
                  {passport.collectedKnowledgeIds.length} / {totalCards} 张
                </div>
              </div>
            </div>
          </div>

          {/* 一、星际航线点亮图鉴 */}
          <div className="space-y-3">
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              🗺️ 星际远征航线图鉴（共 4 站）
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {PASSPORT_PLANETS.map((planet) => {
                const unlocked = passport.unlockedPlanets.includes(planet.id);
                return (
                  <div
                    key={planet.id}
                    className={`rounded-2xl p-4 border-2 flex flex-col justify-between gap-2 ${
                      unlocked
                        ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/15 border-amber-400 shadow-lg shadow-amber-500/15'
                        : planet.available
                          ? 'bg-sky-500/15 border-sky-400/50'
                          : 'bg-slate-900/75 border-slate-700/70 opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-3xl">{planet.icon}</span>
                        <span className="text-sm font-bold px-2.5 py-0.5 rounded-full bg-slate-950/70 text-slate-200">
                          {planet.episode}
                        </span>
                      </div>
                      <div className="text-lg font-extrabold text-white">{planet.name}</div>
                      <p className="text-sm text-slate-300 mt-1 leading-relaxed">{planet.desc}</p>
                    </div>
                    <div className="pt-2 border-t border-white/10 text-sm font-bold flex items-center gap-1.5">
                      {unlocked ? (
                        <span className="text-amber-300 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          已获「{planet.badgeTitle}」
                        </span>
                      ) : planet.available ? (
                        <span className="text-sky-300">🚀 航线已开通，通关即点亮！</span>
                      ) : (
                        <span className="text-slate-400 flex items-center gap-1">
                          <Lock className="w-4 h-4" />
                          下集航线筹备中
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 二、分集硬核航天知识卡片墙 */}
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                📚 硬核航天知识卡墙（全语音随时复习）
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setTab('ep1');
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-extrabold border cursor-pointer ${
                    tab === 'ep1'
                      ? 'bg-sky-500/30 border-sky-300 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  🌙 第 1 集 · 月球篇（10 张）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setTab('ep2');
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-extrabold border cursor-pointer ${
                    tab === 'ep2'
                      ? 'bg-rose-500/30 border-rose-300 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  🔴 第 2 集 · 火星篇（10 张）
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeCards.map((card) => {
                const collected = passport.collectedKnowledgeIds.includes(card.id);
                return (
                  <div
                    key={card.id}
                    className={`rounded-2xl p-4 border space-y-2.5 ${
                      collected
                        ? 'bg-slate-900/85 border-emerald-400/50'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{collected ? card.icon : '🔒'}</span>
                        <div>
                          <div className="text-sm font-bold text-purple-300">
                            第 {card.stageNum} 关 · {card.subject}
                          </div>
                          <div className="text-base sm:text-lg font-extrabold text-white">
                            {card.title}
                          </div>
                        </div>
                      </div>
                      {collected && (
                        <span className="text-sm font-bold text-emerald-300 shrink-0">✅ 已收录</span>
                      )}
                    </div>

                    {collected ? (
                      <>
                        <p className="text-base text-slate-200 leading-relaxed">{card.deepFact}</p>
                        <SpeakButton
                          audioId={`passport_${card.voiceId}`}
                          audioFile={card.voiceFile}
                          fallbackText={`${card.title}。${card.summary}${card.deepFact}`}
                          speaker={card.speaker}
                          label="🔊 复习语音"
                          size="sm"
                        />
                      </>
                    ) : (
                      <p className="text-sm text-slate-400">
                        前往{tab === 'ep1' ? '第 1 集' : '第 2 集'}第 {card.stageNum} 关展开「🐶 来奇的硬核小百科」即可解锁！
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
