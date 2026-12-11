/**
 * 跨集《小舰长星际护照》本地进度存储（localStorage 持久化，支持第 1 集 + 第 2 集）
 */

export interface PassportState {
  unlockedPlanets: string[];
  collectedKnowledgeIds: string[];
  earnedBonusStarIds: string[];
  ep1Completed: boolean;
  ep2Completed: boolean;
}

const STORAGE_KEY = 'starship_expedition_passport_v2';
const LEGACY_KEY = 'starship_expedition_series_progress_v1';

const DEFAULT_STATE: PassportState = {
  unlockedPlanets: [],
  collectedKnowledgeIds: [],
  earnedBonusStarIds: [],
  ep1Completed: false,
  ep2Completed: false,
};

type Listener = (state: PassportState) => void;

class PassportStore {
  private state: PassportState;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = this.load();
  }

  private load(): PassportState {
    if (typeof window === 'undefined') return { ...DEFAULT_STATE };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PassportState>;
        return {
          unlockedPlanets: Array.isArray(parsed.unlockedPlanets) ? parsed.unlockedPlanets : [],
          collectedKnowledgeIds: Array.isArray(parsed.collectedKnowledgeIds)
            ? parsed.collectedKnowledgeIds
            : [],
          earnedBonusStarIds: Array.isArray(parsed.earnedBonusStarIds)
            ? parsed.earnedBonusStarIds
            : [],
          ep1Completed: Boolean(parsed.ep1Completed),
          ep2Completed: Boolean(parsed.ep2Completed),
        };
      }
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy && JSON.parse(legacy).ep1Completed) {
        return {
          ...DEFAULT_STATE,
          unlockedPlanets: ['moon'],
          ep1Completed: true,
        };
      }
    } catch {
      // ignore
    }
    return { ...DEFAULT_STATE };
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  public getState(): PassportState {
    return this.state;
  }

  public subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public collectKnowledge(id: string): boolean {
    if (this.state.collectedKnowledgeIds.includes(id)) return false;
    this.state = {
      ...this.state,
      collectedKnowledgeIds: [...this.state.collectedKnowledgeIds, id],
    };
    this.save();
    return true;
  }

  public earnBonusStar(id: string): boolean {
    if (this.state.earnedBonusStarIds.includes(id)) return false;
    this.state = {
      ...this.state,
      earnedBonusStarIds: [...this.state.earnedBonusStarIds, id],
    };
    this.save();
    return true;
  }

  public completeEpisode1(): void {
    const planets = this.state.unlockedPlanets.includes('moon')
      ? this.state.unlockedPlanets
      : [...this.state.unlockedPlanets, 'moon'];
    this.state = {
      ...this.state,
      ep1Completed: true,
      unlockedPlanets: planets,
    };
    this.save();
  }

  public completeEpisode2(): void {
    const planets = this.state.unlockedPlanets.includes('mars')
      ? this.state.unlockedPlanets
      : [...this.state.unlockedPlanets, 'mars'];
    this.state = {
      ...this.state,
      ep2Completed: true,
      unlockedPlanets: planets,
    };
    this.save();
  }
}

export const passportStore = new PassportStore();
