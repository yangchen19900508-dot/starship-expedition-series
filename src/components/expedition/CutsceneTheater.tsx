import React, { useEffect, useRef, useState } from 'react';
import { SkipForward, Film, RotateCcw, Play, Pause, Loader2 } from 'lucide-react';
import { CutsceneConfig } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { SpeakButton } from './SpeakButton';

interface CutsceneTheaterProps {
  config: CutsceneConfig;
  onContinue: () => void;
}

const VIDEO_CACHE_BUST = 'ios31';

/**
 * 2.0 IMAX 电影级过场视频剧场（iPad Safari 专属播放加固版）
 * - 使用 H.264 Main@L3.1 + faststart 流式播放，不经 Service Worker 拦截
 * - 显式同步 DOM muted / playsInline / webkit-playsinline，主动尝试自动播放
 * - 若遇 iPad 省电模式或手势策略拦截自动播放，立刻弹出中央大播放按钮，点击即同步起播画面与旁白
 */
export const CutsceneTheater: React.FC<CutsceneTheaterProps> = ({ config, onContinue }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasVideo, setHasVideo] = useState(true);
  const [imgFallback, setImgFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);

  const videoUrl = `${config.videoFile}?v=${VIDEO_CACHE_BUST}`;
  const displayImage = imgFallback ? './assets/expedition/duo_bridge.jpg' : config.fallbackImage;

  const tryStartPlayback = (fromUserTap = false) => {
    const video = videoRef.current;
    if (!video) return;

    // 显式在 DOM 层强制静音+内联，规避 React JSX 在 iOS Safari 上的 muted 属性不同步缺陷
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    if (fromUserTap && video.ended) {
      video.currentTime = 0;
    }

    const p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setIsPlaying(true);
        setNeedsTapToPlay(false);
        setIsBuffering(false);
      }).catch(() => {
        setIsPlaying(false);
        setIsBuffering(false);
        setNeedsTapToPlay(true);
      });
    }
  };

  useEffect(() => {
    setHasVideo(true);
    setIsPlaying(false);
    setIsBuffering(true);
    setNeedsTapToPlay(false);

    // 播放指挥官 / 小狗来奇电影旁白
    speechEngine.speak(config.id, config.caption, config.narrationAudio, false);

    // 下一帧同步调用 video.load() 与 video.play()
    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      if (video) {
        video.load();
        tryStartPlayback(false);
      }
    }, 60);

    return () => {
      window.clearTimeout(timer);
      speechEngine.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.id, config.videoFile]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    audioEngine.playClick();
    if (video.paused || video.ended) {
      tryStartPlayback(true);
      if (speechEngine.getSpeakingId() !== config.id) {
        speechEngine.speak(config.id, config.caption, config.narrationAudio, false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
      setNeedsTapToPlay(true);
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    audioEngine.playClick();
    speechEngine.speak(config.id, config.caption, config.narrationAudio, false);
    if (video) {
      try {
        video.currentTime = 0;
      } catch {
        // 忽略尚未加载完元数据
      }
      tryStartPlayback(true);
    }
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
            {hasVideo ? config.durationBadge : '电影分镜演出版'}
          </span>
        </div>

        {/* 16:9 宽银幕放映区（点击屏幕任意处均可播/停） */}
        <div
          className="relative aspect-video bg-black overflow-hidden cursor-pointer"
          onClick={hasVideo ? handleTogglePlay : undefined}
        >
          {hasVideo ? (
            <video
              ref={videoRef}
              key={videoUrl}
              poster={displayImage}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              controls={false}
              onLoadStart={() => setIsBuffering(true)}
              onWaiting={() => setIsBuffering(true)}
              onCanPlay={() => {
                setIsBuffering(false);
                if (!isPlaying && !needsTapToPlay) {
                  tryStartPlayback(false);
                }
              }}
              onPlaying={() => {
                setIsPlaying(true);
                setIsBuffering(false);
                setNeedsTapToPlay(false);
              }}
              onPause={() => setIsPlaying(false)}
              onError={() => {
                setHasVideo(false);
                setIsBuffering(false);
              }}
              className="w-full h-full object-cover"
            >
              <source src={videoUrl} type="video/mp4" />
            </video>
          ) : (
            <img
              src={displayImage}
              alt={config.title}
              onError={() => setImgFallback(true)}
              className="w-full h-full object-cover animate-[kenburns_12s_ease-in-out_infinite_alternate]"
              style={{ transformOrigin: 'center center' }}
            />
          )}

          {/* 缓冲中提示 */}
          {hasVideo && isBuffering && !isPlaying && !needsTapToPlay && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none">
              <div className="px-5 py-3 rounded-2xl bg-slate-950/85 border border-sky-400/50 text-sky-100 font-bold text-base flex items-center gap-2.5 shadow-xl">
                <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
                <span>正在加载高清电影画面…</span>
              </div>
            </div>
          )}

          {/* 若 iPad 自动播放被拦截或暂停，立即展示超大醒目播放按钮 */}
          {hasVideo && !isPlaying && needsTapToPlay && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePlay();
                }}
                className="px-8 py-4 rounded-full bg-amber-500/95 hover:bg-amber-400 border-2 border-white/90 text-white font-extrabold text-lg sm:text-xl flex items-center gap-2.5 shadow-2xl shadow-amber-500/50 cursor-pointer active:scale-95 transition-transform"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>▶ 点击播放电影大片</span>
              </button>
            </div>
          )}

          {/* 播放中右上角轻巧暂停徽标 */}
          {hasVideo && isPlaying && (
            <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePlay();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-black/65 hover:bg-black/85 border border-white/25 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>暂停</span>
              </button>
            </div>
          )}

          {/* 电影级底部渐变与大号护眼中文台词字幕 */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-5 sm:p-7 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-sky-300 mb-1.5">
              <span>{config.speaker === '来奇' ? '🐶 AI 小狗来奇' : '🎙️ 地面总控指挥官'}</span>
            </div>
            <p className="text-base sm:text-xl font-bold text-white leading-relaxed drop-shadow">
              {config.caption}
            </p>
          </div>
        </div>

        {/* 底部剧场控制栏 */}
        <div className="px-5 sm:px-6 py-4 bg-slate-950/95 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReplay}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-base font-bold flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重播本段</span>
            </button>
            <SpeakButton
              audioId={config.id}
              audioFile={config.narrationAudio}
              fallbackText={config.caption}
              speaker={config.speaker === '来奇' ? 'laiki' : 'commander'}
              label={config.speaker === '来奇' ? '🐶 重听来奇播报' : '🎙️ 重听指挥官旁白'}
              size="md"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              speechEngine.stop();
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
