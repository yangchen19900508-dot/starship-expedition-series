import React, { useCallback, useEffect, useState } from 'react';
import {
  Rocket,
  Volume2,
  VolumeX,
  Sparkles,
  Play,
  Award,
  BookOpen,
  Music,
  RefreshCw,
} from 'lucide-react';
import { audioEngine } from './utils/audioEngine';
import { speechEngine } from './utils/speechEngine';
import { PassportState, passportStore } from './utils/passportStore';
import { Episode1MoonExpedition } from './components/expedition/Episode1MoonExpedition';
import { Episode2MarsExpedition } from './components/expedition/ep2/Episode2MarsExpedition';
import { StarshipPassportModal } from './components/expedition/StarshipPassportModal';
import { FireworksOverlay } from './components/FireworksOverlay';

type SeriesEpisodeId = 'ep1' | 'ep2';

export const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [activeEpisode, setActiveEpisode] = useState<SeriesEpisodeId>('ep2');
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

  const handleStart = (targetEpisode: SeriesEpisodeId) => {
    audioEngine.unlock();
    speechEngine.unlockIOS();
    audioEngine.playWarp();
    setActiveEpisode(targetEpisode);
    setHasStarted(true);
    if (targetEpisode === 'ep2') {
      speechEngine.speak(
        'ep2_intro_cmd',
        '深空总控中心呼叫呦呦舰长！火星发射窗口即将开启，准备启动霍曼转移轨道奔赴红色星球！',
        'ep2/ep2_intro_cmd.mp3',
        false,
      );
    } else {
      speechEngine.speak(
        'ep1_intro_cmd',
        '星际探索号，地面总控中心呼叫呦呦舰长！月球南极发现神秘水冰信号，请做好登月出发准备！',
        'ep1/ep1_intro_cmd.mp3',
        false,
      );
    }
  };

  const handleForceRefresh = useCallback(async () => {
    audioEngine.playClick();
    speechEngine.stop();
    try {
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {
      // 忽略清理异常，继续强制刷新
    }
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  }, []);

  const handleEp1Completed = () => {
    passportStore.completeEpisode1();
    showToast(
      '🌙 第 1 集登月首航圆满通关！',
      '呦呦舰长与小狗来奇解锁「月球南极先锋勋章」，已盖章录入星际护照！',
    );
  };

  const handleEp2Completed = () => {
    passportStore.completeEpisode2();
    showToast(
      '🔴 第 2 集火星远征圆满通关！',
      '呦呦舰长与小狗来奇解锁「红色星球拓荒勋章」，奥林帕斯前哨正式落成！',
    );
  };

  const totalBadgeScore =
    passport.earnedBonusStarIds.length + passport.collectedKnowledgeIds.length;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#030712] select-none">
      {/* 顶部系列导航栏 */}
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
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400/35 to-amber-500/35 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5 text-amber-300" />
            </div>
            <div className="hidden md:block leading-tight">
              <div className="text-base font-extrabold text-white tracking-wide">
                星际远征系列
              </div>
              <div className="text-xs text-amber-300/90 font-mono">
                v3.0 双集旗舰电影版
              </div>
            </div>
          </div>

          {/* 中间双剧集无缝切换栏 */}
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
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                activeEpisode === 'ep2'
                  ? 'bg-gradient-to-r from-rose-500/45 to-orange-500/45 text-white border border-rose-300/85 shadow-inner shadow-rose-400/25'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span>🔴 第2集 · 火星远征</span>
              {passport.ep2Completed ? (
                <Award className="w-4 h-4 text-amber-300 shrink-0" />
              ) : (
                <span className="hidden lg:inline text-xs px-2 py-0.5 rounded-full bg-rose-500 text-white font-extrabold">
                  NEW
                </span>
              )}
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
              title={bgmEnabled ? '太空氛围音乐：已开启' : '太空氛围音乐：已关闭'}
            >
              <Music className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleForceRefresh}
              aria-label="强制刷新最新版"
              className="glass-panel rounded-2xl w-11 h-11 flex items-center justify-center border-emerald-400/45 text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer active:scale-95"
              title="强制刷新最新版（清除旧缓存）"
            >
              <RefreshCw className="w-5 h-5" />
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
              title={isMuted ? '声音已关闭' : '声音已开启'}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </header>
      )}

      {/* 第 1 集：《呦呦与来奇的登月首航》 */}
      {hasStarted && activeEpisode === 'ep1' && (
        <Episode1MoonExpedition
          onCelebrationBurst={() => setFireworksKey((k) => k + 1)}
          onEpisodeCompleted={handleEp1Completed}
          onOpenPassport={() => setPassportOpen(true)}
        />
      )}

      {/* 第 2 集：《火星远征：奥林帕斯前哨》完整版 */}
      {hasStarted && activeEpisode === 'ep2' && (
        <Episode2MarsExpedition
          onCelebrationBurst={() => setFireworksKey((k) => k + 1)}
          onEpisodeCompleted={handleEp2Completed}
          onOpenPassport={() => setPassportOpen(true)}
        />
      )}

      {/* 跨集《小舰长星际护照》双集弹窗 */}
      <StarshipPassportModal isOpen={passportOpen} onClose={() => setPassportOpen(false)} />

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

      {/* 专属双集启航启动遮罩 */}
      {!hasStarted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712] p-4">
          <img
            src="./assets/expedition/ep2_cg0_keyframe.jpg"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = './assets/expedition/duo_bridge.jpg';
            }}
            alt="呦呦与来奇奔赴火星"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#02050d] via-[#030712]/70 to-[#02050d]/70" />

          <div className="relative z-10 max-w-2xl w-full glass-panel rounded-3xl p-7 sm:p-10 border-2 border-rose-400/50 shadow-2xl text-center space-y-6">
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
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/25 border border-rose-400/60 text-rose-100 text-sm font-extrabold">
                <Sparkles className="w-4 h-4" />
                <span>星际远征系列 · 第 2 集《火星远征》全新上线！</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                星际远征系列
              </h1>
              <p className="text-base sm:text-lg text-sky-100">
                选择要出发的星球：探索火星四大奇观地貌 &amp; 亲手建成奥林帕斯前哨基地！
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => handleStart('ep2')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-extrabold text-lg inline-flex items-center justify-center gap-2.5 shadow-2xl shadow-rose-500/40 cursor-pointer active:scale-95 transition-transform"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>🔴 进入第 2 集 · 火星远征</span>
              </button>

              <button
                type="button"
                onClick={() => handleStart('ep1')}
                className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-sky-500/25 hover:bg-sky-500/40 border-2 border-sky-400/70 text-sky-100 font-extrabold text-lg inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
              >
                <span>🌙 重温第 1 集 · 登月首航</span>
              </button>
            </div>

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
