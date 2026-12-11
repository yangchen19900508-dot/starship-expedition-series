import React, { useState } from 'react';
import {
  Building2,
  Zap,
  FlaskConical,
  Sprout,
  CheckCircle2,
  Minus,
  Plus,
  Wind,
  Sparkles,
} from 'lucide-react';
import { speechEngine } from '../../../utils/speechEngine';
import { audioEngine } from '../../../utils/audioEngine';
import { PreLessonBriefing } from '../PreLessonBriefing';
import { LaikiKnowledgeDrawer } from '../LaikiKnowledgeDrawer';
import { BonusChallengeCard } from '../BonusChallengeCard';

interface Ep2Stage4MarsBaseBuilderProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 火星第 4 关前置微实验：萨巴蒂尔化学魔术台 (CO2 + 4H2 -> CH4 + 2H2O)
 */
const SabatierMicroLab: React.FC = () => {
  const [reacted, setReacted] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：看萨巴蒂尔化学反应器如何把“火星废气”变成返程火箭燃料与水！
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playBubbleFizz();
            setReacted((v) => !v);
          }}
          className={`px-4 py-2 rounded-xl font-extrabold text-base border-2 cursor-pointer active:scale-95 ${
            reacted
              ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100'
              : 'bg-amber-500/35 border-amber-300 text-white'
          }`}
        >
          {reacted ? '🔄 还原反应物再看一遍' : '🔥 加热 400°C 启动萨巴蒂尔反应！'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 py-4 px-3 rounded-2xl bg-slate-900/90 border border-slate-700">
        {!reacted ? (
          <>
            <div className="px-4 py-2.5 rounded-2xl bg-rose-500/20 border border-rose-400/50 text-base font-extrabold text-rose-100">
              🌫️ 1 份火星二氧化碳 (CO₂)
            </div>
            <span className="text-xl font-extrabold text-white">+</span>
            <div className="px-4 py-2.5 rounded-2xl bg-sky-500/20 border border-sky-400/50 text-base font-extrabold text-sky-100">
              🔵 4 份氢气 (4H₂)
            </div>
            <span className="text-base text-slate-300">→ 点右上方按钮启动魔术！</span>
          </>
        ) : (
          <>
            <div className="px-4 py-2.5 rounded-2xl bg-amber-500/25 border-2 border-amber-400 text-base font-extrabold text-amber-100">
              🚀 1 份返程甲烷燃料 (CH₄)
            </div>
            <span className="text-xl font-extrabold text-white">+</span>
            <div className="px-4 py-2.5 rounded-2xl bg-cyan-500/25 border-2 border-cyan-400 text-base font-extrabold text-cyan-100">
              💧 2 份宝贵纯净水 (2H₂O)
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const Ep2Stage4MarsBaseBuilder: React.FC<Ep2Stage4MarsBaseBuilderProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);

  // 工程 1：3D 打印 2 米厚红土防辐射穹顶（0 -> 100%，点 3 次打印完工）
  const [domeProgress, setDomeProgress] = useState(0);

  // 工程 2：能源系统（先装太阳能，模拟火星全球大沙尘暴发电暴跌，再加装小型核电池双保险！）
  const [solarOn, setSolarOn] = useState(false);
  const [dustStorm, setDustStorm] = useState(false);
  const [nuclearOn, setNuclearOn] = useState(false);

  // 工程 3：萨巴蒂尔 1:4 化学制甲烷与制水工厂（需 CO2 >= 2 且 H2 === CO2 * 4）
  const [co2Units, setCo2Units] = useState(2);
  const [h2Units, setH2Units] = useState(4);
  const [sabatierState, setSabatierState] = useState<'idle' | 'wrong' | 'ok'>('idle');

  // 工程 4：去毒洗土 + LED 无土水培温室（0:未开始 -> 1:洗去高氯酸盐 -> 2:开启全光谱 LED 种出绿菜！）
  const [farmStep, setFarmStep] = useState<0 | 1 | 2>(0);

  const [tip, setTip] = useState(
    '欢迎来到杰泽罗古湖床施工现场！请依次完成【1. 3D打印防辐射穹顶】【2. 双保险电网】【3. 萨巴蒂尔 1:4 工厂】【4. 洗土水培温室】四大火星建站工程！',
  );

  const domeDone = domeProgress >= 100;
  const powerDone = solarOn && nuclearOn;
  const chemDone = sabatierState === 'ok';
  const farmDone = farmStep === 2;
  const allBaseBuilt = domeDone && powerDone && chemDone && farmDone;

  // 工程 1 操作
  const handlePrintDome = () => {
    if (domeDone) return;
    audioEngine.playHydraulicLock();
    const next = Math.min(100, domeProgress + 34);
    const clamped = next >= 99 ? 100 : next;
    setDomeProgress(clamped);
    if (clamped >= 100) {
      audioEngine.playChime();
      setTip('🏗️ 2 米厚 3D 打印红土防辐射穹顶封顶！宇宙射线阻挡率 99%，基地有了坚固的家！');
      speechEngine.speak(
        'ep2_s4_dome_done',
        '3D 打印红土防辐射穹顶封顶完工！两米厚的烧结火星陶瓷外壳，能稳稳挡住宇宙射线和十二级火星沙尘暴！',
        'ep2/ep2_s4_dome_done.mp3',
        false,
      );
    } else {
      setTip(`🏗️ 巨型 3D 打印机正在用微波烧结火星红土砖…当前穹顶进度 ${clamped}%！`);
    }
  };

  // 工程 2 操作
  const handleInstallSolar = () => {
    audioEngine.playWarp();
    setSolarOn(true);
    setDustStorm(true);
    setTip(
      '🌪️ 哇啊！火星大沙尘暴突然刮起来啦！漫天红尘遮住太阳，太阳能发电掉到只有 15%！快加装【小型核电池】组成双保险电网！',
    );
    speechEngine.speak(
      'ep2_s4_storm',
      '汪呜！火星全球大沙尘暴来袭，太阳能发电掉到只有百分之十五！快启动小型同位素核电池，稳住基地维生供电！',
      'ep2/ep2_s4_storm.mp3',
      false,
    );
  };

  const handleInstallNuclear = () => {
    if (!solarOn) {
      audioEngine.playClick();
      setTip('☀️ 先展开太阳能阵列，再看看沙尘暴来袭时为什么还需要核电池！');
      return;
    }
    audioEngine.playChime();
    setNuclearOn(true);
    setTip('⚡ 太阳能 + 小型核电池双保险电网 100% 稳定在线！哪怕持续几个月的火星沙尘暴也不怕停电啦！');
  };

  // 工程 3 操作
  const testSabatier = () => {
    if (co2Units >= 2 && h2Units === co2Units * 4) {
      audioEngine.playWarp();
      setSabatierState('ok');
      setTip(
        `🧪 萨巴蒂尔工厂满载运转！${co2Units} 份 CO₂ + ${h2Units} 份 H₂ 成功合成 ${co2Units} 份返程甲烷燃料与 ${co2Units * 2} 份纯净水！`,
      );
      speechEngine.speak(
        'ep2_s4_chem_done',
        '萨巴蒂尔反应器一比四黄金配比达标！火星空气里的二氧化碳成功变废为宝，源源不断造出返程甲烷燃料和纯净水！',
        'ep2/ep2_s4_chem_done.mp3',
        false,
      );
    } else {
      audioEngine.playImpactExplosion(0.45);
      setSabatierState('wrong');
      setTip(
        `⚠️ 配比不对哦！当前是 ${co2Units} 份 CO₂ 配 ${h2Units} 份 H₂，记住 1:4 口诀：${co2Units} × 4 等于多少份氢气？`,
      );
    }
  };

  // 工程 4 操作
  const handleFarmStep = () => {
    if (farmStep === 0) {
      audioEngine.playBubbleFizz();
      setFarmStep(1);
      setTip('🚿 已用水循环系统彻底洗去火星土壤里的有毒【高氯酸盐】！再点一次开启红蓝全光谱 LED 培育绿色蔬菜！');
    } else if (farmStep === 1) {
      audioEngine.playVictoryFanfare();
      setFarmStep(2);
      setTip('🌱 火星水培温室满眼翠绿！生菜和土豆吸收二氧化碳并释放新鲜氧气，奥林帕斯前哨基地生态闭环 100% 建成！');
      speechEngine.speak(
        'ep2_s4_farm_done',
        '汪呜！有毒高氯酸盐洗净啦，火星温室长出绿油油的生菜和土豆！奥林帕斯前哨火星基地全面建成，快去点亮灯塔插旗凯旋吧！',
        'ep2/ep2_s4_farm_done.mp3',
        false,
      );
    }
  };

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="火星第 4 关前置微课堂 · 火星基地建造工程 × 萨巴蒂尔 1:4 化学 × 生态温室"
        title="亲手在红色星球建起一座自给自足的生态家园！"
        speaker="commander"
        audioId="ep2_s4_lesson"
        audioFile="ep2/ep2_s4_lesson.mp3"
        fallbackText="第四关终极建站任务！在杰泽罗古湖床建火星基地，需要攻克四大工程：第一，用3D打印机就地烧结两米厚火星红土防辐射穹顶；第二，搭配太阳能与小型核电池扛住大沙尘暴；第三，按一比四启动萨巴蒂尔工厂，把二氧化碳变成甲烷燃料和水；第四，洗去土壤有毒高氯酸盐，点亮水培蔬菜温室！"
        visual={<SabatierMicroLab />}
        bulletPoints={[
          {
            icon: '🏗️⚡',
            title: '抗辐射红土穹顶 + 防沙尘暴双能源',
            text: '火星无全球磁场且常刮大沙尘暴：就地 3D 打印 2 米厚土壳防辐射，太阳能配核电池永不断电！',
          },
          {
            icon: '🧪🌱',
            title: '1:4 萨巴蒂尔造燃料 + 洗土种菜闭环',
            text: '1 份 CO₂ 配 4 份 H₂ 造出返程甲烷与纯净水；洗掉火星土壤有毒高氯酸盐，开 LED 温室种绿菜产氧！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部建站总进度条 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 border-2 border-emerald-400/50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-6 h-6 text-emerald-400" />
          <h3 className="text-lg sm:text-xl font-extrabold text-white">
            奥林帕斯前哨 · 火星生态基地建设总控台（已完成{' '}
            {[domeDone, powerDone, chemDone, farmDone].filter(Boolean).length} / 4 大工程）
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowLesson(true)}
          className="text-sm font-bold px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sky-200 cursor-pointer"
        >
          🔄 重看萨巴蒂尔微实验
        </button>
      </div>

      {/* 四大基地工程 2×2 精致卡片 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 工程 1：3D 打印红土防辐射穹顶 */}
        <div
          className={`glass-panel rounded-3xl p-5 border-2 space-y-3.5 ${
            domeDone ? 'border-emerald-400' : 'border-orange-400/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-extrabold text-orange-200 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              <span>工程 1 · 3D 打印 2 米厚红土防辐射穹顶</span>
            </h4>
            <span className="font-mono text-base font-extrabold text-white">{domeProgress}%</span>
          </div>
          <p className="text-base text-slate-200 leading-relaxed">
            火星没有磁场盾牌！指挥 3D 打印机械臂就地烧结火星红土，盖出 2 米厚抗辐射、抗沙尘暴陶瓷穹顶：
          </p>
          <div className="h-5 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${domeProgress}%` }}
            />
          </div>
          <button
            type="button"
            disabled={domeDone}
            onClick={handlePrintDome}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-base cursor-pointer active:scale-95 ${
              domeDone
                ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-100 cursor-default'
                : 'bg-orange-500/40 hover:bg-orange-500/55 border-2 border-orange-300 text-white'
            }`}
          >
            {domeDone ? '✅ 红土防辐射穹顶已封顶（辐射屏蔽 99%）' : '🏗️ 启动微波 3D 打印一层红土穹顶'}
          </button>
        </div>

        {/* 工程 2：太阳能 + 核电双保险能源 */}
        <div
          className={`glass-panel rounded-3xl p-5 border-2 space-y-3.5 ${
            powerDone ? 'border-emerald-400' : 'border-amber-400/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-extrabold text-amber-200 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              <span>工程 2 · 抗沙尘暴双保险能源中心</span>
            </h4>
            <span className="font-mono text-base font-extrabold text-emerald-300">
              电力：{powerDone ? '100% 稳固' : dustStorm ? '15% 告急!' : '0%'}
            </span>
          </div>
          <p className="text-base text-slate-200 leading-relaxed">
            {dustStorm && !nuclearOn
              ? '🌪️ 沙尘暴遮天蔽日，纯太阳能只剩 15% 发电！必须立刻加装小型核电池保底！'
              : '火星阳光只有地球 43%，且会刮数周全球大沙尘暴！先展开太阳能板，再配齐备用核电池：'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={solarOn}
              onClick={handleInstallSolar}
              className={`py-3.5 px-3 rounded-2xl font-extrabold text-base cursor-pointer active:scale-95 ${
                solarOn
                  ? 'bg-amber-500/20 border border-amber-400 text-amber-100 cursor-default'
                  : 'bg-amber-500/40 hover:bg-amber-500/55 border-2 border-amber-300 text-white'
              }`}
            >
              {solarOn ? '☀️ 太阳能已展开' : '☀️ 1. 展开太阳能阵列'}
            </button>
            <button
              type="button"
              disabled={nuclearOn}
              onClick={handleInstallNuclear}
              className={`py-3.5 px-3 rounded-2xl font-extrabold text-base cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${
                nuclearOn
                  ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-100 cursor-default'
                  : dustStorm
                    ? 'bg-rose-500/45 hover:bg-rose-500/60 border-2 border-rose-300 text-white animate-pulse'
                    : 'bg-slate-800 border border-slate-600 text-slate-300'
              }`}
            >
              <Wind className="w-4 h-4" />
              <span>{nuclearOn ? '✅ 核电池已在线' : '⚛️ 2. 加装小型核电池'}</span>
            </button>
          </div>
        </div>

        {/* 工程 3：萨巴蒂尔 1:4 燃料与制水工厂 */}
        <div
          className={`glass-panel rounded-3xl p-5 border-2 space-y-3.5 ${
            chemDone ? 'border-emerald-400' : 'border-sky-400/50'
          }`}
        >
          <h4 className="text-lg font-extrabold text-sky-200 flex items-center gap-2">
            <FlaskConical className="w-5 h-5" />
            <span>工程 3 · 萨巴蒂尔 1:4 造甲烷燃料与纯净水</span>
          </h4>
          <div className="rounded-2xl bg-slate-950/85 border border-slate-700 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-rose-200">
                🌫️ 火星二氧化碳 CO₂（≥2）：<strong className="text-xl font-mono text-white">{co2Units}</strong> 份
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setSabatierState('idle');
                    setCo2Units((v) => Math.max(1, v - 1));
                  }}
                  className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setSabatierState('idle');
                    setCo2Units((v) => Math.min(4, v + 1));
                  }}
                  className="w-10 h-10 rounded-xl bg-rose-500/35 border border-rose-400 text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-base font-bold text-sky-200">
                🔵 氢气 H₂（配比 1:4）：<strong className="text-xl font-mono text-white">{h2Units}</strong> 份
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setSabatierState('idle');
                    setH2Units((v) => Math.max(2, v - 2));
                  }}
                  className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setSabatierState('idle');
                    setH2Units((v) => Math.min(16, v + 2));
                  }}
                  className="w-10 h-10 rounded-xl bg-sky-500/35 border border-sky-400 text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={testSabatier}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-base cursor-pointer active:scale-95 ${
              chemDone
                ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-100'
                : 'bg-sky-500/40 hover:bg-sky-500/55 border-2 border-sky-300 text-white'
            }`}
          >
            {chemDone
              ? `✅ 已合成 ${co2Units} 份甲烷燃料 + ${co2Units * 2} 份纯净水！`
              : '🧪 启动 400°C 萨巴蒂尔反应器检验 1:4 配比'}
          </button>
        </div>

        {/* 工程 4：去毒洗土 + LED 无土水培温室 */}
        <div
          className={`glass-panel rounded-3xl p-5 border-2 space-y-3.5 flex flex-col justify-between ${
            farmDone ? 'border-emerald-400' : 'border-teal-400/50'
          }`}
        >
          <div className="space-y-2.5">
            <h4 className="text-lg font-extrabold text-emerald-200 flex items-center gap-2">
              <Sprout className="w-5 h-5" />
              <span>工程 4 · 洗去有毒高氯酸盐 &amp; LED 水培温室</span>
            </h4>
            <p className="text-base text-slate-200 leading-relaxed">
              火星红土含有有毒的【高氯酸盐】，不能直接种菜！先用水冲洗净化，再打开红蓝 LED 光合灯培育第一批火星生菜和土豆：
            </p>
            <div className="text-3xl text-center py-2 rounded-2xl bg-slate-950/80 border border-slate-800">
              {farmStep === 0 && '🪨☠️（待冲洗有毒高氯酸盐）'}
              {farmStep === 1 && '🚿💧（土壤已洗净，准备光照栽培）'}
              {farmStep === 2 && '🥬🥔🌱✨（火星水培农场大丰收！）'}
            </div>
          </div>

          <button
            type="button"
            disabled={farmDone}
            onClick={handleFarmStep}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-base cursor-pointer active:scale-95 ${
              farmDone
                ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-100 cursor-default'
                : 'bg-teal-500/40 hover:bg-teal-500/55 border-2 border-teal-300 text-white'
            }`}
          >
            {farmStep === 0
              ? '🚿 第一步：冲洗去除火星红土有毒高氯酸盐'
              : farmStep === 1
                ? '💡 第二步：点亮红蓝 LED 灯培育火星绿菜！'
                : '✅ 火星生态温室建成（植物吸收 CO₂ 释放 O₂）'}
          </button>
        </div>
      </div>

      {/* 底部反馈与终极凯旋大片按钮 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-emerald-400/50">
        <div className="flex items-center gap-3.5">
          <img
            src="./assets/expedition/laiki_hero.jpg"
            alt="来奇"
            className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-400/80 shrink-0"
          />
          <p className="text-base text-slate-100 leading-relaxed font-semibold">{tip}</p>
        </div>

        <button
          type="button"
          disabled={!allBaseBuilt}
          onClick={onComplete}
          className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shrink-0 ${
            allBaseBuilt
              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white shadow-xl shadow-orange-500/40 cursor-pointer active:scale-95'
              : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          {allBaseBuilt ? <CheckCircle2 className="w-6 h-6" /> : <Sparkles className="w-5 h-5" />}
          <span>点亮火星家园 · 观看凯旋终幕大片！</span>
        </button>
      </div>

      {allBaseBuilt && (
        <BonusChallengeCard episode={2} stageNum={4} onStarEarned={onStarEarned} />
      )}
      <LaikiKnowledgeDrawer episode={2} stageNum={4} />
    </div>
  );
};
