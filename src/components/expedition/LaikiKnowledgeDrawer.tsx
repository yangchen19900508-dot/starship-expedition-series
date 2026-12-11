import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { EP1_KNOWLEDGE_CARDS } from '../../data/episode1Data';
import { EP2_KNOWLEDGE_CARDS } from '../../data/episode2Data';
import { passportStore } from '../../utils/passportStore';
import { audioEngine } from '../../utils/audioEngine';
import { SpeakButton } from './SpeakButton';

interface LaikiKnowledgeDrawerProps {
  stageNum: 1 | 2 | 3 | 4;
  episode?: 1 | 2;
}

/**
 * 每关内置「🐶 来奇的硬核小百科」拓展卡（支持第 1 集月球 & 第 2 集火星）
 * 点开或收听后自动点亮《小舰长星际护照》知识卡片！
 */
export const LaikiKnowledgeDrawer: React.FC<LaikiKnowledgeDrawerProps> = ({
  stageNum,
  episode = 1,
}) => {
  const source = episode === 2 ? EP2_KNOWLEDGE_CARDS : EP1_KNOWLEDGE_CARDS;
  const cards = source.filter((c) => c.stageNum === stageNum);
  const [expanded, setExpanded] = useState(false);
  const [collectedIds, setCollectedIds] = useState<string[]>(
    passportStore.getState().collectedKnowledgeIds,
  );

  useEffect(() => {
    return passportStore.subscribe((st) => setCollectedIds(st.collectedKnowledgeIds));
  }, []);

  const stageCollectedCount = cards.filter((c) => collectedIds.includes(c.id)).length;

  const markCollected = (id: string) => {
    const added = passportStore.collectKnowledge(id);
    if (added) {
      audioEngine.playChime();
    }
  };

  return (
    <div className="glass-panel rounded-3xl border border-purple-400/45 overflow-hidden">
      <button
        type="button"
        onClick={() => {
          audioEngine.playClick();
          setExpanded((v) => !v);
        }}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-purple-500/10 transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-500/25 border border-purple-400/50 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-purple-200" />
          </div>
          <div>
            <div className="text-base sm:text-lg font-extrabold text-white flex flex-wrap items-center gap-2">
              <span>🐶 来奇的硬核小百科（本关 {cards.length} 条深度揭秘）</span>
              <span className="text-sm px-2.5 py-0.5 rounded-full bg-purple-500/25 border border-purple-400/45 text-purple-100 font-bold">
                已收录 {stageCollectedCount}/{cards.length}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-0.5">
              展开即可收听真实航天冷知识，并自动收集到《小舰长星际护照》！
            </p>
          </div>
        </div>

        <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-600/70 flex items-center justify-center text-purple-200 shrink-0">
          {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-1 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800/80">
          {cards.map((card) => {
            const collected = collectedIds.includes(card.id);
            return (
              <div
                key={card.id}
                onClick={() => markCollected(card.id)}
                className={`rounded-2xl p-4 sm:p-5 border transition-all space-y-3 ${
                  collected
                    ? 'bg-emerald-950/30 border-emerald-400/50'
                    : 'bg-slate-900/80 border-slate-700/70 hover:border-purple-400/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl leading-none">{card.icon}</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-purple-300">{card.subject}</span>
                        {collected && (
                          <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-300">
                            <CheckCircle2 className="w-4 h-4" />
                            已入护照
                          </span>
                        )}
                      </div>
                      <h4 className="text-lg font-extrabold text-white mt-0.5">{card.title}</h4>
                    </div>
                  </div>
                </div>

                <p className="text-base font-bold text-sky-200 leading-relaxed">{card.summary}</p>
                <p className="text-base text-slate-200 leading-relaxed">{card.deepFact}</p>

                <div className="pt-1 flex items-center justify-between gap-2">
                  <SpeakButton
                    audioId={card.voiceId}
                    audioFile={card.voiceFile}
                    fallbackText={`${card.title}。${card.summary}${card.deepFact}`}
                    speaker={card.speaker}
                    label={card.speaker === 'laiki' ? '🐶 听来奇讲百科' : '🎙️ 听指挥官讲百科'}
                    size="sm"
                    onPlayed={() => markCollected(card.id)}
                  />
                  {!collected && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markCollected(card.id);
                      }}
                      className="text-sm font-bold text-emerald-300 hover:text-emerald-200 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 cursor-pointer"
                    >
                      + 收入护照
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
