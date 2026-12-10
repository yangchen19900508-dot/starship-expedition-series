import React, { useEffect, useRef, useState } from 'react';
import { SkipForward, Film, RotateCcw, Play, Pause } from 'lucide-react';
import { CutsceneConfig } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { SpeakButton } from './SpeakButton';

interface CutsceneTheaterProps {
  config: CutsceneConfig;
  onContinue: () => void;
}

/**
 * 2.2 音画合一单 <video> IMAX 剧场（与首页序幕大片采用完全一致的 iPad Safari 黄金架构）
 * - MP4 内置指挥官/来奇原声 AAC 配音，彻底避免 HTMLAudioElement 与 <video> 抢占 iOS AVPlayer 会话
 * - 绝不在 setTimeout 里强行调用 video.load()，避免打断 Safari 206 Range 握手
 * - 同时提供中央醒目大按钮与原生 controls（进度条/全屏/重播），在任意 iPad 与省电模式下 100% 可点即播
 */
export const CutsceneTheater: React.FC<CutsceneTheaterProps> = ({ config, onContinue }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasVideo, setHasVideo] = useState(true);
  const [imgFallback, setImgFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasWatched, setHasWatched] = useState(false);

  const displayImage = imgFallback ? './assets/expedition/duo_bridge.jpg' : config.fallbackImage;

  useEffect(() => {
    setHasVideo(true);
    setIsPlaying(false);
    setHasWatched(false);
    // 进入电影剧场先停掉其他独立语音，避免抢占 iOS 音频通道
    speechEngine.stop();

    return () => {
      speechEngine.stop();
      audioEngine.setVoiceDucking(false);
    };
  }, [config.id, config.videoFile]);

  const handlePlayFromButton = () => {
    const video = videoRef.current;
    if (!video) return;
    speechEngine.stop();
    audioEngine.playClick();
    if (video.ended) {
      video.currentTime = 0;
    }
    video.muted = audioEngine.getMuted();
    audioEngine.setVoiceDucking(true);
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        // 极端情况下回退静音播放，确保画面绝不卡死
        video.muted = true;
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            setIsPlaying(false);
            audioEngine.setVoiceDucking(false);
          });
      });
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      handlePlayFromButton();
    } else {
      video.pause();
      setIsPlaying(false);
      audioEngine.setVoiceDucking(false);
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    speechEngine.stop();
    audioEngine.playClick();
    video.currentTime = 0;
    video.muted = audioEngine.getMuted();
    audioEngine.setVoiceDucking(true);
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        setIsPlaying(false);
        audioEngine.setVoiceDucking(false);
      });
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

        {/* 16:9 宽银幕放映区（音画合一，原生 controls 支持进度条与全屏） */}
        <div className="relative aspect-video bg-black overflow-hidden">
          {hasVideo ? (
            <video
              ref={videoRef}
              key={config.videoFile}
              src={config.videoFile}
              poster={displayImage}
              playsInline
              controls
              preload="metadata"
              onPlay={() => {
                speechEngine.stop();
                setIsPlaying(true);
                audioEngine.setVoiceDucking(true);
              }}
              onPause={() => {
                setIsPlaying(false);
                audioEngine.setVoiceDucking(false);
              }}
              onEnded={() => {
                setIsPlaying(false);
                setHasWatched(true);
                audioEngine.setVoiceDucking(false);
              }}
              onError={() => setHasVideo(false)}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={displayImage}
              alt={config.title}
              onError={() => setImgFallback(true)}
              className="w-full h-full object-cover animate-[kenburns_12s_ease-in-out_infinite_alternate]"
              style={{ transformOrigin: 'center center' }}
            />
          )}

          {/* 未播放时：展示中央超大一键播放按钮（与首页开场大片完全一致，点即秒播） */}
          {hasVideo && !isPlaying && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent flex items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={handlePlayFromButton}
                className="pointer-events-auto px-8 py-4 rounded-full bg-amber-500/95 hover:bg-amber-400 border-2 border-white/90 text-white font-extrabold text-lg sm:text-xl flex items-center gap-3 shadow-2xl shadow-amber-500/50 cursor-pointer active:scale-95 transition-transform"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>{hasWatched ? '重播本段电影大片' : '▶ 点击播放电影大片（带原声配音）'}</span>
              </button>
            </div>
          )}

          {/* 播放中右上角轻巧暂停徽标 */}
          {hasVideo && isPlaying && (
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
              onClick={handleReplay}
              className="px-4 py-2.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/60 text-amber-100 text-base font-bold flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>从头播放大片</span>
            </button>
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
