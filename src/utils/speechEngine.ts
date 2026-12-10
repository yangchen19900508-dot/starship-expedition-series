import { audioEngine } from './audioEngine';

/**
 * 太空科普播报员语音引擎（2.0 全语音版 · iPad Safari 同步点击播放 + 氛围音自动闪避）
 */

type SpeakingListener = (speakingId: string | null) => void;

const AUDIO_CACHE_VERSION = 'ep1_v2_2026';

class CosmicSpeechEngine {
  private sharedAudio: HTMLAudioElement | null = null;
  private speakingId: string | null = null;
  private playToken = 0;
  private listeners = new Set<SpeakingListener>();
  private missingAudioCache = new Set<string>();

  constructor() {
    audioEngine.subscribeMute((muted) => {
      if (muted) {
        this.stop();
      }
    });
  }

  private getOrCreateAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.sharedAudio) {
      const el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', 'true');
      this.sharedAudio = el;
    }
    return this.sharedAudio;
  }

  public unlockIOS(): void {
    const el = this.getOrCreateAudio();
    if (el) {
      el.src =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      el.volume = 0.01;
      el.play()
        .then(() => {
          el.pause();
          el.currentTime = 0;
          el.volume = 1;
        })
        .catch(() => {
          el.volume = 1;
        });
    }
  }

  public getSpeakingId(): string | null {
    return this.speakingId;
  }

  public subscribe(listener: SpeakingListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(id: string | null): void {
    this.speakingId = id;
    audioEngine.setVoiceDucking(id !== null);
    this.listeners.forEach((fn) => fn(id));
  }

  public stop(): void {
    this.playToken++;
    if (this.sharedAudio) {
      this.sharedAudio.onended = null;
      this.sharedAudio.onerror = null;
      this.sharedAudio.pause();
      try {
        this.sharedAudio.currentTime = 0;
      } catch {
        // 忽略未加载状态
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // 忽略
      }
    }
    this.notify(null);
  }

  public speak(
    id: string,
    text: string,
    externalAudioFile?: string,
    withCommsChime = true,
  ): void {
    if (audioEngine.getMuted()) {
      return;
    }

    // 再次点击同一条播报按钮则停止
    if (this.speakingId === id) {
      this.stop();
      return;
    }

    this.stop();
    const myToken = ++this.playToken;
    this.notify(id);

    if (withCommsChime) {
      audioEngine.playCommsBeep();
    }

    if (externalAudioFile && !this.missingAudioCache.has(externalAudioFile)) {
      const audio = this.getOrCreateAudio();
      if (audio) {
        const audioUrl = `./assets/audio/${externalAudioFile}?v=${AUDIO_CACHE_VERSION}`;

        audio.onended = () => {
          if (this.playToken === myToken && this.speakingId === id) {
            this.notify(null);
          }
        };

        audio.onerror = () => {
          if (this.playToken !== myToken) return;
          this.missingAudioCache.add(externalAudioFile);
          this.speakWithWebSpeech(id, myToken, text);
        };

        audio.volume = 1;
        audio.src = audioUrl;
        audio.load();

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch((err: unknown) => {
            if (this.playToken !== myToken) return;
            const errName = err instanceof Error ? err.name : '';
            if (errName === 'AbortError') return;
            if (errName !== 'NotAllowedError') {
              this.missingAudioCache.add(externalAudioFile);
            }
            this.speakWithWebSpeech(id, myToken, text);
          });
        }
        return;
      }
    }

    this.speakWithWebSpeech(id, myToken, text);
  }

  private speakWithWebSpeech(id: string, token: number, text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.notify(null);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.98;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => /zh-CN|zh_CN/i.test(v.lang) && /Yunxi|Yunyang|Tingting|Xiaoxiao|Google/i.test(v.name)) ||
        voices.find((v) => /zh-CN|zh_CN|zh-Hans/i.test(v.lang)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('zh'));

      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      utterance.onend = () => {
        if (this.playToken === token && this.speakingId === id) {
          this.notify(null);
        }
      };
      utterance.onerror = () => {
        if (this.playToken === token && this.speakingId === id) {
          this.notify(null);
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      this.notify(null);
    }
  }
}

export const speechEngine = new CosmicSpeechEngine();
