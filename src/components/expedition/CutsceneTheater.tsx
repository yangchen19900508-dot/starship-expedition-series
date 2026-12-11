import React, { useEffect, useRef, useState } from 'react';
import { SkipForward, Film, RotateCcw, Play, Pause, Loader2, ExternalLink, AlertCircle } from 'lucide-react';
import { CutsceneConfig } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { SpeakButton } from './SpeakButton';

interface CutsceneTheaterProps {
  config: CutsceneConfig;
  onContinue: () => void;
}

/**
 * 3.0 音画合一单 <video> IMAX 剧场（iPad Safari 抗断连 + 自动重试 + 零 SW 干扰）
 * - MP4 内置指挥官/来奇原声 AAC 配音，彻底避免 HTMLAudioElement 与 <video> 抢占 iOS AVPlayer 会话
 * - 遇到 GitHub Pages 偶发 TLS 抖动自动切换参数重试，绝不静默卡死
 * - 提供缓冲提示、手动重试与 Safari 原生直链兜底，任何网络状态一目了然
 */
export const CutsceneTheater: React.FC<CutsceneTheaterProps> = ({ config, onContinue }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [imgFallback, setImgFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasWatched, setHasWatched] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const displayImage = imgFallback ? './assets/expedition/duo_bridge.jpg' : config.fallbackImage;
  const videoSrc = retryCount > 0 ? `${config.videoFile}?r=${retryCount}` : config.videoFile;

  useEffect(() => {
    setIsPlaying(false);
    setIsBuffering(false);
    setHasWatched(false);
    setRetryCount(0);
    setErrorMsg(null);
    speechEngine.stop();

    return () => {
      speechEngine.stop();
      audioEngine.setVoiceDucking(false);
    };
  }, [config.id, config.videoFile]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.setAttribute('playsinline', 'true');
    v.setAttribute('webkit-playsinline', 'true');
  }, [videoSrc]);

  const startPlay = (fromStart = false) => {
    const video = videoRef.current;
    if (!video) return;
    speechEngine.stop();
    audioEngine.playClick();
    setErrorMsg(null);

    // 若上一次加载曾报网络错误，先切换新参数重拉流
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      setIsBuffering(true);
      setRetryCount((c) => c + 1);
      window.setTimeout(() => {
        const v2 = videoRef.current;
        if (!v2) return;
        v2.muted = audioEngine.getMuted();
        v2.play().catch(() => {
          setIsBuffering(false);
        });
      }, 120);
      return;
    }

    if (fromStart || video.ended) {
      try {
        video.currentTime = 0;
      } catch {
        // 忽略尚未就绪时的 seek
      }
    }

    setIsBuffering(true);
    video.muted = audioEngine.getMuted();
    audioEngine.setVoiceDucking(true);

    const p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setIsPlaying(true);
        setIsBuffering(false);
      }).catch((err: unknown) => {
        const errName = err instanceof Error ? err.name : '';
        if (errName === 'NotAllowedError') {
          // 自动播放/低电量拦截时回退静音起播，确保画面正常动起来
          video.muted = true;
          video
            .play()
            .then(() => {
              setIsPlaying(true);
              setIsBuffering(false);
            })
            .catch(() => {
              setIsPlaying(false);
              setIsBuffering(false);
              audioEngine.setVoiceDucking(false);
              setErrorMsg('播放器被系统拦截，请直接点击画面左下角原生 ▶ 播放键，或点击下方“重试”。');
            });
        } else {
          setIsPlaying(false);
          setIsBuffering(false);
          audioEngine.setVoiceDucking(false);
          setErrorMsg('视频流缓冲中断（GitHub 网络波动），请点击“重新加载视频”或“原生打开”。');
        }
      });
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      startPlay(false);
    } else {
      video.pause();
      setIsPlaying(false);
      setIsBuffering(false);
      audioEngine.setVoiceDucking(false);
    }
  };

  const handleManualReload = () => {
    setErrorMsg(null);
    setIsBuffering(true);
    setRetryCount((c) => c + 1);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      <div className="glass-panel rounded-3xl overflow-hidden border-2 border-amber-400/55 shadow-2xl">
        {/* 顶部影院标题栏 */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="text-lg sm:text-xl font-extrabold text-white">{config.title}</span>
          </div>
          <span className="text-sm px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/45 font-bold">
            {config.durationBadge}
          </span>
        </div>

        {/* 16:9 宽银幕放映区（音画合一，原生 controls 支持进度条与全屏） */}
        <div className="relative aspect-video bg-black overflow-hidden">
          <video
            ref={videoRef}
            key={videoSrc}
            src={videoSrc}
            poster={displayImage}
            playsInline
            controls
            preload="auto"
            onLoadStart={() => setErrorMsg(null)}
            onCanPlay={() => {
              setIsBuffering(false);
              setErrorMsg(null);
            }}
            onWaiting={() => setIsBuffering(true)}
            onPlaying={() => {
              speechEngine.stop();
              setIsPlaying(true);
              setIsBuffering(false);
              setErrorMsg(null);
              audioEngine.setVoiceDucking(true);
            }}
            onPause={() => {
              setIsPlaying(false);
              setIsBuffering(false);
              audioEngine.setVoiceDucking(false);
            }}
            onEnded={() => {
              setIsPlaying(false);
              setIsBuffering(false);
              setHasWatched(true);
              audioEngine.setVoiceDucking(false);
            }}
            onError={(e) => {
              setIsPlaying(false);
              setIsBuffering(false);
              audioEngine.setVoiceDucking(false);
              const code = e.currentTarget.error?.code;
              if (retryCount < 2) {
                window.setTimeout(() => setRetryCount((c) => c + 1), 800);
              } else {
                setErrorMsg(
                  `视频加载失败（错误码 ${code ?? '网络中断'}），可能是国内连 GitHub 线路波动，请点下方重试或原生播放。`,
                );
              }
            }}
            className="w-full h-full object-cover"
          />

          {/* 缓冲中指示器 */}
          {isBuffering && (
            <div className="absolute top-3.5 left-3.5 px-3.5 py-1.5 rounded-xl bg-black/75 border border-amber-400/50 text-amber-200 text-sm font-bold flex items-center gap-2 pointer-events-none">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>正在缓冲大片…</span>
            </div>
          )}

          {/* 未播放时：中央超大一键播放按钮（保留底部 52px 不遮挡原生 controls） */}
          {!isPlaying && !isBuffering && (
            <div className="absolute inset-x-0 top-0 bottom-14 bg-gradient-to-b from-black/25 via-black/30 to-transparent flex items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={() => startPlay(false)}
                className="pointer-events-auto px-8 py-4 rounded-full bg-amber-500/95 hover:bg-amber-400 border-2 border-white/90 text-white font-extrabold text-lg sm:text-xl flex items-center gap-3 shadow-2xl shadow-amber-500/50 cursor-pointer active:scale-95 transition-transform"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>{hasWatched ? '重播本段电影大片' : '▶ 点击播放电影大片（带原声配音）'}</span>
              </button>
            </div>
          )}

          {/* 播放中右上角轻巧暂停徽标 */}
          {isPlaying && (
            <div className="absolute top-3.5 right-3.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="px-3.5 py-1.5 rounded-xl bg-black/65 hover:bg-black/85 border border-white/25 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>暂停</span>
              </button>
            </div>
          )}
        </div>

        {/* 若遇网络断连：显式诊断与一键重连/原生直开条 */}
        {errorMsg && (
          <div className="px-5 py-3 bg-rose-950/90 border-t border-rose-500/50 flex flex-wrap items-center justify-between gap-2 text-rose-100 text-sm">
            <div className="flex items-center gap-2 font-bold">
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleManualReload}
                className="px-3 py-1.5 rounded-lg bg-rose-500/40 hover:bg-rose-500/60 border border-rose-300/60 text-white font-bold cursor-pointer"
              >
                🔄 重新加载视频
              </button>
              <a
                href={config.videoFile}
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

        {/* 独立大号护眼中文台词栏（放在视频下方，绝不遮挡 iPad 原生进度条与全屏按钮！） */}
        <div className="px-5 sm:px-6 py-4 bg-slate-900/90 border-t border-slate-800 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-sky-300">
            <span>{config.speaker === '来奇' ? '🐶 AI 小狗来奇' : '🎙️ 地面总控指挥官'}</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
            {config.caption}
          </p>
        </div>

        {/* 底部剧场控制栏 */}
        <div className="px-5 sm:px-6 py-4 bg-slate-950/95 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => startPlay(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/60 text-amber-100 text-base font-bold flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>从头播放大片</span>
            </button>
            <a
              href={config.videoFile}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-slate-200 text-sm font-bold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-4 h-4" />
              <span>原生直播</span>
            </a>
            <SpeakButton
              audioId={config.id}
              audioFile={config.narrationAudio}
              fallbackText={config.caption}
              speaker={config.speaker === '来奇' ? 'laiki' : 'commander'}
              label={config.speaker === '来奇' ? '🐶 单听来奇旁白' : '🎙️ 单听指挥官旁白'}
              onPlayed={() => {
                if (videoRef.current && !videoRef.current.paused) {
                  videoRef.current.pause();
                }
              }}
              size="md"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (videoRef.current && !videoRef.current.paused) {
                videoRef.current.pause();
              }
              speechEngine.stop();
              audioEngine.setVoiceDucking(false);
              onContinue();
            }}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shadow-xl shadow-sky-500/30 cursor-pointer active:scale-95"
          >
            <span>继续下一阶段任务</span>
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
