import React, { useEffect, useRef, useState } from 'react';
import { Rocket, Award, RotateCcw, Volume2, CheckCircle2, Play, Pause, Film } from 'lucide-react';
import { EP1_CUTSCENES, EP1_DEBRIEF_CARDS, ExpeditionStageId } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { Stage1CargoMath } from './Stage1CargoMath';
import { Stage2ChemVacuum } from './Stage2ChemVacuum';
import { Stage3LunarLander } from './Stage3LunarLander';
import { Stage4IceElectrolysis } from './Stage4IceElectrolysis';
import { CutsceneTheater } from './CutsceneTheater';

interface Episode1MoonExpeditionProps {
  onCelebrationBurst: () => void;
  onEpisodeCompleted: () => void;
}

const STEP_PILLS: { id: ExpeditionStageId; label: string }[] = [
  { id: 'briefing', label: '启航' },
  { id: 'stage1_cargo', label: '1.货舱数学' },
  { id: 'stage2_chem_vacuum', label: '2.化理整备' },
  { id: 'cg1_launch', label: '🎬升空' },
  { id: 'stage3_lander', label: '3.1/6g着陆' },
  { id: 'cg2_moonwalk', label: '🎬登月' },
  { id: 'stage4_electrolysis', label: '4.水冰制氧' },
  { id: 'cg3_victory', label: '🎬凯旋' },
  { id: 'debrief', label: '🏅简报' },
];

