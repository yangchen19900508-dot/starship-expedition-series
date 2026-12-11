import React, { useState } from 'react';
import {
  Orbit,
  Droplets,
  Radio,
  CheckCircle2,
  Rocket,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { speechEngine } from '../../../utils/speechEngine';
import { audioEngine } from '../../../utils/audioEngine';
import { PreLessonBriefing } from '../PreLessonBriefing';
import { LaikiKnowledgeDrawer } from '../LaikiKnowledgeDrawer';
import { BonusChallengeCard } from '../BonusChallengeCard';

interface Ep2Stage1HohmannWindowProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 火星第 1 关前置微实验：互动“地球 & 火星公转追赶器”
 */
const OrbitRaceMicroLab: React.FC = () => {
  const [months, setMonths] = useState(0);
  // 地球 30°/月，火星约 15.7°/月；起始差 0°，约 26 个月重新追平
  const earthDeg = (months * 30) % 360;
  const marsDeg = (44 + months * 15.7) % 360;
  const leadAngle = Math.round(((marsDeg - earthDeg) % 360 + 360) % 360);
  const inWindow = leadAngle >= 36 && leadAngle <= 52;

  const polar = (deg: number, r: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: 110 + r * Math.cos(rad), y: 110 + r * Math.sin(rad) };
  };
  const ePos = polar(earthDeg, 56);
  const mPos = polar(marsDeg, 88);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：拖动时间滑块，观察地球和火星的“26 个月追赶赛”！
        </div>
        <span
          className={`text-sm font-extrabold px-3 py-1 rounded-full border ${
            inWindow
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {inWindow
            ? '✅ 命中 44° 黄金发射窗口！'
            : `火星当前领先地球 ${leadAngle}°（最佳约 44°）`}
        </span>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-5 bg-slate-900/90 rounded-2xl p-4 border border-slate-700">
        <svg viewBox="0 0 220 220" className="w-44 h-44 shrink-0">
          <circle cx="110" cy="110" r="88" fill="none" stroke="#f97316" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="2" />
          <circle cx="110" cy="110" r="56" fill="none" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="2" />
          <circle cx="110" cy="110" r="14" fill="#fbbf24" />
          <circle cx={ePos.x} cy={ePos.y} r="7.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx={mPos.x} cy={mPos.y} r="7" fill="#ef4444" stroke="#fde047" strokeWidth="1.5" />
          <line x1="110" y1="110" x2={ePos.x} y2={ePos.y} stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="110" y1="110" x2={mPos.x} y2={mPos.y} stroke="#f97316" strokeOpacity="0.5" strokeWidth="1.5" />
        </svg>

        <div className="flex-1 w-full space-y-3">
          <div className="flex items-center justify-between text-base font-bold text-white">
            <span>🕒 经过时间：{months} 个月</span>
            <span className="text-sky-300">🌍 12 个月/圈 ｜ 🔴 23 个月/圈</span>
          </div>
          <input
            type="range"
            min={0}
            max={26}
            step={1}
            value={months}
            onChange={(e) => {
              audioEngine.playClick();
              setMonths(Number(e.target.value));
            }}
            className="cosmic-slider"
          />
          <p className="text-base text-slate-200 leading-relaxed">
            地球跑得快，火星跑得慢！把滑块拖到 <strong>0 个月</strong> 或 <strong>25–26 个月</strong>，看看火星什么时候重新来到领先地球约 44° 的最佳发射点！
          </p>
        </div>
      </div>
    </div>
  );
};

export const Ep2Stage1HohmannWindow: React.FC<Ep2Stage1HohmannWindowProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);

  // 任务 A：锁定 44° 霍曼转移提前角（38° ~ 50° 之间通过）
  const [leadAngle, setLeadAngle] = useState(110);
  const [orbitState, setOrbitState] = useState<'idle' | 'too_early' | 'too_late' | 'hit'>('idle');

  // 任务 B：7 个月航程水循环数学（原需 2000 kg，选 90% 循环再生只需带 200 kg！）
  const [waterRecycleOn, setWaterRecycleOn] = useState(false);
  const [waterAnswer, setWaterAnswer] = useState<number | null>(null);
  const [waterState, setWaterState] = useState<'idle' | 'wrong' | 'ok'>('idle');

  // 任务 C：体验地火光速延迟（4–20 分钟，演示版 3 秒光波跨越 2.25 亿 km）
  const [pingStep, setPingStep] = useState<'idle' | 'sending' | 'done'>('idle');

  const testHohmannLaunch = () => {
    if (leadAngle >= 38 && leadAngle <= 50) {
      audioEngine.playWarp();
      setOrbitState('hit');
      speechEngine.speak(
        'ep2_s1_orbit_hit',
        '完美命中霍曼转移窗口！飞船沿着椭圆轨道飞行七个月后，刚好与火星精准交会，省下超过一半推进剂！',
        'ep2/ep2_s1_orbit_hit.mp3',
        false,
      );
    } else if (leadAngle < 38) {
      audioEngine.playImpactExplosion(0.45);
      setOrbitState('too_late');
      speechEngine.speak(
        'ep2_s1_orbit_miss',
        '汪呜，提前角算偏啦！记住把火星调到领先地球约四十四度的绿色黄金窗口，飞船才能稳稳接上火星哦！',
        'ep2/ep2_s1_orbit_miss.mp3',
        false,
      );
    } else {
      audioEngine.playImpactExplosion(0.45);
      setOrbitState('too_early');
      speechEngine.speak(
        'ep2_s1_orbit_miss',
        '汪呜，提前角算偏啦！记住把火星调到领先地球约四十四度的绿色黄金窗口，飞船才能稳稳接上火星哦！',
        'ep2/ep2_s1_orbit_miss.mp3',
        false,
      );
    }
  };

  const handleSelectWater = (kg: number) => {
    setWaterAnswer(kg);
    if (!waterRecycleOn) {
      audioEngine.playClick();
      setWaterState('wrong');
      return;
    }
    if (kg === 200) {
      audioEngine.playChime();
      setWaterState('ok');
      speechEngine.speak(
        'ep2_s1_water_ok',
        '算得太准啦！开启百分之九十循环净水，只需要带十分之一也就是两百千克水，火箭瞬间减重一千八百千克！',
        'ep2/ep2_s1_water_ok.mp3',
        false,
      );
    } else {
      audioEngine.playImpactExplosion(0.35);
      setWaterState('wrong');
    }
  };

  const triggerRadioDelay = () => {
    if (pingStep === 'sending') return;
    audioEngine.playRadarPing(false);
    setPingStep('sending');
    window.setTimeout(() => {
      audioEngine.playRadarPing(true);
      setPingStep('done');
    }, 2200);
  };

  const allDone = orbitState === 'hit' && waterState === 'ok';

  // 绘制轨道坐标
  const eRad = (180 * Math.PI) / 180; // 地球在下方 (90° 视觉下)
  const earthPt = { x: 130, y: 186 };
  const marsRad = ((90 - leadAngle) * Math.PI) / 180;
  const marsPt = {
    x: 130 + 96 * Math.cos(marsRad),
    y: 130 + 96 * Math.sin(marsRad),
  };
  void eRad;

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="火星第 1 关前置微课堂 · 霍曼转移轨道数学 × 90% 净水循环"
        title="2.25 亿千米的奔火之旅：怎么瞄准移动的火星？"
        speaker="commander"
        audioId="ep2_s1_lesson"
        audioFile="ep2/ep2_s1_lesson.mp3"
        fallbackText="欢迎来到火星远征第一关！去火星不能直飞，要像踢足球传提前量一样，等火星刚好领先地球约四十四度时发射，飞船沿着霍曼转移椭圆轨道飞七个月就能正好与火星相遇！另外七个月航程原本需要两吨水，开启百分之九十空间站水循环就能大幅减重！"
        visual={<OrbitRaceMicroLab />}
        bulletPoints={[
          {
            icon: '🛰️',
            title: '霍曼转移：提前量 44° 最省燃料',
            text: '火星一直在绕太阳奔跑，必须趁火星领先地球约 44°（38°–50° 窗口）时点火，飞船滑行 7 个月正好撞上火星！',
          },
          {
            icon: '♻️',
            title: '90% 水循环 + 12 分钟光速延迟',
            text: '原本需要 2,000 kg 水，循环掉 90% 后只需带 10%（多少 kg 呢？）；且地火通话单程要等 4 到 20 分钟！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 左栏：任务 1 锁定 44° 霍曼转移发射窗口 */}
        <div className="glass-panel rounded-3xl p-5 border-2 border-amber-400/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <Orbit className="w-6 h-6 text-amber-400" />
              <span>步骤 1：锁定 44° 霍曼转移发射窗口</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowLesson(true)}
              className="text-sm font-bold px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-600 text-sky-200 cursor-pointer"
            >
              🔄 重看公转实验
            </button>
          </div>

          <div className="rounded-2xl bg-slate-950/90 border border-slate-700 p-4 flex flex-col items-center space-y-3">
            <svg viewBox="0 0 260 260" className="w-56 h-56">
              {/* 火星轨道 */}
              <circle cx="130" cy="130" r="96" fill="none" stroke="#f97316" strokeOpacity="0.4" strokeDasharray="5 5" strokeWidth="2" />
              {/* 地球轨道 */}
              <circle cx="130" cy="130" r="56" fill="none" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="2" />
              {/* 霍曼转移半椭圆（从下方地球出发到达顶部火星轨道） */}
              <path
                d="M 130 186 A 76 76 0 0 1 130 34"
                fill="none"
                stroke={orbitState === 'hit' ? '#34d399' : '#fbbf24'}
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              {/* 太阳 */}
              <circle cx="130" cy="130" r="15" fill="#fbbf24" />
              <text x="130" y="135" textAnchor="middle" fontSize="11" fill="#0f172a" fontWeight="bold">
                太阳
              </text>
              {/* 发射点：地球 */}
              <circle cx={earthPt.x} cy={earthPt.y} r="9" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
              <text x={earthPt.x} y={earthPt.y + 20} textAnchor="middle" fontSize="12" fill="#7dd3fc" fontWeight="bold">
                🌍 地球发射点
              </text>
              {/* 顶部预计到达点 */}
              <circle cx="130" cy="34" r="5" fill="#34d399" fillOpacity="0.7" />
              <text x="130" y="20" textAnchor="middle" fontSize="11" fill="#6ee7b7" fontWeight="bold">
                🎯 7个月后交会点
              </text>
              {/* 火星当前位置 */}
              <circle cx={marsPt.x} cy={marsPt.y} r="9" fill="#ef4444" stroke="#fde047" strokeWidth="2" />
              <text x={marsPt.x} y={marsPt.y - 14} textAnchor="middle" fontSize="12" fill="#fca5a5" fontWeight="bold">
                🔴 火星
              </text>
            </svg>

            <div className="w-full space-y-2">
              <div className="flex items-center justify-between text-base font-bold text-white">
                <span>调节火星领先地球提前角：</span>
                <span className="text-xl font-mono font-extrabold text-amber-300">
                  {leadAngle}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={140}
                step={2}
                value={leadAngle}
                onChange={(e) => {
                  setOrbitState('idle');
                  setLeadAngle(Number(e.target.value));
                }}
                className="cosmic-slider"
              />
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>0° (并排)</span>
                <span className="text-emerald-300 font-bold">44° 黄金窗口</span>
                <span>140° (太远)</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={testHohmannLaunch}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500/40 to-orange-500/40 hover:from-amber-500/55 hover:to-orange-500/55 border-2 border-amber-400 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Rocket className="w-5 h-5" />
            <span>模拟霍曼转移发射检验</span>
          </button>

          {orbitState === 'hit' && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/60 p-3.5 text-base text-emerald-100 leading-relaxed">
              ✅ <strong>精准交会！</strong> 当火星领先 {leadAngle}° 时起飞，7 个月后飞船与火星正好在轨道顶部优雅会师！
            </div>
          )}
          {(orbitState === 'too_early' || orbitState === 'too_late') && (
            <div className="rounded-2xl bg-rose-500/20 border border-rose-400/60 p-3.5 text-base text-rose-100 leading-relaxed">
              ⚠️{' '}
              {orbitState === 'too_early'
                ? `提前角 ${leadAngle}° 太大啦，飞船到火星轨道时火星早就跑过头了！往回调到约 44°！`
                : `提前角 ${leadAngle}° 太小啦，火星还没跑到交会点，飞船扑空啦！往大调到约 44°！`}
            </div>
          )}
        </div>

        {/* 右栏：任务 2 水循环数学 + 任务 3 通信延迟实测 */}
        <div className="space-y-4">
          <div className="glass-panel rounded-3xl p-5 border-2 border-sky-400/45 space-y-4">
            <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <Droplets className="w-6 h-6 text-sky-400" />
              <span>步骤 2：7 个月航程 · 90% 净水循环数学</span>
            </h3>

            <div className="rounded-2xl bg-slate-900/85 border border-slate-700 p-4 space-y-3">
              <p className="text-base text-slate-200 leading-relaxed">
                飞往火星单程长达 7 个月，原本需要消耗 <strong className="text-sky-300">2,000 千克</strong> 饮用水（太重了！）。先启动空间站 90% 水循环净水仪，再算出实际只需带多少千克水：
              </p>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playBubbleFizz();
                  setWaterRecycleOn(true);
                  setWaterState('idle');
                }}
                className={`w-full py-3 rounded-xl font-extrabold text-base border-2 cursor-pointer active:scale-95 ${
                  waterRecycleOn
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-sky-500/35 hover:bg-sky-500/50 border-sky-300 text-white'
                }`}
              >
                {waterRecycleOn
                  ? '✅ 90% 净水循环仪已开启（省掉 9/10，只需带 1/10！）'
                  : '♻️ 第一步：开启 90% 太空净水循环系统'}
              </button>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {[100, 200, 500, 1000].map((kg) => {
                  const picked = waterAnswer === kg;
                  const ok = picked && waterState === 'ok';
                  return (
                    <button
                      key={kg}
                      type="button"
                      onClick={() => handleSelectWater(kg)}
                      className={`py-3 rounded-xl border-2 text-base font-extrabold cursor-pointer active:scale-95 ${
                        ok
                          ? 'bg-emerald-500/30 border-emerald-400 text-white'
                          : picked && waterState === 'wrong'
                            ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                            : 'bg-slate-950/80 border-slate-700 text-slate-100 hover:border-sky-400'
                      }`}
                    >
                      装 {kg} 千克水
                    </button>
                  );
                })}
              </div>

              {waterState === 'ok' && (
                <div className="text-base font-bold text-emerald-200">
                  🎉 正确！2,000 ÷ 10 = 200 千克，一下子替星舰减重 1,800 千克！
                </div>
              )}
              {waterState === 'wrong' && (
                <div className="text-base font-bold text-amber-200">
                  💡{' '}
                  {!waterRecycleOn
                    ? '请先点击上方按钮开启【90% 太空净水循环系统】再算哦！'
                    : '算算看：2,000 千克的十分之一（2,000 ÷ 10）等于多少千克？'}
                </div>
              )}
            </div>
          </div>

          {/* 趣味互动：地火光速通信延迟实测 */}
          <div className="glass-panel rounded-3xl p-5 border border-purple-400/45 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-lg font-extrabold text-purple-200 flex items-center gap-2">
                <Radio className="w-5 h-5 text-purple-300" />
                <span>趣味体验：给 2.25 亿千米外的火星发信号</span>
              </h4>
              <button
                type="button"
                onClick={triggerRadioDelay}
                className="px-4 py-2 rounded-xl bg-purple-500/30 hover:bg-purple-500/45 border border-purple-400 text-white text-sm font-extrabold cursor-pointer active:scale-95"
              >
                {pingStep === 'sending' ? '📡 光速飞行中…' : '📡 发射光速无线电'}
              </button>
            </div>
            <div className="h-4 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 via-purple-400 to-rose-400 transition-all ease-linear"
                style={{
                  width: pingStep === 'idle' ? '0%' : '100%',
                  transitionDuration: pingStep === 'sending' ? '2200ms' : '0ms',
                }}
              />
            </div>
            <p className="text-sm sm:text-base text-slate-200">
              {pingStep === 'done' ? (
                <span className="text-emerald-200 font-bold">
                  ✅ 信号抵达火星！真实宇宙中光速每秒 30 万千米，这一程平均要飞整整 <strong>12.5 分钟</strong>，所以等会儿着陆火星必须由呦呦舰长亲自当场操控！
                </span>
              ) : (
                '点击右侧按钮体验无线电波飞越地球与火星之间的 2.25 亿千米深空！'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* 底部通关栏 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-amber-400/50">
        <div className="flex items-center gap-3.5">
          <img
            src="./assets/expedition/laiki_hero.jpg"
            alt="来奇"
            className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400/80 shrink-0"
          />
          <div className="text-base text-slate-100 leading-relaxed">
            {allDone ? (
              <span className="text-emerald-200 font-extrabold">
                🚀 霍曼转移窗口与循环净水预算全部锁死！可以先做下方高阶数学题，再进入刺激的「火星恐怖七分钟」降落挑战！
              </span>
            ) : (
              <span>请先完成【步骤 1：锁定 44° 发射窗口】与【步骤 2：算出 90% 水循环携带量】即可出发！</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          {!allDone && (
            <button
              type="button"
              onClick={() => {
                setLeadAngle(110);
                setOrbitState('idle');
              }}
              className="px-4 py-3.5 rounded-2xl bg-slate-800 border border-slate-600 text-slate-200 font-bold text-base flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重置</span>
            </button>
          )}
          <button
            type="button"
            disabled={!allDone}
            onClick={() => {
              audioEngine.playVictoryFanfare();
              onComplete();
            }}
            className={`flex-1 sm:flex-initial px-8 py-4 rounded-2xl font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 transition-all ${
              allDone
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-xl shadow-emerald-500/30 cursor-pointer active:scale-95'
                : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            {allDone ? <CheckCircle2 className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            <span>前往第 2 关：火星恐怖七分钟 →</span>
          </button>
        </div>
      </div>

      {allDone && <BonusChallengeCard episode={2} stageNum={1} onStarEarned={onStarEarned} />}
      <LaikiKnowledgeDrawer episode={2} stageNum={1} />
    </div>
  );
};
