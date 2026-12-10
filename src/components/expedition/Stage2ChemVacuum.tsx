import React, { useState } from 'react';
import {
  Flame,
  CheckCircle2,
  Minus,
  Plus,
  FlaskConical,
  ShieldCheck,
  Snowflake,
  Wind,
} from 'lucide-react';
import { speechEngine } from '../../utils/speechEngine';
import { audioEngine } from '../../utils/audioEngine';
import { PreLessonBriefing } from './PreLessonBriefing';
import { LaikiKnowledgeDrawer } from './LaikiKnowledgeDrawer';
import { BonusChallengeCard } from './BonusChallengeCard';

interface Stage2ChemVacuumProps {
  onComplete: () => void;
  onStarEarned?: () => void;
}

/**
 * 第 2 关前置微实验：5 秒互动“抽真空玻璃罩”
 * 让孩子亲手抽走空气，亲眼看到火苗熄灭、大降落伞垂落！
 */
const VacuumBellMicroLab: React.FC = () => {
  const [isVacuum, setIsVacuum] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-extrabold text-amber-200">
          🧪 动手微实验：点击按钮，把玻璃罩里的空气全部抽走变成“月球真空”！
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playCryoHiss();
            setIsVacuum((v) => !v);
          }}
          className={`px-4 py-2 rounded-xl font-extrabold text-base border-2 cursor-pointer active:scale-95 transition-all flex items-center gap-2 ${
            isVacuum
              ? 'bg-sky-500/30 border-sky-400 text-sky-100'
              : 'bg-amber-500/30 border-amber-400 text-white'
          }`}
        >
          <Wind className="w-5 h-5" />
          <span>{isVacuum ? '🔄 重新放回空气（地球环境）' : '⚡ 一键抽走空气（模拟月球真空）'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div
          className={`rounded-2xl p-4 border-2 transition-all flex items-center gap-4 ${
            isVacuum
              ? 'bg-slate-900/90 border-rose-400/60'
              : 'bg-amber-950/30 border-amber-400/50'
          }`}
        >
          <div className="text-5xl select-none">{isVacuum ? '💨' : '🕯️🔥'}</div>
          <div className="space-y-1">
            <div className="text-base font-extrabold text-white">
              {isVacuum ? '真空中：小火苗瞬间熄灭！' : '有空气：蜡烛正常燃烧！'}
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {isVacuum
                ? '没有氧气火就烧不起来！所以火箭飞进太空必须自带超级浓缩的「液氧」当氧化剂！'
                : '地球空气里有约 21% 的氧气助燃。点右上角按钮看看抽走空气会发生什么！'}
            </p>
          </div>
        </div>

        <div
          className={`rounded-2xl p-4 border-2 transition-all flex items-center gap-4 ${
            isVacuum
              ? 'bg-slate-900/90 border-purple-400/60'
              : 'bg-sky-950/30 border-sky-400/50'
          }`}
        >
          <div className="text-5xl select-none">{isVacuum ? '📉' : '🪂'}</div>
          <div className="space-y-1">
            <div className="text-base font-extrabold text-white">
              {isVacuum ? '真空中：降落伞彻底瘫软直坠！' : '有空气：降落伞鼓起来慢慢飘！'}
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {isVacuum
                ? '月球表面一丝风也没有，降落伞完全兜不住空气，必须改用可控反推火箭引擎！'
                : '在地球上返回舱能靠空气托举伞面减速。在月球上行不行呢？抽真空试试！'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Stage2ChemVacuum: React.FC<Stage2ChemVacuumProps> = ({
  onComplete,
  onStarEarned,
}) => {
  const [showLesson, setShowLesson] = useState(true);

  // 新增步骤 0：超低温液化储罐（把气态氢/氧液化成 -253°C / -183°C）
  const [h2Liquid, setH2Liquid] = useState(false);
  const [o2Liquid, setO2Liquid] = useState(false);
  const cryoReady = h2Liquid && o2Liquid;

  // 实验 A：液氢(蓝球)与液氧(红球) 2:1 倍比灌注
  const [h2Tanks, setH2Tanks] = useState(6);
  const [o2Tanks, setO2Tanks] = useState(1);
  const [fuelState, setFuelState] = useState<'idle' | 'need_cryo' | 'smoke' | 'clean_fire'>('idle');

  // 实验 B：月球真空着陆装备选型
  const [selectedModules, setSelectedModules] = useState<string[]>(['retro_rocket']);
  const [vacuumState, setVacuumState] = useState<'idle' | 'chute_fail' | 'need_two' | 'ok'>('idle');

  const handleLiquefy = (which: 'h2' | 'o2') => {
    audioEngine.playCryoHiss();
    const nextH2 = which === 'h2' ? true : h2Liquid;
    const nextO2 = which === 'o2' ? true : o2Liquid;
    if (which === 'h2') setH2Liquid(true);
    if (which === 'o2') setO2Liquid(true);
    setFuelState('idle');

    if (nextH2 && nextO2) {
      audioEngine.playChime();
      speechEngine.speak(
        'ep1_s2_cryo_done',
        '超低温液化完成！液氢已降至零下两百五十三度，液氧降至零下一百八十三度！你看到发射台冒出的白雾，其实就是空气里的水蒸气遇冷液化变成的小水滴哦！',
        'ep1/ep1_s2_cryo_done.mp3',
        false,
      );
    }
  };

  const testFuelEngine = () => {
    if (!cryoReady) {
      audioEngine.playClick();
      setFuelState('need_cryo');
      return;
    }
    if (h2Tanks >= 6 && h2Tanks === o2Tanks * 2) {
      audioEngine.playWarp();
      setFuelState('clean_fire');
    } else {
      audioEngine.playImpactExplosion(0.5);
      setFuelState('smoke');
      speechEngine.speak(
        'ep1_s2_wrong_ratio',
        '引擎冒黑烟啦！记住口诀：两份蓝色液氢配一份红色液氧！',
        'ep1/ep1_s2_wrong_ratio.mp3',
        false,
      );
    }
  };

  const toggleModule = (id: string) => {
    audioEngine.playHydraulicLock();
    setVacuumState('idle');
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  const testVacuumChamber = () => {
    if (selectedModules.includes('parachute')) {
      audioEngine.playImpactExplosion(0.45);
      setVacuumState('chute_fail');
      speechEngine.speak(
        'ep1_s2_wrong_chute',
        '哈哈！月球上没有空气，大降落伞像软布一样直接掉在地上啦！必须换上反推火箭引擎！',
        'ep1/ep1_s2_wrong_chute.mp3',
        false,
      );
      return;
    }
    if (
      selectedModules.includes('retro_rocket') &&
      selectedModules.includes('thermal_armor')
    ) {
      audioEngine.playChime();
      setVacuumState('ok');
      return;
    }
    audioEngine.playClick();
    setVacuumState('need_two');
  };

  const allReady = cryoReady && fuelState === 'clean_fire' && vacuumState === 'ok';

  const handleLaunchClick = () => {
    audioEngine.playVictoryFanfare();
    speechEngine.speak(
      'ep1_s2_success',
      '超低温液氢液氧二比一配比精准达标，反推着陆引擎与隔热外甲全部就位！倒计时，三、二、一，点火升空！',
      'ep1/ep1_s2_success.mp3',
      false,
    );
    window.setTimeout(() => {
      onComplete();
    }, 1100);
  };

  if (showLesson) {
    return (
      <PreLessonBriefing
        badge="第 2 关前置微课堂 · 超低温物态变化 × 2:1 化学 × 真空物理"
        title="为什么火箭要自带液氧？发射前冒的“白烟”是什么？"
        speaker="commander"
        audioId="ep1_s2_lesson_chem"
        audioFile="ep1/ep1_s2_lesson_chem.mp3"
        fallbackText="太空是真空，没有氧气火就点不着，降落伞也撑不开！所以火箭必须把氢气冻到零下253度、氧气冻到零下183度变成液体背在身上，按两份液氢配一份液氧点火，就能喷出超强蓝白推力，尾气只生成纯净水滴！"
        visual={<VacuumBellMicroLab />}
        bulletPoints={[
          {
            icon: '❄️',
            title: '超低温液化：缩小 800 倍体积！',
            text: '气体太占地方啦！把氢气冻到 -253°C、氧气冻到 -183°C 变成液体，一个储罐就能装下几百倍燃料，发射台周围还会有冷白雾！',
          },
          {
            icon: '🧪',
            title: '化学黄金口诀：2 蓝配 1 红',
            text: '2 份液氢 + 1 份液氧（比如 6 罐氢配 3 罐氧）完美反应，推力最强且环保，排出的尾气竟然是纯净水蒸气！',
          },
        ]}
        onStartAction={() => setShowLesson(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* 顶部步骤 1：超低温液化储罐冷库 */}
      <div className="glass-panel rounded-3xl p-5 border-2 border-cyan-400/45 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            <Snowflake className="w-6 h-6 text-cyan-300" />
            <span>步骤 1：超低温液化压缩（把气态推进剂冻成超级浓缩液体）</span>
          </h3>
          <button
            type="button"
            onClick={() => setShowLesson(true)}
            className="text-sm font-bold px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-sky-200 cursor-pointer"
          >
            🔄 重做真空玻璃罩实验
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div
            className={`rounded-2xl p-4 border-2 flex items-center justify-between gap-3 ${
              h2Liquid
                ? 'bg-sky-500/20 border-sky-400'
                : 'bg-slate-900/80 border-slate-700'
            }`}
          >
            <div className="space-y-1">
              <div className="text-base sm:text-lg font-extrabold text-sky-200">
                🔵 氢气储罐（燃料）
              </div>
              <div className="text-base font-mono font-bold text-white">
                当前状态：{h2Liquid ? '❄️ 液态液氢 (-253°C)' : '☁️ 蓬松气体 (+20°C)'}
              </div>
            </div>
            <button
              type="button"
              disabled={h2Liquid}
              onClick={() => handleLiquefy('h2')}
              className={`px-4 py-3 rounded-xl font-extrabold text-base shrink-0 cursor-pointer active:scale-95 ${
                h2Liquid
                  ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 cursor-default'
                  : 'bg-sky-500/40 hover:bg-sky-500/55 border border-sky-300 text-white'
              }`}
            >
              {h2Liquid ? '✅ 已液化' : '❄️ 降温至 -253°C'}
            </button>
          </div>

          <div
            className={`rounded-2xl p-4 border-2 flex items-center justify-between gap-3 ${
              o2Liquid
                ? 'bg-rose-500/20 border-rose-400'
                : 'bg-slate-900/80 border-slate-700'
            }`}
          >
            <div className="space-y-1">
              <div className="text-base sm:text-lg font-extrabold text-rose-200">
                🔴 氧气储罐（真空自带氧化剂）
              </div>
              <div className="text-base font-mono font-bold text-white">
                当前状态：{o2Liquid ? '❄️ 淡蓝液氧 (-183°C)' : '☁️ 蓬松气体 (+20°C)'}
              </div>
            </div>
            <button
              type="button"
              disabled={o2Liquid}
              onClick={() => handleLiquefy('o2')}
              className={`px-4 py-3 rounded-xl font-extrabold text-base shrink-0 cursor-pointer active:scale-95 ${
                o2Liquid
                  ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 cursor-default'
                  : 'bg-rose-500/40 hover:bg-rose-500/55 border border-rose-300 text-white'
              }`}
            >
              {o2Liquid ? '✅ 已液化' : '❄️ 降温至 -183°C'}
            </button>
          </div>
        </div>

        {cryoReady && (
          <div className="rounded-2xl bg-cyan-500/15 border border-cyan-400/50 p-3.5 text-base text-cyan-100 leading-relaxed">
            ☁️ <strong>冷知识解密：</strong>发射台四周翻滚的“白烟”并不是着火，而是超低温箭体把空气里的水蒸气冻成了小水雾！现在可以进行 2:1 分子灌注啦！
          </div>
        )}
      </div>

      {/* 左右分栏：实验 2 (2:1 分子台) + 实验 3 (真空着陆装备) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 实验 A：分子积木燃料调配台 */}
        <div className="glass-panel rounded-3xl p-5 border border-sky-400/45 space-y-4">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-sky-400" />
            <span>步骤 2：液氢液氧 2 : 1 分子积木台</span>
          </h3>

          <div className="rounded-2xl bg-slate-950/85 border border-slate-700/80 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-base font-extrabold text-sky-300">
                🔵 液氢储罐（需 ≥ 6 罐）：<span className="text-xl font-mono text-white">{h2Tanks}</span> 罐
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFuelState('idle');
                    setH2Tanks((v) => Math.max(2, v - 2));
                  }}
                  className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-600 text-white flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFuelState('idle');
                    setH2Tanks((v) => Math.min(10, v + 2));
                  }}
                  className="w-11 h-11 rounded-xl bg-sky-500/35 border border-sky-400 text-white flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: h2Tanks }).map((_, i) => (
                <span
                  key={i}
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-300 to-blue-600 border-2 border-white/60 shadow-md shadow-sky-400/50 flex items-center justify-center text-sm font-extrabold text-white"
                >
                  H
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
              <div className="text-base font-extrabold text-rose-300">
                🔴 液氧储罐（配比 2:1）：<span className="text-xl font-mono text-white">{o2Tanks}</span> 罐
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFuelState('idle');
                    setO2Tanks((v) => Math.max(1, v - 1));
                  }}
                  className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-600 text-white flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFuelState('idle');
                    setO2Tanks((v) => Math.min(6, v + 1));
                  }}
                  className="w-11 h-11 rounded-xl bg-rose-500/35 border border-rose-400 text-white flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: o2Tanks }).map((_, i) => (
                <span
                  key={i}
                  className="w-11 h-11 rounded-full bg-gradient-to-br from-rose-400 to-red-600 border-2 border-white/60 shadow-md shadow-rose-500/50 flex items-center justify-center text-base font-extrabold text-white"
                >
                  O
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={testFuelEngine}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-500/40 to-cyan-500/40 hover:from-sky-500/55 hover:to-cyan-500/55 border border-sky-400/80 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Flame className="w-5 h-5 text-amber-300" />
            <span>点火试车检验 2:1 燃料配比</span>
          </button>

          {fuelState === 'need_cryo' && (
            <div className="rounded-2xl bg-cyan-500/20 border border-cyan-400/60 p-3.5 text-base text-cyan-100 leading-relaxed">
              ❄️ 请先在上方完成【步骤 1：超低温液化】，把氢气冻到 -253°C、氧气冻到 -183°C 再试车！
            </div>
          )}
          {fuelState === 'clean_fire' && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/60 p-3.5 text-base text-emerald-100 leading-relaxed">
              🔥 <strong>轰——耀眼蓝白尾焰喷涌而出！</strong> {h2Tanks} 罐液氢 + {o2Tanks} 罐液氧完美达成 2:1 黄金比例，反应生成亮晶晶的纯净水滴 💧（2H₂ + O₂ → 2H₂O）！
            </div>
          )}
          {fuelState === 'smoke' && (
            <div className="rounded-2xl bg-amber-500/20 border border-amber-400/60 p-3.5 text-base text-amber-100 leading-relaxed">
              💨 <strong>噗噗冒黑烟！</strong> 目前是 {h2Tanks} : {o2Tanks}，不符合 2:1（且奔月至少需要 6 罐液氢）。算算 {h2Tanks} ÷ 2 等于几？
            </div>
          )}
        </div>

        {/* 实验 B：月球真空着陆模块选型 */}
        <div className="glass-panel rounded-3xl p-5 border border-purple-400/45 space-y-4">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-purple-400" />
            <span>步骤 3：月球真空着陆装备选型（选 2 项）</span>
          </h3>

          <div className="space-y-3">
            {[
              {
                id: 'parachute',
                icon: '🪂',
                name: '超巨型红白降落伞',
                desc: '靠空气阻力撑开伞面减速（神舟飞船返回有大气的地球时才用它！）',
              },
              {
                id: 'retro_rocket',
                icon: '🔥',
                name: '可控反推火箭引擎',
                desc: '向下高速喷射燃气，利用牛顿反作用力在真空里稳稳刹车',
              },
              {
                id: 'thermal_armor',
                icon: '🛡️',
                name: '多层反射隔热外甲',
                desc: '反射月球毒辣阳光与极寒辐射，抵御超过 300°C 昼夜温差',
              },
            ].map((mod) => {
              const active = selectedModules.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 cursor-pointer active:scale-[0.99] ${
                    active
                      ? 'bg-purple-500/25 border-purple-400 text-white shadow-md shadow-purple-500/15'
                      : 'bg-slate-900/70 border-slate-700/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="text-3xl shrink-0">{mod.icon}</span>
                  <div>
                    <div className="text-base sm:text-lg font-extrabold">{mod.name}</div>
                    <div className="text-sm sm:text-base text-slate-300 mt-0.5 leading-snug">
                      {mod.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={testVacuumChamber}
            className="w-full py-3.5 rounded-2xl bg-purple-500/35 hover:bg-purple-500/50 border border-purple-400/80 text-white font-extrabold text-base sm:text-lg cursor-pointer active:scale-[0.98]"
          >
            🧪 放进月球真空模拟舱测试
          </button>

          {vacuumState === 'chute_fail' && (
            <div className="rounded-2xl bg-rose-500/20 border border-rose-400/60 p-3.5 text-base text-rose-100 leading-relaxed">
              🪂❌ <strong>噗通！降落伞像一块软布直接掉在地上啦！</strong> 月球表面完全没有空气，降落伞兜不住风！快取消降落伞，换成真空装备！
            </div>
          )}
          {vacuumState === 'need_two' && (
            <div className="rounded-2xl bg-amber-500/20 border border-amber-400/60 p-3.5 text-base text-amber-100 leading-relaxed">
              💡 提示：月球既需要「可控反推火箭引擎」，又需要防 300°C 温差的「多层反射隔热外甲」，把这两项都选上！
            </div>
          )}
          {vacuumState === 'ok' && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/60 p-3.5 text-base text-emerald-100 leading-relaxed">
              ✅ <strong>真空模拟测试满分通过！</strong> 反推引擎完美抵消 1/6g 下坠速度，隔热外甲稳稳挡住 300°C 剧烈温差！
            </div>
          )}
        </div>
      </div>

      {/* 终极点火发射台按钮 */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-amber-400/50">
        <div className="flex items-center gap-3.5">
          <img
            src="./assets/expedition/youyou_hero.jpg"
            alt="呦呦舰长"
            className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400/80 shrink-0"
          />
          <div className="text-base text-slate-100 leading-relaxed">
            {allReady ? (
              <span className="text-amber-200 font-extrabold">
                🚀 全部地球整备 100% 就绪！呦呦舰长，可以先做下方高阶题赢金色荣誉星，再亲自按下点火升空！
              </span>
            ) : (
              <span>请依次完成【步骤 1 超低温液化】【步骤 2 液氢液氧 2:1】【步骤 3 真空着陆测试】即可点火升空！</span>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={!allReady}
          onClick={handleLaunchClick}
          className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 transition-all shrink-0 ${
            allReady
              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white shadow-xl shadow-orange-500/40 cursor-pointer animate-pulse active:scale-95'
              : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>3、2、1，点火升空！</span>
        </button>
      </div>

      {/* 通关后解锁：选做高阶化学比例加分题 */}
      {allReady && <BonusChallengeCard stageNum={2} onStarEarned={onStarEarned} />}

      {/* 本关硬核小百科抽屉 */}
      <LaikiKnowledgeDrawer stageNum={2} />
    </div>
  );
};
