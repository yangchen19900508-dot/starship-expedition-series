import React, { useState } from 'react';
import { Sun, Zap, Radar, CheckCircle2, Sparkles, Flame } from 'lucide-react';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { PreLessonBriefing } from './PreLessonBriefing';
import { LaikiKnowledgeDrawer } from './LaikiKnowledgeDrawer';
import { BonusChallengeCard } from './BonusChallengeCard';

interface Stage4IceElectrolysisProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 第 4 关前置微实验：5 秒互动“阳光通电拆水分子”
 */
const ElectrolysisMicroLab: React.FC = () => {
  const [powered, setPowered] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：点亮太阳能发电，看 1 个水分子如何被“咔嚓”拆成 2 氢 + 1 氧！
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playBubbleFizz();
            setPowered((v) => !v);
          }}
          className={`px-4 py-2 rounded-xl font-extrabold text-base border-2 cursor-pointer active:scale-95 ${
            powered
              ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100'
              : 'bg-amber-500/35 border-amber-400 text-white'
          }`}
        >
          {powered ? '⚡ 电流拆分中（点此恢复水分子）' : '☀️ 接通太阳能电流拆分子！'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-700">
        <div className="px-4 py-3 rounded-2xl bg-amber-500/15 border border-amber-400/50 text-center">
          <div className="text-3xl">{powered ? '☀️⚡' : '☀️'}</div>
          <div className="text-sm font-bold text-amber-200 mt-1">光能 → 电能</div>
        </div>

        <span className="text-2xl font-extrabold text-amber-300">→</span>

        {!powered ? (
          <div className="px-5 py-3 rounded-2xl bg-sky-500/20 border border-sky-400/50 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-sky-400 text-white font-extrabold flex items-center justify-center">
              H
            </span>
            <span className="w-10 h-10 rounded-full bg-rose-500 text-white font-extrabold flex items-center justify-center">
              O
            </span>
            <span className="w-8 h-8 rounded-full bg-sky-400 text-white font-extrabold flex items-center justify-center">
              H
            </span>
            <span className="text-base font-extrabold text-sky-100 ml-2">1 个水分子 H₂O</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-3 rounded-2xl bg-sky-500/25 border-2 border-sky-400 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-sky-400 text-white font-extrabold flex items-center justify-center">
                H
              </span>
              <span className="w-8 h-8 rounded-full bg-sky-400 text-white font-extrabold flex items-center justify-center">
                H
              </span>
              <span className="text-base font-extrabold text-sky-100">🔵 2 份氢气（返程燃料）</span>
            </div>
            <span className="text-xl font-extrabold text-white">+</span>
            <div className="px-4 py-3 rounded-2xl bg-emerald-500/25 border-2 border-emerald-400 flex items-center gap-2">
              <span className="w-10 h-10 rounded-full bg-emerald-500 text-white font-extrabold flex items-center justify-center">
                O
              </span>
              <span className="text-base font-extrabold text-emerald-100">🟢 1 份氧气（呼吸救命）</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 6 个南极地形扫描格：其中索引 1、3、5 藏着 -200°C 永冻水冰
const RADAR_TILES = [
  { id: 0, label: '向阳岩石坡', hasIce: false, temp: '+110°C' },
  { id: 1, label: '阴影坑 A 区', hasIce: true, temp: '-203°C' },
  { id: 2, label: '干燥月尘带', hasIce: false, temp: '+85°C' },
  { id: 3, label: '永久阴影深坑', hasIce: true, temp: '-218°C' },
  { id: 4, label: '碎石陨石脊', hasIce: false, temp: '+40°C' },
  { id: 5, label: '南极冰裂谷', hasIce: true, temp: '-196°C' },
];

export const Stage4IceElectrolysis: React.FC<Stage4IceElectrolysisProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);

  // 步骤 1：南极雷达扫描找到 3 处永久阴影坑水冰
  const [scannedIds, setScannedIds] = useState<number[]>([]);
  // 步骤 2：展开太阳能阵列（0 -> 100% 电力）
  const [solarDeployed, setSolarDeployed] = useState(false);
  // 步骤 3：加热融化水冰（-200°C -> +25°C）
  const [waterMelted, setWaterMelted] = useState(false);
  // 步骤 4：通电电解（0 -> 100%，实时显示 O2 与 2倍 H2 刻度！）
  const [oxygenLiters, setOxygenLiters] = useState(0); // 0 -> 10 L (氢气同步 0 -> 20 L)

  const [tip, setTip] = useState(
    '步骤 1：点击下方 6 块月球南极地形启动雷达扫描，找出全部 3 处藏在 -200°C 阴影坑里的远古水冰！',
  );

  const iceFoundCount = RADAR_TILES.filter(
    (t) => t.hasIce && scannedIds.includes(t.id),
  ).length;
  const allIceFound = iceFoundCount >= 3;
  const oxygenPercent = oxygenLiters * 10; // 10L = 100%
  const hydrogenLiters = oxygenLiters * 2; // 严格 2:1 体积比！

  const handleScanTile = (tile: (typeof RADAR_TILES)[number]) => {
    if (scannedIds.includes(tile.id)) return;
    const nextScanned = [...scannedIds, tile.id];
    setScannedIds(nextScanned);
    audioEngine.playRadarPing(tile.hasIce);

    const nextIce = RADAR_TILES.filter(
      (t) => t.hasIce && nextScanned.includes(t.id),
    ).length;

    if (tile.hasIce) {
      if (nextIce >= 3) {
        audioEngine.playChime();
        setTip(
          '🧊 雷达锁定全部 3 处南极永冻水冰并完成钻取！请执行【步骤 2：在向阳山峰展开太阳能电池板发电】！',
        );
        speechEngine.speak(
          'ep1_s4_radar_done',
          '汪呜！三处零下两百度的远古水冰全部找到并钻取入炉啦！快展开向阳山峰上的太阳能电池板，把阳光变成电能吧！',
          'ep1/ep1_s4_radar_done.mp3',
          false,
        );
      } else {
        setTip(
          `🧊 雷达命中高纯度水冰（${tile.label} ${tile.temp}）！已找到 ${nextIce}/3 处，继续扫描其他阴影区！`,
        );
      }
    } else {
      setTip(
        `📡 扫描【${tile.label}】：温度 ${tile.temp}，阳光太晒水分子全蒸发啦！试试寻找阴冷的深坑区！`,
      );
    }
  };

  const handleDeploySolar = () => {
    if (solarDeployed) return;
    audioEngine.playWarp();
    setSolarDeployed(true);
    setTip(
      '☀️ 太阳能电池板展开完毕，光能 → 电能转换 100% 就绪！请执行【步骤 3：启动太阳能熔冰炉】！',
    );
    speechEngine.speak(
      'ep1_s4_solar_done',
      '向阳山峰太阳能阵列全部展开！阳光转化为强劲电力，熔冰炉与电解槽已通电就绪！',
      'ep1/ep1_s4_solar_done.mp3',
      false,
    );
  };

  const handleMeltIce = () => {
    if (!allIceFound) {
      audioEngine.playClick();
      setTip('📡 熔冰炉里水冰还没采满 3 块呢，先完成【步骤 1 雷达寻冰】！');
      return;
    }
    if (!solarDeployed) {
      audioEngine.playClick();
      setTip('⚡ 还没有电哦！先完成【步骤 2 展开太阳能电池板】提供电力！');
      return;
    }
    if (waterMelted) return;
    audioEngine.playChime();
    setWaterMelted(true);
    setTip(
      '💧 -200°C 固态坚冰已融化成 +25°C 液态纯净水！请执行【步骤 4：通电电解】，观察负极氢气与正极氧气的 2:1 气泡刻度！',
    );
  };

  const handleElectrolyze = () => {
    if (!waterMelted) {
      audioEngine.playClick();
      setTip('🧊 冰块硬邦邦的电流拆不动哦！请先完成前 3 步把水冰融化成液态水！');
      speechEngine.speak(
        'ep1_s4_tip_melt',
        '汪呜，冰块硬邦邦的电流拆不动，先采冰、展开太阳能板，再用熔冰炉把冰融化成液态水吧！',
        'ep1/ep1_s4_tip_melt.mp3',
        false,
      );
      return;
    }
    if (oxygenLiters >= 10) return;

    audioEngine.playBubbleFizz();
    const nextO2 = Math.min(10, oxygenLiters + 2);
    setOxygenLiters(nextO2);

    if (nextO2 >= 10) {
      audioEngine.playVictoryFanfare();
      setTip(
        '🌟 基地收集满 10 L 救命氧气 + 20 L 返程氢气（严格 1:2 比例），月球南极灯塔正式点亮！',
      );
      speechEngine.speak(
        'ep1_s4_success',
        '水冰电解制氧全面启动！基地氧气罐与两倍体积的返程氢气罐全部充满，恭喜呦呦舰长与来奇圆满建成月球南极灯塔！',
        'ep1/ep1_s4_success.mp3',
        false,
      );
    } else {
      setTip(
        `⚡ 电流正在拆开 H₂O！快看试管刻度：蓝色氢气 ${nextO2 * 2} L 永远正好是绿色氧气 ${nextO2} L 的 2 倍！`,
      );
    }
  };

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="第 4 关前置微课堂 · 南极水冰天文 × 光电转化 × 2:1 电解水化学"
        title="从 -200°C 远古水冰到救命氧气与 2 倍返程氢气！"
        speaker="commander"
        audioId="ep1_s4_lesson"
        audioFile="ep1/ep1_s4_lesson.mp3"
        fallbackText="月球南极永久阴影坑低至零下两百度，藏着亿年不化的珍贵水冰；我们先用雷达找到冰，再在向阳山峰展开太阳能板把光能变成电能，把冰融化成水后通电电解，就能拆出救命氧气和两倍体积的返程氢气！"
        visual={<ElectrolysisMicroLab />}
        bulletPoints={[
          {
            icon: '📡',
            title: '为什么水冰只藏在“永久阴影坑”？',
            text: '向阳处高达 +110°C 水早就蒸发了，只有照不到太阳的 -200°C 南极深坑，才把陨石带来的水分子永久冰封！',
          },
          {
            icon: '⚗️',
            title: '2H₂O → 2H₂↑ + O₂↑ 神奇刻度',
            text: '通电拆水时注意看左右两根集气管：因为每个水分子有 2 个氢和 1 个氧，负极氢气的体积永远正好是正极氧气的 2 倍！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部标题条 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 border-2 border-teal-400/45 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-teal-300" />
          <span>月球南极 · 能源与水冰电解制氧闭环科考站</span>
        </h3>
        <button
          type="button"
          onClick={() => setShowLesson(true)}
          className="text-sm font-bold px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sky-200 cursor-pointer"
        >
          🔄 重做拆水分子微实验
        </button>
      </div>

      {/* 四步科考闭环 2x2 大卡片网格 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 步骤 1：南极永久阴影坑雷达寻冰 */}
        <div
          className={`glass-panel rounded-3xl p-5 border-2 space-y-3.5 ${
            allIceFound ? 'border-emerald-400/70' : 'border-sky-400/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-lg font-extrabold text-sky-200 flex items-center gap-2">
              <Radar className="w-5 h-5 text-sky-400" />
              <span>步骤 1 · 雷达扫描找 -200°C 水冰</span>
            </h4>
            <span className="text-sm font-mono font-extrabold px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-200">
              {iceFoundCount} / 3 处
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {RADAR_TILES.map((tile) => {
              const scanned = scannedIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleScanTile(tile)}
                  className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer active:scale-95 ${
                    !scanned
                      ? 'bg-slate-900/85 border-slate-600 hover:border-sky-400 text-slate-200'
                      : tile.hasIce
                        ? 'bg-cyan-500/25 border-cyan-300 text-white shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-2xl mb-1">
                    {!scanned ? '📡' : tile.hasIce ? '🧊' : '🪨'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold leading-tight">{tile.label}</div>
                  <div className="text-xs font-mono mt-0.5 opacity-90">
                    {scanned ? tile.temp : '点击扫描'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 步骤 2 & 3：展开太阳能阵列 + 太阳能熔冰炉 */}
        <div className="glass-panel rounded-3xl p-5 border-2 border-amber-400/45 flex flex-col justify-between gap-4">
          {/* 步骤 2：光能 -> 电能 */}
          <div
            className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
              solarDeployed
                ? 'bg-emerald-500/15 border-emerald-400/60'
                : 'bg-slate-900/80 border-amber-400/45'
            }`}
          >
            <div className="space-y-1">
              <div className="text-base sm:text-lg font-extrabold text-amber-200 flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-300" />
                <span>步骤 2 · 展开太阳能电池阵列</span>
              </div>
              <div className="text-sm sm:text-base text-slate-200">
                {solarDeployed
                  ? '⚡ 光能 → 电能转换就绪（发电功率 100%）'
                  : '在南极向阳山峰展开巨翼，为基地提供清洁电力'}
              </div>
            </div>
            <button
              type="button"
              disabled={solarDeployed}
              onClick={handleDeploySolar}
              className={`px-4 py-3 rounded-xl font-extrabold text-base cursor-pointer active:scale-95 shrink-0 ${
                solarDeployed
                  ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 cursor-default'
                  : 'bg-amber-500/40 hover:bg-amber-500/55 border border-amber-300 text-white'
              }`}
            >
              {solarDeployed ? '✅ 满电供电' : '☀️ 展开太阳能板'}
            </button>
          </div>

          {/* 步骤 3：固态水冰 -> 液态水 */}
          <div
            className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
              waterMelted
                ? 'bg-emerald-500/15 border-emerald-400/60'
                : 'bg-slate-900/80 border-orange-400/45'
            }`}
          >
            <div className="space-y-1">
              <div className="text-base sm:text-lg font-extrabold text-orange-200 flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <span>步骤 3 · 太阳能熔冰炉（固态 → 液态）</span>
              </div>
              <div className="text-sm sm:text-base font-mono text-slate-200">
                炉内温度：{waterMelted ? '💧 +25°C（液态纯净水就绪）' : '🧊 -200°C（固态永冻冰）'}
              </div>
            </div>
            <button
              type="button"
              disabled={waterMelted}
              onClick={handleMeltIce}
              className={`px-4 py-3 rounded-xl font-extrabold text-base cursor-pointer active:scale-95 shrink-0 ${
                waterMelted
                  ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 cursor-default'
                  : 'bg-orange-500/40 hover:bg-orange-500/55 border border-orange-300 text-white'
              }`}
            >
              {waterMelted ? '✅ 已融化成水' : '🔥 加热融化水冰'}
            </button>
          </div>
        </div>
      </div>

      {/* 步骤 4：全宽可视化双极电解槽（直观对比 负极氢气 2 倍 = 正极氧气 1 倍） */}
      <div
        className={`glass-panel rounded-3xl p-5 border-2 space-y-4 ${
          oxygenLiters >= 10 ? 'border-emerald-400' : 'border-teal-400/55'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-lg sm:text-xl font-extrabold text-emerald-200 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-300" />
              <span>步骤 4 · 通电电解水（可视化观察 2H₂O → 2H₂↑ + O₂↑）</span>
            </h4>
            <p className="text-sm sm:text-base text-slate-300 mt-0.5">
              仔细观察左右两根集气试管刻度：每产生 2 L 氧气，同时会产生多少 L 氢气？
            </p>
          </div>

          <button
            type="button"
            onClick={handleElectrolyze}
            disabled={oxygenLiters >= 10}
            className={`px-6 py-3.5 rounded-2xl font-extrabold text-base sm:text-lg flex items-center gap-2 cursor-pointer active:scale-95 ${
              oxygenLiters >= 10
                ? 'bg-emerald-500/30 border-2 border-emerald-300 text-emerald-100 cursor-default'
                : 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white shadow-xl shadow-emerald-500/30'
            }`}
          >
            <Zap className="w-5 h-5 text-yellow-200" />
            <span>{oxygenLiters >= 10 ? '✅ 氧气与氢气罐 100% 充满！' : '⚡ 通电拆水分子 (+2L 氧 / +4L 氢)'}</span>
          </button>
        </div>

        {/* 双试管 2:1 气泡刻度可视化 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 负极：氢气 H2（2倍体积！） */}
          <div className="rounded-2xl bg-slate-950/85 border-2 border-sky-400/55 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-base sm:text-lg font-extrabold text-sky-300">
                🔵 负极集气管 · 返程氢气 (H₂)
              </span>
              <span className="text-xl sm:text-2xl font-mono font-extrabold text-white">
                {hydrogenLiters} / 20 L
              </span>
            </div>
            <div className="relative h-8 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-blue-400 transition-all duration-300"
                style={{ width: `${oxygenPercent}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-white drop-shadow">
                体积占 2 份（正好是氧气的 2 倍！）
              </span>
            </div>
          </div>

          {/* 正极：氧气 O2（1倍体积！） */}
          <div className="rounded-2xl bg-slate-950/85 border-2 border-emerald-400/55 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-base sm:text-lg font-extrabold text-emerald-300">
                🟢 正极集气管 · 救命氧气 (O₂)
              </span>
              <span className="text-xl sm:text-2xl font-mono font-extrabold text-white">
                {oxygenLiters} / 10 L
              </span>
            </div>
            <div className="relative h-8 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${oxygenPercent * 0.5}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-white drop-shadow">
                体积占 1 份（当前进度 {oxygenPercent}%）
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 底部提示与终极大片触发 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-emerald-400/45">
        <div className="flex items-center gap-3.5">
          <img
            src="./assets/expedition/laiki_hero.jpg"
            alt="来奇"
            className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-400/75 shrink-0"
          />
          <p className="text-base text-slate-100 leading-relaxed font-medium">{tip}</p>
        </div>

        {oxygenLiters >= 10 && (
          <button
            type="button"
            onClick={onComplete}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shadow-xl shadow-orange-500/35 cursor-pointer active:scale-95 shrink-0"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>插上星盘旗帜 · 观看凯旋终幕大片！</span>
          </button>
        )}
      </div>

      {/* 通关后解锁：高阶化学守恒加分题 */}
      {oxygenLiters >= 10 && (
        <BonusChallengeCard stageNum={4} onStarEarned={onStarEarned} />
      )}

      {/* 本关硬核小百科抽屉 */}
      <LaikiKnowledgeDrawer stageNum={4} />
    </div>
  );
};
