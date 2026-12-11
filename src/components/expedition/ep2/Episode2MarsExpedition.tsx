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
  Loader2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { EP2_CUTSCENES, EP2_DEBRIEF_CARDS, Ep2StageId } from '../../../data/episode2Data';
import { speechEngine } from '../../../utils/speechEngine';
import { audioEngine } from '../../../utils/audioEngine';
import { CutsceneTheater } from '../CutsceneTheater';
import { SpeakButton } from '../SpeakButton';
import { Ep2Stage1HohmannWindow } from './Ep2Stage1HohmannWindow';
import { Ep2Stage2MarsEDL } from './Ep2Stage2MarsEDL';
import { Ep2Stage3MarsGeology } from './Ep2Stage3MarsGeology';
import { Ep2Stage4MarsBaseBuilder } from './Ep2Stage4MarsBaseBuilder';

interface Episode2MarsExpeditionProps {
  onCelebrationBurst: () => void;
  onEpisodeCompleted: () => void;
  onOpenPassport: () => void;
}

const STEP_PILLS: { id: Ep2StageId; label: string }[] = [
  { id: 'briefing', label: '🔴 启航大片' },
  { id: 'stage1_hohmann', label: '1.霍曼窗口' },
  { id: 'stage2_edl', label: '2.恐怖七分钟' },
  { id: 'cg1_edl_movie', label: '🎬 冲破大气' },
  { id: 'stage3_geology', label: '3.火星地貌' },
  { id: 'cg2_landscape_movie', label: '🎬 奇观蓝日落' },
  { id: 'stage4_base', label: '4.基地建设' },
  { id: 'cg3_base_victory', label: '🎬 家园凯旋' },
  { id: 'debrief', label: '🏅 结案简报' },
];