export const Episode1MoonExpedition: React.FC<Episode1MoonExpeditionProps> = ({
  onCelebrationBurst,
  onEpisodeCompleted,
}) => {
  const [stage, setStage] = useState<ExpeditionStageId>('briefing');
  const [prologuePlaying, setProloguePlaying] = useState(false);
  const [prologueWatched, setPrologueWatched] = useState(false);
  const prologueVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      speechEngine.stop();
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
      video
        .play()
        .then(() => setProloguePlaying(true))
        .catch(() => setProloguePlaying(false));
    } else {
      video.pause();
      setProloguePlaying(false);
    }
  };

  const handleReplayPrologue = () => {
    const video = prologueVideoRef.current;
    if (!video) return;
    speechEngine.stop();
    audioEngine.playClick();
    video.currentTime = 0;
    video
      .play()
      .then(() => setProloguePlaying(true))
      .catch(() => setProloguePlaying(false));
  };

  const goStage = (next: ExpeditionStageId, celebrate = false) => {
    speechEngine.stop();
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
        paddingTop: 'calc(max(12px, env(safe-area-inset-top, 0px)) + 68px)',
        paddingBottom: 'calc(max(16px, env(safe-area-inset-bottom, 0px)) + 20px)',
        paddingLeft: 'max(14px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(14px, env(safe-area-inset-right, 0px))',
      }}
    >
      {/* 顶部任务进度导航条（方便家长和呦呦随时看到进度或跳关重玩） */}
      <div className="w-full max-w-6xl mx-auto mb-4">
        <div className="glass-panel rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto hud-scroll-x no-scrollbar">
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
                className={`px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-sky-500/35 border-sky-300 text-white shadow-sm'
                    : passed
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                      : 'bg-slate-900/50 border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              speechEngine.speak(
                'youyou_scan_bar',
                '莱奇，快帮我扫描一下，哪里出问题了？',
                'ep1/youyou_scan.mp3',
                true,
              )
            }
            className="ml-auto px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer border bg-purple-500/20 hover:bg-purple-500/35 border-purple-400/45 text-purple-200 shrink-0"
            title="呼喊太空小狗来奇扫描飞船状态"
          >
            🔍 喊来奇扫描
          </button>
        </div>
      </div>

      {/* ========= 启航封面（IMAX 电影序幕剧场） ========= */}
      {stage === 'briefing' && (
        <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl overflow-hidden border border-sky-400/45 shadow-2xl">
          <div className="relative aspect-[16/9] max-h-[66vh] w-full bg-slate-950 overflow-hidden group">
            <video
              ref={prologueVideoRef}
              src="./assets/videos/ep1_cg0_prologue.mp4"
              poster="./assets/expedition/duo_bridge.jpg"
              playsInline
              preload="metadata"
              onClick={handleTogglePrologue}
              onPlay={() => setProloguePlaying(true)}
              onPause={() => setProloguePlaying(false)}
              onEnded={() => {
                setProloguePlaying(false);
                setPrologueWatched(true);
              }}
              className="w-full h-full object-cover cursor-pointer"
            />

            {/* 播放中隐藏大标题遮罩，露出干净 16:9 IMAX 画面与底部电影字幕 */}
            {!prologuePlaying && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-[#040916] via-[#040916]/35 to-black/25 pointer-events-none" />

                {/* 中央醒目播放按钮 */}
                <button
                  type="button"
                  onClick={handleTogglePrologue}
                  className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-3.5 rounded-full bg-sky-500/85 hover:bg-sky-400 border-2 border-white/80 text-white font-extrabold text-sm sm:text-base flex items-center gap-2.5 shadow-2xl shadow-sky-500/50 cursor-pointer active:scale-95 transition-transform"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{prologueWatched ? '重播第 1 集开场大片（23 秒）' : '▶ 播放第 1 集开场大片（故事背景）'}</span>
                </button>

                <div className="absolute bottom-4 left-5 right-5 sm:bottom-6 sm:left-7 sm:right-7 pointer-events-none">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold mb-2">
                    <Film className="w-3.5 h-3.5" />
                    <span>星际远征系列 · 第 1 集 IMAX 互动电影大作</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow">
                    呦呦与来奇的登月首航
                  </h2>
                  <p className="text-xs sm:text-sm text-sky-200 mt-1.5 max-w-3xl">
                    为了探索深空、寻找适合人类居住的新世界，小舰长呦呦携手 AI 太空小狗「来奇」奔赴月球南极前哨站！亲手完成数学载重配平、液氢液氧化学燃料调配、1/6g 月球反推软着陆与水冰电解制氧！
                  </p>
                </div>
              </>
            )}

            {/* 播放中右上角轻量控制条 */}
            {prologuePlaying && (
              <div className="absolute top-3 right-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-black/65 border border-sky-400/40 text-sky-200 text-[11px] font-bold">
                  🎬 序幕播放中 · 探索宜居新世界
                </span>
                <button
                  type="button"
                  onClick={handleTogglePrologue}
                  className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/85 border border-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>暂停</span>
                </button>
              </div>
            )}
          </div>

          <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  speechEngine.speak(
                    'youyou_intro_btn',
                    '大家好，我是小小宇航员悠悠，这是我的好伙伴莱奇。',
                    'ep1/youyou_intro.mp3',
                    false,
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/55 text-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
                <span>🧑‍🚀 呦呦自我介绍</span>
              </button>
              <button
                type="button"
                onClick={handleReplayPrologue}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Film className="w-4 h-4" />
                <span>{prologuePlaying ? '重新播放序幕大片' : '🎬 观看启航序幕大片'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speechEngine.speak(
                    'ep1_intro_cmd',
                    '星际探索号，地面总控中心呼叫呦呦舰长！',
                    'ep1/ep1_intro_cmd.mp3',
                    true,
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
                <span>🎙️ 收听总控指挥官简报</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speechEngine.speak(
                    'ep1_intro_laiki',
                    '汪呜！呦呦舰长，来奇随时待命！',
                    'ep1/ep1_intro_laiki.mp3',
                    false,
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-purple-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
                <span>🐶 听小狗来奇打招呼</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playWarp();
                goStage('stage1_cargo');
              }}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-orange-500/30 cursor-pointer active:scale-95 shrink-0"
            >
              <Rocket className="w-5 h-5" />
              <span>登舰出发 · 进入第 1 关！</span>
            </button>
          </div>
        </div>
      )}

      {/* ========= 四大动手关卡与三段电影 CG ========= */}
      {stage === 'stage1_cargo' && (
        <Stage1CargoMath onComplete={() => goStage('stage2_chem_vacuum', true)} />
      )}

      {stage === 'stage2_chem_vacuum' && (
        <Stage2ChemVacuum onComplete={() => goStage('cg1_launch', true)} />
      )}

      {stage === 'cg1_launch' && (
        <CutsceneTheater
          config={EP1_CUTSCENES.cg1}
          onContinue={() => goStage('stage3_lander')}
        />
      )}

      {stage === 'stage3_lander' && (
        <Stage3LunarLander onComplete={() => goStage('cg2_moonwalk', true)} />
      )}

      {stage === 'cg2_moonwalk' && (
        <CutsceneTheater
          config={EP1_CUTSCENES.cg2}
          onContinue={() => goStage('stage4_electrolysis')}
        />
      )}

      {stage === 'stage4_electrolysis' && (
        <Stage4IceElectrolysis onComplete={() => goStage('cg3_victory', true)} />
      )}

      {stage === 'cg3_victory' && (
        <CutsceneTheater
          config={EP1_CUTSCENES.cg3}
          onContinue={() => goStage('debrief', true)}
        />
      )}

      {/* ========= 通关结案科考简报 ========= */}
      {stage === 'debrief' && (
        <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 border border-amber-400/55 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-slate-700/60 pb-5">
            <div className="flex -space-x-3 shrink-0">
              <img
                src="./assets/expedition/youyou_hero.jpg"
                alt="呦呦"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-lg"
              />
              <img
                src="./assets/expedition/laiki_hero.jpg"
                alt="来奇"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-sky-400 shadow-lg"
              />
            </div>
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold mb-1">
                <Award className="w-3.5 h-3.5" />
                已解锁限定成就：🌙 月球南极先锋勋章
              </div>
              <h2 className="text-2xl font-extrabold text-white">
                🎉 恭喜呦呦舰长与来奇！登月首航圆满成功！
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                今天你在冒险中亲手解锁了 4 项真实的航天数理化超能力：
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {EP1_DEBRIEF_CARDS.map((card) => (
              <div key={card.subject} className={`rounded-2xl p-4 border ${card.color}`}>
                <div className="text-xs font-extrabold mb-1">{card.subject}</div>
                <div className="text-sm font-bold text-white mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{card.title}</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{card.summary}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs text-slate-400">
              下集预告：🔴 第 2 集《火星远征：奥林帕斯前哨》（稀薄大气三段减速 + 二氧化碳造甲烷燃料）敬请期待！
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  speechEngine.speak(
                    'youyou_win_btn',
                    '耶！任务圆满成功，我们太棒了！',
                    'ep1/youyou_win.mp3',
                    false,
                  )
                }
                className="px-4 py-3 rounded-2xl bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/60 text-amber-200 text-sm font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
                <span>🧑‍🚀 听呦呦凯旋欢呼</span>
              </button>
              <button
                type="button"
                onClick={() => goStage('briefing')}
                className="px-6 py-3 rounded-2xl bg-sky-500/30 hover:bg-sky-500/45 border border-sky-400/60 text-white text-sm font-bold flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重玩第 1 集登月首航</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
