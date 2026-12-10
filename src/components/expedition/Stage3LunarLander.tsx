import React, { useEffect, useRef, useState } from 'react';
import { Flame, ArrowLeft, ArrowRight, RotateCcw, CheckCircle2, Globe, Moon } from 'lucide-react';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { PreLessonBriefing } from './PreLessonBriefing';
import { LaikiKnowledgeDrawer } from './LaikiKnowledgeDrawer';
import { BonusChallengeCard } from './BonusChallengeCard';

interface Stage3LunarLanderProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 第 3 关前置微实验：5 秒互动“地球 vs 月球：重锤与羽毛同时下落实验”
 */
const GalileoDropMicroLab: React.FC = () => {
  const [dropped, setDropped] = useState(false);

  const handleToggle = () => {
    audioEngine.playClick();
    setDropped((v) => !v);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：重现 1971 年阿波罗 15 号月球经典实验！
        </div>
        <button
          type="button"
          onClick={handleToggle}
          className="px-4 py-2 rounded-xl bg-sky-500/35 hover:bg-sky-500/50 border-2 border-sky-400 text-white font-extrabold text-base cursor-pointer active:scale-95"
        >
          {dropped ? '⬆️ 复位重放一遍' : '⬇️ 同时松手释放锤子与羽毛！'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* 地球组 */}
        <div className="rounded-2xl bg-slate-900/90 border border-sky-400/45 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-base font-extrabold text-sky-200">🌍 地球（有空气 · g = 9.8 m/s²）</span>
          </div>
          <div className="relative h-28 rounded-xl bg-slate-950/90 border border-slate-700 overflow-hidden px-8">
            <div
              className="absolute left-1/4 text-3xl transition-all ease-in"
              style={{
                top: dropped ? '72%' : '8%',
                transitionDuration: dropped ? '480ms' : '150ms',
              }}
            >
              🔨
            </div>
            <div
              className="absolute right-1/4 text-3xl transition-all ease-out"
              style={{
                top: dropped ? '72%' : '8%',
                transitionDuration: dropped ? '1850ms' : '150ms',
              }}
            >
              🪶
            </div>
            <div className="absolute bottom-0 inset-x-0 h-2 bg-sky-600/60" />
          </div>
          <p className="text-sm text-slate-300">
            地球重力强、下落飞快；空气阻力托住羽毛，所以铁锤先砸地，羽毛慢慢飘。
          </p>
        </div>

        {/* 月球组 */}
        <div className="rounded-2xl bg-slate-900/90 border border-amber-400/45 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-base font-extrabold text-amber-200">🌙 月球（全真空 · g = 1.62 m/s²）</span>
          </div>
          <div className="relative h-28 rounded-xl bg-slate-950/90 border border-slate-700 overflow-hidden px-8">
            <div
              className="absolute left-1/4 text-3xl transition-all ease-in"
              style={{
                top: dropped ? '72%' : '8%',
                transitionDuration: dropped ? '1250ms' : '150ms',
              }}
            >
              🔨
            </div>
            <div
              className="absolute right-1/4 text-3xl transition-all ease-in"
              style={{
                top: dropped ? '72%' : '8%',
                transitionDuration: dropped ? '1250ms' : '150ms',
              }}
            >
              🪶
            </div>
            <div className="absolute bottom-0 inset-x-0 h-2 bg-slate-400/70" />
          </div>
          <p className="text-sm text-slate-300">
            月球完全真空且引力只有地球的 1/6！锤子和羽毛竟然<strong>并排缓缓同时触地</strong>！
          </p>
        </div>
      </div>
    </div>
  );
};