export const Episode2MarsExpedition: React.FC<Episode2MarsExpeditionProps> = ({
  onCelebrationBurst,
  onEpisodeCompleted,
  onOpenPassport,
}) => {
  const [stage, setStage] = useState<Ep2StageId>('briefing');
  const [prologuePlaying, setProloguePlaying] = useState(false);
  const [prologueBuffering, setPrologueBuffering] = useState(false);
  const [prologueWatched, setPrologueWatched] = useState(false);
  const [prologueRetry, setPrologueRetry] = useState(0);
  const [prologueError, setPrologueError] = useState<string | null>(null);
  const prologueVideoRef = useRef<HTMLVideoElement | null>(null);

  const prologueBaseSrc = './assets/videos/ep2_cg0_v3.mp4';
  const prologueSrc = prologueRetry > 0 ? `${prologueBaseSrc}?r=${prologueRetry}` : prologueBaseSrc;

  useEffect(() => {
    return () => {
      speechEngine.stop();
      audioEngine.setVoiceDucking(false);
    };
  }, []);

  useEffect(() => {
    const v = prologueVideoRef.current;
    if (!v) return;
    v.setAttribute('playsinline', 'true');
    v.setAttribute('webkit-playsinline', 'true');
  }, [prologueSrc, stage]);

  const startProloguePlay = (fromStart = false) => {
    const video = prologueVideoRef.current;
    if (!video) return;
    speechEngine.stop();
    audioEngine.playClick();
    setPrologueError(null);

    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      setPrologueBuffering(true);
      setPrologueRetry((c) => c + 1);
      window.setTimeout(() => {
        const v2 = prologueVideoRef.current;
        if (!v2) return;
        v2.muted = audioEngine.getMuted();
        v2.play().catch(() => setPrologueBuffering(false));
      }, 120);
      return;
    }

    if (fromStart || video.ended) {
      try {
        video.currentTime = 0;
      } catch {
        // 忽略未就绪时的 seek
      }
    }

    setPrologueBuffering(true);
    video.muted = audioEngine.getMuted();
    audioEngine.setVoiceDucking(true);
    video
      .play()
      .then(() => {
        setProloguePlaying(true);
        setPrologueBuffering(false);
      })
      .catch((err: unknown) => {
        const errName = err instanceof Error ? err.name : '';
        if (errName === 'NotAllowedError') {
          video.muted = true;
          video
            .play()
            .then(() => {
              setProloguePlaying(true);
              setPrologueBuffering(false);
            })
            .catch(() => {
              setProloguePlaying(false);
              setPrologueBuffering(false);
              audioEngine.setVoiceDucking(false);
              setPrologueError('播放器被系统拦截，请直接点画面左下角 ▶ 按钮或下方“原生直播”。');
            });
        } else {
          setProloguePlaying(false);
          setPrologueBuffering(false);
          audioEngine.setVoiceDucking(false);
          setPrologueError('视频流缓冲中断（GitHub 网络波动），请点“重新加载”或“Safari 原生打开”。');
        }
      });
  };

  const handleTogglePrologue = () => {
    const video = prologueVideoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      startProloguePlay(false);
    } else {
      video.pause();
      setProloguePlaying(false);
      setPrologueBuffering(false);
      audioEngine.setVoiceDucking(false);
    }
  };

  const handleReplayPrologue = () => {
    startProloguePlay(true);
  };

  const goStage = (next: Ep2StageId, celebrate = false) => {
    speechEngine.stop();
    audioEngine.setVoiceDucking(false);
    if (prologueVideoRef.current && !prologueVideoRef.current.paused) {
      prologueVideoRef.current.pause();
      setProloguePlaying(false);
    }
    if (celebrate) onCelebrationBurst();
    setStage(next);
    if (next === 'debrief') onEpisodeCompleted();
  };

  const currentStepIdx = STEP_PILLS.findIndex((p) => p.id === stage);

  return (
    <div
      className="fixed inset-0 z-20 overflow-y-auto hud-scroll bg-[#030712] bg-[radial-gradient(ellipse_at_top,_rgba(154,52,18,0.45)_0%,_rgba(12,10,24,0.98)_55%,_#02040a_100%)]"
      style={{
        paddingTop: 'calc(max(12px, env(safe-area-inset-top, 0px)) + 74px)',
        paddingBottom: 'calc(max(18px, env(safe-area-inset-bottom, 0px)) + 24px)',
        paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
      }}
    >
      {/* 顶部大字号进度导航条 */}
      <div className="w-full max-w-6xl mx-auto mb-4">
        <div className="glass-panel rounded-2xl p-2 flex items-center gap-2 overflow-x-auto hud-scroll-x no-scrollbar border-rose-400/30">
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
                    ? 'bg-rose-500/40 border-rose-300 text-white shadow-sm'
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

      {/* ========= 火星第 2 集启航序幕剧场（29 秒三镜头音画合一） ========= */}
      {stage === 'briefing' && (
        <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl overflow-hidden border-2 border-rose-400/55 shadow-2xl">
          <div className="relative aspect-[16/9] max-h-[64vh] w-full bg-slate-950 overflow-hidden">
            <video
              ref={prologueVideoRef}
              key={prologueSrc}
              src={prologueSrc}
              poster="./assets/expedition/ep2_cg0_keyframe.jpg"
              playsInline
              controls
              preload="auto"
              onLoadStart={() => setPrologueError(null)}
              onCanPlay={() => {
                setPrologueBuffering(false);
                setPrologueError(null);
              }}
              onWaiting={() => setPrologueBuffering(true)}
              onPlaying={() => {
                speechEngine.stop();
                setProloguePlaying(true);
                setPrologueBuffering(false);
                setPrologueError(null);
                audioEngine.setVoiceDucking(true);
              }}
              onPause={() => {
                setProloguePlaying(false);
                setPrologueBuffering(false);
                audioEngine.setVoiceDucking(false);
              }}
              onEnded={() => {
                setProloguePlaying(false);
                setPrologueBuffering(false);
                setPrologueWatched(true);
                audioEngine.setVoiceDucking(false);
              }}
              onError={(e) => {
                setProloguePlaying(false);
                setPrologueBuffering(false);
                audioEngine.setVoiceDucking(false);
                const code = e.currentTarget.error?.code;
                if (prologueRetry < 2) {
                  window.setTimeout(() => setPrologueRetry((c) => c + 1), 800);
                } else {
                  setPrologueError(
                    `开场大片加载失败（错误码 ${code ?? '网络中断'}），请点击下方“重新加载”或“Safari 原生打开”。`,
                  );
                }
              }}
              className="w-full h-full object-cover"
            />

            {prologueBuffering && (
              <div className="absolute top-3.5 left-3.5 px-3.5 py-1.5 rounded-xl bg-black/75 border border-rose-400/50 text-rose-200 text-sm font-bold flex items-center gap-2 pointer-events-none">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>正在缓冲开场大片…</span>
              </div>
            )}

            {!prologuePlaying && !prologueBuffering && (
              <div className="absolute inset-x-0 top-0 bottom-14 bg-gradient-to-b from-black/25 via-[#040916]/35 to-transparent pointer-events-none flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleTogglePrologue}
                  className="pointer-events-auto px-7 py-4 rounded-full bg-rose-500/95 hover:bg-rose-400 border-2 border-white/85 text-white font-extrabold text-base sm:text-lg flex items-center gap-2.5 shadow-2xl shadow-rose-500/50 cursor-pointer active:scale-95 transition-transform"
                >
                  <Play className="w-6 h-6 fill-current" />
                  <span>
                    {prologueWatched
                      ? '重播第 2 集开场大片（29 秒三镜头）'
                      : '▶ 播放第 2 集开场大片（奔赴红色火星）'}
                  </span>
                </button>
              </div>
            )}

            {prologuePlaying && (
              <div className="absolute top-3.5 right-3.5">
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

          {prologueError && (
            <div className="px-5 py-3 bg-rose-950/90 border-t border-rose-500/50 flex flex-wrap items-center justify-between gap-2 text-rose-100 text-sm">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
                <span>{prologueError}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPrologueError(null);
                    setPrologueBuffering(true);
                    setPrologueRetry((c) => c + 1);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/40 hover:bg-rose-500/60 border border-rose-300/60 text-white font-bold cursor-pointer"
                >
                  🔄 重新加载
                </button>
                <a
                  href={prologueBaseSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-sky-500/35 hover:bg-sky-500/55 border border-sky-300/60 text-white font-bold inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Safari 原生打开</span>
                </a>
              </div>
            </div>
          )}

          <div className="px-5 sm:px-6 pt-4 pb-2 border-t border-slate-800 space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/55 text-rose-200 text-sm font-bold">
              <Film className="w-4 h-4" />
              <span>星际远征系列 · 第 2 集 IMAX 互动电影大作</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              🔴 火星远征：奥林帕斯前哨
            </h2>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              告别月球南极灯塔，小舰长呦呦携手 AI 太空小狗「来奇」向 2.25 亿千米外的红色星球全速进发！亲手锁定霍曼转移发射窗口、勇闯火星“恐怖七分钟”、驾驶火星车探秘四大奇观地貌与蓝色日落，并从零建成 3D 打印防辐射穹顶与水培生态火星家园！
            </p>
          </div>

          <div className="p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleReplayPrologue}
                className="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/55 text-rose-100 text-base font-bold flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Film className="w-5 h-5" />
                <span>🎬 重播启航大片</span>
              </button>

              <a
                href={prologueBaseSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-slate-200 text-sm font-bold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>原生直播</span>
              </a>

              <SpeakButton
                audioId="ep2_intro_cmd"
                audioFile="ep2/ep2_intro_cmd.mp3"
                fallbackText="深空总控中心呼叫呦呦舰长！火星发射窗口即将开启，准备启动霍曼转移轨道奔赴红色星球！"
                speaker="commander"
                label="🎙️ 指挥官简报"
                withCommsChime
                size="md"
              />

              <SpeakButton
                audioId="ep2_intro_laiki"
                audioFile="ep2/ep2_intro_laiki.mp3"
                fallbackText="汪呜！听说火星有比珠穆朗玛峰高两倍半的超级大火山，还有蓝色的日落！咱们快出发吧！"
                speaker="laiki"
                label="🐶 来奇打招呼"
                size="md"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playWarp();
                goStage('stage1_hohmann');
              }}
              className="w-full lg:w-auto px-9 py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-extrabold text-lg flex items-center justify-center gap-2.5 shadow-xl shadow-rose-500/35 cursor-pointer active:scale-95 shrink-0"
            >
              <Rocket className="w-6 h-6" />
              <span>点火奔火 · 进入第 1 关！</span>
            </button>
          </div>
        </div>
      )}

      {/* ========= 四大精细火星关卡与三部 17 秒三镜头大片 ========= */}
      {stage === 'stage1_hohmann' && (
        <Ep2Stage1HohmannWindow
          onComplete={() => goStage('stage2_edl', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'stage2_edl' && (
        <Ep2Stage2MarsEDL
          onComplete={() => goStage('cg1_edl_movie', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'cg1_edl_movie' && (
        <CutsceneTheater
          config={EP2_CUTSCENES.cg1}
          onContinue={() => goStage('stage3_geology')}
        />
      )}

      {stage === 'stage3_geology' && (
        <Ep2Stage3MarsGeology
          onComplete={() => goStage('cg2_landscape_movie', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'cg2_landscape_movie' && (
        <CutsceneTheater
          config={EP2_CUTSCENES.cg2}
          onContinue={() => goStage('stage4_base')}
        />
      )}

      {stage === 'stage4_base' && (
        <Ep2Stage4MarsBaseBuilder
          onComplete={() => goStage('cg3_base_victory', true)}
          onStarEarned={onCelebrationBurst}
        />
      )}

      {stage === 'cg3_base_victory' && (
        <CutsceneTheater
          config={EP2_CUTSCENES.cg3}
          onContinue={() => goStage('debrief', true)}
        />
      )}

      {/* ========= 第 2 集通关结案科考简报 ========= */}
      {stage === 'debrief' && (
        <div className="w-full max-w-6xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 border-2 border-rose-400/60 shadow-2xl space-y-6">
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
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/25 border border-rose-400/55 text-rose-200 text-sm font-extrabold">
                <Award className="w-4 h-4" />
                <span>已解锁限定成就：🔴 红色星球拓荒勋章</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                🎉 恭喜呦呦舰长与来奇！奥林帕斯火星前哨圆满落成！
              </h2>
              <p className="text-base text-slate-200">
                你在火星远征中攻克了 4 项更硬核的深空探索与基地建造本领，每张简报均可一键朗读复习：
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EP2_DEBRIEF_CARDS.map((card) => (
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
              下集预告：🧊 第 3 集《木卫二深海冰钻：穿刺百千米冰壳，寻找木星卫星冰下热泉生命》敬请期待！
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
                <span>打开星际护照看双星勋章</span>
              </button>

              <button
                type="button"
                onClick={() => goStage('briefing')}
                className="px-6 py-3.5 rounded-2xl bg-rose-500/30 hover:bg-rose-500/45 border-2 border-rose-400/65 text-white text-base font-extrabold flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-5 h-5" />
                <span>重玩第 2 集火星远征</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
