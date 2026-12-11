import React, { useEffect, useRef, useState } from 'react';
import { Shield, Flame, RotateCcw, CheckCircle2, ArrowDownCircle } from 'lucide-react';
import { speechEngine } from '../../../utils/speechEngine';
import { audioEngine } from '../../../utils/audioEngine';
import { PreLessonBriefing } from '../PreLessonBriefing';
import { LaikiKnowledgeDrawer } from '../LaikiKnowledgeDrawer';
import { BonusChallengeCard } from '../BonusChallengeCard';

interface Ep2Stage2MarsEDLProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 火星第 2 关前置微实验：地球 100% vs 月球 0% vs 火星 1% 大气对比器
 */
const AtmosphereCompareMicroLab: React.FC = () => {
  const [planet, setPlanet] = useState<'earth' | 'moon' | 'mars'>('mars');

  const INFO = {
    earth: {
      title: '🌍 地球（100% 浓密大气 · g = 9.8 m/s²）',
      badge: '降落伞直接兜住 ✅',
      desc: '空气非常厚实！神舟飞船回来时隔热大底减速后，打开红白大降落伞就能慢慢飘回草原。',
      heat: '高（摩擦生热）',
      chute: '极强（单靠伞就稳）',
      retro: '仅触地前 1 米轻轻点火',
    },
    moon: {
      title: '🌙 月球（0% 彻底真空 · g = 1.62 m/s²）',
      badge: '降落伞完全无效 ❌',
      desc: '一丝空气也没有！不会摩擦起火，但降落伞像软布一样打不开，必须全程用反推火箭刹车。',
      heat: '无（真空不摩擦）',
      chute: '0（完全兜不住风）',
      retro: '全程反推软着陆',
    },
    mars: {
      title: '🔴 火星（1% 稀薄 CO₂ 大气 · g = 3.72 m/s²）',
      badge: '最难三段接力！🔥🪂🚀',
      desc: '最狡猾的大气！薄到光靠降落伞刹不住，却又厚到高速冲进来能把飞船烧到 1,600°C！所以必须「隔热盾 → 超音速巨伞 → 抛伞反推」三段接力！',
      heat: '极高 1,600°C！（高速压缩激波）',
      chute: '中等（能减到 80 m/s，刹不死）',
      retro: '最后 2 km 必须抛伞点火反推！',
    },
  }[planet];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：点击切换三颗星球，看为什么火星着陆叫“恐怖七分钟”！
        </div>
        <div className="flex gap-2">
          {(
            [
              { id: 'earth', label: '🌍 地球 100%' },
              { id: 'moon', label: '🌙 月球 0%' },
              { id: 'mars', label: '🔴 火星 1%' },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setPlanet(b.id);
              }}
              className={`px-3.5 py-2 rounded-xl text-sm sm:text-base font-extrabold border-2 cursor-pointer ${
                planet === b.id
                  ? 'bg-amber-500/35 border-amber-300 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/90 border border-slate-700 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-lg font-extrabold text-white">{INFO.title}</div>
          <span className="text-sm px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 font-bold">
            {INFO.badge}
          </span>
        </div>
        <p className="text-base text-slate-200 leading-relaxed">{INFO.desc}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm pt-1">
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5 text-amber-200">
            🔥 摩擦高温：<strong>{INFO.heat}</strong>
          </div>
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5 text-sky-200">
            🪂 降落伞效果：<strong>{INFO.chute}</strong>
          </div>
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5 text-emerald-200">
            🚀 反推要求：<strong>{INFO.retro}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

type EdlPhase = 'ready' | 'shield' | 'chute' | 'retro' | 'landed' | 'failed';

export const Ep2Stage2MarsEDL: React.FC<Ep2Stage2MarsEDLProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thrustRef = useRef(false);

  const simRef = useRef({
    phase: 'ready' as EdlPhase,
    altKm: 120, // 120 km -> 0 km
    speedMs: 5400, // 5400 m/s -> 0 m/s
    heatC: 120,
    fuel: 100,
    shieldOn: false,
    chuteOn: false,
    retroOn: false,
  });

  const [hud, setHud] = useState({
    phase: 'ready' as EdlPhase,
    altDisplay: '120.0 km',
    speedMs: 5400,
    heatC: 120,
    fuel: 100,
    shieldOn: false,
    chuteOn: false,
    retroOn: false,
    feedback: '点击【开始冲入火星大气层】，依次在正确高度完成「① 防热盾 → ② 超音速巨伞 → ③ 0.38g 反推软着陆」！',
  });

  const resetSim = () => {
    audioEngine.playClick();
    thrustRef.current = false;
    simRef.current = {
      phase: 'ready',
      altKm: 120,
      speedMs: 5400,
      heatC: 120,
      fuel: 100,
      shieldOn: false,
      chuteOn: false,
      retroOn: false,
    };
    setHud({
      phase: 'ready',
      altDisplay: '120.0 km',
      speedMs: 5400,
      heatC: 120,
      fuel: 100,
      shieldOn: false,
      chuteOn: false,
      retroOn: false,
      feedback: '点击【开始冲入火星大气层】，依次完成三段惊险减速！',
    });
  };

  const startEntry = () => {
    audioEngine.playWarp();
    simRef.current = {
      phase: 'shield',
      altKm: 120,
      speedMs: 5400,
      heatC: 600,
      fuel: 100,
      shieldOn: false,
      chuteOn: false,
      retroOn: false,
    };
    setHud((h) => ({
      ...h,
      phase: 'shield',
      feedback: '🔥 警报！正在高速冲入火星大气，摩擦温度狂飙！快按下【步骤 1：展开陶瓷防热大底】！',
    }));
  };

  const activateShield = () => {
    const s = simRef.current;
    if (s.phase !== 'shield' || s.shieldOn) return;
    audioEngine.playHydraulicLock();
    s.shieldOn = true;
    setHud((h) => ({
      ...h,
      shieldOn: true,
      feedback: '🛡️ 陶瓷防热大底已锁定，稳稳扛住 1,600°C 等离子火焰！等高度降到 25 km 以下时，按下【步骤 2：展开超音速巨伞】！',
    }));
  };

  const deployChute = () => {
    const s = simRef.current;
    if (s.phase !== 'shield') return;
    if (!s.shieldOn) {
      audioEngine.playImpactExplosion(0.5);
      s.phase = 'failed';
      setHud((h) => ({
        ...h,
        phase: 'failed',
        feedback: '🔥 还没展开防热大底就开伞，降落伞被 1,600°C 高温瞬间烤化啦！先开【防热大底】再等减速后开伞！',
      }));
      return;
    }
    if (s.altKm > 32) {
      audioEngine.playImpactExplosion(0.45);
      setHud((h) => ({
        ...h,
        feedback: `⏳ 现在高度 ${s.altKm.toFixed(0)} km 速度还太快（超 1,500 m/s），再等几秒降到 30 km 以下再开伞！`,
      }));
      return;
    }
    audioEngine.playCryoHiss();
    s.phase = 'chute';
    s.chuteOn = true;
    s.speedMs = Math.min(s.speedMs, 360);
    setHud((h) => ({
      ...h,
      phase: 'chute',
      chuteOn: true,
      feedback: '🪂 嘭！超音速橙白巨伞完美绽放，速度骤降！等高度降到 3 km 以下时，按下【步骤 3：抛伞点火反推】！',
    }));
  };

  const switchToRetro = () => {
    const s = simRef.current;
    if (s.phase !== 'chute') return;
    if (s.altKm > 4.5) {
      audioEngine.playClick();
      setHud((h) => ({
        ...h,
        feedback: `⏳ 高度还有 ${s.altKm.toFixed(1)} km，先让降落伞继续免费减速，降到 4.0 km 以下再抛伞切反推最省油！`,
      }));
      return;
    }
    audioEngine.playWarp();
    s.phase = 'retro';
    s.retroOn = true;
    s.altKm = Math.min(s.altKm, 1.2); // 进入最后 1200 米手动反推精调段
    s.speedMs = 55;
    setHud((h) => ({
      ...h,
      phase: 'retro',
      retroOn: true,
      feedback: '🚀 降落伞已抛离，进入最后 1,200 米！长按【按住 0.38g 反推刹车 / 空格键】，把落地速度压到 8 m/s 以下稳稳触地！',
    }));
  };

  // 键盘空格支持最后反推段
  useEffect(() => {
    if (showLesson) return;
    const kd = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        thrustRef.current = true;
      }
    };
    const ku = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        thrustRef.current = false;
      }
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [showLesson]);

  // 60fps 物理仿真与火星大气 Canvas 渲染
  useEffect(() => {
    if (showLesson) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = simRef.current;

      if (s.phase === 'shield') {
        // 高空防热减速段：120 km -> 10 km
        s.altKm = Math.max(4, s.altKm - (s.shieldOn ? 14 : 22) * dt);
        if (s.shieldOn) {
          s.speedMs = Math.max(460, s.speedMs - 760 * dt);
          s.heatC = Math.min(1620, Math.max(320, 420 + (s.speedMs / 5400) * 1200));
        } else {
          s.heatC = Math.min(2200, s.heatC + 460 * dt);
          if (s.heatC >= 1950 || s.altKm < 55) {
            s.phase = 'failed';
            audioEngine.playImpactExplosion(0.6);
            speechEngine.speak(
              'ep2_s2_fail',
              '哎呀，演习安全气囊弹出啦！记住三段节奏：先开陶瓷防热大底，三十千米以下开超音速巨伞，最后四千米抛伞反推刹车！',
              'ep2/ep2_s2_fail.mp3',
              false,
            );
            setHud((h) => ({
              ...h,
              phase: 'failed',
              heatC: Math.round(s.heatC),
              feedback: '🔥 忘记及时展开【陶瓷防热大底】，飞船外壳温度超标啦！安全模拟复位，再来一次！',
            }));
          }
        }
        if (s.altKm <= 6 && s.phase === 'shield') {
          s.phase = 'failed';
          audioEngine.playImpactExplosion(0.6);
          setHud((h) => ({
            ...h,
            phase: 'failed',
            feedback: '⚠️ 错过开伞高度啦！高度降到 30 km 以下时记得果断按下【展开超音速巨伞】！',
          }));
        }
      } else if (s.phase === 'chute') {
        // 降落伞减速段：25 km -> 0 km（火星大气稀薄，最终稳定在约 75 m/s 降不到 0！）
        s.heatC = Math.max(30, s.heatC - 260 * dt);
        s.speedMs = Math.max(72, s.speedMs - 85 * dt);
        s.altKm = Math.max(0, s.altKm - 3.6 * dt);
        if (s.altKm <= 0.15) {
          s.phase = 'failed';
          audioEngine.playImpactExplosion(0.6);
          speechEngine.speak(
            'ep2_s2_fail',
            '哎呀，演习安全气囊弹出啦！记住三段节奏：先开陶瓷防热大底，三十千米以下开超音速巨伞，最后四千米抛伞反推刹车！',
            'ep2/ep2_s2_fail.mp3',
            false,
          );
          setHud((h) => ({
            ...h,
            phase: 'failed',
            altDisplay: '0 m',
            feedback: '🪂❌ 看到了吗？火星大气只有地球的 1%，光靠降落伞速度停在 72 m/s 根本刹不住！降到 4 km 以下必须【抛伞切反推火箭】！',
          }));
        }
      } else if (s.phase === 'retro') {
        // 最后 1200 米手动 0.38g (3.72 m/s²) 反推软着陆！
        s.heatC = Math.max(15, s.heatC - 120 * dt);
        const marsG = 13.5; // 视觉舒缓化后的 0.38g 下坠加速度
        s.speedMs += marsG * dt;
        if (thrustRef.current && s.fuel > 0) {
          s.speedMs = Math.max(1.2, s.speedMs - 34 * dt);
          s.fuel = Math.max(0, s.fuel - 18 * dt);
          audioEngine.playThrusterPulse();
        }
        s.altKm = Math.max(0, s.altKm - (s.speedMs * dt) / 360);

        if (s.altKm <= 0) {
          if (s.speedMs <= 9.5) {
            s.phase = 'landed';
            audioEngine.playVictoryFanfare();
            speechEngine.speak(
              'ep2_s2_success',
              '完美穿越恐怖七分钟！陶瓷防热大底、超音速巨伞与零点三八倍重力反推三段接力满分通过！呦呦舰长稳稳降落在杰泽罗古湖床啦！',
              'ep2/ep2_s2_success.mp3',
              false,
            );
            setHud({
              phase: 'landed',
              altDisplay: '0 m',
              speedMs: Number(s.speedMs.toFixed(1)),
              heatC: 15,
              fuel: Math.round(s.fuel),
              shieldOn: true,
              chuteOn: true,
              retroOn: true,
              feedback: `🎉 穿越“恐怖七分钟”大获全胜！最终触地速度仅 ${s.speedMs.toFixed(1)} m/s（≤ 9.0 m/s），星舰稳稳降落火星红土平原！`,
            });
          } else {
            s.phase = 'failed';
            audioEngine.playImpactExplosion(0.55);
            speechEngine.speak(
              'ep2_s2_fail',
              '哎呀，演习安全气囊弹出啦！记住三段节奏：先开陶瓷防热大底，三十千米以下开超音速巨伞，最后四千米抛伞反推刹车！',
              'ep2/ep2_s2_fail.mp3',
              false,
            );
            setHud((h) => ({
              ...h,
              phase: 'failed',
              altDisplay: '0 m',
              speedMs: Number(s.speedMs.toFixed(1)),
              feedback: `🛡️ 触地速度 ${s.speedMs.toFixed(1)} m/s 偏快了一点，安全气囊已弹开！最后反推段记得按住大点火按钮把速度压到 9 m/s 以下！`,
            }));
          }
        }
      }

      // 绘制火星 EDL 实景 Canvas
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 随高度变化的天空渐变（高空漆黑 → 中空橘红 → 近地杏黄沙尘）
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (s.altKm > 40) {
        sky.addColorStop(0, '#020617');
        sky.addColorStop(0.7, '#431407');
        sky.addColorStop(1, '#9a3412');
      } else {
        sky.addColorStop(0, '#451a03');
        sky.addColorStop(0.55, '#9a3412');
        sky.addColorStop(1, '#d97706');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 火星红色地表山脊
      const groundY = h * 0.84;
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, groundY + 6);
      ctx.lineTo(w * 0.25, groundY - 14);
      ctx.lineTo(w * 0.42, groundY);
      ctx.lineTo(w * 0.58, groundY);
      ctx.lineTo(w * 0.8, groundY - 18);
      ctx.lineTo(w, groundY + 4);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // 绿色杰泽罗着陆区标线
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.38, groundY);
      ctx.lineTo(w * 0.62, groundY);
      ctx.stroke();
      ctx.fillStyle = '#a7f3d0';
      ctx.font = 'bold 13px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎯 杰泽罗古湖床平坦着陆区', w * 0.5, groundY + 22);

      // 计算飞船屏幕高度
      let normY = 0.22;
      if (s.phase === 'shield') normY = 0.16 + ((120 - s.altKm) / 120) * 0.28;
      else if (s.phase === 'chute') normY = 0.44 + ((25 - Math.min(25, s.altKm)) / 25) * 0.2;
      else if (s.phase === 'retro') normY = 0.35 + ((1.2 - Math.min(1.2, s.altKm)) / 1.2) * 0.46;
      else if (s.phase === 'landed') normY = 0.8;

      const cx = w * 0.5;
      const cy = normY * h;

      // 1) 超音速橙白大降落伞
      if (s.phase === 'chute') {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 14);
        ctx.lineTo(cx - 34, cy - 58);
        ctx.moveTo(cx, cy - 14);
        ctx.lineTo(cx + 34, cy - 58);
        ctx.stroke();

        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(cx, cy - 58, 38, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath();
        ctx.arc(cx, cy - 58, 22, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
      }

      // 2) 高温等离子火焰与防热大底
      if (s.phase === 'shield') {
        const plasmaGrad = ctx.createRadialGradient(cx, cy + 16, 4, cx, cy + 16, 44);
        plasmaGrad.addColorStop(0, 'rgba(255, 255, 220, 0.95)');
        plasmaGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.8)');
        plasmaGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = plasmaGrad;
        ctx.beginPath();
        ctx.arc(cx, cy + 16, 44, 0, Math.PI * 2);
        ctx.fill();

        if (s.shieldOn) {
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(cx, cy + 5, 24, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }

      // 3) 反推火箭蓝白尾焰
      if (s.phase === 'retro' && thrustRef.current && s.fuel > 0) {
        const fh = 22 + Math.random() * 14;
        const fg = ctx.createLinearGradient(cx, cy + 14, cx, cy + 14 + fh);
        fg.addColorStop(0, '#e0f2fe');
        fg.addColorStop(0.5, '#38bdf8');
        fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(cx - 11, cy + 14);
        ctx.lineTo(cx + 11, cy + 14);
        ctx.lineTo(cx, cy + 14 + fh);
        ctx.closePath();
        ctx.fill();
      }

      // 飞船舱体
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18);
      ctx.lineTo(cx + 16, cy + 10);
      ctx.lineTo(cx - 16, cy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 定时刷新 HUD
      hudTick += dt;
      if (hudTick > 0.08 && (s.phase === 'shield' || s.phase === 'chute' || s.phase === 'retro')) {
        hudTick = 0;
        setHud((prev) => ({
          ...prev,
          phase: s.phase,
          altDisplay:
            s.altKm >= 1 ? `${s.altKm.toFixed(1)} km` : `${Math.round(s.altKm * 1000)} m`,
          speedMs: Number(s.speedMs.toFixed(1)),
          heatC: Math.round(s.heatC),
          fuel: Math.round(s.fuel),
        }));
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [showLesson]);

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="火星第 2 关前置微课堂 · 火星稀薄大气 × 恐怖七分钟三段减速"
        title="最惊险的火星着陆：隔热盾 → 超音速巨伞 → 0.38g 反推！"
        speaker="commander"
        audioId="ep2_s2_lesson"
        audioFile="ep2/ep2_s2_lesson.mp3"
        fallbackText="欢迎来到火星着陆最刺激的恐怖七分钟！火星大气只有地球百分之一，稀薄得光靠降落伞刹不住，却又厚得能让飞船摩擦烧到一千六百度！所以呦呦舰长要依次完成三段接力：先开陶瓷防热大底，高度降到三十千米以下开超音速巨伞，最后四千米以下抛伞点喷反推火箭，在零点三八倍重力下稳稳落地！"
        visual={<AtmosphereCompareMicroLab />}
        bulletPoints={[
          {
            icon: '🔥',
            title: '第一段：陶瓷防热盾扛住 1,600°C',
            text: '冲进火星大气立刻点【展开防热大底】，让高速气流把 5,400 m/s 狂降下来！',
          },
          {
            icon: '🪂🚀',
            title: '第二/三段：30 km 开巨伞 → 4 km 抛伞反推',
            text: '高度低于 30 km 开超音速巨伞，低于 4 km 抛伞改按【反推刹车 / 空格】，把落地速度压到 ≤ 9 m/s！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部大字号遥测仪表 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-panel rounded-2xl p-3.5 text-center border border-sky-400/40">
          <div className="text-sm font-bold text-slate-300">距火星表面高度</div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-sky-300">
            {hud.altDisplay}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-3.5 text-center border border-amber-400/45">
          <div className="text-sm font-bold text-slate-300">当前下降速度</div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-amber-300">
            {hud.speedMs} m/s
          </div>
        </div>
        <div
          className={`glass-panel rounded-2xl p-3.5 text-center border ${
            hud.heatC > 1200 ? 'border-rose-400 bg-rose-950/45' : 'border-orange-400/40'
          }`}
        >
          <div className="text-sm font-bold text-slate-300">外壳摩擦温度</div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-orange-300">
            {hud.heatC}°C
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-3.5 text-center border border-emerald-400/40">
          <div className="text-sm font-bold text-slate-300">反推燃料 (0.38g)</div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-emerald-300">
            {hud.fuel}%
          </div>
        </div>
      </div>

      {/* 实景驾驶窗 Canvas */}
      <div className="glass-panel rounded-3xl overflow-hidden border-2 border-rose-400/50 relative">
        <canvas ref={canvasRef} className="w-full h-[290px] sm:h-[340px] block" />
        <div className="absolute top-3 left-3 right-3 flex justify-between pointer-events-none">
          <span className="px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-rose-400/50 text-sm text-rose-200 font-bold">
            🔴 火星恐怖七分钟 · 0.38g（3.72 m/s²）
          </span>
          <div className="flex gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => setShowLesson(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-600 text-sm font-bold text-sky-200 cursor-pointer"
            >
              🔄 对比大气
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-600 text-sm font-bold text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重飞</span>
            </button>
          </div>
        </div>
      </div>

      {/* 底部三段接力操控面板 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4 border-2 border-amber-400/45">
        <p className="text-base sm:text-lg text-center font-bold text-amber-100 leading-relaxed">
          {hud.feedback}
        </p>

        {hud.phase === 'ready' && (
          <button
            type="button"
            onClick={startEntry}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-extrabold text-lg flex items-center justify-center gap-2 shadow-xl cursor-pointer active:scale-[0.98]"
          >
            <ArrowDownCircle className="w-6 h-6" />
            <span>🔥 开始冲入火星大气层（进入恐怖七分钟）</span>
          </button>
        )}

        {(hud.phase === 'shield' || hud.phase === 'chute') && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={activateShield}
              disabled={hud.shieldOn}
              className={`py-4 px-4 rounded-2xl font-extrabold text-base sm:text-lg border-2 flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                hud.shieldOn
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 cursor-default'
                  : 'bg-orange-500/45 hover:bg-orange-500/60 border-orange-300 text-white animate-pulse'
              }`}
            >
              <Shield className="w-5 h-5" />
              <span>{hud.shieldOn ? '✅ 1. 防热大底已就位' : '🔥 1. 展开陶瓷防热大底'}</span>
            </button>

            <button
              type="button"
              onClick={deployChute}
              disabled={hud.chuteOn || !hud.shieldOn}
              className={`py-4 px-4 rounded-2xl font-extrabold text-base sm:text-lg border-2 flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                hud.chuteOn
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 cursor-default'
                  : hud.shieldOn
                    ? 'bg-amber-500/45 hover:bg-amber-500/60 border-amber-300 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{hud.chuteOn ? '✅ 2. 超音速巨伞已开' : '🪂 2. 低于 30km 开巨伞'}</span>
            </button>

            <button
              type="button"
              onClick={switchToRetro}
              disabled={!hud.chuteOn}
              className={`py-4 px-4 rounded-2xl font-extrabold text-base sm:text-lg border-2 flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                hud.chuteOn
                  ? 'bg-sky-500/45 hover:bg-sky-500/60 border-sky-300 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Flame className="w-5 h-5" />
              <span>🚀 3. 低于 4km 抛伞反推</span>
            </button>
          </div>
        )}

        {hud.phase === 'retro' && (
          <button
            type="button"
            onPointerDown={() => {
              thrustRef.current = true;
            }}
            onPointerUp={() => {
              thrustRef.current = false;
            }}
            onPointerLeave={() => {
              thrustRef.current = false;
            }}
            className="w-full py-5 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-amber-500 active:from-amber-400 active:to-rose-500 border-2 border-white/60 text-white font-extrabold text-xl flex items-center justify-center gap-3 shadow-2xl cursor-pointer select-none"
          >
            <Flame className="w-7 h-7" />
            <span>按住 0.38g 反推火箭刹车（落地 ≤ 9.0 m/s，电脑可按空格）</span>
          </button>
        )}

        {hud.phase === 'failed' && (
          <button
            type="button"
            onClick={resetSim}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>复位安全气囊，重新挑战三段减速！</span>
          </button>
        )}

        {hud.phase === 'landed' && (
          <button
            type="button"
            onClick={onComplete}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white font-extrabold text-lg flex items-center justify-center gap-2 shadow-xl cursor-pointer active:scale-[0.98]"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>观看《恐怖七分钟 · 冲破火星大气层》29 秒三镜头大片！</span>
          </button>
        )}
      </div>

      {hud.phase === 'landed' && (
        <BonusChallengeCard episode={2} stageNum={2} onStarEarned={onStarEarned} />
      )}
      <LaikiKnowledgeDrawer episode={2} stageNum={2} />
    </div>
  );
};
