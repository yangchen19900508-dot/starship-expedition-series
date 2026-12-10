import React, { useCallback, useEffect, useState } from 'react';
import {
  Rocket,
  Volume2,
  VolumeX,
  Sparkles,
  Lock,
  Play,
  Award,
  BookOpen,
  Music,
} from 'lucide-react';
import { audioEngine } from './utils/audioEngine';
import { speechEngine } from './utils/speechEngine';
import { PassportState, passportStore } from './utils/passportStore';
import { Episode1MoonExpedition } from './components/expedition/Episode1MoonExpedition';
import { StarshipPassportModal } from './components/expedition/StarshipPassportModal';
import { SpeakButton } from './components/expedition/SpeakButton';
import { FireworksOverlay } from './components/FireworksOverlay';

type SeriesEpisodeId = 'ep1' | 'ep2';

export const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [activeEpisode, setActiveEpisode] = useState<SeriesEpisodeId>('ep1');
  const [isMuted, setIsMuted] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(audioEngine.getBgmEnabled());
  const [passportOpen, setPassportOpen] = useState(false);
  const [fireworksKey, setFireworksKey] = useState(0);
  const [passport, setPassport] = useState<PassportState>(passportStore.getState());
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    const unsubMute = audioEngine.subscribeMute((muted) => setIsMuted(muted));
    const unsubBgm = audioEngine.subscribeBgm((enabled) => setBgmEnabled(enabled));
    const unsubPassport = passportStore.subscribe(setPassport);
    return () => {
      unsubMute();
      unsubBgm();
      unsubPassport();
    };
  }, []);

  useEffect(() => {
    const preventGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });
    return () => {
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
    };
  }, []);

  const showToast = useCallback((title: string, message: string) => {
    setToast({ title, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.title === title ? null : prev));
    }, 4500);
  }, []);

  const handleStart = () => {
    audioEngine.unlock();
    speechEngine.unlockIOS();
    audioEngine.playWarp();
    setHasStarted(true);
    speechEngine.speak(
      'ep1_intro_cmd',
      '星际探索号，地面总控中心呼叫呦呦舰长！月球南极发现神秘水冰信号，请做好登月出发准备！',
      'ep1/ep1_intro_cmd.mp3',
      false,
    );
  };

  const handleEp1Completed = () => {
    passportStore.completeEpisode1();
    showToast(
      '🌙 第 1 集登月首航圆满通关！',
      '呦呦舰长与小狗来奇解锁「月球南极先锋勋章」，已盖章录入星际护照！',
    );
  };

  const totalBadgeScore =
    passport.earnedBonusStarIds.length + passport.collectedKnowledgeIds.length;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#030712] select-none">
      {/* 顶部系列导航栏（护眼大字号 + 星际护照 + 太空氛围音开关 + 全局静音） */}
      {hasStarted && (
        <header
          className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 px-3 pb-2 bg-gradient-to-b from-[#030712] via-[#030712]/95 to-transparent"
          style={{
            paddingTop: 'calc(max(12px, env(safe-area-inset-top, 0px)) + 4px)',
            paddingLeft: 'max(14px, env(safe-area-inset-left, 0px))',
            paddingRight: 'max(14px, env(safe-area-inset-right, 0px))',
          }}
        >
          {/* 左侧系列品牌 */}
          <div className="glass-panel rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/35 to-orange-500/35 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5 text-amber-300" />
            </div>
            <div className="hidden md:block leading-tight">
              <div className="text-base font-extrabold text-white tracking-wide">
                星际远征系列
              </div>
              <div className="text-xs text-amber-300/90 font-mono">
                v2.2 旗舰互动电影版
              </div>
            </div>
          </div>

          {/* 中间剧集选择栏 */}
          <nav className="glass-panel rounded-2xl p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                speechEngine.stop();
                setActiveEpisode('ep1');
              }}
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                activeEpisode === 'ep1'
                  ? 'bg-gradient-to-r from-amber-500/40 to-orange-500/40 text-white border border-amber-300/80 shadow-inner shadow-amber-400/25'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span>🌙 第1集 · 登月首航</span>
              {passport.ep1Completed && <Award className="w-4 h-4 text-amber-300 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                speechEngine.stop();
                setActiveEpisode('ep2');
              }}
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-sm sm:text-base font-bold transition-all cursor-pointer ${
                activeEpisode === 'ep2'
                  ? 'bg-gradient-to-r from-rose-500/35 to-orange-500/35 text-white border border-rose-300/70'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span>🔴 第2集 · 火星远征</span>
              <span className="hidden lg:inline text-xs px-2 py-0.5 rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/40">
                预告
              </span>
            </button>
          </nav>

          {/* 右侧：星际护照 + 太空氛围音 + 全局静音 */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setPassportOpen(true);
              }}
              className="glass-panel rounded-2xl px-3.5 h-11 flex items-center gap-2 border-amber-400/50 text-amber-200 hover:bg-amber-500/20 font-extrabold text-sm sm:text-base transition-all cursor-pointer active:scale-95"
              title="打开小舰长星际护照"
            >
              <BookOpen className="w-5 h-5 shrink-0" />
              <span className="hidden sm:inline">星际护照</span>
              {totalBadgeScore > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold">
                  {totalBadgeScore}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => audioEngine.toggleBgm()}
              aria-label={bgmEnabled ? '关闭太空氛围音乐' : '开启太空氛围音乐'}
              className={`glass-panel rounded-2xl w-11 h-11 flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                bgmEnabled && !isMuted
                  ? 'border-purple-400/55 text-purple-200 bg-purple-500/20'
                  : 'border-slate-600 text-slate-400 bg-slate-900/70'
              }`}
              title={bgmEnabled ? '太空氛围音乐：已开启（点击关闭）' : '太空氛围音乐：已关闭（点击开启）'}
            >
              <Music className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => audioEngine.toggleMute()}
              aria-label={isMuted ? '开启声音' : '全局静音'}
              className={`glass-panel rounded-2xl w-11 h-11 flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                isMuted
                  ? 'border-rose-400/50 text-rose-300 bg-rose-950/50'
                  : 'border-sky-400/45 text-sky-300 hover:bg-sky-500/20'
              }`}
              title={isMuted ? '声音已关闭（点击开启）' : '声音已开启（点击静音）'}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </header>
      )}

      {/* 第 1 集 2.0 旗舰版：《呦呦与来奇的登月首航》 */}
      {hasStarted && activeEpisode === 'ep1' && (
        <Episode1MoonExpedition
          onCelebrationBurst={() => setFireworksKey((k) => k + 1)}
          onEpisodeCompleted={handleEp1Completed}
          onOpenPassport={() => setPassportOpen(true)}
        />
      )}

      {/* 第 2 集预告页（护眼大字号 + 指挥官预告语音） */}
      {hasStarted && activeEpisode === 'ep2' && (
        <div
          className="fixed inset-0 z-20 overflow-y-auto hud-scroll bg-[#030712] bg-[radial-gradient(ellipse_at_top,_rgba(153,27,27,0.38)_0%,_rgba(5,10,24,0.98)_58%,_#02040a_100%)] flex items-center justify-center"
          style={{
            paddingTop: 'calc(max(12px, env(safe-area-inset-top, 0px)) + 80px)',
            paddingBottom: '28px',
            paddingLeft: '16px',
            paddingRight: '16px',
          }}
        >
          <div className="w-full max-w-4xl glass-panel rounded-3xl p-6 sm:p-9 border-2 border-rose-400/45 shadow-2xl space-y-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/20 border border-rose-400/45 text-rose-200 text-sm font-bold">
              <Lock className="w-4 h-4" />
              <span>星际远征系列 · 第 2 集筹备中</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              🔴 第 2 集：火星远征 · 奥林帕斯前哨
            </h2>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-3xl mx-auto">
              在月球南极建成前哨灯塔后，小舰长呦呦与 AI 小狗来奇将驾驶新一代重型星舰奔赴红色星球火星！
              下一集将解锁四大全新硬核数理化挑战：霍曼转移轨道窗口数学计算、火星稀薄大气“恐怖七分钟”三段减速着陆、萨巴蒂尔反应把二氧化碳变甲烷燃料，以及火星蓝色日落光学探秘！
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-base pt-1">
              <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-4 text-amber-200 font-extrabold">
                🛰️ 轨道窗口数学
              </div>
              <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-4 text-rose-200 font-extrabold">
                🪂 稀薄大气减速
              </div>
              <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-4 text-emerald-200 font-extrabold">
                🧪 CO₂ 制造甲烷
              </div>
              <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-4 text-sky-200 font-extrabold">
                🌅 蓝色日落光学
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <SpeakButton
                audioId="ep2_teaser_cmd"
                audioFile="ep1/ep2_teaser_cmd.mp3"
                fallbackText="地面总控中心预告：在月球南极建成前哨灯塔后，呦呦舰长与来奇将驾船奔赴红色火星！挑战霍曼转移轨道计算、火星恐怖七分钟三段减速着陆、二氧化碳合成甲烷燃料，以及神秘的火星蓝色日落！"
                speaker="commander"
                label="🎙️ 收听火星远征任务预告"
                withCommsChime
                size="lg"
              />
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  speechEngine.stop();
                  setActiveEpisode('ep1');
                }}
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-extrabold text-base sm:text-lg inline-flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Sparkles className="w-5 h-5" />
                <span>返回第 1 集 · 登月首航</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 跨集《小舰长星际护照》弹窗 */}
      <StarshipPassportModal
        isOpen={passportOpen}
        onClose={() => setPassportOpen(false)}
      />

      {/* 顶部事件提示 Toast */}
      {hasStarted && toast && (
        <div className="fixed top-[calc(var(--hud-top)+56px)] left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-lg pointer-events-none">
          <div className="glass-panel rounded-2xl px-5 py-3.5 border-2 border-amber-400/70 bg-slate-950/95 text-amber-100 shadow-2xl">
            <div className="text-base font-extrabold mb-0.5">{toast.title}</div>
            <div className="text-sm opacity-95">{toast.message}</div>
          </div>
        </div>
      )}

      {/* 星空庆典烟花 */}
      <FireworksOverlay burstKey={fireworksKey} />

      {/* 专属全屏启动遮罩 */}
      {!hasStarted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712] p-4">
          <img
            src="./assets/expedition/duo_bridge.jpg"
            alt="呦呦与来奇舰桥"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#02050d] via-[#030712]/70 to-[#02050d]/70" />

          <div className="relative z-10 max-w-2xl w-full glass-panel rounded-3xl p-7 sm:p-10 border-2 border-sky-400/50 shadow-2xl text-center space-y-6">
            <div className="flex justify-center -space-x-3">
              <img
                src="./assets/expedition/youyou_hero.jpg"
                alt="小小宇航员呦呦"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-amber-400 shadow-xl"
              />
              <img
                src="./assets/expedition/laiki_hero.jpg"
                alt="太空小狗来奇"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-sky-400 shadow-xl"
              />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/55 text-amber-200 text-sm font-extrabold">
                <Sparkles className="w-4 h-4" />
                <span>独立航天数理化互动电影系列 · 2.0 旗舰样板版</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                星际远征系列
              </h1>
              <p className="text-base sm:text-lg text-sky-100">
                第 1 集《呦呦与来奇的登月首航》护眼大字号 · 全语音 · 深度 STEM 版已就绪
              </p>
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-extrabold text-lg sm:text-xl inline-flex items-center justify-center gap-2.5 shadow-2xl shadow-orange-500/40 cursor-pointer active:scale-95 transition-transform"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>🚀 登舰启航 · 开启声音与氛围乐</span>
            </button>

            <p className="text-sm text-slate-300">
              建议在 iPad Safari 点击“分享 → 添加到主屏幕”获得全屏独立 App 体验
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
