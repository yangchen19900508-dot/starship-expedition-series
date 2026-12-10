import React, { useEffect, useRef, useState } from 'react';
import {
  Rocket,
  Award,
  RotateCcw,
  CheckCircle2,
  Play,
  Pause,
  Film,
  BookOpen,
} from 'lucide-react';
import { EP1_CUTSCENES, EP1_DEBRIEF_CARDS, ExpeditionStageId } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { Stage1CargoMath } from './Stage1CargoMath';
import { Stage2ChemVacuum } from './Stage2ChemVacuum';
import { Stage3LunarLander } from './Stage3LunarLander';
import { Stage4IceElectrolysis } from './Stage4IceElectrolysis';
import { CutsceneTheater } from './CutsceneTheater';
import { SpeakButton } from './SpeakButton';

interface Episode1MoonExpeditionProps {
  onCelebrationBurst: () => void;
  onEpisodeCompleted: () => void;
  onOpenPassport: () => void;
}

const STEP_PILLS: { id: ExpeditionStageId; label: string }[] = [
  { id: 'briefing', label: '🚀 启航' },
  { id: 'stage1_cargo', label: '1.货舱配平' },
  { id: 'stage2_chem_vacuum', label: '2.液化与真空' },
  { id: 'cg1_launch', label: '🎬 升空大片' },
  { id: 'stage3_lander', label: '3.1/6g避障着陆' },
  { id: 'cg2_moonwalk', label: '🎬 踏足静海' },
  { id: 'stage4_electrolysis', label: '4.雷达与电解' },
  { id: 'cg3_victory', label: '🎬 凯旋终幕' },
  { id: 'debrief', label: '🏅 结案简报' },
];

