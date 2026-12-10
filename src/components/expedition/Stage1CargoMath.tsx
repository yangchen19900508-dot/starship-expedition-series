import React, { useState } from 'react';
import {
  Rocket,
  AlertTriangle,
  CheckCircle2,
  Minus,
  Plus,
  Scale,
  ArrowLeftRight,
  Flame,
} from 'lucide-react';
import { CargoSide, EP1_CONSTANTS, EP1_EQUIPMENT } from '../../data/episode1Data';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { PreLessonBriefing } from './PreLessonBriefing';
import { SpeakButton } from './SpeakButton';
import { LaikiKnowledgeDrawer } from './LaikiKnowledgeDrawer';
import { BonusChallengeCard } from './BonusChallengeCard';

interface Stage1CargoMathProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 第 1 关前置微实验：5 秒互动“火箭质心跷跷板”
 */
const SeesawMicroLab: React.FC = () => {
  const [leftBlocks, setLeftBlocks] = useState(3);
  const [rightBlocks, setRightBlocks] = useState(1);
  const diff = rightBlocks - leftBlocks;
  const tiltDeg = Math.max(-16, Math.min(16, diff * 6));
  const balanced = Math.abs(diff) === 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：点按按钮，把火箭左右两侧砝码调平！
        </div>
        <span
          className={`text-sm font-extrabold px-3 py-1 rounded-full border ${
            balanced
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400/60 text-rose-200'
          }`}
        >
          {balanced
            ? '✅ 质心完全居中！火箭笔直升空！'
            : diff < 0
              ? '⚠️ 左侧太重，火箭往左歪啦！'
              : '⚠️ 右侧太重，火箭往右歪啦！'}
        </span>
      </div>

      <div className="flex flex-col items-center py-2">
        <div
          className="w-full max-w-md h-3 rounded-full bg-gradient-to-r from-sky-400 via-white to-purple-400 relative transition-transform duration-300 flex items-center justify-between px-4"
          style={{ transform: `rotate(${tiltDeg}deg)` }}
        >
          <div className="-mt-10 flex gap-1">
            {Array.from({ length: leftBlocks }).map((_, i) => (
              <span
                key={i}
                className="w-7 h-7 rounded-lg bg-sky-500 border border-white/60 text-sm font-bold text-white flex items-center justify-center shadow"
              >
                📦
              </span>
            ))}
          </div>
          <div className="-mt-12 text-3xl select-none">🚀</div>
          <div className="-mt-10 flex gap-1">
            {Array.from({ length: rightBlocks }).map((_, i) => (
              <span
                key={i}
                className="w-7 h-7 rounded-lg bg-purple-500 border border-white/60 text-sm font-bold text-white flex items-center justify-center shadow"
              >
                📦
              </span>
            ))}
          </div>
        </div>
        <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-b-[18px] border-l-transparent border-r-transparent border-b-amber-400 mt-1" />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            audioEngine.playHydraulicLock();
            setLeftBlocks((v) => (v >= 4 ? 1 : v + 1));
          }}
          className="px-4 py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/60 text-base font-bold text-white cursor-pointer active:scale-95"
        >
          调整左侧货物（当前 {leftBlocks} 箱）
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playHydraulicLock();
            setRightBlocks((v) => (v >= 4 ? 1 : v + 1));
          }}
          className="px-4 py-2 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/60 text-base font-bold text-white cursor-pointer active:scale-95"
        >
          调整右侧货物（当前 {rightBlocks} 箱）
        </button>
      </div>
    </div>
  );
};

