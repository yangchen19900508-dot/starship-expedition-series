import React, { useEffect } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { speechEngine } from '../../utils/speechEngine';
import { SpeakButton } from './SpeakButton';

interface PreLessonBriefingProps {
  badge: string;
  title: string;
  speaker: 'commander' | 'laiki';
  audioId: string;
  audioFile: string;
  fallbackText: string;
  bulletPoints: { icon: string; title: string; text: string }[];
  visual?: React.ReactNode;
  onStartAction: () => void;
}

/**
 * 2.0 护眼大字号 · 互动前置知识微课堂面板
 * - 在每关动手前由指挥官或小狗来奇语音讲解 + 5 秒可点击互动迷你科学实验
 * - 严格保持正文 16-18px、标题 22-26px、按钮 18px，iPad 横屏阅读轻松不费眼
 */
export const PreLessonBriefing: React.FC<PreLessonBriefingProps> = ({
  badge,
  title,
  speaker,
  audioId,
  audioFile,
  fallbackText,
  bulletPoints,
  visual,
  onStartAction,
}) => {
  useEffect(() => {
    speechEngine.speak(audioId, fallbackText, audioFile, true);
    return () => {
      speechEngine.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioId]);

  const avatar =
    speaker === 'laiki' ? './assets/expedition/laiki_hero.jpg' : './assets/expedition/youyou_hero.jpg';
  const speakerTitle = speaker === 'laiki' ? '🐶 AI 小狗来奇 · 任务小助教' : '🎙️ 地面总控指挥官 · 前置微课堂';

  return (
    <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl p-5 sm:p-7 border-2 border-sky-400/50 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/70 pb-4">
        <div className="flex items-center gap-3.5">
          <img
            src={avatar}
            alt={speakerTitle}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-sky-400/75 shadow-md shrink-0"
          />
          <div>
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-200 bg-amber-500/20 border border-amber-400/45 px-3 py-0.5 rounded-full mb-1">
              <Sparkles className="w-4 h-4" />
              <span>{badge}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">{title}</h3>
          </div>
        </div>

        <SpeakButton
          audioId={audioId}
          audioFile={audioFile}
          fallbackText={fallbackText}
          speaker={speaker}
          label="🔊 重听语音讲解"
          withCommsChime
          size="md"
        />
      </div>

      {/* 交互式科学原理微实验区 */}
      {visual && (
        <div className="rounded-2xl bg-slate-950/80 border border-sky-400/30 p-4 sm:p-5">
          {visual}
        </div>
      )}

      {/* 核心前置原理要点卡片（大字号护眼排布） */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bulletPoints.map((pt, i) => (
          <div
            key={i}
            className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-4 sm:p-5 flex items-start gap-3.5"
          >
            <span className="text-3xl leading-none shrink-0 mt-0.5">{pt.icon}</span>
            <div className="space-y-1">
              <div className="text-lg font-extrabold text-sky-200">{pt.title}</div>
              <p className="text-base text-slate-200 leading-relaxed">{pt.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 开始动手按钮 */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => {
            speechEngine.stop();
            onStartAction();
          }}
          className="w-full sm:w-auto px-9 py-4 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-extrabold text-lg shadow-xl shadow-sky-500/30 flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98]"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>听懂啦，开始动手挑战！</span>
        </button>
      </div>
    </div>
  );
};