export const Stage3LunarLander: React.FC<Stage3LunarLanderProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);
  const [gravityMode, setGravityMode] = useState<'moon' | 'earth'>('moon');
  const gravityModeRef = useRef<'moon' | 'earth'>('moon');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const controlsRef = useRef({ thrust: false, left: false, right: false });
  const simRef = useRef({
    x: 0.48,
    y: 0.12,
    vx: 0.032,
    vy: 0.018,
    fuel: 100,
    status: 'flying' as 'flying' | 'landed' | 'bounced',
    stars: Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.8 + Math.random() * 1.6,
    })),
  });

  const [hud, setHud] = useState({
    altitude: 120,
    vSpeed: 0.5,
    fuel: 100,
    status: 'flying' as 'flying' | 'landed' | 'bounced',
    feedback:
      '避开左侧陨石坑与右侧巨石区！按住【反推点火 / 空格键】轻点刹车，以 ≤ 4.2 m/s 稳稳停进绿色平坦靶心！',
  });

  const resetLander = (modeOverride?: 'moon' | 'earth') => {
    const activeMode = modeOverride ?? gravityModeRef.current;
    audioEngine.playClick();
    simRef.current = {
      ...simRef.current,
      x: 0.42 + Math.random() * 0.16,
      y: 0.12,
      vx: (Math.random() - 0.5) * 0.038,
      vy: 0.015,
      fuel: 100,
      status: 'flying',
    };
    setHud({
      altitude: 120,
      vSpeed: 0.5,
      fuel: 100,
      status: 'flying',
      feedback:
        activeMode === 'earth'
          ? '🌍 正在演示【地球 9.8 m/s² 强重力】！感受下坠有多猛（6 倍于月球）——正式通关请切回【🌙 月球 1/6g】！'
          : '避开左侧陨石坑与右侧巨石区！按住【反推点火 / 空格键】轻点刹车，以 ≤ 4.2 m/s 稳稳停进绿色平坦靶心！',
    });
  };

  const handleSwitchGravity = (nextMode: 'moon' | 'earth') => {
    gravityModeRef.current = nextMode;
    setGravityMode(nextMode);
    resetLander(nextMode);
    if (nextMode === 'earth') {
      speechEngine.speak(
        'ep1_s3_earth_mode',
        '汪呜！你切到了地球强重力对比演示，引力突然变成月球六倍大啦！体验完记得切回月球六分之一重力完成正式着陆哦！',
        'ep1/ep1_s3_earth_mode.mp3',
        false,
      );
    }
  };

  // 键盘事件支持（桌面端体验超丝滑）
  useEffect(() => {
    if (showLesson) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        controlsRef.current.thrust = true;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        controlsRef.current.left = true;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        controlsRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        controlsRef.current.thrust = false;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        controlsRef.current.left = false;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        controlsRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [showLesson]);

  // 60fps 月球 1/6g vs 地球 1g 物理仿真与 Canvas 渲染
  useEffect(() => {
    if (showLesson) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;

    const GROUND_Y = 0.82;
    const PAD_X_MIN = 0.36;
    const PAD_X_MAX = 0.64;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const s = simRef.current;
      const c = controlsRef.current;
      const isEarth = gravityModeRef.current === 'earth';

      if (s.status === 'flying') {
        // 月球 1.62 m/s² 舒缓轻重力 vs 地球 9.8 m/s² (6 倍体验)
        const gravity = isEarth ? 0.24 : 0.055;
        s.vy += gravity * dt;

        if (c.thrust && s.fuel > 0) {
          s.vy -= 0.145 * dt;
          s.fuel = Math.max(0, s.fuel - 15 * dt);
          audioEngine.playThrusterPulse();
        }
        if (c.left && s.fuel > 0) {
          s.vx -= 0.095 * dt;
          s.fuel = Math.max(0, s.fuel - 5 * dt);
        }
        if (c.right && s.fuel > 0) {
          s.vx += 0.095 * dt;
          s.fuel = Math.max(0, s.fuel - 5 * dt);
        }

        s.vx *= 0.992;
        s.x = Math.max(0.08, Math.min(0.92, s.x + s.vx * dt));
        s.y += s.vy * dt;

        if (s.y < 0.06) {
          s.y = 0.06;
          s.vy = Math.max(0, s.vy);
        }

        // 触地检测
        if (s.y >= GROUND_Y) {
          s.y = GROUND_Y;
          const touchSpeedMs = Math.abs(s.vy * 42);
          const onPad = s.x >= PAD_X_MIN && s.x <= PAD_X_MAX;
          const hitCrater = s.x < PAD_X_MIN;

          if (!isEarth && touchSpeedMs <= 4.4 && onPad) {
            s.status = 'landed';
            s.vx = 0;
            s.vy = 0;
            audioEngine.playVictoryFanfare();
            speechEngine.speak(
              'ep1_s3_success',
              '汪呜！完美软着陆！呦呦舰长避开陨石坑与巨石，稳稳停在南极平坦靶心，快去挑战下方加分题或者打开舱门吧！',
              'ep1/ep1_s3_success.mp3',
              false,
            );
            setHud({
              altitude: 0,
              vSpeed: Number(touchSpeedMs.toFixed(1)),
              fuel: Math.round(s.fuel),
              status: 'landed',
              feedback: `🎉 完美软着陆！落地速度仅 ${touchSpeedMs.toFixed(1)} m/s（≤ 4.2 m/s），精准避障停进月球南极平坦靶心！`,
            });
          } else {
            s.status = 'bounced';
            audioEngine.playImpactExplosion(0.55);
            speechEngine.speak(
              'ep1_s3_crash',
              '咚！安全演习气囊弹出来接住我们啦！快靠近地面时轻轻点按反推引擎刹车，咱们再来一次！',
              'ep1/ep1_s3_crash.mp3',
              false,
            );
            const reason = isEarth
              ? `感受到了吗？地球 9.8 m/s² 引力是月球的 6 倍，登月舱反推根本刹不住！快切回【🌙 月球 1/6g 正式任务】再试！`
              : !onPad
                ? hitCrater
                  ? '飞船偏到左侧【陡峭环形山陨石坑】里啦！用右移键对准中间绿色平坦高地靶心！'
                  : '飞船撞上右侧【巨石斜坡危险区】啦！用左移键对准中间绿色平坦高地靶心！'
                : `落地速度 ${touchSpeedMs.toFixed(1)} m/s 偏快了一点，安全气囊已弹开！记得贴近地面时轻点反推刹车！`;
            setHud({
              altitude: 0,
              vSpeed: Number(touchSpeedMs.toFixed(1)),
              fuel: Math.round(s.fuel),
              status: 'bounced',
              feedback: `🛡️ ${reason}`,
            });
          }
        }
      }

      // 渲染月球南极地形避障 Canvas
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 深空背景
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, isEarth ? '#0c1b3a' : '#02050d');
      bg.addColorStop(0.8, isEarth ? '#1d4ed8' : '#0b1426');
      bg.addColorStop(1, '#1e293b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 闪烁星空
      ctx.fillStyle = '#e2e8f0';
      for (const st of s.stars) {
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(now * 0.002 + st.x * 20);
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 远处蔚蓝地球升起
      if (!isEarth) {
        const earthX = w * 0.84;
        const earthY = h * 0.24;
        const earthR = Math.min(w, h) * 0.12;
        const earthGrad = ctx.createRadialGradient(
          earthX - earthR * 0.3,
          earthY - earthR * 0.3,
          earthR * 0.1,
          earthX,
          earthY,
          earthR,
        );
        earthGrad.addColorStop(0, '#7dd3fc');
        earthGrad.addColorStop(0.55, '#2563eb');
        earthGrad.addColorStop(1, '#0f172a');
        ctx.save();
        ctx.shadowBlur = 24;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
        ctx.fillStyle = earthGrad;
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 月球地形：左侧深坑 + 中间平坦高地 + 右侧巨石堆
      const gy = GROUND_Y * h + 16;
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, gy - 8);
      ctx.lineTo(w * 0.12, gy + 16); // 左侧深陨石坑
      ctx.lineTo(w * 0.24, gy + 12);
      ctx.lineTo(w * PAD_X_MIN, gy);
      ctx.lineTo(w * PAD_X_MAX, gy); // 平坦着陆靶心
      ctx.lineTo(w * 0.74, gy - 18); // 右侧巨石山坡
      ctx.lineTo(w * 0.84, gy - 8);
      ctx.lineTo(w * 0.92, gy - 20);
      ctx.lineTo(w, gy - 4);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // 左侧陨石坑与右侧巨石警示标注
      ctx.font = 'bold 13px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fda4af';
      ctx.fillText('⚠️ 危险陨石深坑', w * 0.18, gy + 30);
      ctx.fillText('⚠️ 巨石嶙峋斜坡', w * 0.82, gy + 30);

      // 发光绿色南极靶心着陆坪
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 5;
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#34d399';
      ctx.beginPath();
      ctx.moveTo(w * PAD_X_MIN, gy);
      ctx.lineTo(w * PAD_X_MAX, gy);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 雷达引导虚线
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, gy - 6);
      ctx.lineTo(w * 0.5, gy - 110);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#6ee7b7';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText('🎯 平坦向阳着陆靶心', w * 0.5, gy + 26);

      // 绘制呦呦的星际着陆器
      const lx = s.x * w;
      const ly = s.y * h;

      // 主反推火焰
      if (s.status === 'flying' && c.thrust && s.fuel > 0) {
        const flameH = 20 + Math.random() * 16;
        const fGrad = ctx.createLinearGradient(lx, ly + 15, lx, ly + 15 + flameH);
        fGrad.addColorStop(0, '#e0f2fe');
        fGrad.addColorStop(0.4, '#38bdf8');
        fGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.moveTo(lx - 10, ly + 15);
        ctx.lineTo(lx + 10, ly + 15);
        ctx.lineTo(lx, ly + 15 + flameH);
        ctx.closePath();
        ctx.fill();
      }

      // 弹跳气囊
      if (s.status === 'bounced') {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(lx, ly + 4, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 着陆支架
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(lx - 10, ly + 8);
      ctx.lineTo(lx - 19, ly + 18);
      ctx.moveTo(lx + 10, ly + 8);
      ctx.lineTo(lx + 19, ly + 18);
      ctx.stroke();

      // 飞船主体舱
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(lx - 15, ly - 15, 30, 25, 8);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 蓝色舷窗
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(lx, ly - 3, 7, 0, Math.PI * 2);
      ctx.fill();

      // 定期同步遥测 HUD
      hudTimer += dt;
      if (hudTimer > 0.08 && s.status === 'flying') {
        hudTimer = 0;
        const alt = Math.max(0, Math.round(((GROUND_Y - s.y) / (GROUND_Y - 0.12)) * 120));
        const vs = Math.max(0, Number((s.vy * 42).toFixed(1)));
        setHud((prev) => ({
          ...prev,
          altitude: alt,
          vSpeed: vs,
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
        badge="第 3 关前置微课堂 · 伽利略真空实验 × 牛顿反作用力 × 1/6g 轻重力"
        title="驾驶登月舱避障软着陆：为什么月球重力只有地球 1/6？"
        speaker="commander"
        audioId="ep1_s3_lesson"
        audioFile="ep1/ep1_s3_lesson.mp3"
        fallbackText="在真空的月球上，铁锤和羽毛会同时落地；月球引力加速度是每秒平方一点六二米，只有地球九点八的六分之一！点按反推火箭产生向上的反作用力，避开左侧陨石坑与右侧巨石，稳稳停进绿色平坦靶心吧！"
        visual={<GalileoDropMicroLab />}
        bulletPoints={[
          {
            icon: '⚖️',
            title: '实时对比：地球 9.8 vs 月球 1.62 m/s²',
            text: '待会儿驾驶舱里还可以一键体验“地球 1g 强重力”下坠有多快，再切回“月球 1/6g”感受轻飘飘的太空刹车！',
          },
          {
            icon: '🎯',
            title: '选址避障 + 安全软着陆',
            text: '电脑按【空格 / ← / →】，iPad 按底部大按钮；避开陨石坑和巨石，以 ≤ 4.2 m/s 停在绿色靶心即通关！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部大字号遥测仪表盘 + 重力对比一键切换 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-panel rounded-2xl p-3.5 text-center border border-sky-400/40">
          <div className="text-sm font-bold text-slate-300">距月面高度</div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-sky-300 mt-0.5">
            {hud.altitude} m
          </div>
        </div>

        <div
          className={`glass-panel rounded-2xl p-3.5 text-center border-2 ${
            hud.vSpeed > 4.2 ? 'border-rose-400/80 bg-rose-950/50' : 'border-emerald-400/60'
          }`}
        >
          <div className="text-sm font-bold text-slate-300">下降速度（安全 ≤ 4.2）</div>
          <div
            className={`text-2xl sm:text-3xl font-mono font-extrabold mt-0.5 ${
              hud.vSpeed > 4.2 ? 'text-rose-300' : 'text-emerald-300'
            }`}
          >
            {hud.vSpeed.toFixed(1)} m/s
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-3.5 text-center border border-amber-400/40">
          <div className="text-sm font-bold text-slate-300">反推燃料余量</div>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-amber-300 mt-0.5">
            {hud.fuel}%
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-3.5 text-center border border-purple-400/45">
          <div className="text-sm font-bold text-slate-300">当前重力加速度 g</div>
          <div
            className={`text-xl sm:text-2xl font-mono font-extrabold mt-1 ${
              gravityMode === 'earth' ? 'text-rose-300' : 'text-purple-200'
            }`}
          >
            {gravityMode === 'earth' ? '9.80 m/s² (1g)' : '1.62 m/s² (1/6g)'}
          </div>
        </div>
      </div>

      {/* 重力对比实验切换条 */}
      <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 border border-slate-700/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSwitchGravity('moon')}
            className={`px-4 py-2 rounded-xl text-base font-extrabold flex items-center gap-1.5 border-2 cursor-pointer transition-all ${
              gravityMode === 'moon'
                ? 'bg-emerald-500/30 border-emerald-400 text-white'
                : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>🌙 月球 1/6g（1.62 m/s² · 正式着陆）</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchGravity('earth')}
            className={`px-4 py-2 rounded-xl text-base font-extrabold flex items-center gap-1.5 border-2 cursor-pointer transition-all ${
              gravityMode === 'earth'
                ? 'bg-rose-500/30 border-rose-400 text-white'
                : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>🌍 试体验地球 1g（9.8 m/s² 对比）</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLesson(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sm font-bold text-sky-200 cursor-pointer"
          >
            🔄 锤子羽毛实验
          </button>
          <button
            type="button"
            onClick={() => resetLander()}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重飞</span>
          </button>
        </div>
      </div>

      {/* 实景驾驶窗 Canvas */}
      <div className="glass-panel rounded-3xl overflow-hidden border-2 border-sky-400/50 relative">
        <canvas ref={canvasRef} className="w-full h-[310px] sm:h-[370px] block" />
      </div>

      {/* 底部驾驶操控台 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5 border border-sky-400/40">
        <div className="text-base sm:text-lg text-center font-bold text-sky-100 leading-relaxed">
          {hud.feedback}
        </div>

        {hud.status === 'landed' ? (
          <button
            type="button"
            onClick={onComplete}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white font-extrabold text-lg flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-500/30 cursor-pointer active:scale-[0.98]"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>打开登月舱门 · 观看《踏足静海》电影大片！</span>
          </button>
        ) : hud.status === 'bounced' ? (
          <button
            type="button"
            onClick={() => resetLander()}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <RotateCcw className="w-5 h-5" />
            <span>收起安全气囊，再来一次完美软着陆！</span>
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            <button
              type="button"
              onPointerDown={() => {
                controlsRef.current.left = true;
              }}
              onPointerUp={() => {
                controlsRef.current.left = false;
              }}
              onPointerLeave={() => {
                controlsRef.current.left = false;
              }}
              className="py-4 rounded-2xl bg-slate-800/90 active:bg-sky-500/45 border-2 border-slate-600 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-1.5 cursor-pointer select-none"
            >
              <ArrowLeft className="w-6 h-6" />
              <span className="hidden sm:inline">左移</span>
            </button>

            <button
              type="button"
              onPointerDown={() => {
                controlsRef.current.thrust = true;
              }}
              onPointerUp={() => {
                controlsRef.current.thrust = false;
              }}
              onPointerLeave={() => {
                controlsRef.current.thrust = false;
              }}
              className="col-span-2 py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-amber-500 active:from-amber-400 active:to-orange-500 border-2 border-white/50 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shadow-xl shadow-sky-500/25 cursor-pointer select-none"
            >
              <Flame className="w-6 h-6" />
              <span>按住反推点火（空格键）</span>
            </button>

            <button
              type="button"
              onPointerDown={() => {
                controlsRef.current.right = true;
              }}
              onPointerUp={() => {
                controlsRef.current.right = false;
              }}
              onPointerLeave={() => {
                controlsRef.current.right = false;
              }}
              className="py-4 rounded-2xl bg-slate-800/90 active:bg-sky-500/45 border-2 border-slate-600 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-1.5 cursor-pointer select-none"
            >
              <span className="hidden sm:inline">右移</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {/* 通关后解锁：高阶物理力学加分题 */}
      {hud.status === 'landed' && (
        <BonusChallengeCard stageNum={3} onStarEarned={onStarEarned} />
      )}

      {/* 本关硬核小百科抽屉 */}
      <LaikiKnowledgeDrawer stageNum={3} />
    </div>
  );
};
