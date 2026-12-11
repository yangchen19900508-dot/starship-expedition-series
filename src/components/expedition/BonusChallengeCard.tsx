import React, { useEffect, useState } from 'react';
import { Star, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { EP1_BONUS_CHALLENGES } from '../../data/episode1Data';
import { EP2_BONUS_CHALLENGES } from '../../data/episode2Data';
import { passportStore } from '../../utils/passportStore';
import { audioEngine } from '../../utils/audioEngine';
import { speechEngine } from '../../utils/speechEngine';
import { SpeakButton } from './SpeakButton';

interface BonusChallengeCardProps {
  stageNum: 1 | 2 | 3 | 4;
  episode?: 1 | 2;
  onStarEarned?: () => void;
}

/**
 * 每关通关后浮现的选做「⭐ 小科学家高阶数学/思维加分题」（支持第 1 集 + 第 2 集）
 */
export const BonusChallengeCard: React.FC<BonusChallengeCardProps> = ({
  stageNum,
  episode = 1,
  onStarEarned,
}) => {
  const challenge =
    episode === 2 ? EP2_BONUS_CHALLENGES[stageNum] : EP1_BONUS_CHALLENGES[stageNum];
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [alreadyEarned, setAlreadyEarned] = useState<boolean>(() =>
    passportStore.getState().earnedBonusStarIds.includes(challenge.id),
  );

  useEffect(() => {
    setSelectedKey(null);
    setAlreadyEarned(passportStore.getState().earnedBonusStarIds.includes(challenge.id));
    return passportStore.subscribe((st) =>
      setAlreadyEarned(st.earnedBonusStarIds.includes(challenge.id)),
    );
  }, [challenge.id]);

  const isCorrect = selectedKey === challenge.correctKey;

  const handlePick = (key: string) => {
    setSelectedKey(key);
    if (key === challenge.correctKey) {
      audioEngine.playVictoryFanfare();
      const newlyEarned = passportStore.earnBonusStar(challenge.id);
      if (newlyEarned && onStarEarned) {
        onStarEarned();
      }
      speechEngine.speak(
        challenge.answerVoiceId,
        challenge.explanation,
        challenge.answerVoiceFile,
        false,
      );
    } else {
      audioEngine.playImpactExplosion(0.35);
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-6 border-2 border-amber-400/60 bg-gradient-to-br from-amber-950/35 via-slate-950/85 to-slate-950/95 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/25 border border-amber-400/60 flex items-center justify-center shrink-0">
            <Star
              className={`w-6 h-6 text-amber-300 ${alreadyEarned || isCorrect ? 'fill-amber-300' : ''}`}
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-300">
              <Sparkles className="w-4 h-4" />
              <span>{challenge.badge}（选做 · 赢取金色荣誉星）</span>
            </div>
            {alreadyEarned && (
              <div className="text-sm text-emerald-300 font-bold">
                ⭐ 已点亮本关金色荣誉星，已收录至星际护照！
              </div>
            )}
          </div>
        </div>

        <SpeakButton
          audioId={challenge.questionVoiceId}
          audioFile={challenge.questionVoiceFile}
          fallbackText={challenge.question}
          speaker="commander"
          label="🔊 听题目"
          variant="amber"
          size="md"
        />
      </div>

      <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">{challenge.question}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {challenge.options.map((opt) => {
          const picked = selectedKey === opt.key;
          const right = opt.key === challenge.correctKey;
          let style =
            'bg-slate-900/80 border-slate-600/80 text-slate-100 hover:border-amber-400/70 hover:bg-amber-500/15';
          if (picked && right) {
            style = 'bg-emerald-500/30 border-emerald-400 text-white shadow-lg shadow-emerald-500/20';
          } else if (picked && !right) {
            style = 'bg-rose-500/25 border-rose-400 text-rose-100';
          }

          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => handlePick(opt.key)}
              className={`p-4 rounded-2xl border-2 text-left text-base sm:text-lg font-bold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between gap-2 ${style}`}
            >
              <span>{opt.label}</span>
              {picked && right && <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />}
              {picked && !right && <XCircle className="w-6 h-6 text-rose-300 shrink-0" />}
            </button>
          );
        })}
      </div>

      {selectedKey && !isCorrect && (
        <div className="rounded-2xl bg-rose-500/20 border border-rose-400/50 p-4 text-base text-rose-100 font-semibold">
          💡 差一点点哦！再拿小脑袋瓜算一遍，选出正确的答案赢取金色荣誉星！
        </div>
      )}

      {isCorrect && (
        <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/60 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-base sm:text-lg font-extrabold text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>⭐ 挑战成功！获得金色荣誉星！</span>
            </div>
            <SpeakButton
              audioId={challenge.answerVoiceId}
              audioFile={challenge.answerVoiceFile}
              fallbackText={challenge.explanation}
              speaker="laiki"
              label="🐶 听解析"
              variant="emerald"
              size="sm"
            />
          </div>
          <p className="text-base text-slate-100 leading-relaxed">{challenge.explanation}</p>
        </div>
      )}
    </div>
  );
};
