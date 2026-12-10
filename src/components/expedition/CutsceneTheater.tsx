import React, { useEffect, useState } from 'react';
import { SkipForward, Film, RotateCcw } from 'lucide-react';
import { CutsceneConfig } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { SpeakButton } from './SpeakButton';

interface CutsceneTheaterProps {
  config: CutsceneConfig;
  onContinue: () => void;
}

/**
 * 2.0 IMAX 电影级过场视频剧场（护眼大字幕 + 原生 HTTP 流式播控）
 */
export const CutsceneTheater: React.FC<CutsceneTheaterProps> = ({ config, onContinue }) => {
  const [hasVideo, setHasVideo] = useState(true);
  const [imgFallback, setImgFallback] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    setHasVideo(true);
    speechEngine.speak(config.id, config.caption, config.narrationAudio, false);

    return () => {
      speechEngine.stop();
    };
  }, [config, replayKey]);

  const displayImage = imgFallback ? './assets/expedition/duo_bridge.jpg' : config.fallbackImage;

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

        {/* 16:9 宽银幕放映区 */}
        <div className="relative aspect-video bg-black overflow-hidden">
          {hasVideo ? (
            <video
              key={`${config.videoFile}-${replayKey}`}
              src={config.videoFile}
              poster={displayImage}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              controls={false}
              onError={() => setHasVideo(false)}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              key={replayKey}
              src={displayImage}
              alt={config.title}
              onError={() => setImgFallback(true)}
              className="w-full h-full object-cover animate-[kenburns_12s_ease-in-out_infinite_alternate]"
              style={{ transformOrigin: 'center center' }}
            />
          )}

          {/* 电影级底部渐变与大号护眼中文台词字幕 */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-5 sm:p-7">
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
              onClick={() => setReplayKey((k) => k + 1)}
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