export const Episode1MoonExpedition: React.FC<Episode1MoonExpeditionProps> = ({
  onCelebrationBurst,
  onEpisodeCompleted,
  onOpenPassport,
}) => {
  const [stage, setStage] = useState<ExpeditionStageId>('briefing');
  const [prologuePlaying, setProloguePlaying] = useState(false);
  const [prologueWatched, setPrologueWatched] = useState(false);
  const prologueVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      speechEngine.stop();
      audioEngine.setVoiceDucking(false);
    };
  }, []);

  const handleTogglePrologue = () => {
    const video = prologueVideoRef.current;
    if (!video) return;
    speechEngine.stop();
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }
      audioEngine.playClick();
      audioEngine.setVoiceDucking(true);
      video
        .play()
        .then(() => setProloguePlaying(true))
        .catch(() => {
          setProloguePlaying(false);
          audioEngine.setVoiceDucking(false);
        });
    } else {
      video.pause();
      setProloguePlaying(false);
      audioEngine.setVoiceDucking(false);
    }
  };

  const handleReplayPrologue = () => {
    const video = prologueVideoRef.current;
    if (!video) return;
    speechEngine.stop();
    audioEngine.playClick();
    audioEngine.setVoiceDucking(true);
    video.currentTime = 0;
    video
      .play()
      .then(() => setProloguePlaying(true))
      .catch(() => {
        setProloguePlaying(false);
        audioEngine.setVoiceDucking(false);
      });
  };

  const goStage = (next: ExpeditionStageId, celebrate = false) => {
    speechEngine.stop();
    audioEngine.setVoiceDucking(false);
    if (prologueVideoRef.current && !prologueVideoRef.current.paused) {
      prologueVideoRef.current.pause();
      setProloguePlaying(false);
    }
    if (celebrate) {
      onCelebrationBurst();
    }
    setStage(next);
    if (next === 'debrief') {
      onEpisodeCompleted();
    }
  };

  const currentStepIdx = STEP_PILLS.findIndex((p) => p.id === stage);

  return (
    <div
      className="fixed inset-0 z-20 overflow-y-auto hud-scroll bg-[#030712] bg-[radial-gradient(ellipse_at_top,_rgba(24,54,116,0.52)_0%,_rgba(5,10,24,0.98)_55%,_#02040a_100%)]"
      style={{
        paddingTop: 'calc(max(12px, env(safe-area-inset-top, 0px)) + 74px)',
        paddingBottom: 'calc(max(18px, env(safe-area-inset-bottom, 0px)) + 24px)',
        paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
      }}
    >
      {/* 顶部大字号任务进度导航条 */}
      <div className="w-full max-w-6xl mx-auto mb-4">
        <div className="glass-panel rounded-2xl p-2 flex items-center gap-2 overflow-x-auto hud-scroll-x no-scrollbar">
          {STEP_PILLS.map((pill, idx) => {
            const active = pill.id === stage;
            const passed = idx < currentStepIdx;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  goStage(pill.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-sky-500/35 border-sky-300 text-white shadow-sm'
                    : passed
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                      : 'bg-slate-900/60 border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========= 启航封面（IMAX 电影序幕剧场） ========= */}
      {stage === 'briefing' && (
        <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl overflow-hidden border-2 border-sky-400/50 shadow-2xl">
          <div className="relative aspect-[16/9] max-h-[64vh] w-full bg-slate-950 overflow-hidden group">
            <video
              ref={prologueVideoRef}
              src="./assets/videos/ep1_cg0_prologue.mp4?v=ios31"
              poster="./assets/expedition/duo_bridge.jpg"
              playsInline
              preload="auto"
              onClick={handleTogglePrologue}
              onPlay={() => {
                setProloguePlaying(true);
                audioEngine.setVoiceDucking(true);
              }}
              onPause={() => {
                setProloguePlaying(false);
                audioEngine.setVoiceDucking(false);
              }}
              onEnded={() => {
                setProloguePlaying(false);
                setPrologueWatched(true);
                audioEngine.setVoiceDucking(false);
              }}
              className="w-full h-full object-cover cursor-pointer"
            />

            {!prologuePlaying && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-[#040916] via-[#040916]/40 to-black/25 pointer-events-none" />

                <button
                  type="button"
                  onClick={handleTogglePrologue}
                  className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 px-7 py-4 rounded-full bg-sky-500/90 hover:bg-sky-400 border-2 border-white/85 text-white font-extrabold text-base sm:text-lg flex items-center gap-2.5 shadow-2xl shadow-sky-500/50 cursor-pointer active:scale-95 transition-transform"
                >
                  <Play className="w-6 h-6 fill-current" />
                  <span>
                    {prologueWatched
                      ? '重播第 1 集开场大片（23 秒）'
                      : '▶ 播放第 1 集开场大片（故事背景）'}
                  </span>
                </button>

                <div className="absolute bottom-4 left-5 right-5 sm:bottom-6 sm:left-7 sm:right-7 pointer-events-none">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/25 border border-amber-400/55 text-amber-200 text-sm font-bold mb-2">
                    <Film className="w-4 h-4" />
                    <span>星际远征系列 · 第 1 集 2.0 旗舰互动电影版</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow">
                    呦呦与来奇的登月首航
                  </h2>
                  <p className="text-base sm:text-lg text-sky-100 mt-1.5 max-w-4xl leading-relaxed">
                    为了探索深空、寻找适合人类居住的新世界，小舰长呦呦携手 AI 太空小狗「来奇」奔赴月球南极！亲手完成货舱质心配平、超低温液氢液氧调配、1/6g 避障软着陆与南极雷达电解制氧！
                  </p>
                </div>
              </>
            )}

            {prologuePlaying && (
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-black/70 border border-sky-400/45 text-sky-200 text-sm font-bold">
                  🎬 序幕播放中 · 探索宜居新世界
                </span>
                <button
                  type="button"
                  onClick={handleTogglePrologue}
                  className="px-4 py-2 rounded-xl bg-black/75 hover:bg-black/90 border border-white/30 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                  <span>暂停</span>
                </button>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleReplayPrologue}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/55 text-amber-100 text-base font-bold flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Film className="w-5 h-5" />
                <span>{prologuePlaying ? '重新播放序幕大片' : '🎬 观看启航序幕'}</span>
              </button>

              <SpeakButton
                audioId="ep1_intro_cmd"
                audioFile="ep1/ep1_intro_cmd.mp3"
                fallbackText="星际探索号，地面总控中心呼叫呦呦舰长！月球南极发现神秘水冰信号，请做好登月出发准备！"
                speaker="commander"
                label="🎙️ 指挥官简报"
                withCommsChime
                size="md"
              />

              <SpeakButton
                audioId="ep1_intro_laiki"
                audioFile="ep1/ep1_intro_laiki.mp3"
                fallbackText="汪呜！呦呦舰长，来奇随时待命！"
                speaker="laiki"
                label="🐶 来奇打招呼"
                size="md"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playWarp();
                goStage('stage1_cargo');
              }}
              className="w-full lg:w-auto px-9 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-extrabold text-lg flex items-center justify-center gap-2.5 shadow-xl shadow-orange-500/35 cursor-pointer active:scale-95 shrink-0"
            >
              <Rocket className="w-6 h-6" />
              <span>登舰出发 · 进入第 1 关！</span>
            </button>
          </div>
        </div>
      )}

      {/* ========= 四大动手关卡与三段加长电影 CG ========= */}
      {stage === 'stage1_cargo' && (
        <Stage1CargoMath
          onComplete={() => goStage('stage2_chem_vacuum', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'stage2_chem_vacuum' && (
        <Stage2ChemVacuum
          onComplete={() => goStage('cg1_launch', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'cg1_launch' && (
        <CutsceneTheater
          config={EP1_CUTSCENES.cg1}
          onContinue={() => goStage('stage3_lander')}
        />
      )}

      {stage === 'stage3_lander' && (
        <Stage3LunarLander
          onComplete={() => goStage('cg2_moonwalk', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'cg2_moonwalk' && (
        <CutsceneTheater
          config={EP1_CUTSCENES.cg2}
          onContinue={() => goStage('stage4_electrolysis')}
        />
      )}

      {stage === 'stage4_electrolysis' && (
        <Stage4IceElectrolysis
          onComplete={() => goStage('cg3_victory', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'cg3_victory' && (
        <CutsceneTheater
          config={EP1_CUTSCENES.cg3}
          onContinue={() => goStage('debrief', true)}
        />
      )}

      {/* ========= 通关结案科考简报（全语音护眼版） ========= */}
      {stage === 'debrief' && (
        <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 border-2 border-amber-400/60 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-slate-700/70 pb-5">
            <div className="flex -space-x-3 shrink-0">
              <img
                src="./assets/expedition/youyou_hero.jpg"
                alt="呦呦"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-lg"
              />
              <img
                src="./assets/expedition/laiki_hero.jpg"
                alt="来奇"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-sky-400 shadow-lg"
              />
            </div>
            <div className="text-center sm:text-left space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/25 border border-amber-400/55 text-amber-200 text-sm font-extrabold">
                <Award className="w-4 h-4" />
                <span>已解锁限定成就：🌙 月球南极先锋勋章</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                🎉 恭喜呦呦舰长与来奇！登月首航圆满成功！
              </h2>
              <p className="text-base text-slate-200">
                今天你在冒险中亲手解锁了 4 项硬核航天数理化超能力，每张简报都可以点击语音收听复习：
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EP1_DEBRIEF_CARDS.map((card) => (
              <div
                key={card.id}
                className={`rounded-2xl p-5 border-2 space-y-3 flex flex-col justify-between ${card.color}`}
              >
                <div className="space-y-1.5">
                  <div className="text-sm font-extrabold">{card.subject}</div>
                  <div className="text-lg font-extrabold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>{card.title}</span>
                  </div>
                  <p className="text-base text-slate-100 leading-relaxed">{card.summary}</p>
                </div>

                <div className="pt-1">
                  <SpeakButton
                    audioId={card.voiceId}
                    audioFile={card.voiceFile}
                    fallbackText={`${card.title}。${card.summary}`}
                    speaker="commander"
                    label="🎙️ 朗读科考简报"
                    size="sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
            <div className="text-base text-slate-200">
              下集预告：🔴 第 2 集《火星远征：奥林帕斯前哨》（稀薄大气三段减速 + 二氧化碳造甲烷燃料）敬请期待！
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onOpenPassport();
                }}
                className="px-6 py-3.5 rounded-2xl bg-amber-500/25 hover:bg-amber-500/40 border-2 border-amber-400/70 text-amber-100 text-base font-extrabold flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <BookOpen className="w-5 h-5" />
                <span>打开星际护照看勋章</span>
              </button>

              <button
                type="button"
                onClick={() => goStage('briefing')}
                className="px-6 py-3.5 rounded-2xl bg-sky-500/30 hover:bg-sky-500/45 border-2 border-sky-400/65 text-white text-base font-extrabold flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-5 h-5" />
                <span>重玩第 1 集登月首航</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