export const Stage1CargoMath: React.FC<Stage1CargoMathProps> = ({ onComplete, onStarEarned }) => {
  const [showLesson, setShowLesson] = useState(true);

  // 生存补给由呦呦自己用乘法算完后加减装载
  const [waterKg, setWaterKg] = useState(45);
  const [foodKg, setFoodKg] = useState(30);
  const [oxygenKg, setOxygenKg] = useState(45);

  // 生存补给左右舱位置（默认水/食在左，氧在右，方便孩子亲手调平）
  const [supplySides, setSupplySides] = useState<Record<'water' | 'food' | 'oxygen', CargoSide>>({
    water: 'left',
    food: 'left',
    oxygen: 'right',
  });

  // 默认多勾一个重物让呦呦体验配重决策
  const [selectedGear, setSelectedGear] = useState<string[]>([
    'lunar_rover',
    'ice_drill',
    'extra_battery',
  ]);

  // 科研装备左右舱位置
  const [gearSides, setGearSides] = useState<Record<string, CargoSide>>(() =>
    EP1_EQUIPMENT.reduce(
      (acc, item) => ({ ...acc, [item.id]: item.defaultSide }),
      {} as Record<string, CargoSide>,
    ),
  );

  const [testResult, setTestResult] = useState<{
    status: 'idle' | 'overweight' | 'imbalance' | 'under_supply' | 'missing_core' | 'success';
    message: string;
  }>({ status: 'idle', message: '' });

  const [shakeRocket, setShakeRocket] = useState(false);

  // 计算左右舱重量与总重
  const leftSupply =
    (supplySides.water === 'left' ? waterKg : 0) +
    (supplySides.food === 'left' ? foodKg : 0) +
    (supplySides.oxygen === 'left' ? oxygenKg : 0);
  const rightSupply = waterKg + foodKg + oxygenKg - leftSupply;

  let leftGear = 0;
  let rightGear = 0;
  for (const item of EP1_EQUIPMENT) {
    if (!selectedGear.includes(item.id)) continue;
    if (gearSides[item.id] === 'left') leftGear += item.weight;
    else rightGear += item.weight;
  }

  const leftTotal = leftSupply + leftGear;
  const rightTotal = rightSupply + rightGear;
  const supplyWeight = waterKg + foodKg + oxygenKg;
  const gearWeight = leftGear + rightGear;
  const totalWeight = supplyWeight + gearWeight;
  const imbalanceKg = Math.abs(leftTotal - rightTotal);
  const isBalanced = imbalanceKg <= EP1_CONSTANTS.MAX_IMBALANCE_KG;
  const isOverweight = totalWeight > EP1_CONSTANTS.MAX_PAYLOAD_KG;
  const weightRatio = Math.min(130, (totalWeight / EP1_CONSTANTS.MAX_PAYLOAD_KG) * 100);
  const tiltDeg = Math.max(-14, Math.min(14, ((rightTotal - leftTotal) / 250) * 10));

  // 火箭方程启蒙估算：约每 1 kg 有效载荷需 ~10.5 kg 起飞推进剂
  const estimatedFuelKg = Math.round(totalWeight * 10.5);

  const toggleGear = (id: string) => {
    audioEngine.playHydraulicLock();
    setTestResult({ status: 'idle', message: '' });
    setSelectedGear((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const flipGearSide = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    audioEngine.playHydraulicLock();
    setTestResult({ status: 'idle', message: '' });
    setGearSides((prev) => ({
      ...prev,
      [id]: prev[id] === 'left' ? 'right' : 'left',
    }));
  };

  const flipSupplySide = (key: 'water' | 'food' | 'oxygen') => {
    audioEngine.playHydraulicLock();
    setTestResult({ status: 'idle', message: '' });
    setSupplySides((prev) => ({
      ...prev,
      [key]: prev[key] === 'left' ? 'right' : 'left',
    }));
  };

  const adjustSupply = (
    setter: React.Dispatch<React.SetStateAction<number>>,
    delta: number,
    min = 0,
    max = 180,
  ) => {
    audioEngine.playClick();
    setTestResult({ status: 'idle', message: '' });
    setter((v) => Math.max(min, Math.min(max, v + delta)));
  };

  const runWeightTest = () => {
    // 1. 检查是否超重
    if (isOverweight) {
      const over = totalWeight - EP1_CONSTANTS.MAX_PAYLOAD_KG;
      audioEngine.playImpactExplosion(0.6);
      setShakeRocket(true);
      window.setTimeout(() => setShakeRocket(false), 900);
      setTestResult({
        status: 'overweight',
        message: `💥 轰隆！火箭离地半米又一屁股坐回发射台啦！当前总重 ${totalWeight} kg，比推力上限 1,000 kg 超重了 ${over} kg！快卸掉非必需装备！`,
      });
      speechEngine.speak(
        'ep1_s1_overweight',
        `哎呀，火箭超重了 ${over} 千克，快减掉一件非必需装备吧！`,
        'ep1/ep1_s1_overweight.mp3',
        false,
      );
      return;
    }

    // 2. 检查 6 天生存补给乘法是否达标
    if (
      waterKg < EP1_CONSTANTS.REQUIRED_WATER_KG ||
      foodKg < EP1_CONSTANTS.REQUIRED_FOOD_KG ||
      oxygenKg < EP1_CONSTANTS.REQUIRED_OXYGEN_KG
    ) {
      audioEngine.playClick();
      const hints: string[] = [];
      if (waterKg < EP1_CONSTANTS.REQUIRED_WATER_KG) hints.push('饮用水不够（6 天 × 15 kg = ?）');
      if (foodKg < EP1_CONSTANTS.REQUIRED_FOOD_KG) hints.push('太空食物不够（6 天 × 10 kg = ?）');
      if (oxygenKg < EP1_CONSTANTS.REQUIRED_OXYGEN_KG) hints.push('氧气罐不够（6 天 × 15 kg = ?）');
      setTestResult({
        status: 'under_supply',
        message: `⚠️ 来奇雷达报警：${hints.join('；')}！往返 6 天中途会断补给哦！`,
      });
      speechEngine.speak(
        'ep1_s1_under_supply',
        '汪呜，六天的水、食物或者氧气没带够哦，咱们再用乘法仔细算一遍！',
        'ep1/ep1_s1_under_supply.mp3',
        false,
      );
      return;
    }

    // 3. 检查 3 件核心科研设备是否齐全
    const missingCore = EP1_EQUIPMENT.filter(
      (g) => g.required && !selectedGear.includes(g.id),
    );
    if (missingCore.length > 0) {
      audioEngine.playClick();
      setTestResult({
        status: 'missing_core',
        message: `🔍 漏掉了核心登月装备：「${missingCore.map((m) => m.name).join('、')}」！没有它可完不成南极找水冰和防 300°C 温差的任务哦！`,
      });
      speechEngine.speak(
        'ep1_s1_missing_core',
        '汪呜，还有任务必备的核心装备没有装上船呢，快检查一下装备清单！',
        'ep1/ep1_s1_missing_core.mp3',
        false,
      );
      return;
    }

    // 4. 检查左右货舱质心是否平衡（差值 ≤ 80 kg）
    if (!isBalanced) {
      audioEngine.playImpactExplosion(0.45);
      setShakeRocket(true);
      window.setTimeout(() => setShakeRocket(false), 900);
      setTestResult({
        status: 'imbalance',
        message: `⚖️ 火箭歪斜报警！左舱 ${leftTotal} kg，右舱 ${rightTotal} kg，相差 ${imbalanceKg} kg（安全要求相差 ≤ ${EP1_CONSTANTS.MAX_IMBALANCE_KG} kg）！点击货物旁的【⬅️左舱 / 右舱➡️】按钮调平质心！`,
      });
      speechEngine.speak(
        'ep1_s1_imbalance',
        '汪呜，火箭左右重量不平衡歪掉啦！把一两件补给或装备换到另一边，让左右重量差不超过八十千克吧！',
        'ep1/ep1_s1_imbalance.mp3',
        false,
      );
      return;
    }

    // 完美通关！
    audioEngine.playVictoryFanfare();
    setTestResult({
      status: 'success',
      message: `🎉 货舱配重与质心平衡满分通过！总重 ${totalWeight} kg ≤ 1,000 kg，左舱 ${leftTotal} kg / 右舱 ${rightTotal} kg（相差仅 ${imbalanceKg} kg），三大核心装备全部齐备！`,
    });
    speechEngine.speak(
      'ep1_s1_success',
      '太厉害啦呦呦舰长！货舱配重和质心完全平衡，真不愧是数学小达人！咱们可以先挑战一下下方的高阶加分题，或者直接前往燃料车间！',
      'ep1/ep1_s1_success.mp3',
      false,
    );
  };

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="第 1 关前置微课堂 · 数学统筹 × 质心杠杆 × 火箭方程"
        title="火箭货舱配重与质心平衡：让巨型火箭笔直冲天！"
        speaker="commander"
        audioId="ep1_s1_lesson"
        audioFile="ep1/ep1_s1_lesson.mp3"
        fallbackText="第一关任务简报：火箭起飞最大载重上限是一千千克，地月往返六天，每天消耗十五千克水、十千克食物、十五千克氧气。另外，火箭左右货舱必须配平，重量差不能超过八十千克，否则起飞会歪斜翻滚！"
        visual={<SeesawMicroLab />}
        bulletPoints={[
          {
            icon: '📐',
            title: '数学乘法算准 6 天补给',
            text: '地月往返 6 天：水每天 15 kg、食物每天 10 kg、氧气每天 15 kg。先用乘法算出每样至少要装多少千克！',
          },
          {
            icon: '⚖️',
            title: '左右货舱质心平衡 + 省重省油',
            text: '总重不能超 1,000 kg，而且左右两舱重量差必须 ≤ 80 kg！每多带 100 kg 杂物，火箭起飞就要多烧超过 1 吨燃料！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部双仪表盘：总重量红线 + 左右质心平衡仪 + 火箭方程燃料联动 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 border-2 border-sky-400/45 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-sky-400 shrink-0" />
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              火箭货舱总重天平 &amp; 左右质心平衡仪
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLesson(true)}
              className="text-sm font-bold px-3.5 py-2 rounded-xl bg-slate-800/90 border border-slate-600 text-sky-200 hover:text-white cursor-pointer"
            >
              🔄 重做前置微实验
            </button>
            <span
              className={`font-mono text-lg sm:text-xl font-extrabold px-3.5 py-1.5 rounded-xl border ${
                isOverweight
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200 animate-pulse'
                  : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
              }`}
            >
              总重：{totalWeight} / 1,000 kg
            </span>
          </div>
        </div>

        {/* 动态总重量进度条 */}
        <div className="space-y-2">
          <div className="relative h-6 rounded-full bg-slate-900/90 border border-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isOverweight
                  ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-red-600'
                  : 'bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400'
              }`}
              style={{ width: `${Math.min(100, weightRatio)}%` }}
            />
          </div>
          <div className="flex flex-wrap justify-between gap-2 text-sm sm:text-base text-slate-200 font-mono">
            <span>生存补给：{supplyWeight} kg</span>
            <span>科研装备：{gearWeight} kg</span>
            <span className={isOverweight ? 'text-rose-300 font-extrabold' : 'text-emerald-300 font-bold'}>
              {isOverweight
                ? `⚠️ 已超重 ${totalWeight - 1000} kg！`
                : `✅ 安全余量 ${1000 - totalWeight} kg`}
            </span>
          </div>
        </div>

        {/* 质心平衡可视化 + 火箭方程燃料估算联动 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          <div
            className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
              isBalanced
                ? 'bg-emerald-950/35 border-emerald-400/50'
                : 'bg-amber-950/35 border-amber-400/60'
            }`}
          >
            <div className="space-y-1">
              <div className="text-base font-extrabold text-white">
                ⚖️ 左右货舱质心（允许差值 ≤ {EP1_CONSTANTS.MAX_IMBALANCE_KG} kg）
              </div>
              <div className="text-sm sm:text-base font-mono text-slate-200">
                左舱 <strong className="text-sky-300">{leftTotal} kg</strong> ｜ 右舱{' '}
                <strong className="text-purple-300">{rightTotal} kg</strong> ｜ 相差{' '}
                <strong className={isBalanced ? 'text-emerald-300' : 'text-amber-300'}>
                  {imbalanceKg} kg
                </strong>
              </div>
            </div>
            <div className="flex flex-col items-center shrink-0 w-24">
              <div
                className="w-20 h-2.5 rounded-full bg-gradient-to-r from-sky-400 via-white to-purple-400 transition-transform duration-300"
                style={{ transform: `rotate(${tiltDeg}deg)` }}
              />
              <span className="text-xs font-bold mt-1.5 text-slate-200">
                {isBalanced ? '✅ 笔直' : leftTotal > rightTotal ? '⬅️ 偏左' : '➡️ 偏右'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl p-3.5 bg-slate-900/80 border border-orange-400/40 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-base font-extrabold text-amber-200 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>火箭方程联动 · 预计需消耗起飞燃料</span>
              </div>
              <div className="text-sm text-slate-300">
                载荷越轻越省燃料（约每 1 kg 载荷耗 10.5 kg 推进剂）
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl sm:text-2xl font-mono font-extrabold text-orange-300">
                {(estimatedFuelKg / 1000).toFixed(1)} 吨
              </div>
              <div className="text-xs font-mono text-slate-400">{estimatedFuelKg.toLocaleString()} kg</div>
            </div>
          </div>
        </div>
      </div>

      {/* 左右分栏主操作台（适配 iPad 横屏一屏视图） */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 左栏：6 天生存补给乘法配置台 */}
        <div className="glass-panel rounded-3xl p-5 space-y-3.5 border border-slate-700/75">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-lg font-extrabold text-sky-200">
              📦 步骤 1：乘法算 6 天补给 &amp; 分舱
            </h4>
            <span className="text-sm text-slate-300">点击左侧胶囊可换舱配平</span>
          </div>

          {(
            [
              {
                key: 'water' as const,
                label: '💧 饮用水（15 kg/天 × 6 天）',
                val: waterKg,
                step: 15,
                setter: setWaterKg,
                color: 'text-sky-300',
              },
              {
                key: 'food' as const,
                label: '🍱 太空食物（10 kg/天 × 6 天）',
                val: foodKg,
                step: 10,
                setter: setFoodKg,
                color: 'text-amber-300',
              },
              {
                key: 'oxygen' as const,
                label: '🫧 生命氧气（15 kg/天 × 6 天）',
                val: oxygenKg,
                step: 15,
                setter: setOxygenKg,
                color: 'text-emerald-300',
              },
            ] as const
          ).map((row) => {
            const side = supplySides[row.key];
            return (
              <div
                key={row.key}
                className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-3.5 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="text-base font-bold text-white">{row.label}</div>
                  <div className="flex items-center gap-2.5">
                    <span className={`text-base font-mono font-extrabold ${row.color}`}>
                      已装：{row.val} kg
                    </span>
                    <button
                      type="button"
                      onClick={() => flipSupplySide(row.key)}
                      className={`text-sm font-bold px-2.5 py-0.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer active:scale-95 ${
                        side === 'left'
                          ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                          : 'bg-purple-500/20 border-purple-400/60 text-purple-200'
                      }`}
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>{side === 'left' ? '左舱' : '右舱'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`减少${row.label}`}
                    onClick={() => adjustSupply(row.setter, -row.step)}
                    className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`增加${row.label}`}
                    onClick={() => adjustSupply(row.setter, row.step)}
                    className="w-12 h-12 rounded-xl bg-sky-500/35 hover:bg-sky-500/50 border border-sky-400/70 text-white flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 右栏：登月装备选择舱（含左右分舱 + 语音听装备详解） */}
        <div className="glass-panel rounded-3xl p-5 space-y-3 border border-slate-700/75">
          <h4 className="text-lg font-extrabold text-purple-200">
            🛠️ 步骤 2：选登月科研装备（点卡片装卸 · 点🔊听详解）
          </h4>
          <div className="space-y-2.5">
            {EP1_EQUIPMENT.map((item) => {
              const active = selectedGear.includes(item.id);
              const side = gearSides[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => toggleGear(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') toggleGear(item.id);
                  }}
                  className={`w-full text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer active:scale-[0.99] space-y-2 ${
                    active
                      ? 'bg-sky-500/20 border-sky-400/80 text-white shadow-md shadow-sky-500/10'
                      : 'bg-slate-900/70 border-slate-700/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <div className="text-base font-extrabold flex flex-wrap items-center gap-2">
                          <span>{item.name}</span>
                          {item.required && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-200 border border-amber-400/50 font-bold">
                              任务必备
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-slate-300 leading-snug mt-0.5">
                          {item.reason}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-base sm:text-lg font-extrabold text-sky-300">
                        {item.weight} kg
                      </div>
                      <div className="text-xs font-bold text-emerald-300">
                        {active ? '✅ 已装船' : '点击装船'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                    <SpeakButton
                      audioId={item.voiceId}
                      audioFile={item.voiceFile}
                      fallbackText={`${item.name}，重${item.weight}千克。${item.detail}`}
                      speaker="laiki"
                      label="🔊 听装备介绍"
                      size="sm"
                    />
                    {active && (
                      <button
                        type="button"
                        onClick={(e) => flipGearSide(item.id, e)}
                        className={`text-sm font-bold px-3 py-1.5 rounded-xl border inline-flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                          side === 'left'
                            ? 'bg-sky-500/25 border-sky-400/70 text-sky-100'
                            : 'bg-purple-500/25 border-purple-400/70 text-purple-100'
                        }`}
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                        <span>{side === 'left' ? '当前：左舱（点此移到右舱）' : '当前：右舱（点此移到左舱）'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 底部称重与质心试飞反馈 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-sky-400/40">
        <div className="flex items-center gap-3.5 flex-1">
          <img
            src="./assets/expedition/laiki_hero.jpg"
            alt="来奇"
            className={`w-14 h-14 rounded-2xl object-cover border-2 border-sky-400/70 shrink-0 transition-transform ${
              shakeRocket ? 'animate-bounce' : ''
            }`}
          />
          <div className="text-base text-slate-100 leading-relaxed">
            {testResult.status === 'idle' ? (
              <span>
                🐶 来奇：“呦呦舰长，算好 6 天补给、选齐 3 件必备装备，再把左右货舱调平，就能启动起飞称重测试啦！”
              </span>
            ) : (
              <span
                className={
                  testResult.status === 'success'
                    ? 'text-emerald-200 font-bold'
                    : 'text-amber-200 font-bold'
                }
              >
                {testResult.message}
              </span>
            )}
          </div>
        </div>

        {testResult.status === 'success' ? (
          <button
            type="button"
            onClick={onComplete}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/30 cursor-pointer active:scale-95 shrink-0"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>前往第 2 关：超低温燃料与真空整备 →</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={runWeightTest}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shadow-xl shadow-amber-500/30 cursor-pointer active:scale-95 shrink-0"
          >
            {isOverweight ? <AlertTriangle className="w-5 h-5" /> : <Rocket className="w-5 h-5" />}
            <span>启动称重与质心测试</span>
          </button>
        )}
      </div>

      {/* 通关后解锁：选做高阶数学加分题 */}
      {testResult.status === 'success' && (
        <BonusChallengeCard stageNum={1} onStarEarned={onStarEarned} />
      )}

      {/* 本关硬核小百科抽屉 */}
      <LaikiKnowledgeDrawer stageNum={1} />
    </div>
  );
};
