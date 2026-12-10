import React, { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { speechEngine } from '../../utils/speechEngine';

interface SpeakButtonProps {
  audioId: string;
  audioFile: string;
  fallbackText: string;
  label?: string;
  speaker?: 'commander' | 'laiki';
  withCommsChime?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'sky' | 'purple' | 'amber' | 'emerald';
  onPlayed?: () => void;
  className?: string;
}

const VARIANT_STYLES = {
  sky: 'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/55 text-sky-100',
  purple: 'bg-purple-500/20 hover:bg-purple-500/35 border-purple-400/55 text-purple-100',
  amber: 'bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/55 text-amber-100',
  emerald: 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/55 text-emerald-100',
};

const SIZE_STYLES = {
  sm: 'px-3.5 py-2 text-sm rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-base rounded-xl gap-2',
  lg: 'px-5 py-3 text-base sm:text-lg rounded-2xl gap-2.5',
};

/**
 * 护眼大尺寸一键语音朗读按钮（支持动态声波显示，点击朗读、再点即停）
 */
export const SpeakButton: React.FC<SpeakButtonProps> = ({
  audioId,
  audioFile,
  fallbackText,
  label = '语音朗读',
  speaker = 'commander',
  withCommsChime = false,
  size = 'sm',
  variant,
  onPlayed,
  className = '',
}) => {
  const [speakingId, setSpeakingId] = useState<string | null>(speechEngine.getSpeakingId());

  useEffect(() => {
    return speechEngine.subscribe(setSpeakingId);
  }, []);

  const isPlaying = speakingId === audioId;
  const resolvedVariant = variant ?? (speaker === 'laiki' ? 'purple' : 'sky');

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const willPlay = !isPlaying;
    speechEngine.speak(audioId, fallbackText, audioFile, withCommsChime);
    if (willPlay && onPlayed) {
      onPlayed();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center font-bold border transition-all cursor-pointer active:scale-95 shrink-0 ${
        SIZE_STYLES[size]
      } ${
        isPlaying
          ? 'bg-amber-500/35 border-amber-300 text-white shadow-lg shadow-amber-500/25'
          : VARIANT_STYLES[resolvedVariant]
      } ${className}`}
    >
      {isPlaying ? (
        <>
          <span className="flex items-end gap-0.5 h-4 w-4 justify-center" aria-hidden="true">
            <span className="w-1 h-3 bg-amber-300 rounded-full voice-bar" />
            <span
              className="w-1 h-4 bg-white rounded-full voice-bar"
              style={{ animationDelay: '0.18s' }}
            />
            <span
              className="w-1 h-2.5 bg-amber-300 rounded-full voice-bar"
              style={{ animationDelay: '0.35s' }}
            />
          </span>
          <Square className="w-3.5 h-3.5 fill-current" />
          <span>停止朗读</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
